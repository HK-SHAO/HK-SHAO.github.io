import { readFile } from "node:fs/promises";
import { expect, test } from "vite-plus/test";
import { site } from "../site.config";

test("browser theme colours match the page ground", async () => {
  const tokens = await readFile(new URL("./tokens.css", import.meta.url), "utf8");
  expect(tokens).toContain(`--ground: light-dark(${site.themeColor.light}, ${site.themeColor.dark});`);
});
