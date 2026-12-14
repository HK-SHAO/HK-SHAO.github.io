import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "../business-card/node_modules/playwright/index.mjs";

const assets = new URL("../../src/assets/voxpool/", import.meta.url);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 600, height: 960 }, deviceScaleFactor: 3 });
  await page.goto(new URL("index.html", import.meta.url).href);
  await page.evaluate(() => document.fonts.ready);
  const input = await page.locator(".artboard").screenshot();
  execFileSync("cwebp", ["-quiet", "-q", "94", "-o", fileURLToPath(new URL("poster.webp", assets)), "--", "-"], {
    input,
  });
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(`
    <style>
      body { margin: 0; background: linear-gradient(90deg, transparent 34%, #011e58a6), url("${new URL("hero.webp", assets)}") center / cover; }
      main { position: absolute; top: 35%; right: 6%; width: 43%; display: grid; gap: 2rem; justify-items: end; }
      img { width: 100%; filter: brightness(0) invert(1); }
      img + img { width: 51%; }
    </style>
    <main><img src="../../public/voxpool/wordmark.svg"><img src="title-zh.svg"></main>`);
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await page.screenshot({ path: fileURLToPath(new URL("share.jpg", assets)), scale: "css", quality: 94 });
} finally {
  await browser.close();
}
