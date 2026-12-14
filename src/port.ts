import * as T from "three";
import { world, v, part, scene } from "./base";
import { Match, sites } from "./match";
const pi = Math.PI,
  cyan = "!#57ffff",
  orange = "!#ff7159",
  dark = "#1c2b47";
const textures = new Map<string, T.Texture>();
function paint(text: string, color: string) {
  const key = text + color;
  if (!textures.has(key)) {
    let canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 256;
    let c = canvas.getContext("2d")!;
    c.fillStyle = "#0b1a34";
    c.fillRect(0, 0, 768, 256);
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = 8;
    c.strokeRect(12, 12, 744, 232);
    c.shadowBlur = 21;
    c.shadowColor = color;
    c.textAlign = "center";
    c.font = "bold 122px Microsoft YaHei";
    c.fillText(text, 384, 169, 686);
    let tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    textures.set(key, tex);
  }
  return textures.get(key)!;
}
const signGeo = new T.PlaneGeometry(3, 1);
function label(
  text: string,
  x: number,
  y: number,
  z: number,
  size: number,
  rot = 0,
  color = "#65ffff",
) {
  let mesh = new T.Mesh(
    signGeo,
    new T.MeshBasicMaterial({ map: paint(text, color) }),
  );
  mesh.scale.setScalar(size);
  mesh.rotation.y = rot;
  mesh.position.set(x, y, z);
  world.add(mesh);
}
const floorGeo = new T.PlaneGeometry(60, 60);
const ringGeo = new T.RingGeometry(3.93, 4, 64);
const lights = [
  new T.PointLight(0x00ddff, 30, 12),
  new T.PointLight(0xff2454, 30, 12),
];
scene.add(...lights);
export function neon(t: number) {
  lights[0].intensity = 38 + 18 * Math.sin(2 * t);
  lights[1].intensity = 30 + 16 * Math.cos(3 * t);
}
function floor() {
  let a = document.createElement("canvas");
  a.width = a.height = 512;
  let c = a.getContext("2d")!;
  c.fillStyle = "#50607a";
  c.fillRect(0, 0, 512, 512);
  c.strokeStyle = "#1c2b46";
  c.lineWidth = 5;
  c.strokeRect(0, 0, 512, 512);
  c.fillStyle = "#344865";
  for (let x of [18, 494])
    for (let y of [18, 494]) c.fillRect(x - 4, y - 4, 8, 8);
  for (let i = 0; i < 12; i++) c.fillRect(200 + i * 10, 9, 6, 13);
  for (let i = 0; i < 23000; i++) {
    c.fillStyle = Math.random() < 0.5 ? "#00000014" : "#ffffff14";
    c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  let map = new T.CanvasTexture(a);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(15, 15);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  let m = new T.Mesh(floorGeo, new T.MeshStandardMaterial({ map }));
  m.rotation.x = -pi / 2;
  world.add(m);
}
const panorama = new T.Group();
scene.add(panorama);
export function sky(bg: T.Texture) {
  let mat = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { photo: { value: bg } },
    vertexShader:
      "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D photo; varying vec3 dir;void main(){vec3 d=normalize(dir);float x=atan(d.x,-d.z)/3.14159265+0.5;float y=d.y*1.04+.36;vec3 c=texture2D(photo,vec2(1.-abs(mod(x,2.)-1.),clamp(y,.01,.99))).rgb;gl_FragColor=vec4(mix(c,vec3(.016,.069,.22),smoothstep(.76,1.,y)),1.);
#include <colorspace_fragment>
}`,
  });
  panorama.add(new T.Mesh(new T.SphereGeometry(105, 40, 28), mat));
}
let disposables: (T.Material | T.Texture | T.InstancedMesh)[] = [];
export function port(g: Match) {
  for (let obj of disposables) obj.dispose();
  disposables = [];
  world.clear();
  let set = new T.Group();
  const box = (
    ...args: Parameters<typeof part> extends [any, ...infer R] ? R : never
  ) => part(set, ...args);
  floor();
  let edge = g.training ? 21 : 24;
  for (let j = 0; j < 2; j++) lights[j].position.set(j ? 8 : -8, 3, 8);
  for (let { b, c, type, max } of g.blocks) {
    if (max) continue;
    let { x, y, z } = b.getCenter(v()),
      { x: w, y: h, z: d } = b.getSize(v());
    box(c, x, y, z, w, h, d);
    if (type === "step") {
      box("!#92c6ec", x, h + 0.008, z + 0.19 * Math.sign(z), w, 0.014, 0.04);
      continue;
    }
    if (type === "deck") {
      for (let r of [-2, 0, 2])
        box("!#a4fffc", x, y - 0.24, z + r, 4, 0.036, 0.13);
      for (let s of [-1, 1]) box(cyan, x, y, z + (s * d) / 2, w, 0.075, 0.04);
      continue;
    }
    if (type === "cargo") {
      for (let s of [-1, 1]) {
        for (let k = -w / 2 + 0.2; k < w / 2; k += 0.42)
          box(c, x + k, y, z + (s * d) / 2, 0.12, h, 0.12);
        for (let k = -d / 2 + 0.2; k < d / 2; k += 0.42)
          box(c, x + (s * w) / 2, y, z + k, 0.12, h, 0.12);
        for (let m of [0.1, h - 0.1]) {
          box(dark, x, m, z + (s * d) / 2, w + 0.16, 0.16, 0.16);
          box(dark, x + (s * w) / 2, m, z, 0.16, 0.16, d);
        }
        box(
          "!#ffb64c",
          x + s * (w / 2 - 0.33),
          h - 0.24,
          z + d / 2 + 0.07,
          0.36,
          0.16,
          0.02,
        );
      }
      if (h >= 2) label("ZP // 07", x, y, z + d / 2 + 0.09, 0.64, 0, "#ffe6bf");
    } else {
      for (let m of [0.3, h - 0.25]) box(dark, x, m, z, w + 0.1, 0.39, d + 0.1);
      box(x < 0 ? cyan : orange, x, h - 0.22, z, w + 0.14, 0.07, d + 0.14);
      for (let s of [-1, 1]) {
        if (w > 10)
          for (let k = -20; k <= 20; k += 4)
            box("#263b5a", k, y, z + (s * d) / 2, 0.28, h, 0.1);
        if (d > 10)
          for (let k = -20; k <= 20; k += 4)
            box("#263b5a", x + (s * w) / 2, y, k, 0.1, h, 0.28);
        if (type === "tower") {
          box("#182943", x, h + 0.35, z, w + 0.4, 0.7, d + 0.4);
          if (w > 3) {
            for (let k of [-1, 1]) {
              box("#1b2f46", x + 2.19 * k, 3, z, 0.55, 6.08, d + 0.21);
              box("!#7bfaff", x + 2.19 * k, 4.3, z, 0.08, 2.2, d + 0.23);
            }
            for (let k = 0; k < 4; k++)
              box("#203858", x, 1.1 + k * 0.4, z, 3.7, 0.19, d + 0.025);
            label(
              x < 0 ? "A　西港" : "B　东仓",
              x,
              4,
              z + s * (d / 2 + 0.08),
              1.38,
              s > 0 ? 0 : pi,
              x < 0 ? "#5fffff" : "#ff656b",
            );
            for (let k = 0; k < 4; k++)
              box("#202d42", x - 1.5 + k, h + 1, z, 0.85, 0.7, 2);
          }
        }
      }
    }
    if (type !== "deck") box("#253754", x, 0.009, z, w + 0.4, 0.012, d + 0.4);
  }
  for (let s of [-1, 1]) {
    for (let x of [-18, -12, -4, 4, 12, 18])
      box("!#e9b062", x, 0.014, s * 15, 0.06, 0.015, 13);
    for (let x of [-1, 1])
      for (let j = 0; j < 12; j++)
        box("!#9ec4d4", x * 2, 0.018, s * (j * 2 + 0.7), 0.08, 0.012, 0.68);
    for (let j = 0; j < 10; j++) {
      let z = (j - 4.5) * 6,
        h = 6 + Math.sin(j * 5 + s) * 3,
        x = s * (edge + 4 + Math.abs(Math.cos(j) * 4));
      box(dark, x, h / 2, z, 5, h, 5);
      for (let k = 0; k < 3; k++)
        box(
          k === 1 ? cyan : "!#ffcb80",
          x - 2.52 * s,
          h - 1 - k * 1.24,
          z,
          0.11,
          0.24,
          3.8,
        );
      box("#223d54", x, h + 0.6, z, 3, 1.2, 3);
    }
    label(
      s < 0 ? "海潮物流" : "霓虹港湾",
      s * (edge - 0.59),
      3,
      0,
      1.54,
      (-s * pi) / 2,
      s < 0 ? "#ff6677" : "#77fffd",
    );
    for (let x of [-13, 13]) {
      box(dark, x, 6, s * 28, 0.52, 12, 0.52);
      box("#da6543", x, 11.6, s * 28, 12, 0.7, 0.6);
      box("#db5a3b", x + 2, 13, s * 28, 0.18, 5, 0.18).rotation.z = -0.97;
      box(orange, x, 14.4, s * 28, 0.4, 0.4, 0.4, 2);
      box(dark, x, 12.6, s * 28, 0.2, 3, 0.2);
    }
  }
  if (g.training) {
    label("校准训练场", 0, 3.55, -20.4, 2.4);
    for (let x = -3; x <= 3; x++) {
      box(
        "#144057",
        x * 4,
        0.035,
        x === 0 ? 7 : -5 + Math.abs(x) * 3,
        2,
        0.07,
        2,
        1,
      );
      box(
        cyan,
        x * 4,
        0.036,
        x === 0 ? 7 : -5 + Math.abs(x) * 3,
        2.12,
        0.035,
        2.12,
        1,
      );
      box("#24405e", x * 4, 2.45, -13, 2, 4.9, 0.2);
      label("0" + (x + 4), x * 4, 4, -12.88, 0.62);
    }
  } else {
    sites.forEach((p, i) => {
      let r = new T.Mesh(
        ringGeo,
        new T.MeshBasicMaterial({
          color: i === g.site ? "#ffcc34" : "#44dfff",
        }),
      );
      r.rotation.x = -pi / 2;
      r.position.copy(p);
      r.position.y = 0.03;
      world.add(r);
      label(
        i ? "B" : "A",
        p.x,
        5.5,
        0,
        2,
        0,
        i === g.site ? "#ffcf46" : "#59cdff",
      );
      label(i ? "B" : "A", p.x, 5.5, -0.03, 2, pi);
    });
    label("←  A　/　B  →", 0, 2.45, -24.4, 1.76);
  }
  world.traverse((o) => {
    if (o instanceof T.Mesh) {
      disposables.push(o.material);
      if (o.geometry === floorGeo) disposables.push(o.material.map);
    }
  });
  let batches = new Map<string, T.Mesh[]>();
  for (let m of set.children as T.Mesh[]) {
    let key =
      m.material instanceof T.Material ? m.material.uuid + m.geometry.uuid : "";
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key)!.push(m);
  }
  for (let list of batches.values()) {
    let m = new T.InstancedMesh(
      list[0].geometry,
      list[0].material,
      list.length,
    );
    list.forEach((o, i) => {
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    world.add(m);
    disposables.push(m);
  }
}
