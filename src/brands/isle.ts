import { getEntry } from "astro:content";
import favicon from "../assets/isle/favicon.png";
import lighthouse from "../assets/isle/lighthouse.svg";
import wordmark from "../assets/isle/title-en.svg";
import { isle } from "../utils/work-routes";
import type { Brand } from "./brand";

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

export const isleBrand = (paper = false): Brand => ({
  id: "isle",
  lang: "zh-CN",
  ogLocale: "zh_CN",
  siteName: isleName,
  name: "美丽岛",
  home: isle.home,
  homeLabel: `${isleName} 首页`,
  skip: "跳到正文",
  marks: [
    { src: lighthouse.src, width: 27, height: 32 },
    { src: wordmark.src, width: 97, height: 18 },
  ],
  icon: { href: favicon.src, type: "image/png" },
  themeColor: "#f0e4c8",
  nav: [
    { href: `${isle.home}#life`, label: "岛上生活", minor: true },
    { href: `${isle.home}#guide`, label: "游玩指南" },
    paper ? { href: islePlayUrl, label: "去 B 站登岛", icon: "external" } : { href: isle.paper, label: "技术白皮书" },
  ],
  footer: {
    links: [
      { href: "/", label: "烧风 shao.fun" },
      paper ? { href: isle.home, label: "返回美丽岛" } : { href: isle.paper, label: "技术白皮书" },
    ],
  },
});
