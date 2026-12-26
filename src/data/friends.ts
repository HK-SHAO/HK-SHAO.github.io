import type { ImageMetadata } from "astro";
import ffff from "../assets/friends/0xffff.webp";
import chi from "../assets/friends/chi.webp";
import cigar666 from "../assets/friends/cigar666.webp";
import flwfdd from "../assets/friends/flwfdd.webp";
import gztime from "../assets/friends/gztime.webp";
import matheart from "../assets/friends/matheart.webp";
import tonycrane from "../assets/friends/tonycrane.webp";
import widcardw from "../assets/friends/widcardw.webp";
import socoding from "../assets/friends/socoding.svg";

export type Friend = {
  name: string;
  href: string;
  avatar: ImageMetadata;
};

export const friends: Friend[] = [
  { name: "鹤翔万里", href: "https://tonycrane.cc/", avatar: tonycrane },
  { name: "GZTime", href: "https://gztime.cc/", avatar: gztime },
  { name: "Matheart", href: "https://matheart.github.io/", avatar: matheart },
  { name: "Cigar666", href: "https://cigar666.github.io/", avatar: cigar666 },
  { name: "widcardw", href: "https://www.widcard.win/", avatar: widcardw },
  { name: "范滇东", href: "https://flwfdd.xyz/", avatar: flwfdd },
  { name: "chi", href: "https://patricia-chi.github.io/", avatar: chi },
];

export const communities: Friend[] = [
  { name: "SoCoding", href: "https://socoding.cn/", avatar: socoding },
  { name: "0xFFFF", href: "https://0xffff.one/", avatar: ffff },
];
