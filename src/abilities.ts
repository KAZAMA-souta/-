import { Box3, Vector3 as V } from "three";
import { Simulation, Unit, up, guns } from "./sim";
export const heroes = [
  [
    "苍刃",
    "BLADE",
    "决斗者",
    "#50faff",
    "裂隙信使，能将自身的运动轨迹折叠成短暂的实体。",
  ],
  [
    "雾鸦",
    "RAVEN",
    "控场者",
    "#c192ff",
    "黑潮电台的最后一位播音员，借暗频抹去港区的光。",
  ],
  [
    "星瞳",
    "IRIS",
    "侦察者",
    "#ffb747",
    "航路测绘师。在她的视野里，每段回波都有名字。",
  ],
  [
    "铁壁",
    "BASTION",
    "守卫者",
    "#81adff",
    "外环船坞的筑桥人，用重力锚撑起最后一道防线。",
  ],
  [
    "灵汐",
    "LUMINA",
    "支援者",
    "#77ffbc",
    "潮汐实验室的医师，让队友的脉搏与海面同步。",
  ],
];
export const keys = ["C", "Q", "E", "X"];
export const skills: [string, number, string, string][] = [
  [
    "残影诱饵",
    14,
    "制造持续 6 秒的移动诱饵，吸引敌方 AI。",
    "M4 7l5-4 6 4v9l-6 5-5-5zM15 3l6 5v8l-6 5",
  ],
  [
    "能量闪光",
    12,
    "干扰 16 米内视线相通的敌人 3 秒。",
    "M12 1l2 8 8 3-8 2-2 9-3-9-8-2 8-3z",
  ],
  [
    "瞬影冲刺",
    7,
    "沿面朝方向突进最多 6 米。",
    "M2 6l8 6-8 6m9-14 10 8-10 8 4-8z",
  ],
  [
    "超频领域",
    32,
    "8 秒内提升附近队友的移动与攻击速度。",
    "M14 2L4 14h7l-1 8 10-13h-7z",
  ],
  [
    "暗影陷阱",
    11,
    "部署 15 秒。触发后减速 4 秒并造成 35 伤害。",
    "M2 5l10 10L22 5l-4 13H6zM9 6l3-3 3 3-3 3z",
  ],
  [
    "幻影干扰",
    14,
    "令 20 米内敌人减速并延迟攻击 2 秒。",
    "M3 7h11l-4 5h11M4 17h9l-2 4M16 3l4 4-4 2",
  ],
  [
    "虚空烟幕",
    16,
    "在前方投射 9 秒的遮蔽球。",
    "M4 18a4 4 0 0 1 1-8 7 7 0 0 1 14 0 4 4 0 0 1 1 8zM8 14l4-4 4 4",
  ],
  [
    "永夜降临",
    38,
    "全场敌方视野受限、减速 5 秒。",
    "M13 2a10 10 0 1 0 9 12A10 10 0 0 1 13 2z",
  ],
  [
    "侦察无人机",
    17,
    "派出前进 8 秒的无人机，标记沿途敌人。",
    "M2 6h6v4H2zM16 6h6v4h-6zM5 10l7 8 7-8M9 14h6",
  ],
  ["感应脉冲", 10, "显示 18 米内敌人位置 5 秒。", "M1 12h6l3-9 4 18 3-9h6"],
  [
    "全息扫描",
    14,
    "穿透地形标记前方扇区敌人 8 秒。",
    "M3 5v14l18-7zM8 5l13 5M8 19l13-5",
  ],
  [
    "全域感知",
    34,
    "全图标记所有敌人 10 秒。",
    "M1 12Q12-3 23 12 12 27 1 12zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  ],
  [
    "感应装置",
    14,
    "放置 20 秒信标，标记并减速 6 米内敌人。",
    "M12 5v14m-6 2h12M8 5q-5 5 0 10M16 5q5 5 0 10",
  ],
  [
    "能量壁垒",
    15,
    "前方生成拦截双方射线的力场，持续 7 秒。",
    "M2 6l10-3 10 3v13l-10-3-10 3zM12 3v13M6 6v11M18 6v11",
  ],
  [
    "防御护盾",
    16,
    "补充 65 护盾，上限 100。",
    "M3 4l9-2 9 2v8q-1 5-9 10-8-5-9-10zM7 11l4 4 6-7",
  ],
  [
    "钢铁领域",
    36,
    "10 秒内附近友军获得 55% 减伤。",
    "M2 19V5h4v5h4V4h4v6h4V5h4v14zM10 19v-4h4v4",
  ],
  [
    "能量补给",
    12,
    "为 10 米内友军补满弹药并增加 20 护盾。",
    "M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9",
  ],
  [
    "净化脉冲",
    13,
    "解除附近友军的干扰、标记与减速并短暂减伤。",
    "M12 2Q-4 21 12 22 28 21 12 2zM8 14l3 3 5-6",
  ],
  [
    "治疗链接",
    11,
    "与 12 米内友军共享治疗，每秒恢复 12，持续 5 秒。",
    "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  ],
  [
    "生命共鸣",
    40,
    "全队恢复 70 生命和 35 护盾。",
    "M12 21L3 12Q-1 1 9 4l3 3 3-3q10-3 6 8zM6 12h4l2-3 2 6 2-3h2",
  ],
];
export function use(g: Simulation, u: Unit, k: number) {
  if (!u.hp || u.cd[k]) return false;
  let id = u.hero * 4 + k,
    [name, cd] = skills[id],
    p = u.pos.clone(),
    d = u.forward(),
    color = heroes[u.hero][3];
  u.cd[k] = cd;
  if (u === g.me) {
    g.castId = id;
    g.castTime = 1;
    g.messageTime = 0;
  }
  g.fx(p, u.eye(), color, "cast", id);
  function area(r: number, t: number, offset = 0) {
    let z = {
      id,
      r,
      t,
      owner: u,
      p: p
        .clone()
        .addScaledVector(
          d,
          Math.min(offset, Math.max(0, g.distance(u.eye(), d) - 0.4)),
        ),
      d,
    };
    g.zones.push(z);
    return z;
  }
  let all = g.units.filter((b) => b.hp && !b.decoy),
    enemies = all.filter((b) => b.team !== u.team),
    friends = all.filter((b) => b.team === u.team);
  let near = (b: Unit) => p.distanceTo(b.pos) <= 10;
  switch (id) {
    case 0: {
      let b = new Unit(u.hero, u.team, "投影");
      b.pos.copy(p);
      b.yaw = u.yaw;
      b.hp = 55;
      b.decoy = true;
      g.units.push(b);
      Object.assign(area(1, 6), { bot: b });
      break;
    }
    case 1:
      enemies
        .filter((b) => p.distanceTo(b.pos) < 16 && g.see(u.eye(), b.eye()))
        .forEach((b) => (b.blind = 3));
      break;
    case 2:
      g.move(u, d.multiplyScalar(6));
      break;
    case 3:
      area(9, 8);
      break;
    case 4:
      area(3, 15, 4);
      break;
    case 5:
      enemies
        .filter((b) => p.distanceTo(b.pos) < 20)
        .forEach((b) => {
          b.delay = 2;
          b.slow = 2;
        });
      break;
    case 6:
      area(3, 9, 9).p.y += 1;
      break;
    case 7:
      enemies.forEach((b) => {
        b.blind = 5;
        b.slow = 5;
      });
      break;
    case 8:
      area(9, 8).p.y += 2.5;
      break;
    case 9:
      enemies
        .filter((b) => p.distanceTo(b.pos) < 18)
        .forEach((b) => (b.mark = 5));
      break;
    case 10:
      enemies
        .filter((b) => b.pos.clone().sub(p).normalize().dot(d) > 0.54)
        .forEach((b) => (b.mark = 8));
      break;
    case 11:
      enemies.forEach((b) => (b.mark = 10));
      break;
    case 12:
      area(6, 20, 2);
      break;
    case 13: {
      let z = area(3, 7, 3);
      Object.assign(z, {
        box: new Box3().setFromCenterAndSize(
          z.p.clone().addScaledVector(up, 1.4),
          Math.abs(d.x) > 0.7 ? new V(0.15, 2.8, 6) : new V(6, 2.8, 0.15),
        ),
      });
      break;
    }
    case 14:
      u.armor = Math.min(100, u.armor + 65);
      break;
    case 15:
      area(8, 10);
      break;
    case 16:
      friends.filter(near).forEach((b) => {
        b.reserve = guns.map((w) => w.size * 4);
        b.ammo = guns.map((w) => w.size);
        b.armor = Math.min(100, b.armor + 20);
      });
      break;
    case 17:
      friends.filter(near).forEach((b) => {
        b.blind = b.slow = b.mark = b.delay = 0;
        b.guard = 2;
      });
      break;
    case 18:
      area(12, 5);
      break;
    case 19:
      friends.forEach((b) => {
        b.hp = Math.min(100, b.hp + 70);
        b.armor = Math.min(100, b.armor + 35);
      });
      break;
  }
  return true;
}
export function effects(g: Simulation, dt: number) {
  g.zones = g.zones.filter((z) => {
    let { p, id, bot, owner } = z;
    z.t -= dt;
    if (bot) {
      g.walk(bot, z.d.clone(), dt);
      p.copy(bot.pos);
      if (!bot.hp || z.t <= 0) {
        g.units.splice(g.units.indexOf(bot), 1);
        return false;
      }
    }
    if (id === 8 && g.distance(p, z.d) > 0.42) p.addScaledVector(z.d, dt * 4);
    if (id === 18) p.copy(owner.pos);
    for (let b of g.units) {
      if (!b.hp || b.pos.distanceTo(p) > z.r) continue;
      if (b.team === owner.team) {
        if (id === 3) b.boost = 0.4;
        if (id === 15) b.guard = 0.4;
        if (id === 18) b.hp = Math.min(100, b.hp + dt * 12);
      } else {
        if (id === 4) {
          b.slow = 4;
          g.damage(owner, b, 35);
          return false;
        }
        if (id === 8) b.mark = 3;
        if (id === 12) {
          b.mark = 2;
          b.slow = 0.6;
        }
      }
    }
    return z.t > 0;
  });
}
