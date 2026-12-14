import { browser, page, click, shot, wait, errors } from "./open.mjs";
import assert from "node:assert/strict";
try {
  await click("hero");
  for (let i = 0; i < 5; i++) {
    await click("h" + i);
    await page.waitForSelector(".bigface canvas");
    await wait(380);
    let a = page.locator(".bigface");
    await a.screenshot({ path: "test-results/h" + i + ".jpg", quality: 94 });
    if (i === 0) {
      await a.hover();
      await page.mouse.wheel(0, -600);
      await shot("zoom");
    }
  }
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
