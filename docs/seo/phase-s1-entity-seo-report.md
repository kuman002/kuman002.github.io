# Phase S1: identity

Status: done and tested.

- `src/config/seo.ts` is the only place for the name, other names, job title, profiles, portrait, certificates and page titles.
- The official name is **Kumaresan K** in the title, main heading, footer, image text, 404 page, share image and manifest.
- Each page has one JSON-LD graph: Person (`#person`), WebSite (`#website`) and the page itself (`#webpage`), linked by `@id`.
- The homepage and About page are `ProfilePage`. Other pages are `WebPage` with the person as author.
- There is no `familyName`, because the K is an initial.

## Where each fact comes from

| Fact                                    | Source                         |
| --------------------------------------- | ------------------------------ |
| Employer, job title, university         | Résumé and homepage            |
| Three IBM certificates and their months | Résumé                         |
| Skills in `knowsAbout`                  | Homepage                       |
| GitHub and LinkedIn                     | Existing links on the homepage |

The certificates have no public link in the data, because the Credly addresses aren't in the repository. The résumé PDF already uses the right name and was not changed. No third-party certificate or official document was touched.

## Not checked

Google's Rich Results Test needs a public address, so run it after deployment. The automated tests check that the JSON is valid, complete and internally linked.
