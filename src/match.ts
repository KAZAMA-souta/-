import { Vector3 as V } from "three";
import { Simulation, Unit } from "./sim";
import { effects, use, heroes } from "./abilities";
export const sites = [new V(-15, 0, 0), new V(15, 0, 0)];
export class Match extends Simulation {
  time = 80;
  capture = 0;
  winner = -1;
  reason = "";
  scores = [0, 0];
  site = 0;
  grid = new Uint8Array(51 * 51);
  constructor(training: boolean, hero: number, prev?: Match) {
    super(training, hero);
    if (training) return;
    if (prev) {
      this.scores = prev.scores.slice();
      this.site = (prev.site + 1) % 2;
    }
    for (let t of [0, 1])
      for (let i = 0; i < 5; i++) {
        let h = (hero + i) % 5,
          u =
            !i && !t
              ? this.me
              : new Unit(h, t, (t ? "赤·" : "蓝·") + heroes[h][0]);
        if (u !== this.me) this.units.push(u);
        u.pos.set([0, -5, 5, -10, 10][i], 0, (t ? -1 : 1) * (22 - (i % 2)));
        u.yaw = t ? Math.PI : 0;
        let last = prev?.units[this.units.length - 1];
        if (last) {
          u.kills = last.kills;
          u.deaths = last.deaths;
          u.owned = last.owned.slice();
          u.cash = last.cash + 1600;
          u.gun = last.gun;
        }
        u.cast = 3 + i * 0.9 + t * 0.55;
      }
    this.block(0, 0, 0, 2.7, 2.5, 2.7, "#d16735", "crate");
    for (let s of [-1, 1]) {
      this.block(0, 0, s * 25, 50, 4, 1);
      this.block(s * 24, 0, 0, 1, 4, 50);
      this.block(s * 3.7, 0, s * 15, 2.8, 2.4, 0.16, "#70edff", "glass");
      this.block(s * 7, 0, 0, 5, 6, 10, "#345071", "tower");
      this.block(s * 2, 0, s * 9, 3.4, 2.4, 4, "#ce5445", "cargo");
      this.block(s * 20, 0, 0, 2.5, 1.3, 6, "#276786", "cargo");
      for (let j of [-1, 1]) {
        this.block(s * 9, 0, j * 14, 4, 3, 7, "#236182", "cargo");
        this.block(s * 20, 0, j * 11, 1, 5, 8, "#495679", "tower");
        this.block(s * 12, 0, j * 11, 0.36, 3.05, 6, "#253f60");
        this.block(s * 16, 3.05, j * 11, 8, 0.4, 8, "#435674", "deck");
        for (let k = 0; k < 13; k++)
          this.block(
            s * 18,
            0,
            j * (21.25 - k * 0.5),
            3,
            (k + 1) * 0.25,
            0.5,
            "#586782",
            "step",
          );
        this.block(s * 13, 0, j * 6, 3, 1.72, 1.5, "#ba5148", "crate");
      }
    }
    this.rebuild();
  }
  rebuild() {
    if (this.training) return;
    for (let u of this.units) u.think = 0;
    for (let z = -24; z <= 24; z++)
      for (let x = -23; x <= 23; x++)
        this.grid[x + 25 + (z + 25) * 51] = +!this.blocked(new V(x, 0, z), 1.8);
  }
  route(a: V, b: V) {
    let index = (p: V) => Math.round(p.x) + 25 + (Math.round(p.z) + 25) * 51;
    let start = index(a),
      goal = index(b),
      queue = [start],
      from = new Int32Array(2601),
      nearest = start,
      dist = Infinity;
    from[start] = -1;
    for (let i = 0; i < queue.length; i++) {
      let n = queue[i],
        d =
          ((n % 51) - (goal % 51)) ** 2 +
          (Math.floor(n / 51) - Math.floor(goal / 51)) ** 2;
      if (d < dist) {
        dist = d;
        nearest = n;
      }
      if (n === goal) break;
      for (let j of [n - 51, n + 51, n + 1, n - 1])
        if (this.grid[j] && !from[j]) {
          from[j] = n;
          queue.push(j);
        }
    }
    let path = [];
    while (nearest !== start) {
      path.push(new V((nearest % 51) - 25, 0, Math.floor(nearest / 51) - 25));
      nearest = from[nearest];
    }
    return path.reverse();
  }
  bot(u: Unit, i: number, dt: number) {
    let p = u.eye(),
      target: Unit | undefined,
      best = 40;
    for (let b of this.units) {
      if (!b.hp || b.team === u.team) continue;
      let dist = b.pos.distanceTo(u.pos) * (b.decoy ? 0.3 : 1);
      if (
        dist < best &&
        (!u.blind || dist < 3) &&
        this.see(p, b.eye().addScaledVector(new V(0, 1, 0), -0.36))
      ) {
        best = dist;
        target = b;
      }
    }
    let dest = sites[this.site]
      .clone()
      .add(new V(((i % 5) - 2) * 1.1, 0, u.team ? -1 : 1));
    u.think -= dt;
    if (u.think <= 0) {
      u.think = 0.8 + Math.random() * 0.5;
      u.path = this.route(u.pos, dest);
    }
    while (u.path.length && u.path[0].distanceTo(u.pos) < 0.44) u.path.shift();
    let wish = (u.path[0] || dest).clone().sub(u.pos);
    if (wish.length() < 0.3) wish.setScalar(0);
    if (target) {
      let aim = target.eye().sub(p);
      aim.y -= 0.39;
      u.yaw = Math.atan2(-aim.x, -aim.z);
      u.pitch = Math.atan2(aim.y, Math.hypot(aim.x, aim.z));
      if (!u.delay && !u.reload) {
        this.fire(u, false, 0.045 + Math.random() * 0.064);
        u.delay = 0.38 + Math.random() * 0.28;
      }
      if (best < 7 || u.pos.distanceTo(dest) < 3)
        wish.set(Math.sin(this.clock * 3 + i), 0, 0);
    } else {
      u.yaw = Math.atan2(-wish.x, -wish.z);
      u.pitch = 0;
    }
    if ((u.cast -= dt) <= 0) {
      let k = [2, 0, 1, 3][u.cycle++ % 4];
      use(this, u, k);
      u.cast = 5 + Math.random() * 3;
    }
    this.walk(u, wish, dt, target ? 0.36 : 0.72);
  }
  step(dt: number) {
    if (this.winner >= 0) return;
    this.tick(dt);
    effects(this, dt);
    if (this.training) return;
    this.time -= dt;
    let alive = [0, 0],
      count = [0, 0];
    this.units.slice(0, 10).forEach((u, i) => {
      if (!u.hp) return;
      if (i) this.bot(u, i, dt);
      alive[u.team]++;
      if (u.pos.distanceTo(sites[this.site]) < 4) count[u.team]++;
    });
    this.capture += Math.sign(count[0] - count[1]) * dt * 8;
    if (!alive[0] || !alive[1]) {
      this.winner = alive[0] ? 0 : 1;
      this.reason = "全员击破";
    } else if (Math.abs(this.capture) >= 100 || this.time <= 0) {
      this.winner =
        this.capture === 0
          ? alive[0] > alive[1]
            ? 0
            : 1
          : this.capture > 0
            ? 0
            : 1;
      this.reason = this.time <= 0 ? "时间耗尽" : "据点接管";
    }
    if (this.winner >= 0) this.scores[this.winner]++;
  }
}
