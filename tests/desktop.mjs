import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdirSync } from "node:fs";
import { createServer } from "node:net";
import assert from "node:assert/strict";
mkdirSync("test-results", { recursive: true });
let srv = createServer();
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
let port = srv.address().port;
await new Promise((r) => srv.close(r));
const exe = resolve(process.argv[2] || ".desktop-build/ZeroProtocol.exe");
const proc = spawn(exe, [], {
  windowsHide: true,
  env: {
    ...process.env,
    WEBVIEW2_USER_DATA_FOLDER: resolve("test-results/profile"),
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=" + port,
  },
});
let browser, p;
try {
  let url = "http://127.0.0.1:" + port;
  for (let j = 0; j < 120; j++) {
    if (proc.exitCode !== null) throw Error("exited " + proc.exitCode);
    try {
      if ((await fetch(url + "/json/version")).ok) break;
    } catch {}
    await sleep(100);
  }
  browser = await chromium.connectOverCDP(url, { timeout: 4000 });
  for (let j = 0; j < 50; j++) {
    p = browser
      .contexts()[0]
      ?.pages()
      .find((p) => p.url().includes("zero-protocol.invalid"));
    if (p) break;
    await sleep(160);
  }
  if (!p) throw Error("No game document");
  p.setDefaultTimeout(6500);
  let errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  let click = (x) => p.click('[data-id="' + x + '"]');
  await p.waitForSelector(".home");
  await sleep(850);
  console.log(
    "native home",
    await p.title(),
    await p.evaluate(() => [innerWidth, innerHeight, typeof window.debugGame]),
  );
  await p.screenshot({ path: "test-results/desktop.jpg" });
  await click("fullscreen");
  await sleep(500);
  console.log("fullscreen", await p.evaluate(() => [innerWidth, innerHeight]));
  await p.keyboard.press("F11");
  await sleep(400);
  console.log("restored", await p.evaluate(() => [innerWidth, innerHeight]));
  await click("hero");
  await p.waitForSelector(".bigface canvas");
  await click("h4");
  await sleep(500);
  await p.screenshot({ path: "test-results/native-hero.jpg" });
  await click("home");
  await click("map");
  await click("m1");
  await click("launch");
  await p.waitForSelector(".reticle");
  await sleep(600);
  await p.mouse.down();
  await sleep(820);
  await p.mouse.up();
  await p.waitForSelector(".feed:not(:empty)");
  console.log(
    "native kill",
    await p.locator(".feed").textContent(),
    "locked",
    await p.evaluate(() => !!document.pointerLockElement),
  );
  await p.screenshot({ path: "test-results/native-game.jpg" });
  await p.keyboard.press("Escape");
  await p.waitForSelector(".pause");
  await click("home");
  await click("map");
  await click("m0");
  await click("launch");
  await p.waitForSelector(".reticle");
  await sleep(2100);
  await p.screenshot({ path: "test-results/native-match.jpg" });
  console.log(
    "AI",
    await p.locator(".objective").textContent(),
    "errors",
    errors,
  );
  await p.keyboard.press("Escape");
  await click("home");
  await click("quit").catch(() => {});
  await sleep(1200);
  console.log("exit", proc.exitCode);
  assert.equal(proc.exitCode, 0);
  assert.equal(errors.length, 0);
} catch (e) {
  if (p && !p.isClosed()) {
    console.log(
      await p.evaluate(() => [
        location.href,
        document.body.innerText.slice(0, 240),
      ]),
    );
    await p
      .screenshot({ path: "test-results/native-error.jpg" })
      .catch(() => {});
  }
  throw e;
} finally {
  if (browser) await browser.close().catch(() => {});
  if (proc.exitCode === null) proc.kill();
}
