// Advances one dragon by dt seconds: what it is doing, pose easing, and the springs of head and tail.
import { buildFrame } from './frame.js';
import { DEPTH, easeOf, motion, props } from './dragon.js';
import { TAU, clamp, lerp, wrap, V, add } from './math.js';

const CHEER_SECONDS = 3;

// The dragon is glad for a moment (a right answer, a full belly), then returns to its own mood.
export function cheer(d) {
    d.mood = 'happy'; d.emote = { t: 1.8, kind: 'happy' }; d.cheer = CHEER_SECONDS; d.stretch = 1.2;
}

// A berry appears in front of the dragon and it eats it in a few bites.
export function startEating(d) {
    const P = d.P || props(d), reach = P.bodyLen / 2 + P.neckLen * 0.5 + P.headR + P.snout * 0.6;
    d.food = { x: d.x + Math.cos(d.th) * reach, z: d.z + Math.sin(d.th) * reach / DEPTH, r: 1 };
    d.state = 'eat'; d.chomp = 0; d.bite = 0; d.eatLift = 1;
}

export function update(d, dt) {
  const P = d.P = props(d), M = d.M = motion(d), T = d.t, mo = M.mo, E = d.E;
  d.clock += dt; d.dt = dt;
  const legLen = P.legU + P.legL, vmax = 0.8 * legLen / M.duty * M.cadence, cruise = legLen * 2.6 + P.bodyLen * 0.7, turnK = 1;
  d.emote.t = Math.max(0, d.emote.t - dt);
  if (d.cheer > 0) { d.cheer -= dt; if (d.cheer <= 0) d.mood = d.baseMood; }

  // behaviour: the dragon stays on its spot; it looks around, stretches, yawns, or eats
  if (d.state === "idle") {
    if (d.rng() < M.fidget * dt) d.lookT = { x: d.rand(-1, 1), y: d.rand(-0.6, 0.9) };
    if (d.rng() < 0.2 * dt) d.stretch = d.rand(0.7, 1.5);
    if ((d.mood === "sleepy" || d.mood === "tired") && d.yawn <= 0 && d.rng() < (d.mood === "tired" ? 0.08 : 0.15) * dt) d.yawn = 1.5;
  } else {
    d.poseT.eat = 1; const f = d.food; if (f) d.lastFood = f;
    if (f && E.eat > 0.85) {                                                // one bite: reach down with open jaws, snap shut on the berry, then lift the head and chew
      d.chomp += dt * lerp(1.5, 0.8, d.g) * mo.tempo; const c = d.chomp % 1, cyc = Math.floor(d.chomp);
      if (c < 0.35) { d.eatLift = 1 - c / 0.35; d.jawT = Math.min(1, c / 0.25); }
      else if (c < 0.45) { d.eatLift = 0; d.jawT = 0; if (d.bite <= cyc) { d.bite = cyc + 1; f.r -= 0.25; if (f.r <= 0.02) d.food = null; } }
      else { const q = (c - 0.45) / 0.55; d.eatLift = Math.min(1, q * 2.2); d.jawT = 0.4 * Math.abs(Math.sin(q * Math.PI * 3)); }
    } else if (f) { d.eatLift = 1; d.jawT = 0; }
    if (!d.food) { d.poseT.eat = 0; d.jawT = 0; d.state = "idle"; cheer(d); }
  }
  const diff = wrap(d.thT - d.th), tr = M.turn * 0.55 * turnK * dt; d.th = wrap(d.th + clamp(diff, -tr, tr));
  const onGround = d.alt < 1 && d.state !== "sleep", turning = Math.abs(diff) > 0.15 && onGround ? 1 : 0;
  d.mv += ((onGround && (d.speed > vmax * 0.08 || turning) ? 1 : 0) - d.mv) * Math.min(1, dt * (4 + M.cadence * 3));
  if (turning && d.speed < vmax * 0.08) d.phase += dt * M.cadence * 0.6;                 // step in place while turning

  // pose channels, each eased by type and size
  d.poseT.air = d.alt > legLen * 0.35 ? 1 : 0;
  for (const k in d.pose) { const dur = M.dur * (k === "air" ? 0.5 : k === "lie" ? 1.6 : 1); d.pose[k] += clamp(d.poseT[k] - d.pose[k], -dt / dur, dt / dur); E[k] = easeOf(d, d.pose[k]); }
  d.landT += dt;
  const striking = d.state === "play" && (d.sub === "windup" || d.sub === "strike" || d.sub === "follow");
  d.hitK += ((striking ? 1 : 0) - d.hitK) * Math.min(1, dt * 10); if (d.state !== "play") d.hitU *= 1 - Math.min(1, dt * 8);
  const kk = Math.min(1, dt * 7), flyAir = d.state === "fly" && d.sub === "air";
  // landing is anticipated: from mid-descent (or late in a leap) the legs reach down and the wings flare
  const landT = flyAir && d.descend ? clamp(1 - d.alt / (cruise * 0.8), 0, 1) : d.state === "leap" && d.sub === "air" ? clamp((d.leapU - 0.55) / 0.3, 0, 1) : 0;
  d.landK += (landT - d.landK) * Math.min(1, dt * 8);
  // dangling legs: a soft pendulum. Speed drags them back, a climb lets them hang lower, and they sway on after each change.
  const dg = d.dang, dw = lerp(8, 4, d.g), dga = -clamp(d.speed / (vmax * 2.1), 0, 1) * 0.2, dgh = clamp(d.altV / (legLen * 6), -1, 1) * 0.1;
  dg.va += (dw * dw * (dga - dg.a) - 0.9 * dw * dg.va) * dt; dg.a += dg.va * dt; dg.vh += (dw * dw * (dgh - dg.h) - 0.9 * dw * dg.vh) * dt; dg.h += dg.vh * dt;
  const offT = d.state === "leap" && d.sub === "air" ? 1 : 0; d.lk2 += (offT - d.lk2) * Math.min(1, dt * (offT ? 14 : 7));
  d.beatA += ((flyAir && d.gliding && !d.descend && d.altV < legLen ? 0.12 : 1) - d.beatA) * Math.min(1, dt * 5);
  d.flyK += ((d.state === "fly" ? 1 : 0) - d.flyK) * kk; d.leapK += ((d.state === "leap" ? 1 : 0) - d.leapK) * kk;
  d.climb += (clamp(d.altV / (legLen * 5), -1, 1) * (d.alt > 1 ? 1 : 0) - d.climb) * kk;
  d.br += dt * TAU * lerp(0.95, 0.3, d.g) * mo.tempo * (1 - 0.45 * clamp(E.lie, 0, 1)) * (d.alt > 1 ? 1.6 : 1);
  d.flapPh += dt * TAU * lerp(6.5, 2.3, d.g) * (d.altV > legLen * 0.6 ? 1.45 : 1) * (1 + 0.6 * d.landK);      // faster beats on the climb and in the flare

  const lr = Math.min(1, dt * M.turn * 0.7);
  d.look.x += (d.lookT.x - d.look.x) * lr; d.look.y += (d.lookT.y - d.look.y) * lr;
  d.stretch = Math.max(0, d.stretch - dt); d.yawn = Math.max(0, d.yawn - dt);
  const inAir = d.alt > 1;
  const winged = inAir || d.state === "fly" || d.state === "leap";
  let wt = d.state === "sleep" ? 0 : winged ? 1 : T.hover ? 0.85 : d.breath > 0 ? 0.75 : d.stretch > 0 ? 1 : d.mv > 0.5 ? 0.14 : 0.06;
  wt = clamp(wt + (winged ? 0 : mo.wing), 0, 1);
  d.wing += (wt - d.wing) * Math.min(1, dt * M.turn * (winged ? 1.6 : 0.5));
  const jawT = Math.max(d.breath > 0 ? 1 : 0, d.jawT, d.yawn > 0 ? Math.sin(Math.PI * (1 - d.yawn / 1.5)) : 0);
  d.jaw += (jawT - d.jaw) * Math.min(1, dt * 12);
  d.blinkT -= dt; if (d.blinkT < 0) { d.blink = d.mood === "sleepy" ? 0.45 : 0.14; d.blinkT = d.rand(1.5, 5) / mo.tempo; }
  d.blink = Math.max(0, d.blink - dt);
  d.eye += ((d.blink > 0 || E.lie > 0.5 ? 0 : 1 - mo.lid * 0.9) - d.eye) * Math.min(1, dt * 24);       // how far the upper lid is open

  const fr = d.fr = buildFrame(d);

  // secondary motion: springs for the head and the tail chain, tuned by the motion profile
  const n = 7, seg = P.tailLen / (n - 1), sub = Math.max(1, Math.ceil(dt / 0.012)), h = dt / sub;
  if (!d.head) d.head = { x: fr.ht.x, d: fr.ht.d, h: fr.ht.h, vx: 0, vd: 0, vh: 0 };
  if (!d.tail) d.tail = Array.from({ length: n }, (_, i) => ({ x: fr.tb.x - fr.cx * seg * i, d: fr.tb.d - fr.cz * seg * i, h: fr.tb.h, vx: 0, vd: 0, vh: 0 }));
  const hd = d.head, hk = M.headK * (1 + 2 * fr.eat), damp = 2 * M.headZ * Math.sqrt(hk), tdamp = Math.exp(-M.tailDrag * h);
  for (let s = 0; s < sub; s++) {
    hd.vx += (hk * (fr.ht.x - hd.x) - damp * hd.vx) * h; hd.vd += (hk * (fr.ht.d - hd.d) - damp * hd.vd) * h; hd.vh += (hk * (fr.ht.h - hd.h) - damp * hd.vh) * h;
    hd.x += hd.vx * h; hd.d += hd.vd * h; hd.h += hd.vh * h;
    d.tail[0].x = fr.tb.x; d.tail[0].d = fr.tb.d; d.tail[0].h = fr.tb.h;
    for (let i = 1; i < n; i++) {
      const p = d.tail[i], q = d.tail[i - 1];
      const a = lerp(-0.14 + i * 0.12 + (mo.bounce ? 0.12 : 0), 0.02, fr.lie) * (1 - 0.7 * fr.air) - 0.35 * d.landK - d.curl * i * 0.09;                 // curl up; flat when lying or flying
      const wg = Math.sin(d.clock * M.wagSp - i * 0.75 + d.seed) * M.wag * (1 - 0.85 * fr.lie) + fr.lie * d.sleepSide * i * 0.33 + d.asym.tail * i * 0.06 * (1 - fr.lie) - d.curl * i * 0.5;   // wag; wrap around when asleep
      const la = -Math.cos(a) * Math.cos(wg), ll = Math.sin(wg) * Math.cos(a), lh = Math.sin(a);
      const rx = q.x + (la * fr.cx - ll * fr.cz) * seg, rd = q.d + (la * fr.cz + ll * fr.cx) * seg, rh = q.h + lh * seg;
      p.vx += (rx - p.x) * M.tailK * h; p.vd += (rd - p.d) * M.tailK * h; p.vh += (rh - p.h) * M.tailK * h;
      p.vx *= tdamp; p.vd *= tdamp; p.vh *= tdamp; p.x += p.vx * h; p.d += p.vd * h; p.h += p.vh * h;
      const ex = p.x - q.x, ed = p.d - q.d, eh = p.h - q.h, el = Math.hypot(ex, ed, eh) || 1;
      p.x = q.x + ex / el * seg; p.d = q.d + ed / el * seg; p.h = Math.max(q.h + eh / el * seg, P.tailR * 0.5);
    }
  }
  const lim = P.neckLen * 0.45, ox = hd.x - fr.ht.x, od = hd.d - fr.ht.d, oh = hd.h - fr.ht.h, ol = Math.hypot(ox, od, oh);
  if (ol > lim) { const pull = Math.min(1, dt * 9) * (1 - lim / ol); hd.x -= ox * pull; hd.d -= od * pull; hd.h -= oh * pull; }
  hd.h = Math.max(hd.h, P.headR * 0.85);
  // a neck has a fixed length: the head can never be farther from the shoulders than the neck reaches
  const nx0 = hd.x - fr.nb.x, nd0 = hd.d - fr.nb.d, nh0 = hd.h - fr.nb.h, nl0 = Math.hypot(nx0, nd0, nh0), nMax = P.neckLen * 1.2 + P.headR * 0.3;
  if (nl0 > nMax) { hd.x = fr.nb.x + nx0 / nl0 * nMax; hd.d = fr.nb.d + nd0 / nl0 * nMax; hd.h = Math.max(fr.nb.h + nh0 / nl0 * nMax, P.headR * 0.85); }

  // head axes and mouth, used for drawing and for the breath
  const yaw = d.th + d.look.x * 0.6 * (1 - fr.lie) * (1 - fr.eat) + fr.lie * d.sleepSide * 1.3;
  const pitch = d.look.y * 0.3 * (1 - fr.lie) - d.mv * 0.08 - d.jaw * 0.05 - fr.eat * 0.75 - fr.lie * 0.12 + mo.head * 0.5 + fr.climb * 0.25, cp = Math.cos(pitch), sp = Math.sin(pitch);
  fr.fw = V(Math.cos(yaw) * cp, Math.sin(yaw) * cp, sp); fr.left = V(-Math.sin(yaw), Math.cos(yaw), 0); fr.up = V(-Math.cos(yaw) * sp, -Math.sin(yaw) * sp, cp);
  fr.mouth = add(add(hd, fr.fw, P.headR * 0.8 + P.snout), fr.up, -P.headR * 0.3);
}
