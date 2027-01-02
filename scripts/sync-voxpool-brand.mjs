import { copyFile, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const [source] = process.argv.slice(2);
if (!source) throw new Error("用法：vp node scripts/sync-voxpool-brand.mjs /path/to/voxpool");

const root = fileURLToPath(new URL("..", import.meta.url));
const assets = join(root, "src/assets/voxpool");
const published = join(root, "public/voxpool");
const sync = (file, target) => copyFile(resolve(source, file), target);

await Promise.all([
  sync("docs/icon.svg", join(published, "mark.svg")),
  sync("docs/logo.svg", join(published, "wordmark.svg")),
  sync("public/favicon.svg", join(published, "favicon.svg")),
  sync("public/apple-touch-icon.png", join(published, "apple-touch-icon.png")),
  sync("design/posters/dive.vpool", join(published, "dive.vpool")),
  ...["home-logo.css", "home-logo-pool.svg", "home-logo-name.svg", "home-logo-tail.svg", "home-logo-ring.svg"].map(
    (name) => sync(`src/ui/${name}`, join(assets, name)),
  ),
]);

const WIDTH = 1200;
const LOGO = 516;
const logo = await sharp(await readFile(resolve(source, "docs/logo-dark.svg")), { density: 400 })
  .resize({ width: LOGO })
  .png()
  .toBuffer({ resolveWithObject: true });
const shade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="630"><linearGradient id="g"><stop offset=".4" stop-color="#012156" stop-opacity="0"/><stop offset="1" stop-color="#011a4f" stop-opacity=".7"/></linearGradient><path fill="url(#g)" d="M0 0h${WIDTH}v630H0z"/></svg>`,
);
await sharp(join(assets, "hero.webp"))
  .resize(WIDTH, 630, { fit: "cover" })
  .composite([
    { input: shade },
    { input: logo.data, left: WIDTH - LOGO - 72, top: Math.round((630 - logo.info.height) / 2) },
  ])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(join(assets, "share.jpg"));
