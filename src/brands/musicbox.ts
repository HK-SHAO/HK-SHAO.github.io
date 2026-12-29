import { getImage } from "astro:assets";
import hero from "../assets/musicbox/hero.webp";
import mark from "../assets/musicbox/mark.svg?url";
import { musicbox, voxpool } from "../utils/work-routes";
import type { Brand } from "./brand";

export const musicboxLinks = {
  home: musicbox.home,
  notes: `${musicbox.home}notes/`,
  toy: "https://www.bilibili.com/toy/mb/index.html",
  scoreCredits: "/musicbox/credits.txt",
  web: import.meta.env.PUBLIC_MUSICBOX_WEB_READY === "false" ? undefined : "https://musicbox.shao.fun/",
} as const;

const cover = await getImage({ src: hero, width: 1200, height: 630, fit: "cover", format: "jpeg" });

export const musicboxSocial = {
  src: cover.src,
  width: 1200,
  height: 630,
  alt: "打开的深红木盒，盖内是曲目卡，玻璃罩下露出黄铜滚筒。",
} as const;

export const musicboxBrand: Brand = {
  id: "musicbox",
  lang: "zh-CN",
  ogLocale: "zh_CN",
  siteName: "音乐盒",
  name: "音乐盒",
  home: musicboxLinks.home,
  homeLabel: "音乐盒",
  skip: "跳到正文",
  marks: [{ src: mark, width: 32, height: 32 }],
  wordmark: "音乐盒",
  icon: { href: mark, type: "image/svg+xml" },
  themeColor: "#0b0604",
  nav: [
    { href: `${musicboxLinks.home}#listen`, label: "试听", minor: true },
    { href: `${musicboxLinks.home}#controls`, label: "操作", minor: true },
    { href: musicboxLinks.notes, label: "机芯与声音" },
    { href: "/", label: "shao.fun" },
  ],
  footer: {
    links: [
      { href: "/", label: "烧风 shao.fun" },
      { href: voxpool.home, label: "体素池核 VOXPOOL" },
    ],
  },
};
