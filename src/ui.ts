import { heroes, keys, skills } from "./abilities";
import { guns } from "./sim";
import { Match, sites } from "./match";
export const ui = document.querySelector<HTMLElement>("#ui")!;
export const config = {
  sensitivity: 1,
  volume: 0.45,
  quality: 1,
  ...JSON.parse(localStorage.getItem("zero1") || "{}"),
};
export const desktop = (
  window as Window & {
    chrome?: { webview?: { postMessage: (text: string) => void } };
  }
).chrome?.webview;
export const prefs = { hero: 0, training: false };
const glyph = (d: string) =>
  '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  d +
  '"/></svg>';
const icons = {
  settings: "M12 2l9 5v10l-9 5-9-5V7zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  aim: "M3 12h5m8 0h5M12 3v5m0 8v5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  team: "M12 3l9 5v8l-9 5-9-5V8zM7 10l5 4 5-4M7 14l5 4 5-4",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6",
  go: "M4 4l8 8-8 8m9-16 8 8-8 8",
};
const avatar = (i: number) =>
  '<div class="face" style="background-position:' + i * 25 + '% 19%"></div>';
const act = (id: string, label: string, cl = "") =>
  '<button data-id="' + id + '" class="' + cl + '">' + label + "</button>";
export function buttons() {
  return heroes
    .map(([n], i) =>
      act(
        "h" + i,
        avatar(i) + "<em>" + n + "</em>",
        i === prefs.hero ? "chosen" : "",
      ),
    )
    .join("");
}
export function menu(page: string, g: Match, back: string) {
  let i = prefs.hero,
    [cn, en, role, color, story] = heroes[i],
    tr = prefs.training;
  let start = act("launch", "开始游戏" + glyph(icons.go), "primary");
  let tabs = ["home", "hero", "map", "help"];
  let header =
    '<header><img src="./mark.svg"><b>ZERO <br> PROTOCOL</b><nav>' +
    tabs
      .map((x, k) =>
        act(
          x,
          ["大厅", "英雄", "模式", "操作指南"][k],
          page === x ? "active" : "",
        ),
      )
      .join("") +
    '</nav><span class="status"><i></i> 本地模式</span>' +
    act("sound", glyph(config.volume ? icons.sound : icons.mute), "icon") +
    act("settings", glyph(icons.settings), "icon") +
    (desktop
      ? act(
          "fullscreen",
          glyph("M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"),
          "icon",
        ) + act("quit", glyph("M12 2v10m-6-7a9 9 0 1 0 12 0"), "icon")
      : "") +
    "</header>";
  let close = act(page === "result" ? "home" : back, "×", "close");
  let card = (title: string, s: string) =>
    '<section class="panel">' +
    close +
    "<small> / /　ZERO PROTOCOL</small><h2>" +
    title +
    "</h2>" +
    s +
    "</section>";
  let body = "";
  switch (page) {
    case "home":
      body =
        '<div class="art ' +
        (i ? "alt" : "") +
        '">' +
        (i ? avatar(i) : '<img src="./blade.png">') +
        '</div><main><small class="season">SEASON　01　<i></i>　霓 潮 初 启</small><h1>零界协议</h1><div class="word">ZERO PROTOCOL</div><div class="queue">' +
        act(
          "map",
          glyph(tr ? icons.aim : icons.team) +
            "<span>" +
            (tr ? "自由训练" : "战术对抗") +
            " <b>" +
            (tr ? "训练场" : "5 V 5　AI") +
            "</b></span> <strong>⌄</strong>",
          "mode",
        ) +
        start +
        '</div></main><footer><small>出战英雄　<span>/　SELECT AGENT</span></small><div class="portraits">' +
        buttons() +
        "</div></footer>" +
        act(
          "hero",
          "<small>0" +
            (i + 1) +
            "　/　" +
            role +
            "</small><div>" +
            cn +
            " <b>" +
            en +
            "</b></div><aside>" +
            skills
              .slice(i * 4, i * 4 + 4)
              .map((x) => glyph(x[3]))
              .join("") +
            "</aside>",
          "agent",
        );
      break;
    case "hero":
      body =
        '<section class="panel bio"><div class="bigface">' +
        "<small>3D　/　拖动旋转　·　滚轮缩放</small></div><article>" +
        close +
        "<small>0" +
        (i + 1) +
        "　 /　" +
        role +
        "</small><h2>" +
        cn +
        "　" +
        en +
        "</h2><p>" +
        story +
        "</p>" +
        skills
          .slice(i * 4, i * 4 + 4)
          .map(
            ([n, t, s, d], k) =>
              '<div class="skill">' +
              glyph(d) +
              "<div><b>" +
              keys[k] +
              "　" +
              n +
              "</b>　" +
              t +
              " s<br>" +
              s +
              "</div></div>",
          )
          .join("") +
        '<div class="portraits">' +
        buttons() +
        "</div>" +
        act("home", "确认出战", "primary") +
        "</article></section>";
      break;
    case "map":
      body = card(
        "选择战场",
        '<div class="maps">' +
          ["霓虹港湾", "校准训练场"]
            .map((n, k) =>
              act(
                "m" + k,
                "<small>0" +
                  (k + 1) +
                  " / " +
                  (k ? "TRAINING" : "5 V 5　AI") +
                  "</small><h3>" +
                  n +
                  "</h3>" +
                  (k ? "无限练习 · 全装备开放" : "轮换据点 · 三局两胜"),
                tr === !!k ? "on" : "",
              ),
            )
            .join("") +
          "</div>" +
          start,
      );
      break;
    case "settings":
      body = card(
        "游戏设置",
        ["sensitivity", "volume", "quality"]
          .map(
            (x, k) =>
              "<label>" +
              ["鼠标灵敏度", "声音音量", "渲染分辨率"][k] +
              '<input id="' +
              x +
              '" type="range" min="' +
              [0.1, 0, 0.5][k] +
              '" max="' +
              [3, 1, 1.25][k] +
              '" step=".05" value="' +
              config[x] +
              '"><output>' +
              config[x] +
              "</output></label>",
          )
          .join("") + act(back, "完成", "primary"),
      );
      break;
    case "help":
      body = card(
        "操作指南",
        "<p>港湾的相位环失控了。抢先接管闪烁的节点，让城市回到现实。</p><p>争夺 A 或 B，圈内人数占优即可推进。达到 100% 或击破敌方全队获胜，先胜两局结束。阵亡后自动观战。</p><hr><p>WASD　移动　　 Shift　静步　　 Ctrl　蹲伏　　 空格　跳跃<br>鼠标　转向　　 左键　射击　　 右键　瞄准　　 R　换弹<br>1 – 6　切换　　 B　购买　　 F　拾取　　 C Q E X　技能<br>Tab　战绩　　 Esc　暂停　　 ↑ ↓ ← →　备用视角控制</p>" +
          act(back, "返回", "primary"),
      );
      break;
    case "pause":
      body = card(
        "游戏暂停",
        act("resume", "继续游戏", "primary") +
          act("settings", "游戏设置") +
          act("help", "操作指南") +
          act("home", "退出对局"),
      );
      break;
    case "shop":
      body = card(
        "补给站　¥ " + g.me.cash,
        '<div class="wares">' +
          guns
            .map((w, j) =>
              act(
                "w" + j,
                "<small>" +
                  (j + 1) +
                  " / " +
                  w.kind +
                  "</small><h3>" +
                  w.name +
                  "</h3>" +
                  (g.me.owned[j] ? "已拥有" : "¥ " + w.price),
                g.me.gun === j ? "on" : "",
              ),
            )
            .join("") +
          '</div><p id="tip">选择装备即可购买并切换　 /　B 返回</p>' +
          act("resume", "返回战场", "primary"),
      );
      break;
    case "loading":
      body =
        '<div class="center"><small>LINKING　/　01</small><h2>' +
        (tr ? "校准训练场" : "霓虹港湾") +
        "</h2><progress></progress></div>";
      break;
    case "result": {
      let final = g.scores.includes(2);
      body = card(
        (final ? "比赛" : "回合") + (g.winner ? "失败" : "胜利"),
        "<h2>" +
          g.scores.join("　:　") +
          "</h2><p>" +
          g.reason +
          "　 /　 击破 " +
          g.me.kills +
          "　 阵亡 " +
          g.me.deaths +
          "</p>" +
          act(
            final ? "launch" : "next",
            final ? "再战一场" : "下一回合",
            "primary",
          ) +
          act("home", "返回大厅"),
      );
      break;
    }
    case "play":
      body =
        '<div id="hud"></div><canvas id="radar" width="220" height="220"></canvas>';
      break;
  }
  ui.className = page;
  ui.style.setProperty("--hero", color);
  ui.innerHTML =
    (tabs.includes(page) || (page === "settings" && back === "home")
      ? header
      : "") + body;
  ui.querySelectorAll("input").forEach(
    (x) =>
      (x.oninput = () => {
        config[x.id] = Number(x.value);
        x.nextElementSibling!.textContent = x.value;
        localStorage.setItem("zero1", JSON.stringify(config));
      }),
  );
}
export function hud(g: Match, tab: boolean, aim: boolean, locked: boolean) {
  let u = g.me,
    i = u.gun,
    t = Math.ceil(g.time),
    a = sites[g.site];
  let html =
    '<div class="score"><b>' +
    g.scores[0] +
    "</b>" +
    (g.training
      ? "自由训练"
      : Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0")) +
    "<b>" +
    g.scores[1] +
    '</b></div><div class="objective">' +
    (g.training
      ? "B 补给站　 /　击破 " + u.kills + "　/　可破坏橙箱与玻璃"
      : "争夺 " +
        (g.site ? "B" : "A") +
        "　" +
        (g.capture < 0 ? "赤" : "蓝") +
        " " +
        Math.floor(Math.abs(g.capture)) +
        "%　 " +
        Math.round(a.distanceTo(u.pos)) +
        " m") +
    "</div>";
  html +=
    '<div class="feed">' +
    g.feed.join("<br>") +
    '</div><div class="vitals">' +
    avatar(u.hero) +
    "<div><b>✚ " +
    Math.ceil(u.hp) +
    "</b>　 ◈ " +
    u.armor +
    '<meter max="100" value="' +
    u.hp +
    '"></meter></div></div>';
  html +=
    '<div class="bar">' +
    u.cd
      .map(
        (c, j) =>
          '<div title="' +
          skills[u.hero * 4 + j][0] +
          '">' +
          (c ? Math.ceil(c) : glyph(skills[u.hero * 4 + j][3])) +
          "<small>" +
          keys[j] +
          "</small></div>",
      )
      .join("") +
    "</div>";
  html +=
    '<div class="ammo">' +
    (u.reload ? "换弹中" : guns[i].name) +
    "　" +
    (i === 5 ? "∞" : "<b>" + u.ammo[i] + "</b> / " + u.reserve[i]) +
    "<br><small>B　补给站　 ¥ " +
    u.cash +
    "</small></div>";
  if (u.hp) {
    if (g.castTime > 0)
      html +=
        '<div class="flash" style="opacity:' +
        Math.min(1, g.castTime * 3) +
        '">' +
        glyph(skills[g.castId][3]) +
        skills[g.castId][0] +
        "</div>";
    html +=
      '<div class="buff">' +
      [u.guard, u.boost, u.blind, u.mark, u.slow]
        .map((t, j) =>
          t > 0
            ? ["减伤", "超频", "致盲", "被标记", "减速"][j] +
              " " +
              Math.ceil(t) +
              " s　"
            : "",
        )
        .join("") +
      "</div>";
    html +=
      '<div class="reticle" style="--r:' +
      (aim ? 3 : 6 + Math.hypot(u.vel.x, u.vel.z) + Math.min(7, u.delay * 55)) +
      'px"></div>';
    if (i === 3 && aim) html += '<div class="scope"></div>';
    if (g.hit > 0) html += '<div class="hit">╳<br>' + g.combo + "</div>";
    if (u.hurt > 0) html += '<div class="hurt"></div>';
    if (u.blind > 0) html += '<div class="blind"></div>';
    html +=
      '<div class="toast">' +
      (g.drops.some((d) => u.pos.distanceTo(d.p) < 2)
        ? "F　拾取装备"
        : g.messageTime > 0
          ? g.toast
          : "") +
      "</div>";
  } else html += '<div class="toast">已阵亡　/　正在观战</div>';
  if (!locked) html += '<div class="hint">点击画面锁定鼠标</div>';
  if (tab)
    html +=
      '<section class="panel board">战绩　/　击破　·　阵亡' +
      g.units
        .filter((b) => !b.decoy)
        .map(
          (b) =>
            '<p class="t' +
            b.team +
            '">' +
            b.name +
            "　" +
            heroes[b.hero][0] +
            "<span>" +
            b.kills +
            "　　 " +
            b.deaths +
            "</span></p>",
        )
        .join("") +
      "</section>";
  document.querySelector("#hud")!.innerHTML = html;
  let ctx = document
    .querySelector<HTMLCanvasElement>("#radar")!
    .getContext("2d")!;
  ctx.setTransform(4, 0, 0, 4, 110, 110);
  ctx.clearRect(-28, -28, 56, 56);
  ctx.fillStyle = "#7890a8";
  for (let { b } of g.blocks)
    if (!b.min.y)
      ctx.fillRect(b.min.x, b.min.z, b.max.x - b.min.x, b.max.z - b.min.z);
  if (!g.training)
    sites.forEach((s, j) => {
      ctx.fillStyle = j === g.site ? "#ffd85e" : "#7890a8";
      ctx.font = "bold 4px Arial";
      ctx.fillText(j ? "B" : "A", s.x - 1, 1);
    });
  for (let b of g.units)
    if (b.hp && (!b.team || b.mark || g.see(u.eye(), b.eye()))) {
      ctx.fillStyle = b === u ? "white" : b.team ? "#ff465a" : "#4bfffc";
      ctx.beginPath();
      ctx.arc(b.pos.x, b.pos.z, 1, 0, 7);
      ctx.fill();
      if (b === u) {
        ctx.save();
        ctx.translate(u.pos.x, u.pos.z);
        ctx.rotate(-u.yaw);
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(-1.6, -1);
        ctx.lineTo(1.6, -1);
        ctx.fill();
        ctx.restore();
      }
    }
}
