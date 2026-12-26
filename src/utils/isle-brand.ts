import { getEntry } from "astro:content";
import { isle } from "./work-routes";

const project = await getEntry("entries", isle.id);
if (!project?.data.updatedAt || !project.data.website) throw new Error("美丽岛条目缺少更新日期或游戏地址");

export const { title: isleName, description: isleDescription, website: islePlayUrl, updatedAt } = project.data;

const bvid = "BV1H3S4zWE8e";

export const isleFilm = {
  title: "我把英语口语做成了游戏，连找工作都得跟 NPC 面试",
  length: "02:01",
  spoken: "2 分 1 秒",
  iso: "PT121S",
  href: `https://www.bilibili.com/video/${bvid}/`,
  player: `https://player.bilibili.com/player.html?bvid=${bvid}&p=1&high_quality=1&danmaku=0&autoplay=1`,
} as const;
