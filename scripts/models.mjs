import * as T from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { writeFileSync } from "node:fs";
globalThis.FileReader = class {
  async readAsArrayBuffer(b) {
    this.result = await b.arrayBuffer();
    this.onloadend();
  }
};
const scene = new T.Scene(),
  ink = 0x111a2a,
  steel = 0x455779,
  white = 0xdceafa;
let chunks = {},
  root;
function group(name) {
  root = new T.Group();
  root.name = name;
  scene.add(root);
  chunks = {};
}
function piece(c, x, y, z, w, h, d, r = 0, s = 0, shape = 0) {
  let g =
    shape === 1
      ? new T.CylinderGeometry(0.5, 0.5, 1, 10)
          .toNonIndexed()
          .rotateX(Math.PI / 2)
      : shape === 2
        ? new T.IcosahedronGeometry(0.5, 1)
        : new RoundedBoxGeometry(1, 1, 1, 1, 0.105);
  g.scale(w, h, d).rotateX(r).rotateZ(s).translate(x, y, z);
  (chunks[c] ??= []).push(g);
}
function flush(accent) {
  for (let [key, items] of Object.entries(chunks)) {
    let c = +key;
    let mat = new T.MeshStandardMaterial({
      color: c,
      roughness: 0.48,
      metalness: 0.22,
      emissive: c === accent ? c : 0,
      emissiveIntensity: 0.72,
    });
    let mesh = new T.Mesh(mergeGeometries(items), mat);
    mesh.name =
      (c === accent ? "light" : c === white ? "coat" : "shell") +
      "_" +
      root.name +
      "_" +
      key;
    root.add(mesh);
  }
}
for (let [i, a] of [
  0x47edff, 0xff554b, 0xfebe32, 0x88aeff, 0xc599ff, 0x79ffbd,
].entries()) {
  group("gear" + i);
  let l = [0.23, 0.54, 0.37, 0.72, 0.49, 0.42][i],
    w = [0.09, 0.134, 0.115, 0.12, 0.16, 0.062][i];
  piece(ink, 0, -0.115, 0.04, 0.091, 0.25, 0.118, -0.27);
  piece(steel, 0, -0.12, 0.043, 0.1, 0.18, 0.08, -0.27);
  piece(a, 0, -0.18, 0.08, 0.103, 0.025, 0.095, -0.27);
  if (i === 5) {
    piece(steel, 0, 0, 0, 0.21, 0.045, 0.1);
    piece(white, 0, 0.22, 0, 0.08, 0.44, 0.04, 0, -0.1);
    piece(a, 0.05, 0.23, 0, 0.018, 0.44, 0.044, 0, -0.1);
    piece(ink, 0, 0.19, 0, 0.025, 0.33, 0.046, 0, -0.1);
  } else {
    piece(ink, 0, 0, -l * 0.29, w, 0.14, l + 0.12);
    piece(
      i === 2 ? steel : white,
      0,
      0.033,
      -l * 0.52,
      w + 0.009,
      0.104,
      l * 0.72,
    );
    piece(steel, 0, 0.082, -l * 0.3, w * 0.65, 0.027, l + 0.07);
    piece(a, 0, 0.069, 0.016, w * 1.04, 0.018, l * 0.3);
    piece(a, 0, 0.002, 0.065 + l * 0.21, w * 0.62, 0.02, 0.012);
    for (let s of [-1, 1]) {
      piece(a, s * w * 0.52, 0.028, -l * 0.52, 0.012, 0.018, l * 0.53);
      for (let j = 0; j < 5; j++)
        piece(
          ink,
          s * w * 0.56,
          0.018,
          -l * 0.72 + j * 0.027,
          0.014,
          0.062,
          0.013,
          0.32,
        );
      piece(steel, s * w * 0.38, 0.102, 0.064, 0.014, 0.041, 0.064);
      piece(a, s * w * 0.38, 0.112, 0.098, 0.014, 0.014, 0.008);
    }
    if (i > 0) {
      piece(ink, 0, -0.126, -0.134, 0.083, 0.23, 0.11, i === 2 ? 0.4 : -0.23);
      piece(steel, 0, -0.22, -0.14, 0.1, 0.046, 0.126);
      piece(ink, 0, 0, -l, w * 0.7, w * 0.7, l * 0.54, 0, 0, 1);
      piece(a, 0, 0, -l * 1.18, w * 0.73, w * 0.73, 0.034, 0, 0, 1);
      piece(steel, 0, -0.013, 0.203, w, 0.134, 0.19);
      piece(ink, 0, 0, 0.302, w * 1.12, 0.164, 0.05);
      piece(a, 0, 0.01, 0.33, 0.06, 0.015, 0.01);
    }
    if (i === 3) {
      piece(ink, 0, 0.168, -0.09, 0.136, 0.136, 0.4, 0, 0, 1);
      piece(a, 0, 0.168, 0.112, 0.11, 0.11, 0.01, 0, 0, 1);
    }
    if (i === 4)
      for (let s of [-1, 1])
        piece(steel, s * 0.055, -0.018, -0.54, 0.09, 0.09, 0.32, 0, 0, 1);
  }
  // Unoccupied gear for scene pickups and the third-person rig
  const firstPerson = root,
    parts = chunks;
  group("field" + i);
  chunks = parts;
  flush(a);
  root = firstPerson;
  // glove and forearm
  piece(ink, 0, -0.15, 0.09, 0.136, 0.17, 0.175, 0.25, 0, 2);
  piece(steel, 0.057, -0.17, 0.245, 0.135, 0.155, 0.3, 0.28, -0.19);
  piece(a, 0.05, -0.15, 0.181, 0.14, 0.16, 0.04, 0.28);
  if (i > 0 && i < 5) {
    piece(ink, -0.04, -0.094, -0.32, 0.182, 0.143, 0.164, 0.2, 0, 2);
    piece(steel, -0.16, -0.21, -0.22, 0.18, 0.46, 0.176, -0.65, -0.62);
    piece(a, -0.106, -0.147, -0.27, 0.18, 0.038, 0.168, -0.65, -0.62);
  }
  flush(a);
}
import { agents } from "./agents.mjs";
agents(scene);
writeFileSync(
  "public/kit.glb",
  Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true })),
);
