import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 4199 } });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (let url of [
    pathToFileURL("ZERO-PROTOCOL.html").href,
    server.resolvedUrls.local[0],
  ]) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    let errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e.message);
    });
    p.on("console", (m) => {
      if (m.type() === "error") {
        console.error(m.text().slice(0, 130));
        errors.push(m.text());
      }
    });
    await p.goto(url);
    await p.waitForSelector(".home");
    assert.equal(await p.evaluate(() => typeof window.debugGame), "undefined");
    for (let id of ["map", "m1", "launch"])
      await p.click('[data-id="' + id + '"]');
    await p.waitForSelector(".reticle");
    await p.mouse.down();
    await p.waitForTimeout(720);
    await p.mouse.up();
    await p.waitForSelector(".feed:not(:empty)");
    console.log(
      url.startsWith("file") ? "local html" : "dist",
      "kills",
      await p.locator(".feed").textContent(),
      errors.length,
    );
    assert.equal(errors.length, 0);
    await p.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
