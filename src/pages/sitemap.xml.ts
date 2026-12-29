import { pages } from "../config/seo";

export function GET() {
  const entries = Object.entries(pages).map(([path, page]) => [path, page.updated]);

  const urls = entries.map(
    ([path, updated]) =>
      `  <url>\n    <loc>${import.meta.env.SITE}${path}</loc>\n    <lastmod>${updated}</lastmod>\n  </url>\n`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("")}</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
