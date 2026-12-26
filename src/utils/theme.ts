import { readFile } from "node:fs/promises";
import type { AstroIntegration } from "astro";
import { site } from "../site.config";

export const theme = (): AstroIntegration => ({
  name: "theme",
  hooks: {
    "astro:config:setup": async () => {
      const css = await readFile(new URL("../styles/tokens.css", import.meta.url), "utf8");
      const paper = /--paper:\s*color-mix\(in oklab, (\S+) var\(--dark\), (\S+)\)/.exec(css);
      if (!paper) throw new Error("--paper 须为 color-mix(in oklab, 深 var(--dark), 浅)");
      const [, dark, light] = paper;
      if (site.themeColor.light !== light || site.themeColor.dark !== dark) {
        throw new Error(`themeColor 须与 --paper 一致（${light} / ${dark}）`);
      }
    },
  },
});
