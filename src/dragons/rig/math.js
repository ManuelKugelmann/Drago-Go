// Small maths helpers of the dragon rig.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrap = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const rgb = a => "rgb(" + (a[0] | 0) + "," + (a[1] | 0) + "," + (a[2] | 0) + ")";
export const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const mixSet = (a, b, t) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); return o; };
// points are {x: sideways, d: depth away from the camera, h: height}
export const V = (x, d, h) => ({ x, d, h });
export const add = (a, b, k) => V(a.x + b.x * k, a.d + b.d * k, a.h + b.h * k);
export const mixv = (a, b, t) => V(lerp(a.x, b.x, t), lerp(a.d, b.d, t), lerp(a.h, b.h, t));
export const norm3 = a => { const l = Math.hypot(a.x, a.d, a.h) || 1; return V(a.x / l, a.d / l, a.h / l); };
