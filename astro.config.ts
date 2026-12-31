import mdx from "@astrojs/mdx";
import { rehypeShiki, unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { fontCoverage } from "./src/utils/font-coverage";
import { freshImages } from "./src/utils/fresh-images";
import { mathTail } from "./src/utils/math-tail";
import { metaLineHighlight } from "./src/utils/meta-line-highlight";
import { lastmodFor, unlistedPaths } from "./src/utils/entries-meta";
import { site } from "./src/site.config";
import { workRedirects } from "./src/utils/work-routes";

const BROWSERS = ["chrome109", "edge109", "firefox115", "safari16"];
const unlisted = new Set(unlistedPaths());

export default defineConfig({
  site: site.url,
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "font-src 'self' data:",
        "base-uri 'none'",
        "object-src 'none'",
        "form-action 'self'",
        "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
        "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
        "frame-src https://giscus.app https://player.bilibili.com https://www.bilibili.com https://musicbox.shao.fun",
      ],
      scriptDirective: {
        resources: ["'self'", "https://giscus.app/client.js", "https://www.googletagmanager.com/gtag/js"],
      },
      styleDirective: {
        resources: [
          { kind: "element", resource: "'self'" },
          { kind: "element", resource: "https://giscus.app/default.css" },
          { kind: "attribute", resource: "'unsafe-inline'" },
        ],
      },
    },
  },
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
    syntaxHighlight: false,
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeKatex,
        mathTail,
        [
          rehypeShiki,
          {
            themes: { light: "github-light-default", dark: "github-dark-default" },
            defaultColor: false,
            transformers: [metaLineHighlight()],
          },
        ],
      ],
    }),
  },
  build: {
    format: "directory",
    inlineStylesheets: "auto",
  },
  image: {
    service: { entrypoint: "astro/assets/services/sharp", config: { avif: { effort: 3 } } },
  },
  vite: {
    build: { cssTarget: BROWSERS, target: BROWSERS },
  },
});
