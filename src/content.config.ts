import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const page = z.object({
  title: z.string(),
  description: z.string().min(70).max(160),
  published: date,
  updated: date,
});

const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/projects" }),
  schema: page.extend({
    name: z.string(),
    type: z.string(),
    order: z.number(),
    repo: z.string().url(),
    language: z.string(),
    stack: z.array(z.string()),
  }),
});

// To publish an article, copy template.md, write it, and remove `draft: true`
const articles = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/articles" }),
  schema: page.extend({ draft: z.boolean().default(false) }),
});

export const collections = { projects, articles };
