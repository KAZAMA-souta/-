import "./style.css";
import { camera, canvas, resize } from "./base";
import { Match } from "./match";
import { use, keys } from "./abilities";
import { desktop, menu, hud, prefs, ui, config } from "./ui";
import { render, build, lobby } from "./view";
import { sound, music } from "./sound";
import { Vector3 as V } from "three";
let g = new Match(true, 0),
  page = "boot",
  back = "home",
  held = new Set<string>(),
  ads = false,
  firing = false,
  stamp = performance.now(),
  draw = 0;
const locked = () => document.pointerLockElement === canvas;
let trying = false,
  tap = false,
  jump = false;
function lock() {
  if (locked() || trying || page !== "play") return;
  trying = true;
  try {
    Promise.resolve(canvas.requestPointerLock())
      .catch(() => {})
      .finally(() => (trying = false));
  } catch {
    trying = false;
  }
}
function clear() {
  held.clear();
  ads = firing = tap = jump = false;
}
function show(id: string) {
  clear();
  page = id;
  if (id === "pause" || id === "shop") back = "resume";
  if (id === "home") back = "home";
  if (id === "play") lock();
  else if (locked()) document.exitPointerLock();
  menu(page, g, back);
  resize(config.quality);
}
async function launch(next = false) {
  g = new Match(prefs.training, prefs.hero, next ? g : undefined);
  show("loading");
  await loaded;
  build(g);
  setTimeout(() => {
    if (page === "loading") {
      show("play");
      sound("go");
    }
  }, 650);
}
function click(id: string) {
  sound("ui");
  if (id === "fullscreen" || id === "quit") {
    desktop?.postMessage(id);
    return;
  }
  if (/^h\d$/.test(id)) {
    prefs.hero = +id[1];
    show(page);
  } else if (/^m\d$/.test(id)) {
    prefs.training = id === "m1";
    show("map");
  } else if (id[0] === "w") {
    g.equip(+id[1], true);
    if (g.me.gun === +id[1]) show("play");
    else document.querySelector("#tip")!.textContent = g.toast;
  } else if (id === "launch" || id === "next") launch(id === "next");
  else if (id === "resume") show("play");
  else if (id === "sound") {
    config.volume = config.volume ? 0 : 0.45;
    localStorage.setItem("zero1", JSON.stringify(config));
    show(page);
  } else {
    if (id === "home") back = "home";
    if (id === "pause") back = "resume";
    if ((id === "settings" || id === "help") && page === "pause")
      back = "pause";
    show(id);
  }
}
ui.onclick = (e) => {
  let id = (e.target as HTMLElement).closest("button")?.dataset.id;
  if (id) click(id);
};
window.onresize = () => resize(config.quality);
document.onpointerlockchange = () => {
  if (!locked() && page === "play") show("pause");
};
window.onblur = () => {
  if (page === "play") show("pause");
  clear();
};
window.oncontextmenu = (e) => e.preventDefault();
window.onmousedown = (e) => {
  if (page !== "play") return;
  if (!locked()) lock();
  if (e.button === 0) firing = tap = true;
  if (e.button === 2) ads = true;
};
window.onmouseup = (e) => {
  if (e.button === 0) firing = false;
  if (e.button === 2) ads = false;
};
function look(dx: number, dy: number) {
  let u = g.me;
  u.yaw -= dx;
  u.pitch = Math.max(-1.48, Math.min(1.48, u.pitch - dy));
}
window.onmousemove = (e) => {
  if (page === "play" && (locked() || e.buttons)) {
    let k = 0.002 * config.sensitivity * (ads ? 0.54 : 1);
    look(e.movementX * k, e.movementY * k);
  }
};
window.onkeydown = (e) => {
  let code = e.code;
  if (code === "F11" && desktop) {
    e.preventDefault();
    if (!e.repeat) desktop.postMessage("fullscreen");
    return;
  }
  if (code === "Escape" && !e.repeat) {
    if (page === "play") show("pause");
    else if (["pause", "shop"].includes(page)) show("play");
    else if (["hero", "map", "settings", "help"].includes(page)) click(back);
    return;
  }
  if (page === "shop" && code === "KeyB" && !e.repeat) {
    show("play");
    return;
  }
  if (page !== "play") return;
  e.preventDefault();
  held.add(code);
  if (e.repeat || !g.me.hp) return;
  if (code === "Space") jump = true;
  if (code === "KeyB") show("shop");
  if (code === "KeyF") g.pickup();
  if (code === "KeyR") g.refill(g.me);
  if (/^Digit[1-6]$/.test(code)) g.equip(+code.slice(-1) - 1);
  let k = keys.indexOf(code.slice(3));
  if (k >= 0) use(g, g.me, k);
};
window.onkeyup = (e) => held.delete(e.code);
const down = (s: string) => +held.has(s);
let foot = 0;
function step(dt: number) {
  let u = g.me;
  if (u.hp) {
    look(
      (down("ArrowRight") - down("ArrowLeft")) * dt * 2,
      (down("ArrowDown") - down("ArrowUp")) * dt * 1.5,
    );
    let d = u
      .forward()
      .multiplyScalar(down("KeyW") - down("KeyS"))
      .addScaledVector(
        new V(Math.cos(u.yaw), 0, -Math.sin(u.yaw)),
        down("KeyD") - down("KeyA"),
      );
    u.low = !!down("ControlLeft") || g.blocked(u.pos, 1.8);
    g.walk(u, d, dt, down("ShiftLeft") ? 0.46 : ads ? 0.65 : 1, jump);
    jump = false;
    if (d.length() && u.ground && g.clock > foot) {
      foot = g.clock + 0.37;
      sound("foot", down("ShiftLeft") ? 0.1 : 0.4);
    }
    if (firing || tap) g.fire(u, ads);
    tap = false;
  }
  g.step(dt);
}
function loop(time: number) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.12, (time - stamp) / 1000);
  stamp = time;
  if (page === "play") {
    while (dt > 0) {
      let t = Math.min(dt, 1 / 90);
      step(t);
      dt -= t;
    }
    if (g.winner >= 0) {
      sound(g.winner ? "loss" : "win");
      show("result");
      return;
    }
    music(time, true);
    render(g, ads, time / 1000);
    if (time > draw) {
      hud(g, held.has("Tab"), ads, locked());
      draw = time + 50;
    }
  } else if (
    !["pause", "loading", "shop", "result"].includes(page) &&
    back !== "pause"
  ) {
    lobby(time / 1000);
    if (page === "hero") inspect(prefs.hero, time / 1000);
    music(time);
  }
}
ui.innerHTML =
  '<div class="center"><img src="./mark.svg"><h2>零界协议</h2><small>ZERO　PROTOCOL</small></div>';
setTimeout(() => show("home"), 1150);
requestAnimationFrame(loop);
if (import.meta.env.DEV || import.meta.env.MODE === "test")
  Object.assign(window, {
    debugGame: () => ({ g, page, launch, show, ads, camera, prefs, use }),
  });

import { inspect } from "./gallery";
import { loaded } from "./actors";
