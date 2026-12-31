import { expect, test } from "vite-plus/test";
import { fileURLToPath } from "node:url";
import { entryIdFromPath, lastmodFor, unlistedPaths } from "./entries-meta";

test("嵌套 index 的 id 不含 /index", () => {
  const file = fileURLToPath(new URL("../content/entries/taichi-ray-tracing/index.mdx", import.meta.url));
  expect(entryIdFromPath(file)).toBe("taichi-ray-tracing");
});

test("sitemap lastmod 能命中嵌套条目", () => {
  const date = lastmodFor("https://shao.fun/blog/taichi-ray-tracing/");
  expect(date).toBeInstanceOf(Date);
});

test("独立页 lastmod 用文件名而不是 blog 前缀", () => {
  const date = lastmodFor("https://shao.fun/about/");
  expect(date).toBeInstanceOf(Date);
});

test("unlisted 路径带正确前缀", () => {
  const paths = unlistedPaths();
  expect(paths).toContain("/blog/static-blog-architecture/");
  expect(paths).not.toContain("/works/static-blog-architecture/");
});

test("VOXPOOL 中英文落地页沿用同一作品更新日期", () => {
  expect(lastmodFor("https://shao.fun/voxpool/en/")).toEqual(lastmodFor("https://shao.fun/voxpool/"));
});

test.each([
  ["meri-isle", "isle"],
  ["poolrooms", "voxpool"],
])("%s 的介绍页和白皮书沿用作品更新日期", (id, path) => {
  const date = lastmodFor(`https://shao.fun/works/${id}/`);
  expect(date).toBeInstanceOf(Date);
  expect(lastmodFor(`https://shao.fun/${path}/`)).toEqual(date);
  expect(lastmodFor(`https://shao.fun/${path}/whitepaper/`)).toEqual(date);
});

test("音乐盒说明页和项目页共用更新时间", () => {
  const date = lastmodFor("https://shao.fun/musicbox/");
  expect(date).toBeInstanceOf(Date);
  expect(lastmodFor("https://shao.fun/musicbox/notes/")).toEqual(date);
});

test("模板不会进入公开列表", () => {
  expect(unlistedPaths()).toContain("/blog/_template/");
});
