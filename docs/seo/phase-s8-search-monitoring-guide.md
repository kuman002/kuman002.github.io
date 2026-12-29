# Phase S8: Search Console guide

I had no access to Search Console, so these steps are for the owner. The property and sitemap are already set up. Don't create a new property or remove the verification file.

## Right after deployment

1. Open **Sitemaps**. `/sitemap.xml` should be read again within a few days and show 6 pages.
2. Paste each address into **URL Inspection**, choose **Test live URL**, then **Request indexing**:
   - `https://kumaresan.is-a.dev/`
   - `https://kumaresan.is-a.dev/about/`
   - `https://kumaresan.is-a.dev/projects/`
   - `https://kumaresan.is-a.dev/projects/db-native-rag-widget/`
   - `https://kumaresan.is-a.dev/projects/milo/`
   - `https://kumaresan.is-a.dev/projects/agentic-ai-backend/`
3. Run the homepage and one case study through the [Rich Results Test](https://search.google.com/test/rich-results).

## Once a month

In **Performance**, filter by each query and note the impressions, clicks and average position.

| Query                        | Month | Impressions | Clicks | Position |
| ---------------------------- | ----- | ----------- | ------ | -------- |
| Kumaresan K                  |       |             |        |          |
| kuman002                     |       |             |        |          |
| Kumaresan K portfolio        |       |             |        |          |
| Kumaresan backend engineer   |       |             |        |          |
| Kumaresan software developer |       |             |        |          |
| Kumaresan                    |       |             |        |          |

Also check **Pages** for new errors and **Core Web Vitals**. A small site may show no speed data, because Google needs enough visitors first.

## Reading the results

- New pages can take days or weeks to appear. "Discovered, currently not indexed" is normal at first.
- Compare whole months, not days.
- Many impressions with few clicks: improve that page's title or description.
- Your own searches are personalized, so use Search Console instead.
