# Phase S2: on-page SEO

Status: done and tested.

| Page                              | Title                                                        |
| --------------------------------- | ------------------------------------------------------------ |
| `/`                               | Kumaresan K \| Backend & Cloud Engineer                      |
| `/about/`                         | About Kumaresan K \| Associate Software Developer            |
| `/projects/`                      | Projects by Kumaresan K \| Backend & Applied AI              |
| `/projects/db-native-rag-widget/` | DB-Native RAG Chatbot Widget: Case Study \| Kumaresan K      |
| `/projects/milo/`                 | M.I.L.O. Offline AI Assistant: Case Study \| Kumaresan K     |
| `/projects/agentic-ai-backend/`   | Agentic AI Backend with LangGraph: Case Study \| Kumaresan K |

- `BaseLayout.astro` produces the title, description, author, robots, canonical, Open Graph and Twitter tags from each page's own data.
- Each page has one main heading and no skipped heading levels.
- On the homepage, the main heading is still "Kumaresan K" plus the same tagline in the same place.
- No meta keywords, hidden text or repeated keywords were added.

## Three homepage links

On the homepage, the three featured project names, "More projects" and "About my work." are now links to the new pages. They look exactly the same as before; only the pointer changes. If you would rather not have them, remove the `<a>` tags in `index.astro`. The new pages would then be reachable only through the sitemap, which is weaker.
