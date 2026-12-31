import { parseFrontmatter } from "@astrojs/markdown-remark";
import { globSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { isle, musicbox, voxpool, workPath } from "./work-routes";
import { normalizeTags, PAGE_TAG, WORK_TAG } from "./tags";

const ROOT = fileURLToPath(new URL("../content/entries", import.meta.url));

export const entryIdFromPath = (file: string) =>
  relative(ROOT, file)
    .split(sep)
    .join("/")
    .replace(/\.mdx?$/, "")
    .replace(/\/index$/, "");

const projectPages = new Map([
  [workPath(voxpool.id), [voxpool.home, voxpool.homeEn, voxpool.paper]],
  [workPath(isle.id), [isle.home, isle.paper]],
  [workPath(musicbox.id), [musicbox.home, musicbox.notes]],
]);

const entries = new Map<string, { listed: boolean; modified?: Date }>();

for (const file of globSync("**/*.{md,mdx}", { cwd: ROOT })) {
  const path = join(ROOT, file);
  const id = entryIdFromPath(path);
  const { frontmatter } = parseFrontmatter(readFileSync(path, "utf8"));
  const tags = normalizeTags(frontmatter.tags ?? []);
  const route = tags.includes(WORK_TAG) ? workPath(id) : tags.includes(PAGE_TAG) ? `/${id}/` : `/blog/${id}/`;
  const date = frontmatter.updatedAt ?? frontmatter.publishedAt;
  const meta = {
    listed: (frontmatter.visibility ?? "public") === "public",
    ...(date && { modified: new Date(date) }),
  };
  entries.set(route, meta);
  for (const url of projectPages.get(route) ?? []) entries.set(url, meta);
}

export const unlistedPaths = () => [...entries].filter(([, entry]) => !entry.listed).map(([path]) => path);
export const lastmodFor = (url: string) => entries.get(new URL(url).pathname)?.modified;
