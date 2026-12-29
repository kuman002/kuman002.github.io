# Phase S3: technical SEO

Status: done and tested locally. Not deployed.

- **Addresses.** Pages use a folder and a trailing slash (`/about/`). GitHub Pages redirects `/about` to it. The homepage address did not change.
- **Canonicals.** Each page points to its own full HTTPS address. Query strings are ignored.
- **Sitemap.** `src/pages/sitemap.xml.ts` builds it from the real pages at the same `/sitemap.xml` address, so nothing needs to be resubmitted. `lastmod` comes from a date you set by hand when content changes.
- **404 page.** Same design. It has `noindex`, no canonical and no identity data.
- **robots.txt, CNAME and Google verification file.** Unchanged, and now covered by tests.

## Checks

The tests fail if the sitemap and the indexable pages differ, if a link is broken or would redirect, or if a canonical points to the wrong page.

No DNS or domain setting was changed.
