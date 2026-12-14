import * as T from "three";
import { world, renderer, scene, camera, part, v } from "./base";
import { Match } from "./match";
const hall = new T.Scene(),
  cam = new T.PerspectiveCamera(50, 1, 0.1, 80);
let bg = new T.TextureLoader().load("./port.png");
bg.colorSpace = T.SRGBColorSpace;
let plane = new T.Mesh(
  new T.PlaneGeometry(36, 20.25),
  new T.MeshBasicMaterial({ map: bg }),
);
hall.add(plane);
const dust = new T.Points(
  new T.BufferGeometry().setFromPoints(
    Array.from({ length: 360 }, () =>
      v(
        Math.random() * 34 - 17,
        Math.random() * 22 - 11,
        Math.random() * 6 + 1,
      ),
    ),
  ),
  new T.PointsMaterial({
    size: 0.033,
    color: 0x69ffff,
    transparent: true,
    opacity: 0.8,
  }),
);
hall.add(dust);
export function lobby(t: number) {
  cam.aspect = camera.aspect;
  cam.updateProjectionMatrix();
  cam.position.set(
    Math.sin(t * 0.22) * 0.8,
    Math.cos(t * 0.25) * 0.35,
    Math.min(20, 36 / cam.aspect),
  );
  dust.rotation.z = t * 0.018;
  renderer.render(hall, cam);
}

import { port, sky, neon } from "./port";
import { initActors, drawActors } from "./actors";
sky(bg);
export function build(g: Match) {
  port(g);
  initActors(g);
}
export function render(g: Match, ads: boolean, t: number) {
  neon(t);
  drawActors(g, ads, t);
}
