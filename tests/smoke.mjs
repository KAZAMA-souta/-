import { browser, page, errors, shot, click, wait } from "./open.mjs";
import { checks } from "./checks.mjs";
import assert from "node:assert/strict";
const state = () =>
  page.evaluate(() => {
    let { g, page, ads, camera } = window.debugGame(),
      u = g.me;
    return {
      page,
      gun: u.gun,
      ammo: u.ammo[u.gun],
      x: u.pos.x,
      y: u.pos.y,
      z: u.pos.z,
      yaw: u.yaw,
      fov: camera.fov,
      low: u.low,
      ads,
      kills: u.kills,
      cash: u.cash,
      cd: u.cd,
      locked: !!document.pointerLockElement,
      units: g.units.length,
      time: g.clock,
    };
  });
const key = (x) => page.keyboard.press(x);
const play = async () => {
  await page.waitForSelector("#radar");
  await wait(370);
};
try {
  console.log(await page.evaluate(checks));
  await click("settings");
  await click("home");
  await click("hero");
  for (let i = 0; i < 5; i++) {
    await click("h" + i);
    assert.equal(await page.locator(".skill").count(), 4);
  }
  await click("h0");
  await click("home");
  await click("map");
  await click("m1");
  await click("launch");
  await play();
  console.log("start", await state());
  await page.mouse.down();
  await wait(620);
  await page.mouse.up();
  assert.ok((await state()).kills > 0);
  await key("r");
  await wait(2400);
  assert.equal((await state()).ammo, 30);
  await page.mouse.down({ button: "right" });
  await wait(180);
  assert.ok((await state()).fov < 60);
  await page.mouse.up({ button: "right" });
  await page.mouse.move(800, 350);
  await wait(200);
  let yaw = (await state()).yaw;
  console.log("mouse yaw", yaw);
  assert.notEqual(yaw, 0);
  await page.keyboard.down("w");
  await wait(460);
  await page.keyboard.up("w");
  assert.ok((await state()).z < 18.7);
  await key("Space");
  await wait(200);
  assert.ok((await state()).y > 0);
  await page.keyboard.down("Control");
  await wait(150);
  assert.ok((await state()).low);
  await page.keyboard.up("Control");
  for (let k of ["1", "2", "3", "4", "5", "6"]) {
    await key(k);
    assert.equal((await state()).gun, Number(k) - 1);
  }
  for (let k of "cqex") await key(k);
  assert.ok((await state()).cd.every((t) => t > 0));
  await page.keyboard.down("Tab");
  await page.waitForSelector(".board");
  await page.keyboard.up("Tab");
  await key("Escape");
  await page.waitForSelector(".pause", { timeout: 2000 });
  await click("resume");
  await play();
  await key("Escape");
  await click("home");
  await click("map");
  await click("m0");
  await click("launch");
  await play();
  assert.equal((await state()).units, 10);
  await key("b");
  await shot("shop");
  await click("w3");
  await play();
  assert.equal((await state()).cash, 400);
  let perf = await page.evaluate(async () => {
    let times = [],
      last = performance.now(),
      start = last;
    while (last - start < 2650) {
      await new Promise((r) => requestAnimationFrame(r));
      let now = performance.now();
      times.push(now - last);
      last = now;
    }
    return {
      fps: Math.round((times.length * 1000) / (last - start)),
      frames: times.length,
      maxFrame: Math.round(Math.max(...times)),
      gpu: document
        .querySelector("canvas")
        .getContext("webgl2")
        .getParameter(7937),
    };
  });
  console.log(perf);
  for (let i = 0; i < 3; i++) {
    let summary = await page.evaluate(() => {
      let { g } = debugGame();
      for (let n = 0; n < 5000 && g.winner < 0; n++) g.step(1 / 60);
      return [g.winner, g.reason, g.scores, g.clock];
    });
    console.log(summary);
    await page.waitForSelector(".result");
    await shot("result");
    if (summary[2].includes(2)) break;
    await click("next");
    await play();
  }
  assert.equal(errors.length, 0);
  console.log("PASS");
} finally {
  await browser.close();
}
