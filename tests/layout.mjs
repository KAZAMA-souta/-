import { page, wait, click, shot, browser } from "./open.mjs";
try {
  await shot("home");
  await click("hero");
  await shot("hero");
  await click("home");
  await click("map");
  await shot("map");
  await click("m1");
  await click("launch");
  await wait(1500);
  await shot("train");
  console.log(
    await page.evaluate(() => [
      debugGame().page,
      document.pointerLockElement?.tagName,
      debugGame().g.clock,
    ]),
  );
  await page.evaluate(() => debugGame().show("pause"));
  await click("home");
  await click("map");
  await click("m0");
  await click("launch");
  await wait(1600);
  await shot("arena");
  console.log(
    await page.evaluate(() => [debugGame().page, debugGame().g.clock]),
  );
} finally {
  await browser.close();
}
