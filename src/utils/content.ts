import { getCollection, type CollectionEntry } from "astro:content";
import { islePaper, musicboxNotes, voxpoolPaper } from "../data/articles";
import { PAGE_TAG, WORK_TAG } from "./tags";
import { featuredWorks, workHref, workPath, workRedirects } from "./work-routes";

type Entry = CollectionEntry<"entries">;

const byDate = (left: Entry, right: Entry) =>
  (right.data.publishedAt?.valueOf() ?? 0) - (left.data.publishedAt?.valueOf() ?? 0);

const byWorkDate = (left: Entry, right: Entry) =>
  ((right.data.updatedAt ?? right.data.publishedAt)?.valueOf() ?? 0) -
  ((left.data.updatedAt ?? left.data.publishedAt)?.valueOf() ?? 0);

const isPost = ({ data }: Entry) => !data.tags.includes(WORK_TAG) && !data.tags.includes(PAGE_TAG);
const isWork = ({ data }: Entry) => data.tags.includes(WORK_TAG);

async function getEntries() {
  return (await getCollection("entries", ({ data }) => data.visibility !== "excluded")).sort(byDate);
}

async function getListedEntries() {
  return (await getEntries()).filter(({ data }) => data.visibility === "public");
}

export async function getPostRoutes() {
  return (await getEntries()).filter(isPost);
}

export async function getWorkRoutes() {
  return (await getEntries()).filter((entry) => isWork(entry) && !Object.hasOwn(workRedirects, workPath(entry.id)));
}

export async function getPosts() {
  const articles = (await getListedEntries()).filter(isPost).map(({ id, data }) => {
    if (!data.publishedAt) throw new Error(`${id} 缺少发布日期`);
    return {
      href: `/blog/${id}/`,
      title: data.title,
      description: data.description,
      publishedAt: data.publishedAt,
      thumbnail: data.thumbnail ?? data.cover,
    };
  });
  return [...articles, musicboxNotes, islePaper, voxpoolPaper].sort((a, b) => +b.publishedAt - +a.publishedAt);
}

export async function getWorks() {
  return (await getListedEntries()).filter(isWork).sort(byWorkDate);
}

export function workSummary({ id, data }: Entry) {
  return { href: workHref(id), title: data.title, description: data.description, publishedAt: data.publishedAt };
}

export function getFeatured(works: Entry[]) {
  return featuredWorks.map((id) => {
    const work = works.find((entry) => entry.id === id);
    if (!work) throw new Error(`精选作品缺失或未公开：${id}`);
    return work;
  });
}
