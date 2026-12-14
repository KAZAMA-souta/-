import * as T from "three";
import { loaded, avatar3D } from "./actors";
import { heroes } from "./abilities";
const scene = new T.Scene(),
  viewer = new T.PerspectiveCamera(31, 1, 0.05, 15);
let view: T.WebGLRenderer | undefined,
  hero = -1,
  rot = 0.46,
  zoom = 1,
  drag = false,
  figure: T.Group;
const rim = new T.DirectionalLight(0x62edff, 4),
  key = new T.DirectionalLight(0xffeee6, 2.3);
key.position.set(-2, 3, -3);
rim.position.set(2, 2, 1);
scene.add(key, rim, new T.HemisphereLight(0xe3f3ff, 0x8990b6, 1.8));
const stage = new T.Mesh(
  new T.CylinderGeometry(0.525, 0.6, 0.07, 48),
  new T.MeshStandardMaterial({ color: 0x102742 }),
);
stage.position.y = -0.035;
scene.add(stage);
const stripe = new T.Mesh(
  new T.TorusGeometry(0.51, 0.007, 6, 64),
  new T.MeshBasicMaterial(),
);
stripe.rotation.x = Math.PI / 2;
scene.add(stripe);
let ready = false;
loaded.then(() => (ready = true));
export function inspect(i: number, t: number) {
  let div = document.querySelector<HTMLElement>(".bigface");
  if (!div || !ready) return;
  if (!view) {
    view = new T.WebGLRenderer({ alpha: true, antialias: true });
    view.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    let el = view.domElement;
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      drag = true;
    };
    el.onlostpointercapture = () => (drag = false);
    el.onpointermove = (e) => {
      if (drag) rot -= e.movementX * 0.013;
    };
    el.onwheel = (e) => {
      zoom = T.MathUtils.clamp(zoom - e.deltaY * 0.0012, 1, 2.23);
    };
    el.ondblclick = () => {
      rot = 0.46;
      zoom = 1;
    };
  }
  if (!div.contains(view.domElement)) {
    div.append(view.domElement);
    zoom = 1;
    rot = 0.46;
    drag = false;
  }
  if (hero !== i) {
    if (figure) scene.remove(figure);
    hero = i;
    figure = avatar3D(i);
    scene.add(figure);
    stripe.material.color.set(heroes[i][3]);
    rim.color.copy(stripe.material.color);
  }
  let w = div.clientWidth,
    h = div.clientHeight;
  if (view.domElement.clientWidth !== w || view.domElement.clientHeight !== h)
    view.setSize(w, h);
  viewer.aspect = w / h;
  viewer.updateProjectionMatrix();
  viewer.position.set(0, 1.04 + 0.37 * (zoom - 1), -4.19 / zoom);
  viewer.lookAt(0, 0.94 + 0.38 * (zoom - 1), 0);
  figure.rotation.y = rot + Math.sin(t * 0.6) * 0.11;
  figure.children[0].position.y = Math.sin(2 * t) * 0.007;
  figure.children[1].rotation.z = -0.115;
  figure.children[2].rotation.z = 0.115;
  figure.children[3].rotation.x = 0.09 + Math.sin(t * 2) * 0.034;
  figure.children[4].rotation.x = -0.12;
  view.render(scene, viewer);
}
