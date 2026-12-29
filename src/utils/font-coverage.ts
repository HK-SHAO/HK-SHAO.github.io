import { glob, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import charset from "../assets/fonts/charset.json" with { type: "json" };

const TITLE = /<h[12]\b[^>]*>(.*?)<\/h[12]>/gs;
const SERIF = /^(isle|musicbox)\//;
const HAN = /[\u4e00-\u9fff]/gu;

export const missingGlyphs = (path: string, html: string) => {
  const known = new Set(SERIF.test(path) ? charset.serif : charset.site + charset.voxpool + charset.articles);
  const titles = [...html.matchAll(TITLE)].map(([, title]) => title!.replace(/<[^>]+>/g, "")).join("");
  return [...new Set(titles.match(HAN))].filter((character) => !known.has(character));
};

export const fontCoverage = (): AstroIntegration => ({
  name: "font-coverage",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const root = fileURLToPath(dir);
      for await (const path of glob("**/*.html", { cwd: root })) {
        const missing = missingGlyphs(path, await readFile(`${root}${path}`, "utf8"));
        if (missing.length)
          logger.warn(`${path} 的标题字体缺少「${missing.join("")}」，请运行 scripts/subset-fonts.py`);
      }
    },
  },
});
