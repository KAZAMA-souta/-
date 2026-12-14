import { Vector3 as V, Box3, Ray, Sphere } from "three";
export const guns = [
  {
    name: "弧光",
    kind: "手枪",
    size: 12,
    damage: 32,
    delay: 0.23,
    time: 1.15,
    price: 0,
    color: "#47edff",
  },
  {
    name: "断层",
    kind: "自动步枪",
    size: 30,
    damage: 24,
    delay: 0.102,
    time: 1.85,
    price: 2100,
    color: "#ff554b",
  },
  {
    name: "流萤",
    kind: "冲锋枪",
    size: 36,
    damage: 17,
    delay: 0.071,
    time: 1.44,
    price: 1400,
    color: "#febe32",
  },
  {
    name: "天际",
    kind: "狙击武器",
    size: 5,
    damage: 110,
    delay: 1.18,
    time: 2.3,
    price: 3000,
    color: "#88aeff",
  },
  {
    name: "潮汐",
    kind: "霰弹武器",
    size: 8,
    damage: 16,
    delay: 0.74,
    time: 2,
    price: 1650,
    color: "#c599ff",
  },
  {
    name: "相刃",
    kind: "近战武器",
    size: 1,
    damage: 80,
    delay: 0.46,
    time: 0,
    price: 0,
    color: "#79ffbd",
  },
];
export const up = new V(0, 1, 0);
export class Unit {
  pos = new V();
  vel = new V();
  yaw = 0;
  pitch = 0;
  low = false;
  ground = true;
  hp = 100;
  armor = 25;
  kills = 0;
  deaths = 0;
  blind = 0;
  slow = 0;
  mark = 0;
  boost = 0;
  guard = 0;
  hurt = 0;
  dead = 0;
  cd = [0, 0, 0, 0];
  delay = 0;
  reload = 0;
  gun = 1;
  cash = 3400;
  owned = [true, true, false, false, false, true];
  ammo = guns.map((w) => w.size);
  reserve = guns.map((w) => w.size * 4);
  path: V[] = [];
  think = 0;
  cast = 2 + Math.random() * 3;
  cycle = 0;
  decoy = false;
  constructor(
    public hero: number,
    public team: number,
    public name: string,
  ) {}
  get height() {
    return this.low ? 1.02 : 1.61;
  }
  eye() {
    return this.pos.clone().addScaledVector(up, this.height);
  }
  forward() {
    return new V(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
  }
  dir() {
    return this.forward()
      .multiplyScalar(Math.cos(this.pitch))
      .addScaledVector(up, Math.sin(this.pitch));
  }
}
export type Zone = {
  id: number;
  p: V;
  r: number;
  t: number;
  owner: Unit;
  d: V;
  bot?: Unit;
  box?: Box3;
};
export type Block = {
  b: Box3;
  c: string;
  type: string;
  hp?: number;
  max?: number;
};
export class Simulation {
  units: Unit[] = [];
  blocks: Block[] = [];
  impact = (p: V, d: V, block?: Block) => {};
  debris = (block: Block, d: V) => {};
  rebuild() {}
  get broken() {
    return this.rubble.length;
  }
  rubble: { block: Block; time: number }[] = [];
  zones: Zone[] = [];
  drops: { p: V; i: number }[] = [];
  castId = 0;
  castTime = 0;
  clock = 0;
  hit = 0;
  combo = "";
  feed: string[] = [];
  toast = "";
  messageTime = 0;
  fx = (p: V, q: V, color: string, kind: string, n: number) => {};
  constructor(
    public training: boolean,
    hero: number,
  ) {
    this.units.push(new Unit(hero, 0, "ZERO"));
    this.me.pos.z = 19;
    if (training) {
      for (let i = -3; i <= 3; i++) {
        let u = new Unit((i + 5) % 5, 1, "靶机 " + (i + 4));
        u.yaw = Math.PI;
        u.pos.set(i * 4, 0, i === 0 ? 7 : -5 + Math.abs(i) * 3);
        this.units.push(u);
      }
      this.me.owned.fill(true);
      this.block(0, 0, -21, 44, 5, 1);
      this.block(0, 0, 23, 44, 5, 1);
      for (let s of [-1, 1]) {
        this.block(2.65 * s, 0, 13, 1.72, 1.83, 1.38, "#c4582e", "crate");
        this.block(5.1 * s, 0, 8, 3.4, 2.4, 0.148, "#5eeaff", "glass");
        this.block(21 * s, 0, 0, 1, 6, 44);
        this.block(s * 8, 0, 11, 5, 1, 1, "#316681", "cargo");
        this.block(s * 16, 0, -6, 4, 3, 9, "#284466", "cargo");
      }
    }
  }
  get me() {
    return this.units[0];
  }
  block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c = "#405776",
    type = "wall",
  ) {
    let b = new Box3(
      new V(x - w / 2, y, z - d / 2),
      new V(x + w / 2, y + h, z + d / 2),
    );
    let hp = type === "crate" ? 114 : type === "glass" ? 42 : undefined;
    this.blocks.push({ b, c, type, hp, max: hp });
    return b;
  }
  say(s: string) {
    this.toast = s;
    this.messageTime = 2;
  }
  blocked(p: V, height: number) {
    return this.blocks.some(
      ({ b: { min: a, max: b } }) =>
        p.x > a.x - 0.32 &&
        p.x < b.x + 0.32 &&
        p.z > a.z - 0.32 &&
        p.z < b.z + 0.32 &&
        p.y + height > a.y + 0.001 &&
        p.y < b.y - 0.001,
    );
  }
  move(u: Unit, delta: V) {
    let count = Math.ceil(delta.length() / 0.12);
    for (let i = 0; i < count; i++)
      for (let axis of ["x", "z"] as const) {
        let p = u.pos.clone();
        p[axis] += delta[axis] / count;
        let h = u.height + 0.19;
        if (!this.blocked(p, h)) u.pos.copy(p);
        else if (u.ground && !this.blocked(p.addScaledVector(up, 0.265), h))
          u.pos.copy(p);
      }
  }
  walk(u: Unit, wish: V, dt: number, pace = 1, jump = false) {
    let k = 1 - Math.exp(-dt * (u.ground ? 16 : 4));
    wish
      .normalize()
      .multiplyScalar(
        6 *
          pace *
          (u.low ? 0.54 : 1) *
          (u.slow > 0 ? 0.38 : u.boost > 0 ? 1.42 : 1),
      );
    u.vel.x += (wish.x - u.vel.x) * k;
    u.vel.z += (wish.z - u.vel.z) * k;
    if (jump && u.ground) {
      u.vel.y = 6.6;
      u.ground = false;
    }
    this.move(u, new V(u.vel.x * dt, 0, u.vel.z * dt));
    u.vel.y -= 18 * dt;
    let y = u.pos.y,
      h = u.height + 0.19;
    u.pos.y += u.vel.y * dt;
    u.ground = false;
    for (let { b } of this.blocks) {
      let p = u.pos;
      if (
        p.x <= b.min.x - 0.32 ||
        p.x >= b.max.x + 0.32 ||
        p.z <= b.min.z - 0.32 ||
        p.z >= b.max.z + 0.32
      )
        continue;
      if (y >= b.max.y - 0.001 && p.y <= b.max.y) {
        p.y = b.max.y;
        u.ground = true;
        u.vel.y = 0;
      }
      if (y + h <= b.min.y + 0.001 && p.y + h >= b.min.y) {
        p.y = b.min.y - h;
        u.vel.y = 0;
      }
    }
    if (u.pos.y <= 0) {
      u.pos.y = 0;
      u.vel.y = 0;
      u.ground = true;
    }
  }
  distance(p: V, d: V, max = 90, sight = false) {
    let ray = new Ray(p, d),
      q = new V();
    if (d.y < 0) max = Math.min(max, -p.y / d.y);
    for (let { b, type } of this.blocks)
      if (!(sight && type === "glass") && ray.intersectBox(b, q))
        max = Math.min(max, p.distanceTo(q));
    for (let z of this.zones) {
      if (z.box && ray.intersectBox(z.box, q))
        max = Math.min(max, p.distanceTo(q));
      if (sight && z.id === 6) {
        let s = new Sphere(z.p, z.r);
        if (s.containsPoint(p)) return 0;
        if (ray.intersectSphere(s, q)) max = Math.min(max, p.distanceTo(q));
      }
    }
    return max;
  }
  see(a: V, b: V) {
    return (
      this.distance(a, b.clone().sub(a).normalize(), 100, true) >=
      a.distanceTo(b) - 0.01
    );
  }
  equip(i: number, buy = false) {
    let u = this.me,
      w = guns[i];
    if (!w || !u.hp) return;
    if (!u.owned[i]) {
      if (!buy) {
        this.say("按 B 打开补给站");
        return;
      }
      if (u.cash < w.price) {
        this.say("余额不足");
        return;
      }
      u.cash -= w.price;
      u.owned[i] = true;
    }
    u.reload = 0;
    u.gun = i;
    u.delay = Math.max(0.24, u.delay);
  }
  pickup() {
    let j = this.drops.findIndex((d) => this.me.pos.distanceTo(d.p) < 2);
    if (j < 0) return;
    let { i } = this.drops.splice(j, 1)[0];
    this.me.owned[i] = true;
    this.me.ammo[i] = guns[i].size;
    this.equip(i);
  }
  refill(u: Unit) {
    let i = u.gun,
      w = guns[i];
    if (!u.reload && u.ammo[i] < w.size && u.reserve[i] > 0) {
      u.reload = w.time;
      if (u === this.me) this.fx(u.eye(), u.eye(), w.color, "reload", i);
    }
  }
  damage(a: Unit, b: Unit, d: number, head = false) {
    if (!b.hp) return;
    d = Math.round(d * (b.guard > 0 ? 0.45 : 1));
    let absorbed = Math.min(b.armor, d);
    b.armor -= absorbed;
    b.hp = Math.max(0, b.hp - d + absorbed);
    b.hurt = 0.28;
    if (a === this.me) {
      this.hit = 0.22;
      this.combo = (head ? "暴击 " : "") + d;
    }
    if (!b.hp) {
      b.dead = 2.6;
      if (b.decoy) return;
      b.deaths++;
      a.kills++;
      this.feed.unshift(a.name + "  〉 " + guns[a.gun].name + "  〉 " + b.name);
      this.feed.length = Math.min(this.feed.length, 4);
      this.drops.push({ p: b.pos.clone(), i: b.gun });
      if (this.drops.length > 14) this.drops.shift();
      if (a === this.me) {
        a.cash += 300;
        this.say("击破  /  " + b.name);
        this.fx(b.eye(), b.eye(), "#ffffff", "kill", 0);
      }
    }
  }
  fire(a: Unit, ads = false, error = 0) {
    if (!a.hp || a.reload > 0 || a.delay > 0) return;
    let i = a.gun,
      w = guns[i];
    if (!a.ammo[i]) return this.refill(a);
    a.delay = w.delay * (a.boost > 0 ? 0.64 : 1);
    if (i !== 5) a.ammo[i]--;
    let p = a.eye(),
      dir = a.dir();
    for (let j = 0; j < (i === 4 ? 9 : 1); j++) {
      let spread =
        error +
        (i === 4
          ? 0.113
          : ads
            ? 0
            : i === 3
              ? 0.04
              : 0.004 + Math.hypot(a.vel.x, a.vel.z) * 0.002);
      let d = dir
        .clone()
        .add(new V().randomDirection().multiplyScalar(Math.random() * spread))
        .normalize();
      let range = this.distance(p, d, i === 5 ? 2.5 : 85),
        victim: Unit | undefined,
        crit = false;
      let ray = new Ray(p, d),
        q = new V();
      for (let b of this.units) {
        if (b.team === a.team || !b.hp) continue;
        let box = new Box3(
          b.pos.clone().add(new V(-0.34, 0, -0.32)),
          b.pos.clone().add(new V(0.34, b.height + 0.2, 0.32)),
        );
        if (ray.intersectBox(box, q) && q.distanceTo(p) < range) {
          range = q.distanceTo(p);
          victim = b;
          crit = q.y > b.pos.y + b.height - 0.17;
        }
      }
      if (victim)
        this.damage(
          a,
          victim,
          w.damage * (crit ? 1.8 : 1) * (a === this.me ? 1 : 0.41),
          crit,
        );
      let end = p.clone().addScaledVector(d, range);
      if (!victim) {
        let block = this.blocks.find((x) => x.b.distanceToPoint(end) < 0.0001);
        if (block || end.y < 0.001) this.impact(end, d, block);
        if (block?.hp) {
          block.hp = Math.max(0, block.hp - w.damage);
          if (!block.hp) {
            this.blocks.splice(this.blocks.indexOf(block), 1);
            this.rubble.push({ block, time: this.clock + 10 });
            this.rebuild();
            this.debris(block, d);
            if (a === this.me) {
              this.hit = 0;
              this.say(block.type === "glass" ? "玻璃破碎" : "掩体瓦解");
            }
          } else if (a === this.me) {
            this.combo =
              "结构 " + Math.ceil((block.hp * 100) / block.max!) + "%";
            this.hit = 0.18;
          }
        }
      }
      this.fx(
        p,
        end,
        a.team ? "#ff5555" : w.color,
        j ? "pellet" : a === this.me ? "shot" : "bot",
        i,
      );
    }
  }
  tick(dt: number) {
    this.clock += dt;
    if (this.training)
      this.rubble = this.rubble.filter(({ block, time }) => {
        if (
          this.clock < time ||
          this.units.some((u) => block.b.distanceToPoint(u.pos) < 0.7)
        )
          return true;
        block.hp = block.max;
        this.blocks.push(block);
        return false;
      });
    this.castTime -= dt;
    this.messageTime -= dt;
    this.hit -= dt;
    for (let u of this.units) {
      if (!u.hp) {
        if (this.training && (u.dead -= dt) <= 0) {
          u.hp = 100;
          u.armor = 25;
        }
        continue;
      }
      for (let key of [
        "delay",
        "hurt",
        "blind",
        "slow",
        "mark",
        "boost",
        "guard",
      ] as const)
        u[key] = Math.max(0, u[key] - dt);
      u.cd = u.cd.map((t) => Math.max(0, t - dt));
      if (u.reload > 0 && (u.reload = Math.max(0, u.reload - dt)) === 0) {
        let i = u.gun,
          n = Math.min(u.reserve[i], guns[i].size - u.ammo[i]);
        u.ammo[i] += n;
        if (!this.training) u.reserve[i] -= n;
      }
    }
  }
}
