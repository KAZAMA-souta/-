import * as T from "three";
export const V = T.Vector3,
  v = (x = 0, y = 0, z = 0) => new V(x, y, z),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(72, 1, 0.025, 160),
  renderer = new T.WebGLRenderer({ antialias: true, alpha: true }),
  canvas = renderer.domElement;
document.body.prepend(canvas);
camera.rotation.order = "YXZ";
export function resize(scale = 1) {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5) * scale);
  renderer.setSize(innerWidth, innerHeight);
}
resize();
scene.background = new T.Color(0x6492ce);
scene.fog = new T.FogExp2(0x6890bd, 0.018);
export const sun = new T.DirectionalLight(0xffdfc7, 2.1);
sun.position.set(16, 35, 14);
scene.add(new T.HemisphereLight(0xcdeaff, 0xbe96b4, 1.85), sun, camera);
const mats = new Map<string, T.Material>();
export function material(c: string) {
  if (!mats.has(c))
    mats.set(
      c,
      c.startsWith("!")
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshStandardMaterial({ color: c, roughness: 0.62 }),
    );
  return mats.get(c)!;
}
const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 10),
  orb = new T.SphereGeometry(0.5, 12, 8);
export function part(
  g: T.Object3D,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  shape = 0,
) {
  let o = new T.Mesh([cube, tube, orb][shape], material(c));
  o.scale.set(w, h, d);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
export const world = new T.Group();
scene.add(world);
