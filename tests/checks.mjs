export async function checks() {
  const { Match, sites } = await import("/src/match.ts");
  const { use, effects } = await import("/src/abilities.ts");
  let ok = (value, name) => {
    if (!value) throw Error(name);
  };
  let log = [];
  for (let id = 0; id < 20; id++) {
    let g = new Match(true, Math.floor(id / 4)),
      u = g.me,
      b = g.units[4],
      k = id % 4;
    u.hp = 50;
    u.ammo[1] = 1;
    b.pos.z = 15;
    if (id === 17) u.blind = u.slow = u.mark = 2;
    ok(use(g, u, k) && !use(g, u, k), "cooldown " + id);
    effects(g, 0.1);
    let test = [
      g.units.length === 9 && g.units[8]?.pos.z < 19,
      b.blind,
      u.pos.z < 14,
      u.boost,
      b.slow && b.hp === 90,
      b.delay,
      !g.see(u.eye(), u.eye().addScaledVector(u.forward(), 14)),
      b.blind && b.slow,
      b.mark,
      b.mark,
      b.mark,
      g.units[1].mark,
      b.mark && b.slow,
      g.distance(u.eye(), u.forward()) < 4,
      u.armor === 90,
      u.guard,
      u.ammo[1] === 30 && !u.blind,
      !u.slow && !u.blind && u.guard,
      u.hp > 50,
      u.hp === 100 && u.armor === 60,
    ];
    ok(test[id], "skill " + id);
    g.tick(u.cd[k] + 0.01);
    ok(!u.cd[k], "reset " + id);
    log.push(id);
  }
  for (let i = 0; i < 6; i++) {
    let g = new Match(true, 0),
      u = g.me,
      b = g.units[4];
    g.equip(i);
    g.tick(0.3);
    b.pos.z = 17.5;
    g.fire(u, true);
    ok(b.armor < 25, "hit " + i);
    if (i !== 5) {
      ok(u.ammo[i] >= 0, "ammo");
      g.refill(u);
      ok(u.reload, "reload " + i);
      g.tick(3);
      ok(!u.reload, "finish");
    }
  }
  let g = new Match(false, 0),
    u = g.me;
  for (let s of [1, -1])
    for (let j of [1, -1]) {
      u.pos.set(18 * s, 0, 23 * j);
      u.vel.setScalar(0);
      u.ground = true;
      for (let i = 0; i < 180; i++)
        g.walk(u, u.forward().multiplyScalar(j), 0.01);
      ok(Math.abs(u.pos.y - 3.45) < 0.02, "deck " + u.pos.toArray());
    }
  for (let i = 0; i < 32; i++) {
    u.pos.set(0, 0, 22);
    u.yaw = i * 0.19635;
    g.move(u, u.forward().multiplyScalar(80));
    ok(
      !g.blocked(u.pos, 1.8) &&
        Math.abs(u.pos.x) < 24 &&
        Math.abs(u.pos.z) < 25,
      "wall " + i,
    );
  }
  let d = new Match(true, 0),
    b = d.units[4];
  b.gun = 3;
  d.damage(d.me, b, 200);
  d.me.pos.copy(b.pos);
  d.pickup();
  ok(d.me.gun === 3 && d.drops.length === 0, "pickup");
  d.tick(3);
  ok(b.hp === 100, "respawn");
  let win = new Match(false, 1);
  win.units.filter((x) => x.team).forEach((x) => (x.hp = 0));
  win.step(0.01);
  ok(win.winner === 0 && win.reason === "全员击破", "elimination");
  let timeout = new Match(false, 0);
  timeout.time = 0;
  timeout.capture = 5;
  timeout.step(0.01);
  ok(timeout.winner === 0 && timeout.reason === "时间耗尽", "timeout");
  let runs = [];
  for (let i = 0; i < 6; i++) {
    let m = new Match(false, i % 5);
    m.site = i % 2;
    let closest = 80,
      casts = 0,
      shots = 0;
    m.fx = (p, q, c, k) => {
      casts += +(k === "cast");
      shots += +(k === "bot");
    };
    for (let step = 0; step < 5000 && m.winner < 0; step++) {
      m.step(1 / 60);
      for (let b of m.units.slice(1, 10))
        closest = Math.min(closest, b.pos.distanceTo(sites[m.site]));
    }
    ok(
      closest < 4 && m.winner >= 0 && shots > 0 && casts > 0,
      "AI " + [closest, m.winner, shots, casts],
    );
    runs.push({
      seconds: Math.round(m.clock),
      reason: m.reason,
      shots,
      casts,
      kills: m.units.reduce((k, b) => k + b.kills, 0),
    });
  }
  return { abilities: log.length, weapons: 6, stairs: 4, walls: 32, runs };
}
