// The skeleton of one frame: body curve, legs (two-bone IK), neck target, wings.
import { TAU, clamp, lerp, wrap, V, add, mixv, norm3 } from './math.js';
import { DEPTH } from './dragon.js';

function ik(rx, ry, tx, ty, a, b, pref) {
  let dx = tx - rx, dy = ty - ry, dist = Math.hypot(dx, dy);
  const max = a + b - 0.01, min = Math.abs(a - b) + 0.01;
  if (dist > max) { dx *= max / dist; dy *= max / dist; dist = max; tx = rx + dx; ty = ry + dy; }
  if (dist < min) dist = min;
  const base = Math.atan2(dy, dx), A = Math.acos(clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1));
  const k1 = { x: rx + Math.cos(base + A) * a, y: ry + Math.sin(base + A) * a };
  const k2 = { x: rx + Math.cos(base - A) * a, y: ry + Math.sin(base - A) * a };
  return { k: pref > 0 ? k1 : k2, t: { x: tx, y: ty } };
}

const LEGS = [{ front: false, side: 1, ph: 0 }, { front: true, side: 1, ph: 0.25 },
              { front: false, side: -1, ph: 0.5 }, { front: true, side: -1, ph: 0.75 }];

// The skeleton lives in 3D: a = along the body, l = to the dragon's left, h = up.
// Heading th turns it on the ground, so every view angle comes from the same rig.
export function buildFrame(d) {
  const P = d.P, M = d.M, T = d.t, mo = M.mo, E = d.E, c = T.stepFps && d.alt < 1 ? Math.floor(d.clock * T.stepFps) / T.stepFps : d.clock, mv = d.mv, g = d.g, th = d.th, cx = Math.cos(th), cz = Math.sin(th), bd = d.z * DEPTH;
  const Wp = (a, l, h) => V(d.x + a * cx - l * cz, bd + a * cz + l * cx, h);
  const Wd = (a, l, h) => V(a * cx - l * cz, a * cz + l * cx, h);
  const legLen = P.legU + P.legL, S = 0.8 * legLen, footH = P.legR * 0.7;
  const lie = clamp(E.lie, 0, 1), sit = clamp(E.sit, 0, 1) * (1 - lie), eat = clamp(E.eat, 0, 1), air = clamp(E.air, 0, 1), down = Math.max(lie, sit);
  const flyK = d.flyK, leapK = d.leapK, landK = d.landK, uL = d.leapU, lk2 = d.lk2;       // lk2: leap has left the ground
  const windup = clamp(E.crouch, 0, 1) * Math.max(flyK, leapK);                                                    // wings lift while the dragon winds up
  const flyE = Math.max(air * flyK, 0.85 * lk2, 0.5 * windup);
  // wing beat: a fast downstroke (40% of the cycle), a slower upstroke with the wing partly folded
  const beatAt = q => { q = (q % 1 + 1) % 1; return q < 0.4 ? Math.cos(Math.PI * q / 0.4) : -Math.cos(Math.PI * (q - 0.4) / 0.6); };
  const sB = d.flapPh / TAU, sF = (sB % 1 + 1) % 1, upFold = sF >= 0.4 ? Math.sin(Math.PI * (sF - 0.4) / 0.6) : 0, beatK = flyK * air * d.beatA;
  // on a leap the elder beats once at push-off, holds the wings spread, then flares; a hatchling just flutters
  const lbS = uL < 0.3 ? Math.cos(Math.PI * uL / 0.3) : lerp(-1, 0.75, clamp((uL - 0.3) / 0.4, 0, 1)) - 0.9 * clamp((uL - 0.8) / 0.2, 0, 1);
  const leapBeat = lerp(beatAt(sB * 1.6), lbS, clamp(g * 1.6, 0, 1)) * 0.7 * lk2;
  const hov = T.hover ? T.hover * (legLen * 0.5 + Math.sin(c * 1.7) * legLen * 0.1) * (1 - down) * (1 - eat) : 0;
  const lt = d.landT, bump = lt < 2 ? 1.3 * Math.exp(-lt * lerp(6, 4.5, g)) * Math.sin(lt * lerp(20, 7, g)) : 0;      // landing: hatchlings bounce, elders sink once
  const standH = (legLen * 0.84 + footH) * (1 - 0.36 * E.crouch) * (1 - 0.3 * bump) + hov, bobA = M.bob * legLen * mv;
  const bv = Math.sin(d.br), breath = 1 + 0.055 * bv * (1 + lie * 1.3);                                         // breathing rhythm
  const idleB = Math.sin(c * (1 + 2 * (1 - g)) + d.seed) * P.chestR * 0.045 * (1 - mv);
  const hop = Math.abs(Math.sin(c * M.cadence * 1.6)) * legLen * 0.13 * mo.bounce * (1 - mv) * (1 - down) * (1 - air) * (1 - eat);
  const wv = T.wave ? P.chestR * 0.1 * (1 - lie) : 0, sway = (Math.sin(c * 0.8 + d.seed) * M.sway + (Math.sin(c * 0.23 + d.seed * 2) * 0.6 + d.asym.lean) * P.hipR * 0.22) * (1 - mv) * (1 - lie);      // slow weight shifts from side to side
  const slither = T.wave ? Math.sin(c * 2.4 + 0.8) * P.chestR * 0.32 * (1 - lie) : 0;
  const climb = d.climb * air, flapBob = -beatAt(sB - 0.12) * beatK * legLen * 0.13;                              // the body rises on each downstroke
  let hipH = standH + Math.sin(d.phase * 2 * TAU) * bobA + idleB + hop + Math.sin(c * 2.4 + 1.6) * wv;
  let shH = standH * 1.05 + Math.sin(d.phase * 2 * TAU - 1.1) * bobA + idleB * 1.4 + hop + Math.sin(c * 2.4) * wv;
  hipH = lerp(hipH, P.hipR + footH * 0.2, down); shH = lerp(shH, P.chestR * 0.98, lie) + sit * legLen * 0.06 - eat * legLen * 0.4 - (d.play && d.play.kind === "nose" ? d.hitK * legLen * 0.3 : 0);
  const flare = landK * flyK;                                                                                      // nose up and legs down before touching the floor
  shH += bv * P.chestR * 0.05 * (1 + lie) + (climb * 0.22 + flare * 0.16) * P.bodyLen + d.alt + flapBob; hipH += d.alt + flapBob - (climb * 0.08 + flare * 0.08) * P.bodyLen;
  // The spine bends: it shortens in a crouch and on landing, stretches at push-off, arches at the top of a leap, and curves into a turn.
  const u = d.leapU, lk = leapK * air, cr = clamp(E.crouch, 0, 1), bp0 = Math.max(0, bump), su = u * u * (3 - 2 * u), cu = Math.abs(Math.cos(Math.PI * u));
  const bl = P.bodyLen * (1 - 0.14 * cr - 0.1 * bp0 + lk2 * 0.15 * cu - 0.08 * lie);
  const arch = (lk * Math.sin(Math.PI * u) * 0.2 + cr * 0.1 + bp0 * 0.06 - flyK * air * 0.05) * P.bodyLen;
  const turnB = clamp(wrap(d.thT - th), -1, 1) * P.bodyLen * 0.13 * (1 - lie);
  const hip = Wp(-bl / 2, sway * 0.3 - slither * 0.5 + turnB * 0.25, hipH), sh = Wp(bl / 2, sway + slither * 0.5 + turnB * 0.5, shH);
  const mid = Wp(0, sway * 0.6 + slither - turnB * 0.35, (hipH + shH) / 2 - P.chestR * (0.04 + 0.26 * P.fat * (1 - lie) * (1 + 0.18 * Math.sin(d.phase * 2 * TAU + 1) * mv)) + arch);      // a fat belly sags and wobbles with each step
  const cB = V(2 * mid.x - (hip.x + sh.x) / 2, 2 * mid.d - (hip.d + sh.d) / 2, 2 * mid.h - (hip.h + sh.h) / 2);
  const body = [0, 0.25, 0.5, 0.75, 1].map(t => V((1 - t) * (1 - t) * hip.x + 2 * t * (1 - t) * cB.x + t * t * sh.x,
    (1 - t) * (1 - t) * hip.d + 2 * t * (1 - t) * cB.d + t * t * sh.d, (1 - t) * (1 - t) * hip.h + 2 * t * (1 - t) * cB.h + t * t * sh.h));
  const sq = 1 + Math.sin(d.phase * 2 * TAU + 0.6) * M.squash * mv + 0.12 * bump;

  const legs = LEGS.map((L, li) => {
    const lat = L.side * (L.front ? P.chestR : P.hipR) * 0.62 * (1 + 0.35 * lie);
    const a0 = L.front ? bl / 2 - P.chestR * 0.15 : -bl / 2 + P.hipR * 0.1, h0 = L.front ? shH - P.chestR * 0.35 : hipH - P.hipR * 0.3;
    const p = ((d.phase + L.ph) % 1 + 1) % 1; let rel, lift = 0;
    if (p < M.duty) rel = S / 2 - S * (p / M.duty);
    else {
      const u = (p - M.duty) / (1 - M.duty), e = M.swingPow >= 1 ? 1 - Math.pow(1 - u, M.swingPow) : u;   // easing style of the step
      rel = -S / 2 + S * e; lift = Math.sin(Math.PI * e) * M.lift * legLen;
    }
    const trav = !L.front && d.state === "leap" && d.sub === "air" ? Math.hypot(d.x - d.leap.x0, (d.z - d.leap.z0) * DEPTH) * (1 - clamp((u - 0.12) / 0.2, 0, 1)) : 0;     // hind feet stay planted at push-off, so the legs stretch out fully
    const as = d.asym.leg[li], swiping = d.hitK > 0.01 && d.play && d.play.kind === "paw" && L.front && L.side === d.play.side;
    const faG = a0 - trav + rel * mv + (L.front ? 0.08 : -0.02) * legLen - (T.hover ? 0.14 * legLen * (1 - down) : 0) + (L.front ? 0.5 : 0.4) * legLen * lie + (L.front ? 0 : 0.5 * legLen * sit) + as.a * legLen * (1 - mv) * (1 - down);
    const fhG = footH + lift * mv + hov * 0.62;
    // leap legs: hind legs push off stretched back, all legs tuck at the top, front legs reach for the landing
    const rs = clamp((u - 0.55) / 0.4, 0, 1), rsS = rs * rs * (3 - 2 * rs);                                         // late in the leap the legs reach for the floor
    const lpA = L.front ? 0.5 - 0.35 * Math.sin(Math.PI * u) + 0.15 * su : lerp(-0.8, 0.3, su), lpH = L.front ? lerp(0.3, 0.93, rsS) : lerp(0.3 + 0.28 * cu, 0.88, rsS);
    // flight: front legs tucked under the chest, hind legs trailing; all four paddle a little with the wing beat and hang down on the climb
    // flight: hind legs dangle loosely and swing with the dragon's speed changes; front paws are held forward, ready to grab
    const dg = d.dang, hang = (L.front ? 0.55 : 1) * as.k;
    const drift = Math.sin(d.clock * lerp(3.2, 1.6, g) * (0.8 + as.k * 0.25) + as.ph) * 0.04 * hang;                            // a slow, loose sway
    const flA = (L.front ? 0.3 : -0.2) + dg.a * hang + drift + as.a * 0.9, flH = (L.front ? 0.56 : 0.8) + dg.h * hang + as.h;
    // landing in two beats: first the paws swing forward with claws spread, then all four legs reach down for the floor
    const grab = clamp(flare * 2, 0, 1), reach = clamp(flare * 2 - 1, 0, 1), grS = grab * grab * (3 - 2 * grab), rdS = reach * reach * (3 - 2 * reach);
    const pa = lerp(lerp(lerp(flA, lpA, leapK), L.front ? 0.62 : 0.12, grS), L.front ? 0.4 : 0.22, rdS);
    const ph = lerp(lerp(lerp(flH, lpH, leapK), L.front ? 0.5 : 0.84, grS), 0.94, rdS);
    const splay = 1 + 0.9 * Math.max(grS * (1 - rdS * 0.5), rsS * leapK) * air + (swiping ? d.hitK * 0.8 : 0);                                        // claws spread before a grab or a landing
    const faA = a0 + pa * legLen, fhA = Math.max(footH, h0 - legLen * ph);                                           // feet never go below the floor
    const la = L.front ? Math.max(air, lk2) : air;                                                                    // on a leap the front legs leave the ground first
    let gA = faG, gH = fhG;
    if (swiping) { const hu = (d.hitU + 1) / 2;                                                                       // paw swipe: lift the paw back, then swing it through the ball
      gA = lerp(faG, a0 + lerp(-0.25, 0.85, hu) * legLen, d.hitK); gH = lerp(fhG, footH + legLen * (0.1 + 0.45 * (1 - hu) + 0.2 * Math.sin(Math.PI * hu)), d.hitK); }
    const r = ik(a0, h0, lerp(gA, faA, la), lerp(gH, fhA, la), P.legU, P.legL, L.front ? -1 : 1);
    const kn = d.kn[li] || (d.kn[li] = { x: r.k.x - a0, y: r.k.y - h0 }), ks = Math.min(1, d.dt * 26);      // knees ease to their new place, relative to the hip
    kn.x += (r.k.x - a0 - kn.x) * ks; kn.y += (r.k.y - h0 - kn.y) * ks; r.k.x = a0 + kn.x; r.k.y = h0 + kn.y;
    const toeA = r.t.x + P.legR * 1.7, toeH = lerp(Math.max(footH * 0.8, r.t.y - lift * mv * 0.35), r.t.y - P.legR * 0.5, air), fl = lat * 1.15;
    return { at: Wp(a0, lat, h0), k: Wp(r.k.x, lat * 1.1, Math.max(r.k.y, P.legR * 0.6)), t: Wp(r.t.x, fl, r.t.y), toe: Wp(toeA, fl, toeH), side: L.side, front: L.front,
      claws: [-1, 0, 1].map(j => ({ b: Wp(toeA + P.legR * 0.25, fl + j * P.legR * 0.52 * splay, toeH), t: Wp(toeA + P.legR * 1.55, fl + j * P.legR * 0.85 * splay, air > 0.5 ? toeH - P.legR * 0.6 : Math.max(0, toeH - P.legR * 0.6)) })) };
  });

  const nb = Wp(bl / 2 + P.chestR * 0.35, sway + slither * 0.5 + turnB * 0.5, shH + P.chestR * 0.45);
  const hy = th + d.look.x * 0.3 + clamp(wrap(d.thT - th), -1, 1) * 0.45 + d.asym.lean * 0.12 * (1 - mv), nl = P.neckLen * (0.5 + mv * 0.1 + (d.mood === "curious" ? 0.12 : 0));
  let ht = V(nb.x + Math.cos(hy) * nl, nb.d + Math.sin(hy) * nl, nb.h + P.neckLen * (0.8 + d.look.y * 0.16 - mv * 0.1 + mo.head));
  if (air > 0) ht = mixv(ht, V(nb.x + cx * P.neckLen * 0.85, nb.d + cz * P.neckLen * 0.85, nb.h + P.neckLen * 0.3), air * 0.8);
  if (lie > 0) { const a = th + 1.25 * d.sleepSide, r = P.neckLen * 0.7 + P.headR * 0.6; ht = mixv(ht, V(nb.x + Math.cos(a) * r, nb.d + Math.sin(a) * r, P.headR * 0.9), lie); }
  // aim the mouth, not the skull, at a target: the head centre is set back by the snout (taken from the last frame's head axes)
  const pf = d.fr, fwP = pf && pf.fw ? pf.fw : V(cx, cz, 0), upP = pf && pf.up ? pf.up : V(0, 0, 1), mOff = P.headR * 0.8 + P.snout, uOff = P.headR * 0.3;
  const aim = (tx, td, thh, k) => { ht = mixv(ht, V(tx - fwP.x * mOff + upP.x * uOff, td - fwP.d * mOff + upP.d * uOff, thh - fwP.h * mOff + upP.h * uOff), k); };
  const fd = d.food || d.lastFood;
  if (eat > 0 && fd) aim(fd.x, fd.z * DEPTH, 8 * Math.sqrt(Math.max(0.08, fd.r)) * 1.1 + d.eatLift * P.headR * 1.5, eat);      // jaws meet the berry, then lift to chew
  if (d.hitK > 0.01 && d.play && d.play.aim) {
    const ty = d.play.aim;
    if (d.play.kind === "nose") { const push = d.hitU * P.neckLen * 0.42 - ty.r - 2; aim(ty.x + cx * push, ty.dd + cz * push, ty.r * 1.1 + Math.max(0, -d.hitU) * P.headR * 0.5, d.hitK); }     // nose push: pull back, then shove through
    else ht = mixv(ht, V(ht.x, ht.d, ht.h - P.neckLen * 0.28), d.hitK);                                                // paw swipe: the head dips to watch the paw
  }
  const tb = Wp(-bl / 2 - P.hipR * 0.75, sway * 0.3 - slither * 0.5 + turnB * 0.25, hipH - P.hipR * 0.12);

  const hoverFlap = T.hover ? Math.sin(c * 9) * 0.34 * (1 - down) : 0;
  const flapG = hoverFlap * (1 - flyE) + Math.sin(c * 1.4 + d.seed) * 0.04 + (T.flicker ? Math.sin(c * 23) * 0.025 : 0);      // small wing motion on the ground
  // In the air the wing swings up and down around the body axis, so the beat reads from the side as well as from the front.
  const phi1 = 0.22 + beatAt(sB) * 0.78 * beatK * (1 + 0.3 * landK) + leapBeat + 0.9 * windup + 0.4 * flare;
  const phi2 = 0.1 + beatAt(sB - 0.12) * 0.98 * beatK + leapBeat * 1.15 + 0.9 * windup + 0.4 * flare - 0.55 * upFold * beatK;  // the tip trails the arm and droops on the upstroke
  const wings = [1, -1].map(side => {
    const o = d.wing, th1 = lerp(0.5, 1.25, o) + flapG + (d.asym.wing[side > 0 ? 0 : 1] + Math.sin(c * 1.1 + d.seed + side) * 0.03) * (1 - flyE), th2 = lerp(-0.45, 0.6, o) + flapG * 0.8;
    const wr = Wp(P.bodyLen * 0.28, side * P.chestR * 0.5, shH + P.chestR * 0.62);
    const g1 = norm3(V(-Math.cos(th1), side * lerp(0.3, 1.05, o), Math.sin(th1))), g2 = norm3(V(-Math.cos(th2), side * lerp(0.15, 0.95, o), Math.sin(th2)));
    const f1 = V(-0.22, side * Math.cos(phi1), Math.sin(phi1)), f2 = V(-0.38, side * Math.cos(phi2) * (1 - 0.5 * upFold * beatK), Math.sin(phi2));
    const v1 = norm3(mixv(g1, f1, flyE)), v2 = norm3(mixv(g2, f2, flyE));
    const E1 = add(wr, Wd(v1.x, v1.d, v1.h), P.wing * 0.45), tipW = add(E1, Wd(v2.x, v2.d, v2.h), P.wing * 0.6);
    const B = Wp(-P.bodyLen * 0.04, side * P.chestR * 0.45, shH - P.chestR * 0.1);
    const F = add(mixv(E1, tipW, 0.3), Wd(-1, 0, -0.18), P.wing * lerp(0.26, 0.58, Math.max(o * 0.6, flyE)));      // trailing finger gives the membrane its width
    return { wr, E: E1, T: tipW, B, F, side };
  });
  return { hip, sh, mid, body, sq, legs, nb, ht, tb, wings, cx, cz, breath, lie, eat, air, climb };
}
