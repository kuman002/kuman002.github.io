import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PHONE = { width: 400, height: 800 };

for (const width of [360, 400, 768, 1440]) {
  test(`fits a ${width}px screen without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/", { waitUntil: "networkidle" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    expect(errors).toEqual([]);
  });
}

for (const path of ["/", "/404.html", "/about/", "/projects/", "/projects/db-native-rag-widget/"]) {
  for (const width of [400, 1440]) {
    test(`${path} has no accessibility violations at ${width}px`, async ({ page }) => {
      // Reduced motion shows everything at once, so axe can check all of the text
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      // axe skips text on a gradient, so use the gradient's lightest color
      await page.addStyleTag({ content: "body { background: #111a2e !important }" });
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
    });
  }
}

for (const path of ["/about/", "/projects/", "/projects/db-native-rag-widget/"]) {
  test(`${path} fits a phone, and its menu leads back to the homepage`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    await page.getByRole("button", { name: "Toggle navigation" }).click();
    await page.locator("#primary-nav a", { hasText: "Skills" }).click();
    await expect(page).toHaveURL("/#skills");
  });
}

test("text stays in place when the web fonts arrive late", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.route("**/*.woff2", async (route) => {
    await new Promise((done) => setTimeout(done, 700));
    await route.continue();
  });
  await page.goto("/projects/db-native-rag-widget/", { waitUntil: "networkidle" });
  const shift = await page.evaluate(
    () =>
      new Promise<number>((done) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            total += (entry as PerformanceEntry & { value: number }).value;
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => done(total), 500);
      }),
  );
  expect(shift).toBeLessThan(0.05);
});

test("keyboard: skip link comes first and moves focus to the content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("keyboard: every link and button shows a focus outline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const count = await page.locator("a:visible, button:visible").count();
  for (let i = 0; i < count; i++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      return { html: el.outerHTML.slice(0, 80), outline: getComputedStyle(el).outlineStyle };
    });
    expect(focused.outline, focused.html).not.toBe("none");
  }
});

test("keyboard: phone menu opens, and Escape closes it", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  const link = page.locator("#primary-nav a").first();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(link).toBeVisible();
  await link.focus();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect(toggle).toBeFocused();
});

test("reduced motion: no intro, and all content shows without scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/intro/);
  for (const item of await page.locator(".reveal-item").all())
    await expect(item).toHaveCSS("opacity", "1");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: PHONE });

  test("all content shows, and there is no dead menu button", async ({ page }) => {
    await page.goto("/");
    for (const item of await page.locator(".reveal-item").all())
      await expect(item).toHaveCSS("opacity", "1");
    await expect(page.locator(".intro-screen")).toBeHidden();
    await expect(page.locator(".nav-toggle")).toBeHidden();
  });
});

test("no broken links", async ({ page, request }) => {
  await page.goto("/");
  const links = await page
    .locator("a[href]")
    .evaluateAll((anchors) => [...new Set(anchors.map((a) => (a as HTMLAnchorElement).href))]);
  const { origin } = new URL(page.url());
  for (const link of links) {
    const url = new URL(link);
    if (url.origin === origin && url.hash) {
      await expect(page.locator(url.hash), link).toHaveCount(1);
    } else if (url.origin === origin || url.hostname === "github.com") {
      // LinkedIn blocks automated requests, so it can't be checked here.
      // Only "not found" counts, so a GitHub outage can't stop a deployment.
      const status = (await request.get(link)).status();
      expect([404, 410], `${link} returned ${status}`).not.toContain(status);
    }
  }
});
