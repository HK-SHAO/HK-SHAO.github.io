import { expect, test } from "vite-plus/test";
import { missingGlyphs } from "./font-coverage";

test("reports title characters the subset lacks", () => {
  expect(missingGlyphs("works/index.html", "<h1>作品</h1><p>龘</p>")).toEqual([]);
  expect(missingGlyphs("works/index.html", '<h2 id="a"><a>作</a>龘</h2>')).toEqual(["龘"]);
});
