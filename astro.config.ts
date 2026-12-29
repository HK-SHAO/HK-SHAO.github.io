import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { fontCoverage } from "./src/utils/font-coverage";
import { freshImages } from "./src/utils/fresh-images";
import { mathTail } from "./src/utils/math-tail";
import { metaLineHighlight } from "./src/utils/meta-line-highlight";
import { lastmodFor, unlistedPaths } from "./src/utils/entries-meta";
import { workRedirects } from "./src/utils/work-routes";

const BROWSERS = ["chrome109", "edge109", "firefox115", "safari16"];
const unlisted = new Set(unlistedPaths());

export default defineConfig({
  site: "https://shao.fun",
  output: "static",
  redirects: workRedirects,
  integrations: [
    mdx(),
    fontCoverage(),
    freshImages(),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        return !unlisted.has(path) && !Object.hasOwn(workRedirects, path);
      },
      namespaces: { news: false, xhtml: false, image: false, video: false },
      serialize: (item) => {
        const lastmod = lastmodFor(item.url);
        return lastmod ? { ...item, lastmod: lastmod.toISOString() } : item;
      },
    }),
  ],
  markdown: {
    syntaxHighlight: { type: "shiki", excludeLangs: ["math"] },
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, mathTail],
    }),
    shikiConfig: {
      themes: { light: "github-light-default", dark: "github-dark-default" },
      defaultColor: false,
      transformers: [metaLineHighlight()],
    },
  },
  build: {
    format: "directory",
    inlineStylesheets: "always",
  },
  image: {
    service: { entrypoint: "astro/assets/services/sharp", config: { avif: { effort: 3 } } },
  },
  vite: {
    build: { cssTarget: BROWSERS, target: BROWSERS },
  },
});
