# Phase S9: automated checks

Status: done and tested locally. The changed workflow has not run on GitHub yet.

## Blocking

`npm test` runs 42 browser tests, and a failure stops the deployment. `npm run test:seo` runs only the SEO part. It reads the built files in `dist/` and checks:

- one title, one canonical, a proper description and no duplicate tags on every page
- titles and descriptions that are unique across pages
- one main heading, no skipped heading level, and image text and sizes
- internal links and `#section` links that work without a redirect
- valid structured data with the same Person on every page and no `familyName`
- an initial K that is never expanded
- a sitemap that lists exactly the indexable pages
- a 404 page that can't be indexed
- the Google verification file, icons, share image, CNAME and robots.txt

**Proof that the tests work:** eight mistakes were added to copies of the site, one at a time: wrong canonical, a surname, an expanded name, a redirecting link, a wrong sitemap address, a skipped heading, missing image text, and an indexable 404 page. All eight were caught, and an unbroken copy passed.

The browser tests also fail if text moves when the web fonts arrive late. Without the font fix the measured shift was 0.26, against a limit of 0.05.

## Advisory

Pull requests also get a Lighthouse run (`lighthouserc.json`). It never blocks, because scores on shared machines vary. It doesn't upload results anywhere.

## Unchanged

Lint, format, type check, build and the existing browser tests still run. Pull requests never publish, permissions are the same, and no paid service is used.
