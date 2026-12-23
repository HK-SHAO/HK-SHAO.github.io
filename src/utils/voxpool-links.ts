import { voxpoolWeb } from "./voxpool-brand";
import { voxpool } from "./work-routes";

export const voxpoolVideo = "BV1bqC9zfEKC";
export const voxpoolLinks = {
  home: voxpool.home,
  paper: voxpool.paper,
  guide: "/blog/voxpool/",
  video: `https://www.bilibili.com/video/${voxpoolVideo}/`,
  web: voxpoolWeb,
  toy: "https://www.bilibili.com/toy/voxpool/index.html",
  shadertoy: "https://github.com/HK-SHAO/VOXPOOL",
  creator: "https://space.bilibili.com/24046148",
  support: "https://afdian.com/a/shaofun",
  email: "mailto:m@shao.fun",
  qqGroup: "1109927352",
} as const;
