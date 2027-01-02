import { expect, test } from "vite-plus/test";
import { paper } from "./voxpool-paper";

test("白皮书每段都有出处，且至少引用 100 条不同的文献", () => {
  const urls = new Set<string>();
  for (const { paragraphs } of paper) {
    for (const { text, references } of paragraphs) {
      expect(references.length, text).toBeGreaterThan(0);
      for (const [title, source, href] of references) {
        const url = new URL(href);
        expect(url.protocol, title).toBe("https:");
        expect(source.trim(), title).not.toBe("");
        expect(urls.has(url.href), title).toBe(false);
        urls.add(url.href);
      }
    }
  }
  expect(urls.size).toBeGreaterThanOrEqual(100);
});
