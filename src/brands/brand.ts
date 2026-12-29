import type { ImageMetadata } from "astro";

export interface BrandLink {
  href: string;
  label: string;
  lang?: string;
  hreflang?: string;
  note?: string;
  icon?: "globe" | "external";
  minor?: boolean;
}

export interface Brand {
  id: "site" | "voxpool" | "isle" | "musicbox";
  lang: string;
  ogLocale: string;
  siteName: string;
  name: string;
  home: string;
  homeLabel: string;
  skip: string;
  marks: { src: ImageMetadata | string; width: number; height: number; round?: boolean }[];
  wordmark?: string;
  icon: { href: string; type: string; sizes?: string };
  appTitle?: string;
  themeColor: { light: string; dark: string } | string;
  nav: BrandLink[];
  footer: { note?: string; links: BrandLink[] };
}

export const followsTheme = ({ themeColor }: Brand) => typeof themeColor !== "string";
