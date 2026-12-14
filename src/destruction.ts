import * as T from "three";
import * as C from "cannon-es";
import { part, scene, v, material } from "./base";
import { Match } from "./match";
import type { Block } from "./sim";
import { sound } from "./sound";
const debris = new T.Group(),
  glass = new T.MeshStandardMaterial({
    color: 0x4adeff,
    transparent: true,
    opacity: 0.31,
    roughness: 0.13,
    metalness: 0.55,
    depthWrite: false,
  });
const fracture = new T.MeshBasicMaterial({
  color: "#d5ffff",
  transparent: true,
  opacity: 0.85,
});
scene.add(debris);
const box = new T.BoxGeometry(),
  tri = new T.CylinderGeometry(0.52, 0.52, 1, 3);
const stain = new T.CircleGeometry(1, 9);
const flicker = new T.PointLight(0xffad54, 0, 5);
debris.add(flicker);
type Fragment = { o: T.Mesh; b: C.Body; ttl: number; size: T.Vector3 };
const asC = (p: T.Vector3) => new C.Vec3(p.x, p.y, p.z);
function panel(block: Block) {
  let glassy = block.type === "glass",
    s = block.b.getSize(v()),
    g = new T.Group();
  block.b.getCenter(g.position);
  let h = s.y,
    w = s.x,
    z = s.z / 2;
  let skin = part(g, block.c, 0, 0, 0, w, h, s.z);
  if (glassy) skin.material = glass;
  const crack = new T.Group();
  for (let side of [-1, 1]) {
    let front = side * (z + 0.014);
    if (glassy) {
      for (let sign of [-1, 1])
        part(
          g,
          "!#64eeff",
          sign * (w * 0.5 - 0.023),
          0,
          front,
          0.035,
          h,
          0.024,
        );
      for (let y of [-0.28, 0.28])
        part(g, "!#82dcff", 0, y * h, front, w, 0.018, 0.02);
      for (let k = -3; k <= 3; k++)
        part(g, "!#dcffff", k * 0.22, 0, front, 0.085, 0.09, 0.018).rotation.z =
          -0.57;
    } else {
      for (let sign of [-1, 1]) {
        part(g, "#222b3d", sign * (w / 2 - 0.074), 0, front, 0.14, h, 0.08);
        part(g, "#29334a", 0, sign * (h / 2 - 0.078), front, w, 0.15, 0.08);
        part(
          g,
          "#ffb74b",
          sign * (w / 2 - 0.083),
          0.29 * h,
          front + side * 0.06,
          0.16,
          0.19,
          0.049,
        );
        part(
          g,
          "#613848",
          0,
          0,
          front,
          Math.hypot(w - 0.3, h - 0.3),
          0.126,
          0.086,
        ).rotation.z = sign * Math.atan2(h - 0.3, w - 0.3);
      }
      part(g, "#1b263e", 0, 0, front + side * 0.065, 0.65, 0.41, 0.071);
      for (let k = -1; k <= 1; k++)
        part(
          g,
          "!#ffe451",
          k * 0.152,
          0,
          front + side * 0.11,
          0.085,
          0.222,
          0.024,
        ).rotation.z = -0.45;
      for (let q of [-1, 1])
        part(g, "#272335", (side * w) / 2, 0, q * s.z * 0.31, 0.048, h, 0.13);
    }
    for (let k = 0; k < 10; k++) {
      let angle = k * 2.4,
        len = h * (0.14 + 0.045 * (k % 6));
      let m = part(
        crack,
        "#301c25",
        (Math.sin(angle) * len) / 2,
        (Math.cos(angle) * len) / 2,
        front + side * (glassy ? 0.016 : 0.09),
        glassy ? 0.014 : 0.036,
        len,
        0.01,
      );
      if (glassy) m.material = fracture;
      m.rotation.z = -angle;
    }
  }
  g.add(crack);
  crack.visible = false;
  debris.add(g);
  return { g, crack, skin };
}
export class Dynamics {
  world = new C.World({ gravity: new C.Vec3(0, -14, 0), allowSleep: true });
  shards: Fragment[] = [];
  marks: { o: T.Mesh; host?: Block }[] = [];
  sparks: { o: T.Mesh; s: T.Vector3; ttl: number }[] = [];
  panels = new Map<Block, ReturnType<typeof panel> & { body: C.Body }>();
  last = 0;
  spring = 0;
  speed = 0;
  fall = 0;
  constructor(public game: Match) {
    debris.clear();
    debris.add(flicker);
    flicker.intensity = 0;
    this.world.broadphase = new C.SAPBroadphase(this.world);
    this.world.defaultContactMaterial.friction = 0.56;
    this.world.defaultContactMaterial.restitution = 0.3;
    const floor = new C.Body({ mass: 0, shape: new C.Plane() });
    floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(floor);
    for (let block of game.blocks) {
      let b = new C.Body({
        mass: 0,
        position: asC(block.b.getCenter(v())),
        shape: new C.Box(asC(block.b.getSize(v()).multiplyScalar(0.5))),
      });
      this.world.addBody(b);
      if (block.max) this.panels.set(block, { ...panel(block), body: b });
    }
    game.impact = (p, d, b) => this.impact(p, d, b);
    game.debris = (block, d) => this.shatter(block, d);
  }
  impact(p: T.Vector3, d: T.Vector3, b?: Block) {
    let normal = v(0, 1, 0);
    if (b) {
      let best = Infinity;
      for (let a of ["x", "y", "z"] as const)
        for (let s of [-1, 1]) {
          let dist = Math.abs(p[a] - (s === 1 ? b.b.max : b.b.min)[a]);
          if (dist < best) {
            best = dist;
            normal.setScalar(0);
            normal[a] = s;
          }
        }
    }
    let mark = new T.Mesh(
      stain,
      material(b?.type === "glass" ? "!#cafaff" : "#151623"),
    );
    mark.position.copy(p).addScaledVector(normal, b?.max ? 0.042 : 0.012);
    mark.quaternion.setFromUnitVectors(v(0, 0, 1), normal);
    mark.scale.setScalar(0.045 + Math.random() * 0.035);
    debris.add(mark);
    this.marks.push({ o: mark, host: b });
    if (this.marks.length > 85) debris.remove(this.marks.shift()!.o);
    for (let j = 0; j < 4 && this.sparks.length < 68; j++) {
      let o = new T.Mesh(
        box,
        material(b?.type === "glass" ? "!#98ffff" : "!#ffd078"),
      );
      o.scale.set(0.015, 0.015, 0.084);
      o.position.copy(p);
      debris.add(o);
      let s = d
        .clone()
        .reflect(normal)
        .multiplyScalar(2)
        .addScaledVector(v().randomDirection(), 2.6);
      this.sparks.push({ o, s, ttl: 0.13 + Math.random() * 0.21 });
    }
  }
  shatter(block: Block, d: T.Vector3) {
    let { g, body } = this.panels.get(block)!;
    g.visible = false;
    this.world.removeBody(body);
    let icy = block.type === "glass",
      size = block.b.getSize(v()),
      p = block.b.getCenter(v());
    sound(block.type, Math.min(1, 12 / (1 + p.distanceTo(this.game.me.pos))));
    flicker.position.copy(p);
    flicker.color.set(icy ? "#73ffff" : "#ff9e4c");
    flicker.intensity = 42;
    this.marks = this.marks.filter((m) => {
      if (m.host !== block) return true;
      debris.remove(m.o);
      return false;
    });
    for (let j = 0; j < (icy ? 30 : 24); j++) {
      if (this.shards.length >= 88) this.reclaim(this.shards.shift()!);
      let w = 0.11 + Math.random() * 0.28,
        s = v(
          w,
          icy ? 0.04 : 0.09 + Math.random() * 0.21,
          w * (1 + Math.random()),
        ),
        r = v().randomDirection();
      let pos = p
        .clone()
        .addScaledVector(r, 0.35)
        .add(
          v(
            (Math.random() - 0.5) * size.x * 0.75,
            (Math.random() - 0.5) * size.y * 0.65,
            0,
          ),
        );
      pos.y = Math.max(0.32, pos.y);
      let velocity = d
        .clone()
        .multiplyScalar(2 + Math.random() * 3)
        .addScaledVector(r, 3.6);
      velocity.y += 2.7;
      let b = new C.Body({
        mass: icy ? 0.16 : 0.55,
        position: asC(pos),
        shape: new C.Box(asC(s.clone().multiplyScalar(0.48))),
        velocity: asC(velocity),
        angularVelocity: asC(
          v()
            .randomDirection()
            .multiplyScalar(7 + Math.random() * 14),
        ),
        linearDamping: 0.17,
        angularDamping: 0.27,
      });
      this.world.addBody(b);
      let o = new T.Mesh(
        icy ? tri : box,
        material(
          icy ? (j % 2 ? "#58d5ef" : "!#b1faff") : j % 3 ? block.c : "#293552",
        ),
      );
      o.scale.copy(s);
      debris.add(o);
      this.shards.push({ b, o, ttl: 3 + Math.random() * 2, size: s });
    }
  }
  reclaim(f: Fragment) {
    this.world.removeBody(f.b);
    debris.remove(f.o);
  }
  update() {
    let dt = Math.min(0.1, this.game.clock - this.last);
    this.last = this.game.clock;
    for (let [block, { g, crack, body }] of this.panels) {
      if (block.hp && !g.visible) {
        this.world.addBody(body);
        g.visible = true;
      }
      crack.visible = block.hp! < block.max!;
    }
    if (this.shards.length) this.world.step(1 / 90, dt, 10);
    this.shards = this.shards.filter((f) => {
      f.ttl -= dt;
      if (f.ttl <= 0) {
        this.reclaim(f);
        return false;
      }
      let { position: p, quaternion: q } = f.b;
      f.o.position.set(p.x, p.y, p.z);
      f.o.quaternion.set(q.x, q.y, q.z, q.w);
      f.o.scale.copy(f.size).multiplyScalar(Math.min(1, f.ttl * 2));
      return true;
    });
    this.sparks = this.sparks.filter((f) => {
      if ((f.ttl -= dt) < 0) {
        debris.remove(f.o);
        return false;
      }
      f.s.y -= 15 * dt;
      f.o.position.addScaledVector(f.s, dt);
      if (f.o.position.y < 0.03) {
        f.o.position.y = 0.03;
        f.s.y = Math.abs(f.s.y) * 0.43;
      }
      f.o.lookAt(f.o.position.clone().add(f.s));
      return true;
    });
    flicker.intensity *= Math.exp(-dt * 14);
    const u = this.game.me;
    if (this.fall < -4 && u.ground) {
      this.speed = Math.max(-2.45, this.fall * 0.21);
      sound("land", -0.064 * this.fall);
    }
    this.fall = u.vel.y;
    for (let t = dt; t > 0; t -= 0.008) {
      let h = Math.min(t, 0.008);
      this.speed += (-200 * this.spring - 17 * this.speed) * h;
      this.spring += this.speed * h;
    }
    return this.spring;
  }
}
