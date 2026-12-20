// Paints one dragon from its frame: smooth tubes for body, neck, tail and limbs, a 2.5D head, depth-sorted parts.
import { TAU, clamp, lerp, rgb, mixSet, V, add, mixv, norm3 } from './math.js';
import { HEAD_VIEWS } from './shapes.js';
import { DEPTH } from './dragon.js';

// ---------- smooth body parts ----------
// A part is a tube: a smooth centre line with a radius at every sample. One closed outline is built around it,
// so tail, body and neck flow into each other without joints.
const EYE_SIZE = 1.16;                                               // large, readable eyes
const LX = 0.42, LY = 0.9;                                           // screen direction away from the light
function smoothPath(pts, rad, sub) {
  const n = pts.length, out = [];
  if (n === 1) return [{ x: pts[0][0], y: pts[0][1], r: rad[0], nx: 0, ny: 1 }];
  const cr = (a, b, c, e, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t * t * t);
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let k = 0; k < sub; k++) { const t = k / sub; out.push({ x: cr(p0[0], p1[0], p2[0], p3[0], t), y: cr(p0[1], p1[1], p2[1], p3[1], t), r: lerp(rad[i], rad[i + 1], t * t * (3 - 2 * t)) }); }
  }
  out.push({ x: pts[n - 1][0], y: pts[n - 1][1], r: rad[n - 1] });
  let nx = 0, ny = 1, first = -1;
  for (let i = 0; i < out.length; i++) {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty);
    if (l > 0.25) { nx = -ty / l; ny = tx / l; if (first < 0) first = i; }
    out[i].nx = nx; out[i].ny = ny;
  }
  for (let i = 0; i < first; i++) { out[i].nx = out[first].nx; out[i].ny = out[first].ny; }
  return out;
}
// Outline of samples i0..i1. ox, oy shift the centre line (in radii) and rk scales the radius: that makes the shading ribbons.
function tubePath(c, sm, i0, i1, ox, oy, rk, disc) {
  let len = 0, im = i0;
  for (let i = i0; i <= i1; i++) { if (i > i0) len += Math.hypot(sm[i].x - sm[i - 1].x, sm[i].y - sm[i - 1].y); if (sm[i].r > sm[im].r) im = i; }
  const m = sm[im], a = sm[i0], b = sm[i1];
  if (len < m.r * 0.5) { c.moveTo(m.x + ox * m.r + m.r * rk, m.y + oy * m.r); c.arc(m.x + ox * m.r, m.y + oy * m.r, m.r * rk, TAU, 0, true); return; }
  for (let i = i0; i <= i1; i++) { const q = sm[i], x = q.x + (ox + q.nx * rk) * q.r, y = q.y + (oy + q.ny * rk) * q.r; i === i0 ? c.moveTo(x, y) : c.lineTo(x, y); }
  let an = Math.atan2(b.ny, b.nx); c.arc(b.x + ox * b.r, b.y + oy * b.r, b.r * rk, an, an - Math.PI, true);
  for (let i = i1; i >= i0; i--) { const q = sm[i]; c.lineTo(q.x + (ox - q.nx * rk) * q.r, q.y + (oy - q.ny * rk) * q.r); }
  an = Math.atan2(a.ny, a.nx); c.arc(a.x + ox * a.r, a.y + oy * a.r, a.r * rk, an + Math.PI, an, true); c.closePath();
  if (disc) { c.moveTo(m.x + m.r, m.y); c.arc(m.x, m.y, m.r, TAU, 0, true); }     // keeps the full width when the part points at the camera
}

// ---------- skeletal mesh ----------
// A dragon body is a table of simple parts hung on the bone tree. Every part names the joints it follows.
//   ribbon    a strip along a chain of joints with its own half-width at each joint. By default it faces the camera
//             (a round limb or tail). With `wide` it is a flat sheet with that width direction, seen from both sides.
//   spindle   between two joints: thin at both ends, thick in the middle (a muscle belly)
//   capsule   between two joints: one radius at each end
//   ellipsoid at one joint, stretched towards a second joint
//   fan       a flat, double-sided membrane spanned between joints (a wing)
//   spike     a cone, either standing `on` a segment or from `base` to `tip`
// `group` parts share one outline. `branch` marks a part that grows out of another group: the join is blended.
// `order` is the paint order of the group (larger = farther); `k` orders parts inside a group.
function bodyParts(e) {
  const { P, T, tr, br, nr, nT, musK, fatK, K, legs, wings, cx, rootR } = e, parts = [], R = P.legR;
  // spine: one ribbon from the tail tip to the skull, cut into four sections only for paint order
  const chain = [], w = [];
  for (let i = nT - 1; i >= 0; i--) { chain.push("tail" + i); w.push(tr(i)); }
  chain.push("rump", "hip", "b1", "mid", "b3", "chest", "neck0", "neck1", "neck2", "neck3"); w.push(lerp(rootR, br[0], 0.6), ...br, ...nr);
  parts.push({ id: "spine", type: "ribbon", group: "core", chain, w, color: "body", scales: 1, cuts: [["hip", K.tail], ["mid", K.hip], ["chest", K.chest], [null, K.neck]] });
  // belly: three ribbons along the underside
  parts.push({ id: "belly-tail", type: "ribbon", group: "core", chain: ["u_tail2", "u_tail1", "u_tail0", "u_hip"], w: [tr(2) * 0.5, tr(1) * 0.55, tr(0) * 0.6, br[0] * 0.64], color: "belly", nol: 1, plates: 1, k: K.tail - 0.2 });
  parts.push({ id: "belly-rear", type: "ribbon", group: "core", chain: ["u_hip", "u_b1", "u_mid"], w: [br[0] * 0.64, br[1] * 0.66, br[2] * 0.66], color: "belly", nol: 1, plates: 1, k: K.hip - 0.2 });
  parts.push({ id: "belly-front", type: "ribbon", group: "core", chain: ["u_mid", "u_b3", "u_chest", "u_neck0", "u_neck1", "u_neck2"], w: [br[2] * 0.66, br[3] * 0.68, br[4] * 0.7, nr[0] * 0.62, nr[1] * 0.55, nr[2] * 0.45], color: "belly", nol: 1, plates: 1, k: Math.min(K.chest, K.neck) - 0.3 });
  // back: spikes, or for the tide dragon a sail: a flat, double-sided ribbon standing on the spine
  for (let i = 0; i < 4; i++) parts.push({ type: "spike", group: "core", on: ["tail" + (i + 1), "tail" + i], r: tr(i), size: P.spike * (0.95 - i * 0.18) });
  if (T.kind === "tide") parts.push({ id: "sail", type: "ribbon", group: "core", chain: ["t_hip", "t_b1", "t_mid", "t_b3", "t_chest", "t_neck0", "t_neck1"], w: [0.3, 1.5, 2.3, 2.5, 2.0, 1.1, 0.3].map(q => q * P.spike), wide: [0, 0, 1], color: "wing", back: "wingIn", k: K.chest + 0.6 });
  else {
    const bn = ["hip", "b1", "mid", "b3", "chest"], nn = ["neck0", "neck1", "neck2", "neck3"];
    for (let i = 0; i < 4; i++) parts.push({ type: "spike", group: "core", on: [bn[i + 1], bn[i]], r: br[i], size: P.spike * (i % 2 ? 0.85 : 1.05) });
    for (let i = 0; i < 3; i++) parts.push({ type: "spike", group: "core", on: [nn[i + 1], nn[i]], r: nr[i + 1], size: P.spike * 0.8 });
  }
  // legs: a ribbon from hip to toe that branches off the body, muscles as spindles, haunch and paw as ellipsoids, three claws
  legs.forEach((L, i) => {
    const n = "leg" + i, th = L.front ? 1.2 : 1.5, tk = 1 + 0.4 * musK + 0.28 * fatK, ck = 1 + 0.4 * musK + 0.1 * fatK, sec = L.front ? K.chest : K.hip;
    parts.push({ id: n, type: "ribbon", group: n, order: sec + 3 * L.side * cx * (L.front ? P.chestR : P.hipR) * 0.62 - 1.5, limb: 1, scales: 1, color: "body",
      chain: [n + "_hip", n + "_thigh", n + "_knee", n + "_calf", n + "_ankle", n + "_toe"], w: [R * th * 1.05 * tk, R * th * 0.92 * tk, R * 0.88 * (1 + 0.2 * musK + 0.15 * fatK), R * 0.7 * ck, R * 0.64, R * 0.8],
      branch: { at: n + "_hip", r: R * th * tk * 2.1 * (1 - 0.3 * musK), parent: sec } });
    if (musK > 0.15) {
      parts.push({ id: n + "-haunch", type: "ellipsoid", group: n, at: n + "_hip", toward: n + "_knee", back: 0.12, ra: R * th * tk * (1.0 + 0.45 * musK), rb: R * th * tk * (0.9 + 0.25 * musK), color: "body", k: 0.3, limb: 1 });
      parts.push({ id: n + "-thigh", type: "spindle", group: n, a: n + "_hip", b: n + "_knee", r0: R * 0.5, r1: R * 0.42, bulge: R * th * (0.5 + 0.55 * musK), shift: (L.front ? -1 : 1) * R * 0.32, color: "body", k: -0.2, limb: 1 });
      parts.push({ id: n + "-calf", type: "spindle", group: n, a: n + "_knee", b: n + "_ankle", r0: R * 0.42, r1: R * 0.28, bulge: R * (0.42 + 0.5 * musK), shift: (L.front ? 1 : -1) * R * 0.28, color: "body", k: -0.25, limb: 1 });
    }
    parts.push({ id: n + "-paw", type: "ellipsoid", group: n, at: n + "_toe", toward: n + "_ankle", back: 0.3, ra: R * 1.2, rb: R * 0.84, color: "body", k: -0.4, limb: 1 });
    L.claws.forEach(cl => parts.push({ type: "spike", group: n, base: cl.b, tip: cl.t, hw: R * 0.3, color: "claw", k: -1 }));
  });
  // wings: a double-sided fan for the membrane, a ribbon for the arm, a thumb claw
  wings.forEach((wg, i) => {
    const n = "wing" + i;
    parts.push({ id: n + "-membrane", type: "fan", group: n, order: K.chest + (wg.side * cx > 0.35 ? 40 : Math.abs(cx) <= 0.35 ? -8 : -30), pts: [n + "_root", n + "_elbow", n + "_tip", n + "_finger", n + "_back"], side: wg.side, color: "wing", back: "wingIn", k: 1e3 });
    parts.push({ id: n + "-arm", type: "ribbon", group: n, chain: [n + "_root", n + "_elbow", n + "_tip"], w: [R * 0.66 * (1 + 0.35 * musK), R * 0.5 * (1 + 0.2 * musK), R * 0.2], color: "body", branch: { at: n + "_root", r: R * 1.5, parent: K.chest } });
    parts.push({ type: "spike", group: n, base: n + "_elbow", tip: n + "_thumb", hw: R * 0.3, color: "claw", k: -1 });
  });
  return parts;
}

// The soft shadow on the ground under a dragon; it follows the body direction.
// standing: the dragon stands on a painted ground – a wider, darker shadow with a dark core under the body.
export function drawShadow(ctx, d, view, standing = false) {
  const fr = d.fr; if (!fr) return;
  const P = d.P, s = view.s, K = view.K;
  const shK = clamp(1 - d.alt / (P.bodyLen * 5 + 60), 0.4, 1), sa = (P.bodyLen * 0.7 + P.chestR) * shK, sw = P.chestR * 1.3 * shK;
  ctx.save(); ctx.transform(sa * fr.cx * s, -sa * fr.cz * K * s, -sw * fr.cz * s, -sw * fr.cx * K * s, view.x + d.x * s, view.gy);
  const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1), sal = (d.t.hover ? 0.24 : 0.46) * shK * (standing ? 1.5 : 1);
  if (standing) ctx.scale(1.3, 1.7);
  sg.addColorStop(0, "rgba(6,8,28," + Math.min(0.85, sal * (standing ? 1.25 : 1)) + ")"); if (standing) sg.addColorStop(0.35, "rgba(6,8,28," + sal + ")"); sg.addColorStop(0.55, "rgba(6,8,28," + sal * 0.75 + ")"); sg.addColorStop(1, "rgba(6,8,28,0)");
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
}

// The dragon itself, without its shadow.
export function drawDragon(ctx, d, view) {
  const fr = d.fr; if (!fr) return;
  const P = d.P, T = d.t, g = d.g, s = view.s, gy = view.gy, bd = d.z * DEPTH, hd = s > 0.5 && view.quality > 1;
  const K = view.K;                                                  // how much one unit of depth lifts a point on screen
  const PR = p => [view.x + p.x * s, gy - (p.h + (p.d - bd) * K) * s];
  const key = p => (p.d - bd) - p.h * 0.04;                          // larger = farther from the camera
  const col = {}, shd = {}, lit = {}, deep = {}, raw = {};
  for (const k in T.rgb) { raw[k] = T.rgb[k]; col[k] = rgb(raw[k]); shd[col[k]] = rgb(T.rgbS[k]); lit[col[k]] = rgb(T.rgbL[k]); deep[col[k]] = rgb(T.rgbD[k]); }
  const ow = Math.max(0.75, 1.25 * s), h = d.head, fw = fr.fw, up = fr.up, left = fr.left;
  const toCam = norm3(V(0, -1, K)), dot = (a, b) => a.x * b.x + a.d * b.d + a.h * b.h;
  const groups = [], G = k => { const o = { key: k, sh: [], det: [] }; groups.push(o); return o; };
  // every round part is a tube; a capsule is a tube with two points, a ball a tube with one
  const addTube = (Gr, sm, i0, i1, k, fill, o) => { let r = 0; for (let i = i0; i <= i1; i++) r = Math.max(r, sm[i].r);
    Gr.sh.push({ k, f: fill, nol: o && o.nol, sm, i0, i1, r, scales: o && o.scales, plates: o && o.plates, limb: o && o.limb, edge: o && o.edge, ramp: o && o.ramp, core: o && o.core, p: c => { c.beginPath(); tubePath(c, sm, i0, i1, 0, 0, 1, true); } }); };
  const tube = (Gr, p3, radii, fill, k, o) => { const sm = smoothPath(p3.map(PR), radii.map(r => r * s), 4); addTube(Gr, sm, 0, sm.length - 1, k, fill, o); return sm; };
  const cap = (Gr, a, b, ra, rb, fill, kk, nol) => tube(Gr, [a, b], [ra, rb], fill, (key(a) + key(b)) / 2 + (kk || 0), { nol });
  const ball = (Gr, a, r, fill, kk, nol) => tube(Gr, [a], [r], fill, key(a) + (kk || 0), { nol });
  const cone = (Gr, b, t, hw, fill, kk) => { const B = PR(b), Tp = PR(t), dx = Tp[0] - B[0], dy = Tp[1] - B[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * hw * s, ny = dx / l * hw * s;
    Gr.sh.push({ k: key(b) + (kk || 0), f: fill, cone: [B[0], B[1], Tp[0], Tp[1]], p: c => { c.beginPath(); c.moveTo(B[0] + nx, B[1] + ny); c.lineTo(Tp[0], Tp[1]); c.lineTo(B[0] - nx, B[1] - ny); c.closePath(); } }); };
  const spike = (Gr, a, b, r, sz) => {                              // ridge spike on the upper side of a segment, leaning back
    const u = norm3(V(b.x - a.x, b.d - a.d, b.h - a.h)), n = norm3(V(-u.h * u.x, -u.h * u.d, 1 - u.h * u.h)), m = mixv(a, b, 0.5);
    const base = add(m, n, r * 0.7); cone(Gr, base, add(add(base, n, sz * 1.25), u, -sz * 0.45), sz * 0.55, col.accent, 0.5);
  };

  // ---- joints of the bone tree for this frame
  const tl = d.tail, nT = tl.length, bp = fr.body, core = G(0);
  // build: fat widens the belly, hips, neck and tail root; muscle widens chest, haunches and limbs
  const fatK = P.fat, musK = P.muscle, midR = (P.hipR + P.chestR) / 2 * 1.04;
  const hipR = P.hipR * fr.sq * (1 + 0.18 * fatK + 0.08 * musK), mR = midR * fr.sq * (1 + 0.5 * fatK - 0.06 * musK), chR = P.chestR * fr.sq * fr.breath * (1 + 0.14 * fatK + 0.2 * musK);
  const rootR = Math.max(P.tailR * 1.25, hipR * 0.76), tr = i => lerp(rootR, P.tailR * 0.2 + 0.6, Math.pow(i / (nT - 1), 0.72));      // tail radius: wide root, even taper
  const br = [hipR, (hipR + mR) / 2, mR, (mR + chR) / 2, chR];
  const ctl = mixv(fr.nb, h, 0.5); ctl.x -= fr.cx * P.neckLen * 0.18; ctl.d -= fr.cz * P.neckLen * 0.18; ctl.h += P.neckLen * 0.12;
  const np = [0, 0.33, 0.66, 1].map(t => V((1 - t) * (1 - t) * fr.nb.x + 2 * t * (1 - t) * ctl.x + t * t * h.x,
    (1 - t) * (1 - t) * fr.nb.d + 2 * t * (1 - t) * ctl.d + t * t * h.d, (1 - t) * (1 - t) * fr.nb.h + 2 * t * (1 - t) * ctl.h + t * t * h.h));
  const nkK = 1 + 0.28 * fatK + 0.16 * musK, nr = [P.chestR * 0.72 * nkK, lerp(P.chestR * 0.72, P.headR * 0.62, 0.45) * nkK, lerp(P.chestR * 0.72, P.headR * 0.62, 0.8) * lerp(1, nkK, 0.6), P.headR * 0.62];
  const low = (q, r) => V(q.x, q.d, q.h - r * 0.32), topOf = (q, r) => V(q.x, q.d, q.h + r * 0.8);
  const J = { hip: bp[0], b1: bp[1], mid: bp[2], b3: bp[3], chest: bp[4], rump: mixv(tl[0], bp[0], 0.5), head: h };
  tl.forEach((q, i) => { J["tail" + i] = q; J["u_tail" + i] = low(q, tr(i)); });
  np.forEach((q, i) => { J["neck" + i] = q; J["u_neck" + i] = low(q, nr[i]); J["t_neck" + i] = topOf(q, nr[i]); });
  ["hip", "b1", "mid", "b3", "chest"].forEach((n, i) => { J["u_" + n] = low(bp[i], br[i]); J["t_" + n] = topOf(bp[i], br[i]); });
  J.u_chest = V(bp[4].x + fr.cx * chR * 0.3, bp[4].d + fr.cz * chR * 0.3, bp[4].h - chR * 0.26);
  fr.legs.forEach((L, i) => { const n = "leg" + i; J[n + "_hip"] = L.at; J[n + "_thigh"] = mixv(L.at, L.k, 0.5); J[n + "_knee"] = L.k; J[n + "_calf"] = mixv(L.k, L.t, 0.45); J[n + "_ankle"] = L.t; J[n + "_toe"] = L.toe; });
  fr.wings.forEach((w, i) => { const n = "wing" + i; J[n + "_root"] = w.wr; J[n + "_elbow"] = w.E; J[n + "_tip"] = w.T; J[n + "_finger"] = w.F; J[n + "_back"] = w.B;
    J[n + "_thumb"] = add(add(w.E, V(fr.cx, fr.cz, 0), P.wing * 0.1), V(0, 0, 1), P.wing * 0.1); });
  const chestK = (key(fr.mid) + key(fr.sh)) / 2, hipK = (key(fr.hip) + key(fr.mid)) / 2, tailK = (key(tl[2]) + key(tl[4])) / 2, neckK = (key(np[1]) + key(np[2])) / 2;

  // ---- emit the parts table into paint shapes
  const parts = bodyParts({ P, T, tr, br, nr, nT, musK, fatK, rootR, cx: fr.cx, legs: fr.legs, wings: fr.wings, K: { chest: chestK, hip: hipK, tail: tailK, neck: neckK } });
  const gmap = { core }, grp = (name, order) => gmap[name] || (gmap[name] = G(order || 0)), pt3 = q => typeof q === "string" ? J[q] : q;
  let smC = null, rampC = [0, 1], cuts = [];
  const corePath = c => { c.beginPath(); cuts.forEach(q => tubePath(c, smC, q[0], q[1], 0, 0, 1, true)); };
  // Where a limb grows out of the body, a soft patch of body colour is laid over the join, clipped to the body,
  // so the limb's outline fades out and the part reads as one skin.
  const patch = (p3, rad) => { const a = PR(p3), R = rad * s, c = raw.body, gr = ctx.createRadialGradient(a[0], a[1], R * 0.3, a[0], a[1], R);
    gr.addColorStop(0, "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ",0.94)"); gr.addColorStop(1, "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ",0)");
    ctx.save(); corePath(ctx); ctx.clip();
    membranes.forEach(m => { ctx.beginPath(); ctx.rect(a[0] - R, a[1] - R, R * 2, R * 2); m(ctx); ctx.clip("evenodd"); });   // a wing that lies on the body keeps its own colour
    ctx.fillStyle = gr; ctx.fillRect(a[0] - R, a[1] - R, R * 2, R * 2); ctx.restore(); };
  const membranes = [];
  parts.forEach(pa => {
    const Gr = grp(pa.group, pa.order), n0 = Gr.sh.length, colr = col[pa.color], k = pa.k || 0;
    if (pa.type === "ribbon" && pa.cuts) {                           // the spine: one smooth ribbon, cut for paint order, shaded as one surface
      smC = smoothPath(pa.chain.map(n => PR(J[n])), pa.w.map(r => r * s), 4);
      let rmn = 1e9, rmx = -1e9; smC.forEach(q => { const t = q.x * LX + q.y * LY; rmn = Math.min(rmn, t - q.r); rmx = Math.max(rmx, t + q.r); }); rampC = [rmn, rmx];
      let from = 0; pa.cuts.forEach(c => { const to = c[0] ? pa.chain.indexOf(c[0]) * 4 : smC.length - 1; cuts.push([from, to]); addTube(Gr, smC, from, to, c[1], colr, { scales: 1, core: 1, ramp: rampC }); from = to; });
    } else if (pa.type === "ribbon" && pa.wide) {                    // flat sheet: one edge on the joints, the other pushed out along `wide`; the back face gets its own colour
      const wv = V(pa.wide[0], pa.wide[1], pa.wide[2]), pts = pa.chain.map(n => J[n]), A = pts.map(PR), B = pts.map((q, i) => PR(add(q, wv, pa.w[i]))), n = pts.length;
      const a = pts[0], b = pts[n - 1], t = V(b.x - a.x, b.d - a.d, b.h - a.h), nrm = V(t.d * wv.h - t.h * wv.d, t.h * wv.x - t.x * wv.h, t.x * wv.d - t.d * wv.x);
      const f = dot(nrm, toCam) >= 0 || !pa.back ? colr : col[pa.back], m = n >> 1;
      Gr.sh.push({ k, f, mem: [A[m][0], A[m][1], B[m][0], B[m][1]], p: c => { c.beginPath(); c.moveTo(A[0][0], A[0][1]); for (let i = 1; i < n; i++) c.lineTo(A[i][0], A[i][1]);
        c.lineTo(B[n - 1][0], B[n - 1][1]); for (let i = n - 2; i > 0; i--) c.quadraticCurveTo(B[i][0], B[i][1], (B[i][0] + B[i - 1][0]) / 2, (B[i][1] + B[i - 1][1]) / 2); c.lineTo(B[0][0], B[0][1]); c.closePath(); } });
      core.det.push(() => { ctx.strokeStyle = shd[f]; ctx.globalAlpha = 0.6; ctx.lineWidth = Math.max(0.6, ow * 0.8); ctx.beginPath(); for (let i = 1; i < n - 1; i++) { ctx.moveTo(A[i][0], A[i][1]); ctx.lineTo(B[i][0], B[i][1]); } ctx.stroke(); ctx.globalAlpha = 1; });
    } else if (pa.type === "ribbon") pa.sm = tube(Gr, pa.chain.map(n => J[n]), pa.w, colr, k, { nol: pa.nol, plates: pa.plates, scales: pa.scales, limb: pa.limb, ramp: pa.group === "core" ? rampC : null });
    else if (pa.type === "spindle") {
      const a = J[pa.a], b = J[pa.b], sh3 = V(fr.cx * (pa.shift || 0), fr.cz * (pa.shift || 0), 0), ts = [0, 0.25, 0.5, 0.75, 1];
      tube(Gr, ts.map(t => add(mixv(a, b, t), sh3, Math.sin(Math.PI * t))), ts.map(t => lerp(pa.r0, pa.r1, t) + pa.bulge * Math.pow(Math.sin(Math.PI * t), 1.3)), colr, k, { limb: pa.limb });
    } else if (pa.type === "capsule") tube(Gr, [J[pa.a], J[pa.b]], [pa.r0, pa.r1], colr, k, { limb: pa.limb });
    else if (pa.type === "ellipsoid") {
      const c0 = J[pa.at], to = J[pa.toward], ax = norm3(V(to.x - c0.x, to.d - c0.d, to.h - c0.h)), c = add(c0, ax, (pa.back || 0) * pa.ra * 2), e = Math.max(0.01, pa.ra - pa.rb);
      tube(Gr, [add(c, ax, -e), add(c, ax, e)], [pa.rb, pa.rb], colr, k, { limb: pa.limb });
    } else if (pa.type === "fan") {
      const q = pa.pts.map(n => PR(J[n])), a = q[0], e = q[1], t = q[2], m = q[3], b = q[4];
      const c1 = [(t[0] + m[0]) / 2, (t[1] + m[1]) / 2], c2 = [(m[0] + b[0]) / 2, (m[1] + b[1]) / 2];
      c1[0] += (e[0] - c1[0]) * 0.35; c1[1] += (e[1] - c1[1]) * 0.35; c2[0] += (a[0] - c2[0]) * 0.35; c2[1] += (a[1] - c2[1]) * 0.35;
      const mc = dot(V(-fr.cz * pa.side, fr.cx * pa.side, 0), toCam) > 0 ? colr : col[pa.back];
      const shape = c => { c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.lineTo(t[0], t[1]); c.quadraticCurveTo(c1[0], c1[1], m[0], m[1]); c.quadraticCurveTo(c2[0], c2[1], b[0], b[1]); c.closePath(); };
      membranes.push(shape);
      Gr.sh.push({ k, f: mc, mem: [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, m[0], m[1]], p: c => { c.beginPath(); shape(c); } });
      Gr.det.push(() => {                                            // finger ribs: a dark line with a light edge
        const rib = (x, y) => { ctx.strokeStyle = shd[mc]; ctx.globalAlpha = 0.75; ctx.lineWidth = Math.max(0.7, ow * 1.1); ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(x, y); ctx.stroke();
          ctx.strokeStyle = lit[mc]; ctx.globalAlpha = 0.5; ctx.lineWidth = Math.max(0.5, ow * 0.5); ctx.beginPath(); ctx.moveTo(e[0] - 1, e[1] - 1); ctx.lineTo(x - 1, y - 1); ctx.stroke(); };
        ctx.lineCap = "round"; rib(m[0], m[1]); rib((m[0] + b[0]) / 2 + (a[0] - b[0]) * 0.1, (m[1] + b[1]) / 2 + (a[1] - b[1]) * 0.1); rib((t[0] + m[0]) / 2 + (e[0] - m[0]) * 0.12, (t[1] + m[1]) / 2 + (e[1] - m[1]) * 0.12);
        ctx.globalAlpha = 1;
      });
    } else if (pa.type === "spike") { if (pa.on) spike(Gr, J[pa.on[0]], J[pa.on[1]], pa.r, pa.size); else cone(Gr, pt3(pa.base), pt3(pa.tip), pa.hw, colr, k); }
    for (let i = n0; i < Gr.sh.length; i++) Gr.sh[i].pt = pa.type;
    if (pa.branch) Gr.det.push(() => { if (Gr.key < pa.branch.parent) patch(J[pa.branch.at], pa.branch.r); });
  });
  // tail tip, one style per type
  const t1 = PR(tl[nT - 1]), t0 = PR(tl[nT - 2]), ux = t1[0] - t0[0], uy = t1[1] - t0[1], ul = Math.hypot(ux, uy) || 1, fin = P.tailR * 1.5 * s;
  const tipPoly = (pts, fill) => core.sh.push({ k: key(tl[nT - 1]) - 0.6, f: fill, pt: "fan", cone: [t1[0], t1[1], t1[0] + ux / ul * fin * 2, t1[1] + uy / ul * fin * 2], p: c => { c.beginPath();
    pts.forEach((q, i) => { const x = t1[0] + (ux * q[0] - uy * q[1]) / ul * fin, y = t1[1] + (uy * q[0] + ux * q[1]) / ul * fin; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); } });
  if (T.tip === "spade") tipPoly([[-0.3, 0], [0.5, 0.95], [2, 0], [0.5, -0.95]], col.accent);
  else if (T.tip === "tuft") { tipPoly([[-0.2, 0.2], [1.7, 0.95], [0.5, 0]], col.accent); tipPoly([[-0.2, -0.2], [1.7, -0.95], [0.5, 0]], col.accent); tipPoly([[-0.2, 0.3], [2.3, 0], [-0.2, -0.3]], col.accent); }
  else if (T.tip === "fan") tipPoly([[-0.2, 0], [1.5, 1.5], [1.15, 0.5], [1.8, 0], [1.15, -0.5], [1.5, -1.5]], col.wing);
  else if (T.tip === "gem") { tipPoly([[-0.4, 0], [0.9, 0.75], [2.7, 0], [0.9, -0.75]], col.accent); tipPoly([[0.2, 0.2], [0.9, 1.5], [1.2, 0.3]], col.wing); tipPoly([[0.2, -0.2], [0.9, -1.5], [1.2, -0.3]], col.wing); }
  else ball(core, V(tl[nT - 1].x, tl[nT - 1].d, tl[nT - 1].h), P.tailR * 1.2, col.accent, -0.6);

  // ---- head: 2.5D rig blended from the authored views; horns and type extras stay in 3D and sort around it
  const head = G(key(h) - key(fr.mid) - 6), hp = (a, b, c) => add(add(add(h, fw, a), up, b), left, c);
  const yawRel = Math.atan2(fw.x, -fw.d), va = Math.abs(yawRel), sideX = yawRel >= 0 ? 1 : -1;          // 0 = facing the camera, PI = facing away
  const vq = Math.min(3.999, va / (Math.PI / 4)), vi = Math.floor(vq), hv = mixSet(HEAD_VIEWS[vi], HEAD_VIEWS[vi + 1], vq - vi);
  const hc = PR(h), HR = P.headR * s, Ls = P.snout / P.headR, pit = clamp(fw.h, -0.6, 0.6), kH = key(h);
  // Looking up or down: seen from the side the whole head tilts; seen from the front the features slide on the skull.
  const roll = Math.asin(clamp(fw.h, -0.95, 0.95)) * Math.sin(va), cR = Math.cos(roll), sR = Math.sin(roll), slide = pit * 0.26 * Math.abs(Math.cos(va));
  const HP = (x, y, fixed) => { const yy = y + (fixed ? 0 : slide), xr = x * cR - yy * sR, yr = x * sR + yy * cR; return [hc[0] + sideX * xr * HR, hc[1] - yr * HR]; };
  const tube2 = (pts, radii, fill, k, o) => { const sm = smoothPath(pts, radii, 4); addTube(head, sm, 0, sm.length - 1, k, fill, o); };
  const sE = Math.max(0.02, hv.skRx + 0.1 * fatK - hv.skRy);                                             // fat cheeks
  tube2([HP(hv.skX - sE, 0, 1), HP(hv.skX + sE, 0, 1)], [hv.skRy * HR, hv.skRy * HR], col.body, kH);
  const behind = va > 1.9, kM = kH + (behind ? 3 : -3);                                                  // seen from behind, the muzzle sits behind the skull
  const m0 = HP(hv.m0x, hv.m0y), m1 = HP(hv.m1x0 + hv.m1xL * Ls, hv.m1y0 + hv.m1yL * Ls + slide * Ls), mr0 = hv.mr0 * HR, mr1 = hv.mr1 * HR;
  const j1 = HP(hv.j1x0 + hv.j1xL * Ls, hv.j1y - d.jaw * 0.42 * (1 + Ls * 0.3));
  tube2([HP(hv.j0x, hv.j0y), j1], [hv.jr0 * HR * (1 + 0.2 * fatK), hv.jr1 * HR * (1 + 0.15 * fatK)], col.jaw, kM + 0.6);
  tube2([m0, [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2 - mr0 * 0.04], m1], [mr0, (mr0 + mr1) / 2 * 1.03, mr1], col.body, kM, { edge: 1 });
  tube2([[m0[0], m0[1] + mr0 * 0.34], [m1[0], m1[1] + mr1 * 0.36]], [mr0 * 0.5, mr1 * 0.6], col.belly, kM - 0.1, { nol: 1 });
  // ---- horns: curved, ringed ribbons. Each grows out of a raised boss on the skull, with a dark socket around its root.
  const hv3 = (a, b, c) => V(fw.x * a + up.x * b + left.x * c, fw.d * a + up.d * b + left.d * c, fw.h * a + up.h * b + left.h * c);
  const boss = (at, r) => ball(head, at, r, col.body, 0.4);                                              // a bump of skull: same skin, same outline
  const hornOn = (base, d0, curl, len, r0, fill, smooth) => {
    const n = 5, pts = [base], rad = [r0], d1 = norm3(d0); let q = base;
    for (let i = 1; i < n; i++) { const t = i / (n - 1), dv = norm3(V(d0.x + curl.x * t, d0.d + curl.d * t, d0.h + curl.h * t)); q = add(q, dv, len / (n - 1)); pts.push(q); rad.push(r0 * Math.pow(1 - t, 0.85) + 0.3); }
    boss(add(base, d1, -r0 * 0.5), r0 * 1.6);
    ball(head, add(base, d1, r0 * 0.1), r0 * 1.2, col.shade, 0.3, true);                                 // socket: a dark ring where horn meets skin
    tube(head, pts, rad, fill, key(base) + 0.2, { plates: smooth ? 0 : 1 });                             // the horn, with growth rings
    return pts[n - 1];
  };
  [1, -1].forEach(sd => {
    const hb = hp(-P.headR * 0.32, P.headR * 0.7, sd * P.headR * 0.48), H = P.horn;
    if (T.kind === "fire") {                                           // swept-back horns and a short cheek horn
      hornOn(hb, hv3(-0.45, 0.85, sd * 0.4), hv3(-1.3, -0.5, sd * 0.2), H * 1.35, H * 0.27, col.accent);
      hornOn(hp(-P.headR * 0.15, -P.headR * 0.22, sd * P.headR * 0.84), hv3(-0.5, 0.1, sd * 0.85), hv3(-0.6, 0.4, 0), H * 0.75, H * 0.2, col.wing);
    } else if (T.kind === "storm") hornOn(hb, hv3(-0.85, 0.5, sd * 0.3), hv3(0.2, 1.0, sd * 0.3), H * 1.6, H * 0.17, col.accent);      // long, thin, sweeping up at the end
    else if (T.kind === "crystal") {                                   // a crystal cluster keeps its hard edges: one big shard and two small ones on a boss
      const tipC = add(hb, hv3(-0.7, 0.75, sd * 0.35), H * 1.15);
      boss(add(hb, hv3(0, -1, 0), H * 0.15), H * 0.56);
      cone(head, hb, tipC, H * 0.4, col.accent, 0.2);
      cone(head, add(hb, hv3(1, 0, 0), H * 0.24), add(hb, hv3(0.35, 1, sd * 0.2), H * 0.62), H * 0.2, col.wing, 0.25);
      cone(head, add(hb, hv3(-1, 0, 0), H * 0.26), add(hb, hv3(-1.2, 0.45, sd * 0.5), H * 0.64), H * 0.2, col.wing, 0.25);
      head.det.push(() => { const a = PR(hb), b = PR(tipC); ctx.strokeStyle = lit[col.accent]; ctx.globalAlpha = 0.8; ctx.lineWidth = Math.max(0.6, ow * 0.7); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.globalAlpha = 1; });   // facet edge
    } else if (T.kind === "tide") {                                    // a cheek fin on a boss, and a small horn
      const cb = hp(-P.headR * 0.1, 0, sd * P.headR * 0.85); boss(cb, H * 0.45);
      cone(head, cb, add(cb, hv3(-0.8, 0.3, sd * 0.9), H * 1.3), H * 0.6, col.wing, 0.2);
      hornOn(hb, hv3(-0.6, 0.7, sd * 0.3), hv3(-0.6, -0.2, 0), H * 0.9, H * 0.22, col.accent);
    } else {                                                         // rune: a thin feeler curling forward, with a glowing orb
      const tip = hornOn(hb, hv3(0.1, 1, sd * 0.35), hv3(0.9, -0.3, sd * 0.2), H * 1.5, P.headR * 0.11, col.shade, true);
      ball(head, tip, P.headR * 0.25, col.accent, -0.2);
      head.det.push(() => { const a = PR(tip), R = P.headR * 0.7 * s, c = raw.accent, gr = ctx.createRadialGradient(a[0], a[1], 0, a[0], a[1], R);
        gr.addColorStop(0, "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ",0.5)"); gr.addColorStop(1, "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ",0)");
        ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = gr; ctx.fillRect(a[0] - R, a[1] - R, R * 2, R * 2); ctx.globalCompositeOperation = "source-over"; });
    }
  });
  if (T.kind === "tide") cone(head, hp(0, P.headR * 0.8, 0), hp(-P.headR * 1.3, P.headR * 1.6, 0), P.headR * 0.5, col.wing, 0.3);
  if (T.kind === "crystal") { const nb0 = hp(P.headR * 0.55 + P.snout * 0.55, P.headR * 0.2, 0); boss(add(nb0, hv3(0, -1, 0), P.horn * 0.1), P.horn * 0.4);       // nose horn on its own boss
    cone(head, nb0, hp(P.headR * 0.7 + P.snout * 0.8, P.headR * 0.2 + P.horn * 0.75, 0), P.horn * 0.3, col.accent, -0.3); }
  if (T.kind === "storm") [0.25, -0.15, -0.55].forEach((a, i) => cone(head, hp(P.headR * a, P.headR * 0.9, 0), hp(P.headR * (a - 0.5), P.headR * (1.5 - i * 0.12), 0), P.headR * 0.2, col.accent, 0.3));
  if (head.key < neckK) head.det.push(() => {                        // the skull melts into the neck
    const dl = Math.hypot(np[3].x - np[2].x, np[3].d - np[2].d, np[3].h - np[2].h) || 1; patch(mixv(np[3], np[2], Math.min(1, P.headR * 0.95 / dl)), P.headR * 0.8); });

  // eyes: the eyeball sits behind an upper and a lower lid. Each eye is placed by the blended view.
  const er = P.eyeR * s * EYE_SIZE;
  const eye = (lx, ly, ws, al, inner) => {
    if (al < 0.06 || ws < 0.12) return;
    const mo = d.M.mo, open = d.eye, joy = d.mood === "happy" && d.emote.t > 0.9;
    const ep = HP(lx, ly), ex = ep[0], ey = ep[1], sx = sideX * inner, rx = er * 1.3 * ws, ry = er * 1.15;         // sx: screen side of the inner corner
    ctx.globalAlpha = Math.min(1, al * 1.5);
    if (g < 0.5) { ctx.fillStyle = "rgba(255,120,150," + (0.55 * (1 - g * 2)) + ")"; ctx.beginPath(); ctx.ellipse(ex - sx * rx * 0.25, ey + ry * 1.75, er * 0.85 * ws, er * 0.4, 0, 0, TAU); ctx.fill(); }
    const Ix = ex + sx * rx, Iy = ey + ry * 0.24, Ox = ex - sx * rx, Oy = ey - ry * 0.12;      // outer corner sits higher: a slight upward slant
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = col.line;
    if (joy || open < 0.12) {                                      // closed lids: an arch for joy, a low curve for sleep and blinks
      ctx.lineWidth = ow * 1.8; ctx.beginPath(); ctx.moveTo(Ox, Oy + ry * 0.35); ctx.quadraticCurveTo(ex, joy ? ey - ry * 1.4 : ey + ry * 1.15, Ix, Iy + ry * 0.1); ctx.stroke();
      ctx.lineWidth = ow; ctx.beginPath(); ctx.moveTo(Ox, Oy + ry * 0.35); ctx.lineTo(Ox - sx * rx * 0.35, Oy + ry * (joy ? 0.75 : 0.05)); ctx.stroke();
      ctx.globalAlpha = 1; return;
    }
    const lowY = ey + ry * 0.75, topY = lerp(lowY - ry * 0.25, ey - ry * 1.8, open);
    const cO = [ex - sx * rx * 0.55, topY], cI = [ex + sx * rx * 0.5, topY + ry * (0.25 + 1.1 * mo.brow)];     // an angry brow pulls the inner lid down
    const upper = () => { ctx.moveTo(Ox, Oy); ctx.bezierCurveTo(cO[0], cO[1], cI[0], cI[1], Ix, Iy); };
    const lower = () => ctx.quadraticCurveTo(ex, ey + ry * 1.5, Ox, Oy);
    ctx.save(); ctx.beginPath(); upper(); lower(); ctx.closePath(); ctx.clip();                              // the opening between the lids
    ctx.fillStyle = "#fff"; ctx.fillRect(ex - rx * 1.4, ey - ry * 2.2, rx * 2.8, ry * 4.4);
    const px = ex + (sx * 0.12 + sideX * d.look.x * 0.14) * er * ws, py = ey + ry * 0.12 - d.look.y * er * 0.1;
    ctx.fillStyle = col.iris; ctx.beginPath(); ctx.ellipse(px, py, er * 0.95 * ws, er * 1.15, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, er * 0.95 * ws, er * 1.15, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = col.irisD; ctx.fillRect(px - er * 1.2, py - er * 1.3, er * 2.4, er * 1.15); ctx.restore();   // darker upper iris
    ctx.fillStyle = lit[col.iris]; ctx.globalAlpha = Math.min(1, al * 1.5) * 0.75; ctx.beginPath(); ctx.ellipse(px, py + er * 0.62, er * 0.62 * ws, er * 0.4, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = Math.min(1, al * 1.5);   // glow in the lower iris
    ctx.fillStyle = col.line; ctx.beginPath(); ctx.ellipse(px, py + er * 0.08, er * 0.42 * ws, er * 0.62, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(40,40,110,0.24)"; ctx.fillRect(ex - rx * 1.4, ey - ry * 2.2, rx * 2.8, lerp(lowY, ey - ry * 0.8, open) - (ey - ry * 2.2));   // shadow of the upper lid on the eyeball
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(px - er * 0.32 * ws, py - er * 0.44, er * 0.38 * Math.min(1, ws * 1.3), 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(px + er * 0.34 * ws, py + er * 0.5, er * 0.18, 0, TAU); ctx.fill(); ctx.restore();
    ctx.lineWidth = ow * 2.1; ctx.beginPath(); upper(); ctx.stroke();                                        // heavy upper lid
    ctx.lineWidth = ow * 1.1; ctx.beginPath(); ctx.moveTo(Ox, Oy); ctx.lineTo(Ox - sx * rx * 0.4, Oy - ry * 0.5); ctx.stroke();   // lash flick at the outer corner
    ctx.lineWidth = ow * 0.8; ctx.beginPath(); ctx.moveTo(Ix, Iy); lower(); ctx.stroke();                    // thin lower lid
    if (mo.brow) { ctx.lineWidth = ow * 1.8; ctx.beginPath(); ctx.moveTo(Ox - sx * rx * 0.1, ey - ry * 2.3); ctx.lineTo(Ix - sx * rx * 0.2, ey - ry * 1.25); ctx.stroke(); }
    ctx.globalAlpha = 1;
  };
  // the far eye sits behind the bridge of the muzzle once the head turns; the near eye is always on top
  head.sh.push({ k: va > 0.45 ? kM + 1 : kH - 10, paint: () => eye(hv.eBx, hv.eBy, hv.eBs, hv.eBa, -1) });
  head.sh.push({ k: kH - 10, paint: () => eye(hv.eAx, hv.eAy, hv.eAs, hv.eAa, 1) });
  head.det.push(() => {                                              // nostrils and mouth
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    [[hv.nAx, hv.nAy, hv.nAa], [hv.nBx, hv.nBy, hv.nBa]].forEach(n => { if (n[2] < 0.06) return; ctx.globalAlpha = Math.min(1, n[2]); ctx.fillStyle = col.line;
      ctx.beginPath(); ctx.ellipse(m1[0] + sideX * n[0] * mr1, m1[1] - n[1] * mr1, Math.max(0.6, er * 0.15), Math.max(0.6, er * 0.21), 0, 0, TAU); ctx.fill(); });
    if (hv.ma > 0.06) {
      ctx.globalAlpha = Math.min(1, hv.ma);
      const p0 = HP(hv.p0x, hv.p0y), p1 = HP(hv.p1x + hv.p1xL * Ls, hv.p1y), p2 = HP(hv.p2x + hv.p2xL * Ls, hv.p2y);
      if (d.jaw > 0.12) { ctx.fillStyle = "#3a1026"; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1] - HR * 0.1, p2[0], p2[1]); ctx.quadraticCurveTo(p1[0], p1[1] + d.jaw * HR * 0.6, p0[0], p0[1]); ctx.fill(); }
      ctx.strokeStyle = col.line; ctx.lineWidth = Math.max(0.7, ow); ctx.beginPath(); ctx.moveTo(p0[0] - sideX * er * 0.12, p0[1] - er * 0.22); ctx.quadraticCurveTo(p0[0] - sideX * er * 0.1, p0[1], p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });

  // ---- painting ----
  // Parts are painted far to near. Body sections and limb groups share one depth-sorted list, so a far leg can sit
  // between the rear body and the chest. Consecutive body sections are outlined together as one silhouette.
  // limbs lie on the body: a soft seam in a deep skin tone instead of a dark line keeps the dragon one rounded form
  const outline = (list, seam) => { ctx.fillStyle = ctx.strokeStyle = seam ? col.seam : col.edge; ctx.lineWidth = ow * (seam ? 1.3 : 2); ctx.lineJoin = "round";
    list.forEach(q => { if (!q.nol && !q.paint) { q.p(ctx); ctx.fill(); ctx.stroke(); } }); };
  const scalesOn = q => {                                            // rows of scales that sit on the centre line and move with the body
    const sm = q.sm, tone = shd[q.f]; let acc = 0, row = 0; ctx.beginPath();
    for (let i = q.i0 + 1; i <= q.i1; i++) {
      const a = sm[i - 1], b = sm[i]; acc += Math.hypot(b.x - a.x, b.y - a.y);
      if (b.r < 3.4 || acc < b.r * 0.52) continue; acc = 0; row++;
      const at = Math.atan2(b.nx, -b.ny), rr = b.r * 0.25;
      for (let u = -0.78 + (row % 2) * 0.26; u <= 0.8; u += 0.52) { const x = b.x + b.nx * b.r * u, y = b.y + b.ny * b.r * u; ctx.moveTo(x + Math.cos(at - 1.25) * rr, y + Math.sin(at - 1.25) * rr); ctx.arc(x, y, rr, at - 1.25, at + 1.25); }
    }
    ctx.lineWidth = Math.max(0.5, 0.75 * s); ctx.strokeStyle = tone; ctx.globalAlpha = 0.55; ctx.stroke();
    ctx.save(); ctx.translate(-0.6, -0.8); ctx.strokeStyle = lit[q.f]; ctx.globalAlpha = 0.35; ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
  };
  const platesOn = q => {                                            // belly plates: lines across the band
    const sm = q.sm; let acc = 0; ctx.beginPath();
    for (let i = q.i0 + 1; i < q.i1; i++) { const a = sm[i - 1], b = sm[i]; acc += Math.hypot(b.x - a.x, b.y - a.y); if (acc < b.r * 0.85) continue; acc = 0;
      ctx.moveTo(b.x - b.nx * b.r, b.y - b.ny * b.r); ctx.lineTo(b.x + b.nx * b.r, b.y + b.ny * b.r); }
    ctx.lineWidth = Math.max(0.5, 0.8 * s); ctx.strokeStyle = shd[q.f]; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
  };
  const fills = list => list.forEach(q => {
    if (q.paint) { q.paint(); return; }
    const base = q.f, sh = shd[base], li = lit[base];
    if (q.sm && sh) {
      // soft shading: a light-to-shade ramp across the part, then shadow and highlight ribbons that follow its form
      const sm = q.sm, i0 = q.i0, i1 = q.i1; let mn = 1e9, mx = -1e9;
      for (let i = i0; i <= i1; i++) { const t = sm[i].x * LX + sm[i].y * LY; mn = Math.min(mn, t - sm[i].r); mx = Math.max(mx, t + sm[i].r); }
      if (q.ramp) { mn = q.ramp[0]; mx = q.ramp[1]; }
      const ra = q.core ? Math.max(0, i0 - 4) : i0, rb = q.core ? Math.min(sm.length - 1, i1 + 4) : i1;      // body sections share their shading across the cut
      const gr = ctx.createLinearGradient(mn * LX, mn * LY, mx * LX, mx * LY); gr.addColorStop(0, li); gr.addColorStop(0.42, base); gr.addColorStop(1, sh);
      ctx.save(); q.p(ctx); ctx.clip(); ctx.fillStyle = gr; ctx.fill();
      const rib = (off, rk, c, al, a, b) => { ctx.globalAlpha = al; ctx.fillStyle = c; ctx.beginPath(); tubePath(ctx, sm, a, b, LX * off, LY * off, rk, false); ctx.fill(); };
      if (q.nol) rib(0.8, 0.5, sh, 0.3, ra, rb);                        // the belly band lies in the body's own shading: one soft ribbon, no steps
      else { rib(0.55, 0.66, sh, 0.5, ra, rb); rib(0.78, 0.5, sh, 0.5, ra, rb); rib(1.0, 0.36, deep[base], 0.6, ra, rb);
        rib(-0.42, 0.34, li, 0.32, ra, rb); rib(-0.5, 0.2, li, 0.36, ra, rb); }
      if (hd && !q.nol && !q.limb && q.r > 5) { const cut = Math.floor((i1 - i0) * 0.2); rib(-0.56, 0.06, "#ffffff", 0.26, i0 + cut, i1 - cut); }      // a thin gloss line on the big forms
      ctx.globalAlpha = 1;
      if (q.scales && hd) scalesOn(q);
      if (q.plates && hd) platesOn(q);
      ctx.restore();
      if (q.edge) { ctx.strokeStyle = deep[base]; ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(0.6, ow * 0.8); q.p(ctx); ctx.stroke(); ctx.globalAlpha = 1; }      // soft contour where the muzzle sits on the face
      return;
    }
    if (q.cone && sh) { const c = q.cone, gr = ctx.createLinearGradient(c[0], c[1], c[2], c[3]); gr.addColorStop(0, sh); gr.addColorStop(0.45, base); gr.addColorStop(1, li);
      ctx.fillStyle = gr; q.p(ctx); ctx.fill(); return; }                // horns, claws and spikes: dark at the root, bright at the tip
    if (q.mem && sh) { const c = q.mem, gr = ctx.createLinearGradient(c[0], c[1], c[2], c[3]); gr.addColorStop(0, li); gr.addColorStop(0.5, base); gr.addColorStop(1, sh);
      ctx.fillStyle = gr; q.p(ctx); ctx.fill(); return; }                // wing membrane: bright at the arm, darker at the trailing edge
    ctx.fillStyle = base; q.p(ctx); ctx.fill();
  });
  const order = core.sh.map(q => ({ k: q.k, q }));
  groups.forEach(Gr => { if (Gr !== core) order.push({ k: Gr.key, Gr }); });
  order.sort((a, b) => b.k - a.k);
  let run = []; const coreDone = [];
  const flush = () => {
    if (!run.length) return;
    outline(run); fills(run);
    // When a limb sorts between two body sections they are painted in separate passes. The later section's outline would
    // then cross the earlier one, so it is painted over there with the body tone: the body stays one skin from every angle.
    const fresh = run.filter(q => q.core);
    if (coreDone.length && fresh.length) {
      const gr = ctx.createLinearGradient(rampC[0] * LX, rampC[0] * LY, rampC[1] * LX, rampC[1] * LY); gr.addColorStop(0, lit[col.body]); gr.addColorStop(0.42, col.body); gr.addColorStop(1, shd[col.body]);
      ctx.save(); ctx.beginPath(); coreDone.forEach(q => tubePath(ctx, q.sm, q.i0, q.i1, 0, 0, 1, true)); ctx.clip();
      ctx.strokeStyle = gr; ctx.lineWidth = ow * 2 + 1.6; ctx.lineJoin = "round"; fresh.forEach(q => { q.p(ctx); ctx.stroke(); }); ctx.restore();
    }
    fresh.forEach(q => coreDone.push(q)); run = [];
  };
  order.forEach(it => {
    if (it.q) { run.push(it.q); return; }
    flush(); outline(it.Gr.sh, it.Gr !== head); fills(it.Gr.sh.sort((a, b) => b.k - a.k)); it.Gr.det.forEach(fn => fn());
  });
  flush();
}

// The berry a dragon is eating, on the floor in front of it.
export function drawFood(ctx, d, view) {
  const f = d.food, s = view.s, fx = view.x + f.x * s, fy = view.gy - (f.z - d.z) * DEPTH * view.K * s, r = 8 * s * Math.sqrt(Math.max(0.08, f.r));
  ctx.fillStyle = "rgba(8,10,32,0.3)"; ctx.beginPath(); ctx.ellipse(fx, fy, r * 1.2, r * 0.4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#3b1030"; ctx.beginPath(); ctx.arc(fx, fy - r, r + 1.4 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = "#ff5d8f"; ctx.beginPath(); ctx.arc(fx, fy - r, r, 0, TAU); ctx.fill();
  ctx.fillStyle = "#ffc2d6"; ctx.beginPath(); ctx.arc(fx - r * 0.3, fy - r * 1.3, r * 0.28, 0, TAU); ctx.fill();
  ctx.fillStyle = "#7be08a"; ctx.beginPath(); ctx.ellipse(fx + r * 0.4, fy - r * 2, r * 0.6, r * 0.28, -0.6, 0, TAU); ctx.fill();
}
