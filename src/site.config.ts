export const site = {
  name: "烧风",
  alias: "HK-SHAO",
  title: "烧风 · HK-SHAO",
  description: "烧风（HK-SHAO）的作品与技术文章。搭一座体素泳池，给音乐盒上弦，或去美丽岛练英语。",
  url: "https://shao.fun",
  author: "HK-SHAO",
  language: "zh-CN",
  analytics: "G-BV3YSXZYJX",
  icp: "粤ICP备2026221715号",
  themeColor: {
    light: "#d5e8e7",
    dark: "#061319",
  },
  profiles: {
    github: "https://github.com/HK-SHAO",
    bilibili: "https://space.bilibili.com/24046148",
    xiaohongshu: "https://www.xiaohongshu.com/user/profile/5f513e510000000001002d76",
  },
} as const;

export type Contact = { id: "bilibili" | "xiaohongshu" | "douyin" | "qq" | "github"; label: string } & (
  | { href: string }
  | { copy: string; copied: string }
);

export const contactsFor = (locale: "zh" | "en"): Contact[] => [
  { id: "bilibili", label: "Bilibili", href: site.profiles.bilibili },
  { id: "xiaohongshu", label: locale === "en" ? "RedNote" : "小红书", href: site.profiles.xiaohongshu },
  {
    id: "douyin",
    label: locale === "en" ? "Douyin" : "抖音",
    copy: "22836750253",
    copied: locale === "en" ? "ID copied. Search for it in Douyin." : "抖音号已复制，去抖音搜索就能找到我",
  },
  {
    id: "qq",
    label: "QQ",
    copy: "2063597709",
    copied: locale === "en" ? "ID copied. Search for it in QQ." : "QQ 号已复制，去 QQ 搜索就能找到我",
  },
  { id: "github", label: "GitHub", href: site.profiles.github },
];

export const navigation = [
  { href: "/works/", label: "作品" },
  { href: "/blog/", label: "文章" },
  { href: "/about/", label: "关于" },
] as const;

export const comments = {
  repo: "HK-SHAO/HK-SHAO.github.io",
  repoId: "MDEwOlJlcG9zaXRvcnkxNjczMTgzNDc=",
  category: "General",
  categoryId: "DIC_kwDOCfkTS84CR31L",
} as const;
