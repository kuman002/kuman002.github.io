import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://kumaresan.is-a.dev",
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" }, // /about/index.html: GitHub Pages also redirects /about to it

  vite: {
    build: {
      chunkSizeWarningLimit: 1200,
    },
  },
});
