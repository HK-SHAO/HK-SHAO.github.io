import { navigation, site } from "../site.config";
import type { Brand } from "./brand";

export const siteBrand: Brand = {
  id: "site",
  lang: site.language,
  ogLocale: "zh_CN",
  siteName: site.name,
  name: "主导航",
  home: "/",
  homeLabel: "烧风，首页",
  skip: "跳至正文",
  marks: [{ src: "/icon.svg", width: 36, height: 36, round: true }],
  icon: { href: "/favicon-32.png", type: "image/png", sizes: "32x32" },
  themeColor: site.themeColor,
  nav: [...navigation],
  footer: {
    links: [
      { href: "/links/", label: "友链" },
      { href: "/privacy/", label: "隐私" },
      { href: "/license/", label: "版权" },
      { href: "/rss.xml", label: "RSS" },
    ],
  },
};
