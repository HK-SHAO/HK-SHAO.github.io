import { copy, type Locale } from "../components/voxpool/i18n";
import { voxpoolWeb } from "../components/voxpool/project";
import { site } from "../site.config";
import { voxpool } from "../utils/work-routes";
import type { Brand } from "./brand";

export const voxpoolVideo = "BV1bqC9zfEKC";
export const voxpoolHomes = { zh: voxpool.home, en: voxpool.homeEn };
export const voxpoolLinks = {
  home: voxpool.home,
  paper: voxpool.paper,
  video: `https://www.bilibili.com/video/${voxpoolVideo}/`,
  web: voxpoolWeb,
  toy: "https://www.bilibili.com/toy/voxpool/index.html",
  shadertoy: "https://github.com/HK-SHAO/VOXPOOL",
  support: "https://afdian.com/a/shaofun",
  email: "mailto:m@shao.fun",
  qqGroup: "1109927352",
} as const;

export function voxpoolBrand(locale: Locale, paper = false): Brand {
  const t = copy[locale];
  const other = locale === "zh" ? "en" : "zh";
  const note = locale === "en" ? "ZH" : undefined;
  return {
    id: "voxpool",
    lang: t.lang,
    ogLocale: t.ogLocale,
    siteName: t.name,
    name: t.name,
    home: voxpoolHomes[locale],
    homeLabel: t.name,
    skip: t.skip,
    marks: [{ src: "/voxpool/mark.svg", width: 32, height: 32 }],
    wordmark: t.brand,
    icon: { href: "/voxpool/mark.svg", type: "image/svg+xml" },
    appTitle: t.author,
    themeColor: site.themeColor,
    nav: paper
      ? [{ href: voxpoolLinks.web, label: t.hero.launch, icon: "external" }]
      : [
          { href: voxpoolLinks.paper, label: t.paper, hreflang: copy.zh.lang, ...(note && { note }) },
          {
            href: voxpoolHomes[other],
            label: copy[other].language,
            lang: copy[other].lang,
            hreflang: copy[other].lang,
            icon: "globe",
          },
        ],
    footer: {
      note: "VOXPOOL © 2026 HK-SHAO",
      links: [{ href: "/", label: `${t.author} · shao.fun`, hreflang: site.language }],
    },
  };
}
