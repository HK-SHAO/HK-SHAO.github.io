import { writeFile } from "node:fs/promises";
import { chromium } from "../../business-card/node_modules/playwright/index.mjs";

const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu"] });
try {
  const page = await browser.newPage();
  page.on("pageerror", console.error);
  await page.goto("http://127.0.0.1:40619/.local/tests/voxpool-poster/");
  await page.waitForFunction(() => typeof window.capturePoster === "function");
  const png = await page.evaluate(() => window.capturePoster());
  await writeFile(
    process.argv[2] ?? new URL("../scene.png", import.meta.url),
    Buffer.from(png.split(",")[1], "base64"),
  );
} finally {
  await browser.close();
}
