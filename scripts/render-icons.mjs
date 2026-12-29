import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const SIZE = 1024;
const icon = await sharp(`${root}icon.svg`).resize(SIZE).png().toBuffer();
const mask = (shape) => Buffer.from(`<svg width="${SIZE}" height="${SIZE}">${shape}</svg>`);
const rounded = await sharp(icon)
  .composite([{ input: mask(`<rect width="${SIZE}" height="${SIZE}" rx="230" />`), blend: "dest-in" }])
  .png()
  .toBuffer();

const outputs = [
  ["favicon-32.png", 32, rounded],
  ["icon-192.png", 192, rounded],
  ["icon-512.png", 512, rounded],
  ["apple-touch-icon.png", 180, icon],
  ["icon-maskable-512.png", 512, icon],
];
await Promise.all(
  outputs.map(([name, size, source]) =>
    sharp(source)
      .resize(size)
      .png({ palette: size > 32, quality: 95, effort: 10 })
      .toFile(`${root}${name}`),
  ),
);
