// Checks the built files in dist/, so it catches what search engines would really receive
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const SITE = "https://kumaresan.is-a.dev";
const files = readdirSync("dist", { recursive: true }).map((file) => file.replaceAll("\\", "/"));
const pages = files
  .filter((file) => file.endsWith(".html") && !file.startsWith("google"))
  .map((file) => ({
    file,
    html: readFileSync(`dist/${file}`, "utf8"),
    url: `${SITE}/${file.replace(/index\.html$/, "")}`,
  }));
const isNoindex = ({ html }) => /<meta name="robots" content="noindex"/.test(html);
const indexable = pages.filter((page) => !isNoindex(page));

/** Reads a page the way a crawler would: parsed, but without running its scripts */
async function read(page, { html }) {
  await page.setContent(html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, ""), {
    waitUntil: "domcontentloaded",
  });
  return page.evaluate(() => {
    const all = (selector, attribute) =>
      [...document.querySelectorAll(selector)].map((el) => el.getAttribute(attribute));
    return {
      titles: [...document.head.querySelectorAll("title")].map((el) => el.textContent),
      canonicals: all('link[rel="canonical"]', "href"),
      metaNames: all("meta[name], meta[property]", "name").map(
        (name, i) => name ?? all("meta[name], meta[property]", "property")[i],
      ),
      meta: Object.fromEntries(
        [...document.querySelectorAll("meta[content]")].map((el) => [
          el.getAttribute("name") ?? el.getAttribute("property"),
          el.getAttribute("content"),
        ]),
      ),
      headings: [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((el) => ({
        level: Number(el.tagName[1]),
        text: el.textContent.trim(),
      })),
      images: [...document.images].map((img) => ({
        src: img.getAttribute("src"),
        alt: img.getAttribute("alt"),
        sized: img.hasAttribute("width") && img.hasAttribute("height"),
      })),
      links: all("a[href]", "href"),
      ids: all("[id]", "id"),
      schemas: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
        (el) => el.textContent,
      ),
    };
  });
}

/** The file that GitHub Pages serves for a path, or undefined */
const servedFile = (path) => {
  const clean = decodeURIComponent(path.split(/[?#]/)[0]).slice(1);
  return clean === "" || clean.endsWith("/")
    ? files.find((file) => file === `${clean}index.html`)
    : files.find((file) => file === clean && !existsSync(`dist/${file}/index.html`));
};

test("finds the pages", () => {
  expect(indexable.map(({ url }) => url)).toEqual(
    expect.arrayContaining([`${SITE}/`, `${SITE}/about/`, `${SITE}/projects/`]),
  );
});

for (const entry of indexable) {
  test(`${entry.file}: metadata, headings, images and links`, async ({ page }) => {
    const data = await read(page, entry);
    expect(data.titles).toHaveLength(1);
    expect(data.titles[0]).toContain("Kumaresan K");
    expect(data.canonicals).toEqual([entry.url]);
    expect(new Set(data.metaNames).size, "duplicate meta tags").toBe(data.metaNames.length);
    expect(data.meta.description.length).toBeGreaterThanOrEqual(70);
    expect(data.meta.description.length).toBeLessThanOrEqual(160);
    expect(data.meta.author).toBe("Kumaresan K");
    expect(data.meta.robots).toContain("index, follow");
    expect(data.meta["og:url"]).toBe(entry.url);
    expect(data.meta["og:title"]).toBe(data.titles[0]);
    expect(servedFile(new URL(data.meta["og:image"]).pathname)).toBeTruthy();

    expect(data.headings.filter(({ level }) => level === 1)).toHaveLength(1);
    data.headings.forEach(({ level, text }, i) => {
      expect(text).not.toBe("");
      if (i) expect(level - data.headings[i - 1].level, `level skipped: ${text}`).toBeLessThan(2);
    });
    for (const image of data.images) {
      expect(image.alt, image.src).toBeTruthy();
      expect(image.sized, `${image.src} has no size`).toBe(true);
    }
    for (const href of data.links) {
      expect(href, "links to our own site must be relative").not.toContain(SITE);
      if (/^(https:|mailto:)/.test(href)) continue;
      if (href.startsWith("#")) {
        expect(data.ids, href).toContain(href.slice(1));
        continue;
      }
      const file = servedFile(href);
      expect(file, `broken or redirected link: ${href}`).toBeTruthy();
      const hash = href.split("#")[1];
      if (hash) expect(readFileSync(`dist/${file}`, "utf8"), href).toContain(`id="${hash}"`);
    }
  });

  test(`${entry.file}: structured data`, async ({ page }) => {
    const { schemas } = await read(page, entry);
    expect(schemas).toHaveLength(1);
    const graph = JSON.parse(schemas[0])["@graph"];
    const byId = Object.fromEntries(graph.map((item) => [item["@id"], item]));

    const person = byId[`${SITE}/#person`];
    expect(person).toMatchObject({
      "@type": "Person",
      name: "Kumaresan K",
      givenName: "Kumaresan",
      alternateName: ["Kumaresan", "kuman002"],
      jobTitle: "Associate Software Developer",
    });
    expect(person).not.toHaveProperty("familyName");
    expect(byId[`${SITE}/#website`]).toMatchObject({ "@type": "WebSite", name: "Kumaresan K" });
    expect(byId[`${entry.url}#webpage`]).toMatchObject({ url: entry.url });

    // Every reference must point to something in this graph, or to the homepage
    JSON.stringify(graph, (_key, value) => {
      if (value?.["@id"] && Object.keys(value).length === 1)
        expect([...Object.keys(byId), `${SITE}/#webpage`]).toContain(value["@id"]);
      return value;
    });
    for (const crumb of graph.find((item) => item["@type"] === "BreadcrumbList")?.itemListElement ??
      [])
      expect(servedFile(new URL(crumb.item).pathname), crumb.item).toBeTruthy();
  });
}

test("titles and descriptions are unique", async ({ page }) => {
  const seen = [];
  for (const entry of indexable) {
    const { titles, meta } = await read(page, entry);
    seen.push(titles[0], meta.description);
  }
  expect(new Set(seen).size).toBe(seen.length);
});

test("sitemap lists exactly the indexable pages, with real dates", async ({ page }) => {
  await page.goto("about:blank");
  const xml = readFileSync("dist/sitemap.xml", "utf8");
  const { valid, urls, dates } = await page.evaluate((text) => {
    const doc = new DOMParser().parseFromString(text, "application/xml");
    const list = (tag) => [...doc.getElementsByTagName(tag)].map((el) => el.textContent);
    return {
      valid: !doc.querySelector("parsererror"),
      urls: list("loc"),
      dates: list("lastmod"),
    };
  }, xml);
  expect(valid).toBe(true);
  expect(urls.toSorted()).toEqual(indexable.map(({ url }) => url).toSorted());
  expect(dates).toHaveLength(urls.length);
  for (const date of dates) expect(Date.parse(date)).toBeLessThanOrEqual(Date.now() + 86_400_000);
});

test("404 page is noindex and claims no identity", async ({ page }) => {
  const entry = pages.find(({ file }) => file === "404.html");
  expect(isNoindex(entry)).toBe(true);
  const { canonicals, schemas, links } = await read(page, entry);
  expect(canonicals).toEqual([]);
  expect(schemas).toEqual([]);
  expect(links).toContain("/");
});

test("the initial K is never expanded into a surname", () => {
  for (const file of files.filter((name) => /\.(html|xml|js|webmanifest|txt)$/.test(name)))
    expect(readFileSync(`dist/${file}`, "utf8"), file).not.toMatch(/Kumaresan K[a-z]/);
});

test("required files exist, and robots.txt allows crawling", () => {
  for (const file of [
    "google9057f80248cf24b2.html",
    "CNAME",
    "favicon.ico",
    "favicon.svg",
    "og.png",
    "Kumaresan K.jpg",
    "Kumaresan K.webp",
    "Kumaresan.pdf",
  ])
    expect(files).toContain(file);
  expect(readFileSync("dist/CNAME", "utf8").trim()).toBe(new URL(SITE).hostname);
  const robots = readFileSync("dist/robots.txt", "utf8");
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  expect(robots).not.toMatch(/^Disallow:\s*\S/m);
  const manifest = JSON.parse(readFileSync("dist/site.webmanifest", "utf8"));
  expect(manifest.short_name).toBe("Kumaresan K");
  for (const icon of manifest.icons) expect(files).toContain(icon.src.slice(1));
});
