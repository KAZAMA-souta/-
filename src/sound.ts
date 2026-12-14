import { config } from "./ui";
let ctx: AudioContext | undefined,
  noise: AudioBuffer,
  last = 0,
  beat = 0;
function init() {
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    let x = noise.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
}
window.addEventListener("pointerdown", init);
function tone(
  f: number,
  end: number,
  len: number,
  volume: number,
  wave: OscillatorType | "noise" = "sine",
  offset = 0,
) {
  if (!ctx || !config.volume) return;
  let now = ctx.currentTime + offset,
    g = ctx.createGain();
  let o = wave === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
  if (o instanceof OscillatorNode) {
    o.type = wave as OscillatorType;
    o.frequency.setValueAtTime(f, now);
    o.frequency.exponentialRampToValueAtTime(end, now + len);
    o.connect(g);
  } else {
    o.buffer = noise;
    o.loop = true;
    let filter = ctx.createBiquadFilter();
    filter.frequency.value = f;
    o.connect(filter).connect(g);
  }
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(
    Math.max(0.001, volume * config.volume),
    now + 0.008,
  );
  g.gain.exponentialRampToValueAtTime(0.0001, now + len);
  g.connect(ctx.destination);
  o.start(now);
  o.stop(now + len);
}
export function sound(name: string, gain = 1, i = 0) {
  if (name === "shot" || name === "bot") {
    let f = [310, 184, 400, 100, 140, 850][i],
      d = [0.22, 0.25, 0.15, 0.6, 0.42, 0.22][i];
    tone(f, 45, d, 0.52 * gain, "triangle");
    tone(f * 13, 30, d * 0.83, 0.68 * gain, "noise");
    tone(f * 3, 130, d * 0.5, 0.1 * gain, "sawtooth");
  }
  if (name === "glass") {
    for (let j = 0; j < 7; j++)
      tone(
        1500 + Math.random() * 3900,
        630,
        0.28,
        0.079 * gain,
        "triangle",
        j * 0.034,
      );
    tone(6000, 300, 0.37, gain * 0.5, "noise");
  }
  if (name === "crate" || name === "land") {
    tone(126, 34, 0.31, 0.41 * gain, "triangle");
    tone(1200, 45, 0.32, gain * 0.57, "noise");
  }
  if (name === "foot") tone(460, 100, 0.17, gain, "noise");
  if (name === "cast") {
    tone(180 + i * 12, 920 + i * 20, 0.48, gain * 0.22, "triangle");
    tone(710 + i * 15, 270, 0.4, gain * 0.16, "sine", 0.12);
  }
  if (name === "ui") tone(780, 1240, 0.08, 0.11);
  if (name === "reload")
    for (let j = 0; j < 3; j++)
      tone(1500 + j * 500, 180, 0.11, 0.21, "noise", j * 0.43);
  if (name === "go" || name === "kill" || name === "win" || name === "loss")
    for (let j = 0; j < 3; j++) {
      let f =
        name === "loss"
          ? 330 - j * 65
          : name === "kill"
            ? 680 + j * 170
            : 440 + j * 110;
      tone(f, f, 0.38, 0.21, "triangle", j * 0.116);
    }
}
export function music(t: number, game = false) {
  if (!ctx || t - last < 370) return;
  last = t;
  if (game) {
    if (beat++ % 6 === 0) tone(360, 100, 3, 0.08, "noise");
    return;
  }
  let base = [110, 82.41, 130.81, 98][Math.floor(beat / 8) % 4];
  if (beat % 4 === 0) {
    tone(base, base, 2, 0.21, "triangle");
    tone(base * 1.5, base * 1.5, 2, 0.1);
  }
  let n = base * [4, 6, 8, 9, 8, 6, 3, 6][beat % 8];
  tone(n, n, 0.81, 0.064);
  tone(n / 2, n / 2, 1.1, 0.034, "triangle", 0.18);
  beat++;
}
