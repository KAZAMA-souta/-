import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { v, camera, scene, renderer, part, material } from "./base";
import { guns, Unit, Zone } from "./sim";
import { Match } from "./match";
import { heroes, skills } from "./abilities";
import { sound } from "./sound";
let kit: T.Group;
export const loaded = new GLTFLoader()
  .loadAsync("./kit.glb")
  .then((x) => (kit = x.scene));
import { Dynamics } from "./destruction";
let dynamics: Dynamics;
const actors = new T.Group(),
  first = new T.Scene(),
  eye = new T.PerspectiveCamera(66, 1, 0.01, 10);
const light = new T.DirectionalLight(0xe1faff, 2.6);
light.position.set(-1, 3, 2);
first.add(light, new T.HemisphereLight(0xe1eaff, 0x644067, 1.9));
scene.add(actors);
let models = new Map<Unit, T.Group>(),
  fields = new Map<Zone, T.Mesh>(),
  gear: T.Object3D[] = [],
  kick = 0,
  swap = 0,
  index = -1;
let fx: { mesh: T.Mesh; t: number; life: number; id: number }[] = [];
const circle = new T.RingGeometry(0.93, 1, 40),
  ball = new T.SphereGeometry(1, 16, 12),
  cube = new T.BoxGeometry();
const shadows = new T.MeshBasicMaterial({
  color: "#071224",
  transparent: true,
  opacity: 0.48,
});
const team = ["!#46faff", "!#ff344d"];
const markMats = team.map(
  (c) =>
    new T.MeshBasicMaterial({
      color: c.slice(1),
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
);
let transient = new Map<string, T.MeshBasicMaterial>();
function transparent(c: string, opacity: number) {
  let key = c + opacity;
  if (!transient.has(key))
    transient.set(
      key,
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
  return transient.get(key)!;
}
function model(name: string) {
  return kit.getObjectByName(name)!.clone();
}
export function avatar3D(i: number) {
  let root = new T.Group();
  root.add(model("body" + i));
  for (let s of [-1, 1]) {
    let leg = model("leg" + i);
    leg.position.set(s * 0.112, 0.844, 0);
    root.add(leg);
  }
  for (let s of [-1, 1]) {
    let arm = model((s > 0 ? "armR" : "armL") + i);
    arm.position.set(s * [0.239, 0.208, 0.22, 0.31, 0.223][i], 1.364, 0);
    arm.rotation.z = s * 0.115;
    root.add(arm);
  }
  return root;
}
function unit(u: Unit) {
  let root = avatar3D(u.hero);
  let gear = model("field1");
  gear.position.set(0.087, 1.19, -0.484);
  gear.scale.setScalar(0.76);
  root.add(gear);
  root.traverse((m) => {
    if (m instanceof T.Mesh && m.name.startsWith("coat"))
      m.material = material(u.team ? "#ff4761" : "#27ddf0");
  });
  let badge = new T.Mesh(cube, material(team[u.team]));
  badge.position.y = 2.08;
  badge.rotation.z = 0.785;
  badge.scale.setScalar(0.125);
  root.add(badge);
  let shadow = new T.Mesh(ball, shadows);
  shadow.position.y = 0.014;
  shadow.scale.set(0.48, 0.025, 0.42);
  root.add(shadow);
  models.set(u, root);
  actors.add(root);
  return root;
}
function pulse(mesh: T.Mesh, life: number, id = -1) {
  actors.add(mesh);
  fx.push({ mesh, life, t: life, id });
}
export function initActors(g: Match) {
  actors.clear();
  dynamics = new Dynamics(g);
  fx = [];
  models.clear();
  fields.clear();
  index = -1;
  if (!gear.length) {
    gear = guns.map((_, i) => model("gear" + i));
    first.add(...gear);
  }
  g.fx = (p, q, color, kind, n) => {
    let local = p.distanceTo(g.me.eye()) < 2.2;
    if (kind !== "pellet")
      sound(
        kind,
        local ? 1 : Math.max(0.02, 0.28 - p.distanceTo(g.me.pos) * 0.009),
        n,
      );
    if (kind === "cast") {
      let ring = new T.Mesh(circle, transparent(color, 0.8));
      ring.rotation.x = -Math.PI / 2;
      ring.position.copy(p);
      ring.position.y += 0.13;
      pulse(ring, 0.67, n);
      let sigil = new T.Mesh(
        n % 4 === 1 ? cube : ball,
        transparent(color, 0.22),
      );
      sigil.position.copy(q);
      pulse(sigil, 0.28, n);
      return;
    }
    if (kind === "kill" || kind === "reload") return;
    if (kind === "shot") kick = 1;
    if (n === 5) return;
    let start = p
      .clone()
      .add(v(0.18, -0.16, -0.55).applyQuaternion(camera.quaternion));
    let line = new T.Mesh(cube, material("!" + color));
    line.position.lerpVectors(start, q, 0.5);
    line.scale.set(0.012, 0.012, start.distanceTo(q));
    line.lookAt(q);
    pulse(line, 0.071);
    let spark = new T.Mesh(ball, material("!#ffdf80"));
    spark.position.copy(q);
    spark.scale.setScalar(0.092);
    pulse(spark, 0.105);
  };
}
const loot: T.Group[] = [];
export function drawActors(g: Match, ads: boolean, t: number) {
  let u = g.me.hp
      ? g.me
      : g.units.find((b) => !b.team && b.hp && !b.decoy) || g.me,
    i = u.gun;
  camera.position.copy(u.eye());
  camera.position.y += dynamics.update();
  camera.rotation.set(u.pitch, u.yaw, 0);
  camera.fov = ads ? (i === 3 ? 24 : 53) : 73;
  camera.updateProjectionMatrix();
  for (let [b, m] of models)
    if (!g.units.includes(b)) {
      actors.remove(m);
      models.delete(b);
    }
  for (let b of g.units) {
    let m = models.get(b) || unit(b);
    m.visible = b !== u && b.hp > 0;
    if (!m.visible) continue;
    m.position.copy(b.pos);
    m.rotation.y = b.yaw;
    m.scale.y = b.low ? 0.68 : 1;
    let [body, left, right, armL, armR, item, tag] = m.children;
    armL.rotation.x = 1.16 + b.pitch * 0.69;
    armR.rotation.x = 0.97 + b.pitch * 0.69;
    armL.rotation.z = 0.38;
    armR.rotation.z = -0.31;
    item.rotation.x = b.pitch;
    item.position.y = 1.19 + Math.sin(b.pitch) * 0.32 + b.hurt * 0.14;
    body.rotation.y = Math.sin(4 * t) * 0.035;
    body.position.z = b.hurt * 0.26;
    left.rotation.x = Math.sin(t * 12) * Math.min(0.52, b.vel.length() * 0.11);
    right.rotation.x = -left.rotation.x;
    (tag as T.Mesh).material =
      b.mark > 0 ? markMats[b.team] : material(team[b.team]);
    tag.scale.setScalar(b.hurt ? 0.21 : b.mark ? 0.18 : 0.124);
    tag.rotation.y = t;
  }
  for (let [z, m] of fields)
    if (!g.zones.includes(z)) {
      actors.remove(m);
      fields.delete(z);
    }
  for (let z of g.zones) {
    let m = fields.get(z);
    if (!m) {
      let c = heroes[z.owner.hero][3],
        smoke = z.id === 6;
      m = new T.Mesh(
        z.box ? cube : smoke || z.id === 8 ? ball : circle,
        smoke
          ? transparent("#372654", 0.98)
          : transparent(c, z.box ? 0.49 : 0.78),
      );
      if (z.box) z.box.getSize(m.scale);
      else if (smoke || z.id === 8) m.scale.setScalar(smoke ? z.r : 0.34);
      else {
        m.rotation.x = -Math.PI / 2;
        m.scale.setScalar(z.r);
      }
      actors.add(m);
      fields.set(z, m);
    }
    if (z.box) z.box.getCenter(m.position);
    else {
      m.position.copy(z.p);
      m.position.y += 0.09 + 0.036 * Math.sin(t * 5);
    }
  }
  loot.forEach((o) => (o.visible = false));
  g.drops.forEach(({ p, i }, j) => {
    let a = (loot[j] ??= new T.Group());
    a.visible = true;
    if (a.userData.id !== i) {
      a.clear();
      a.add(model("field" + i));
      a.userData.id = i;
    }
    a.position.copy(p);
    a.position.y += 0.45 + 0.06 * Math.sin(t * 4);
    a.rotation.y = t;
    actors.add(a);
  });
  let dt = Math.min(0.12, Math.max(0.001, t - prev));
  prev = t;
  fx = fx.filter((f) => {
    f.t -= dt;
    if (f.t <= 0) {
      actors.remove(f.mesh);
      return false;
    }
    if (f.id >= 0) {
      let scale =
        (1 - f.t / f.life) *
        (f.mesh.geometry !== circle ? 0.8 : 3 + (f.id % 4));
      f.mesh.scale.setScalar(scale);
      if (f.mesh.geometry === cube) f.mesh.rotation.set(f.t * 3, f.id, f.t * 6);
      f.mesh.position.y += dt * (f.id % 4) * 0.12;
    }
    return true;
  });
  renderer.render(scene, camera);
  if (u !== g.me || (ads && i === 3)) return;
  if (i !== index) {
    index = i;
    swap = 1;
    gear.forEach((o, k) => (o.visible = k === i));
  }
  let a = gear[i],
    w = guns[i],
    r = Math.sin((Math.PI * u.reload) / (w.time || 1)),
    bob = Math.min(0.019, u.vel.length() * 0.003);
  let recoil = [0.16, 0.1, 0.065, 0.21, 0.23, 0.62][i] * kick;
  a.position.set(
    ads ? 0.008 : 0.237 + bob * Math.sin(t * 9),
    (ads ? -0.133 : -0.215) + bob * Math.sin(t * 18) - r * 0.14 - swap * 0.25,
    -0.57 + recoil * 0.45,
  );
  a.rotation.set(
    0.04 + recoil - r * 0.52,
    ads ? 0 : 0.115 + r * 0.45,
    i === 5 ? -0.45 - kick * 1.45 : -0.065 - r * (0.65 + i * 0.14),
  );
  kick *= Math.exp(-dt * 15);
  swap = Math.max(0, swap - dt * 6);
  eye.aspect = camera.aspect;
  eye.updateProjectionMatrix();
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(first, eye);
  renderer.autoClear = true;
}
let prev = 0;
if (import.meta.env.DEV)
  Object.assign(window, { debugPhysics: () => dynamics });
