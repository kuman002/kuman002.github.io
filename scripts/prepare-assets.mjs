import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";

const requiredAssets = [
  "Kumaresan K.jpg",
  "Kumaresan K.webp",
  "Kumaresan.pdf",
  "CNAME",
  "robots.txt",
];

mkdirSync("public", { recursive: true });
for (const file of requiredAssets) {
  if (!existsSync(file)) throw new Error(`Missing required root asset: ${file}`);
  copyFileSync(file, `public/${file}`);
}

// Older builds left a copy here; src/pages/sitemap.xml.ts makes the sitemap now
rmSync("public/sitemap.xml", { force: true });
