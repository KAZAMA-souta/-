import { createServer } from "vite";
const local = process.env.URL
  ? null
  : await createServer({ server: { host: "127.0.0.1", port: 5187 } });
await local?.listen();
import { chromium } from "playwright";
export const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
browser.on("disconnected", () => local?.close());
export const page = await browser.newPage({
  viewport: { width: 1366, height: 768 },
});
export const errors = [];
page.on("pageerror", (e) => {
  console.log(e);
  errors.push(String(e));
});
page.on("console", (e) => {
  if (e.type() === "error") {
    console.log(e.text());
    errors.push(e.text());
  }
});
export const wait = (x) => page.waitForTimeout(x),
  click = (x) => page.click('[data-id="' + x + '"]'),
  shot = async (n) => {
    await wait(450);
    await page.screenshot({ path: "test-results/" + n + ".jpg", quality: 84 });
  };
await page.goto(process.env.URL || local.resolvedUrls.local[0]);
await page.waitForSelector(".home", { timeout: 12000 });
