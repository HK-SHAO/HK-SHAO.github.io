import street from "../assets/isle/street.webp";
import comb from "../assets/musicbox/comb.webp";
import light from "../assets/voxpool/maps/oculus.webp";
import { isle, musicbox, voxpool } from "../utils/work-routes";

export const musicboxNotes = {
  title: "音乐盒的机芯与声音",
  description: "滚筒转一圈，怎样让 77 根钢制梳齿按时发声？",
  publishedAt: new Date("2026-12-02"),
  thumbnail: comb,
  href: musicbox.notes,
};

export const islePaper = {
  title: "美丽岛的运行原理",
  description: "从用英语点两杯咖啡开始，看岛民怎样报价、收款、记住一次对话。",
  publishedAt: new Date("2026-11-26"),
  thumbnail: street,
  href: isle.paper,
};

export const voxpoolPaper = {
  title: "VOXPOOL 技术白皮书",
  description: "在池边砌一道墙，VOXPOOL 怎样更新光照、碰撞、回声和存档？",
  publishedAt: new Date("2026-11-04"),
  thumbnail: light,
  href: voxpool.paper,
};
