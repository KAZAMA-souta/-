import { browser, page, click, shot, wait, errors } from "./open.mjs";
import assert from "node:assert/strict";
try {
  for (let a of ["map", "m1", "launch"]) await click(a);
  await page.waitForSelector(".reticle");
  await shot("range2");
  for (let [kind, n] of [
    ["crate", 24],
    ["glass", 30],
  ]) {
    const data = await page.evaluate((kind) => {
      let { g } = debugGame(),
        u = g.me,
        b = g.blocks.find((o) => o.type === kind && o.b.min.x > 0);
      let p = b.b.getCenter(u.pos.clone());
      u.pos.x = p.x;
      u.pos.z = p.z + 4;
      u.pitch = 0;
      u.yaw = 0;
      let occupied = g.blocked(p.clone().setY(0), 1.8);
      u.delay = 0;
      g.fire(u, true);
      let dent = b.hp > 0 && b.hp < b.max;
      for (let j = 0; j < 5 && b.hp; j++) {
        u.delay = 0;
        g.fire(u, true);
      }
      let x = debugPhysics(),
        count = x.shards.length;
      return [
        occupied,
        dent,
        !g.blocked(p.clone().setY(0), 1.8),
        count,
        x.shards.at(-1).b.position.y,
      ];
    }, kind);
    console.log(kind, data);
    assert.deepEqual(data.slice(0, 4), [true, true, true, n]);
    await wait(170);
    await page.screenshot({
      path: "test-results/" + kind + ".jpg",
      quality: 86,
    });
    assert.ok(
      await page.evaluate(
        (y) => Math.abs(debugPhysics().shards.at(-1).b.position.y - y) > 0.0001,
        data[4],
      ),
    );
    let result = await page.evaluate(() => {
      let x = debugPhysics(),
        { g } = debugGame();
      let impact = 0;
      for (let f of x.shards) f.b.addEventListener("collide", () => impact++);
      for (let i = 0; i < 325; i++) {
        g.step(1 / 60);
        x.update();
      }
      let p = g.rubble[0].block.b.getCenter(g.me.pos.clone());
      g.me.pos.copy(p).setY(0);
      g.step(6);
      let blockedRestore = g.rubble.length;
      g.me.pos.z += 4;
      g.step(0.016);
      x.update();
      return [
        impact,
        x.shards.length,
        blockedRestore,
        g.rubble.length,
        g.blocked(p.setY(0), 1.8),
      ];
    });
    console.log(result);
    assert.ok(result[0] > 0);
    assert.deepEqual(result.slice(1), [0, 1, 0, true]);
  }
  const nav = await page.evaluate(async () => {
    const { Match } = await import("/src/match.ts"),
      g = new Match(false, 0);
    let u = g.me;
    u.pos.set(0, 0, 4);
    let a = g.grid[1300];
    for (let j = 0; j < 5; j++) {
      u.delay = 0;
      g.fire(u, true);
    }
    return [a, g.grid[1300]];
  });
  assert.deepEqual(nav, [0, 1]);
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
