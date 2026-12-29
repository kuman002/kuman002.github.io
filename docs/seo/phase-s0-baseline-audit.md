# Phase S0: baseline audit

Measured on 29 December 2026 against `main` (commit `1ba3ae8`) and the live site. Nothing was changed in this phase.

## Findings

| #   | Severity | Finding                                                                                                           | Evidence                | Files                                                                                                      |
| --- | -------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | High     | The initial "K" was expanded into a full name in the title, heading, footer, image text, share image and manifest | Repository search       | `index.astro`, `404.astro`, `BaseLayout.astro`, `make-og.cjs`, `generate-favicons.cjs`, `site.webmanifest` |
| 2   | High     | Only one page could be indexed, so projects had no page of their own                                              | Sitemap lists 1 address | `sitemap.xml`                                                                                              |
| 3   | Medium   | Canonical and share address were fixed to the homepage, so any new page would have pointed there                  | Source                  | `BaseLayout.astro`                                                                                         |
| 4   | Medium   | The 404 page published the Person and WebSite data                                                                | Source                  | `BaseLayout.astro`                                                                                         |
| 5   | Medium   | The sitemap date changed on every build, even with no content change                                              | Source                  | `prepare-assets.mjs`                                                                                       |
| 6   | Medium   | Person and WebSite were separate blocks with no link between them                                                 | Source                  | `BaseLayout.astro`                                                                                         |
| 7   | Low      | No automated check of SEO output                                                                                  | `tests/`                | `site.spec.ts`                                                                                             |

## What already worked

- `/`, `robots.txt`, `sitemap.xml`, the Google verification file, the résumé and the share image all return 200.
- HTTP redirects to HTTPS, and `kuman002.github.io` redirects to the custom domain (both 301).
- Unknown addresses return a real 404.
- `/index.html` and `/?a=1` return the homepage, and its canonical covers them.
- `www.kumaresan.is-a.dev` doesn't resolve. That's fine, because nothing links to it.

## Baseline measurements

Lighthouse on the live site, mobile, one run, before the last deployment: 100 in all four categories, LCP 1.5 s, TBT 30 ms, CLS 0. Repeated local measurements are in the [performance report](phase-s6-performance-report.md).

Build size (gzip): HTML 7.5 KB, CSS 5.5 KB, JavaScript 13.2 KB.

Full-page screenshots and the position of every element were recorded at 1440, 820 and 390 px. Two runs gave identical pictures, so they are a reliable reference for S10. They were kept outside the repository.

## Not measured

- Search rankings, indexing state and click data. These need Search Console, which I had no access to.
- Real-visitor speed data.

## Acceptance criteria for the next phases

- One official name everywhere, one linked identity graph, no `familyName`.
- Every indexable page has its own title, description and canonical, and is in the sitemap.
- No visible change to the homepage except the corrected name.
- All existing tests keep passing.
