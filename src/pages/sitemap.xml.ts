import { getCollection } from "astro:content";
import { pages } from "../config/seo";

export async function GET() {
  const entries = Object.entries(pages).map(([path, page]) => [path, page.updated]);
  for (const { id, data } of await getCollection("projects"))
    entries.push([`/projects/${id}/`, data.updated]);
  const articles = await getCollection("articles", ({ data }) => !data.draft);
  if (articles.length) {
    const dates = articles.map(({ data }) => data.updated).sort();
    entries.push(["/articles/", dates[dates.length - 1]]);
  }
  for (const { id, data } of articles) entries.push([`/articles/${id}/`, data.updated]);

  const urls = entries.map(
    ([path, updated]) =>
      `  <url>\n    <loc>${import.meta.env.SITE}${path}</loc>\n    <lastmod>${updated}</lastmod>\n  </url>\n`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("")}</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
