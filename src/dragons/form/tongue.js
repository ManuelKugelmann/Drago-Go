// The tongue of a dragon as a 3D form: on the floor of its mouth, comes out between its lips, bends and swings. Its outline and its skin are drawn by numbers. Pure.
const ALONG = [0, 0.3, 0.55, 0.66, 0.75, 0.83, 0.9, 0.96, 1], ROWS = ALONG.length, SIDES = [-1, 0, 1, 2, 3], WIDEST = 0.055; // points along it, most of them where it comes out and bends, and round it: its left edge, the middle on top, its right edge, the middle below, its left edge again; no broader than that to either side
const CUT = 3; // `rough` of a tongue (mouth-shade.js)
const FAR = 9; // where it was modelled: far from eyes, mouth and markings
const TAU = Math.PI * 2;

export const isTongue = (rough) => rough > CUT - 0.5 && rough < CUT + 0.5;
const isGum = (rough) => rough > CUT - 1.5 && rough < CUT - 0.5, MIDDLE = 0.02; // so near to the middle the edge of its lip is looked for

/** The strip, on the middle line of the tongue the workshop laid there. -> { at, uvs: [0 root .. 1 tip, SIDES], corners } or null */
function stripOn(positions, rough, wide) {
    let back = null, front = null, half = 0;
    for (let i = 0; i < rough.length; i++) {
        if (!isTongue(rough[i])) continue;
        const [x, y, z] = positions.subarray(i * 3, i * 3 + 3);
        half = Math.max(half, Math.abs(z));
        if (Math.abs(z) > 1e-3) continue;
        if (!back || x < back[0]) back = [x, y];
        if (!front || x > front[0]) front = [x, y];
    }
    if (!back) return null;
    const at = [], uvs = [], corners = [];
    for (let row = 0; row < ROWS; row++) for (const side of SIDES) {
        const s = ALONG[row];
        at.push(back[0] + (front[0] - back[0]) * s, back[1] + (front[1] - back[1]) * s, (side > 1 ? 2 - side : side) * Math.min(WIDEST, half * wide));
        uvs.push(s, side);
    }
    for (let row = 0; row < ROWS - 1; row++) for (let i = 0; i < SIDES.length - 1; i++) {
        const a = row * SIDES.length + i, b = a + SIDES.length;
        corners.push(a, a + 1, b + 1, a, b + 1, b);
    }
    return { at, uvs, corners };
}

/**
 * The tongue of the workshop goes, one that can come out lies in its place, held by the jaw.
 * net: { index, lists: { position, rough, uv, tone, skinIndex, skinWeight, ...: [values, how many for a point] } }, jaw: which bone that is, tongue: of data/dragonTongues.js -> a net like that
 */
export function withTongue({ index, lists }, jaw, { wide, tint }) {
    const strip = stripOn(lists.position[0], lists.rough[0], wide);
    if (!strip) return { index, lists };
    const from = lists.rough[0].length, many = strip.uvs.length / 2, all = (one) => Array.from({ length: many }, () => one).flat();
    const own = { position: strip.at, uv: strip.uvs, rough: all([CUT]), normal: all([0, 1, 0]), made: all([FAR, FAR, FAR]), tone: all([...tint, 1]), skinIndex: all([jaw, 0, 0, 0]), skinWeight: all([1, 0, 0, 0]) };
    const corners = [];
    for (let k = 0; k < index.length; k += 3) if (!isTongue(lists.rough[0][index[k]])) corners.push(index[k], index[k + 1], index[k + 2]);
    for (const corner of strip.corners) corners.push(from + corner); // over its gums: its root is soft
    return {
        index: index.constructor.from(corners),
        lists: Object.fromEntries(Object.entries(lists).map(([name, [values, size]]) => { const grown = new values.constructor((from + many) * size); grown.set(values); if (own[name]) grown.set(own[name], from * size); return [name, [grown, size]]; })),
    };
}

/** Where that lies: [x, y] of its root and of its tip at rest and of the edge of the lower lip in front, half its width. */
export function tongueIn({ position, rough, uv }) {
    const own = rough.length - ROWS * SIDES.length; // it comes last, after the one of the workshop, which nothing is drawn of any more
    let root = null, tip = null, half = 0, lip = null;
    for (let i = 0; i < rough.length; i++) {
        const x = position[i * 3], y = position[i * 3 + 1], z = position[i * 3 + 2];
        if (isGum(rough[i]) && Math.abs(z) < MIDDLE && !(lip?.[0] >= x)) lip = [x, y];
        if (i < own) continue;
        half = Math.max(half, z);
        if (uv[i * 2 + 1]) continue;
        if (uv[i * 2] < 0.01) root = [x, y];
        if (uv[i * 2] > 0.99) tip = [x, y];
    }
    return root && tip && lip ? { root, tip, half, lip } : null;
}

const eased = (value) => { const t = Math.min(1, Math.max(0, value)); return t * t * (3 - 2 * t); };
const LICK = { mouth: 0.42, out: 0.9, bend: 2.8, aside: 0.75 }, TASTE = { mouth: 0.08, times: 3, bend: 0.5, swings: 0.5 }, PANT = { out: 0.62, bend: -1.1 }, YAWN = { out: 0.3, bend: 1.5 };

/**
 * lick: 0..1 through a lick, null: none; pant: 0..1 how much it laughs with its mouth open; talk: how far that is open, yawns: that is a yawn; tastes: of its kind
 * -> { out: 0..1, bend: radians up over its length, aside: -1..1, mouth: so far its mouth has to be open for that }
 */
export function tongueMoves({ lick = null, pant = 0, talk = 0, yawns = false, tastes = false }) {
    if (lick !== null) {
        if (tastes) {
            const beat = (lick * TASTE.times) % 1, out = Math.sin(Math.PI * beat) ** 1.5;
            return { out, bend: TASTE.bend * Math.sin(TAU * beat * 2), aside: 0.3 * Math.sin(TAU * lick * TASTE.swings), mouth: TASTE.mouth * eased(Math.min(lick, 1 - lick) * 8) };
        }
        const there = eased(lick / 0.22) * eased((1 - lick) / 0.22), over = Math.min(1, Math.max(0, (lick - 0.2) / 0.6)); // from one corner over its nose to the other
        return { out: LICK.out * there, bend: LICK.bend * there, aside: LICK.aside * Math.cos(Math.PI * over) * there, mouth: LICK.mouth * there };
    }
    if (yawns) return { out: YAWN.out * eased((talk - 0.5) / 0.4), bend: YAWN.bend, aside: 0, mouth: 0 };
    const out = tastes ? 0 : PANT.out * pant * eased((talk - 0.15) / 0.3);
    return { out, bend: PANT.bend, aside: 0.12 * out, mouth: 0 };
}

// How wide it is so far along, 1: as wide as it gets
const EDGE = `
uniform vec4 tongueForm; // from where on it gets narrower, how full, how round, how much of it is split
float tongueEdge(float s) {
    float wide = mix(.86, 1., smoothstep(.0, .4, s)), t = clamp((s - tongueForm.x) / (1. - tongueForm.x), 0., 1.);
    return wide * (tongueForm.w > 0. ? mix(1., .84, t) : pow(max(0., 1. - pow(t, tongueForm.y)), 1. / tongueForm.z));
}
`;

/** Its place: a body whose points only tell how far along and round it they are. */
export const TONGUE_PLACED = `${EDGE}
uniform vec4 tongueAt; // its root and its tip at rest, x and y
uniform vec4 tongueLips; // x and y of its lips in front, half its width, how far it comes out
uniform vec3 tongueMoves; // how much of that, how far it bends up over its length, how far aside
vec3 tongued(inout vec2 uv, out vec3 way) {
    float below = step(1.5, uv.y) * (1. - step(2.5, uv.y)), side = uv.y > 1.5 ? 2. - uv.y : uv.y, edge = tongueEdge(uv.x), wide = min(1., edge + .015 + .25 * smoothstep(.75, 1., uv.x)); uv.y = side * wide; // near its tip the drawing alone makes it round
    vec2 tip = mix(tongueAt.zw, tongueLips.xy, smoothstep(.0, .22, tongueMoves.x)), along = tip - tongueAt.xy;
    float rest = length(along), more = tongueLips.w * tongueMoves.x, d = uv.x * (rest + more), over = max(0., d - rest), k = tongueMoves.y / max(more, 1e-3), first = atan(along.y, along.x) * .5; k = abs(k) < 1e-2 ? 1e-2 : k;
    vec2 at = tongueAt.xy + along * min(1., d / rest); at.y += rest * .10 * sin(3.1416 * min(1., d / rest)) * (1. - .6 * smoothstep(.0, .22, tongueMoves.x));
    float turn = first + k * over;
    if (over > 0.) at += vec2(sin(turn) - sin(first), cos(first) - cos(turn)) / k;
    vec2 up = vec2(-sin(turn), cos(turn));
    way = vec3(up * (below > .5 ? -1. : 1. - .8 * abs(side)), side); // it is round
    at += up * tongueLips.z * edge * (below > .5 ? -.62 : -.22 * abs(side));
    return vec3(at, uv.y * tongueLips.z + tongueMoves.z * over * over / max(more, 1e-3));
}`;

/** Its outline and its skin. */
export const TONGUE_DRAWN = `${EDGE}uniform float line;
vec2 dotted = vec2(0.); // how far along it and across it goes from one dot to the next
// How far inside its outline: 1 is half its width
float tongueInside(float s, float off) {
    float u = (s - 1. + tongueForm.w) / max(tongueForm.w, 1e-3);
    if (tongueForm.w > 0. && u > 0.) return mix(.44, .05, u * u) - abs(off - mix(.44, .80, u));
    return tongueEdge(s) - off;
}
vec4 tongueSkin(vec3 n, vec3 eyeward) {
    float s = vUv.x, side = vUv.y, off = abs(side), inside = tongueInside(s, off), px = inside / max(abs(tongueInside(s + dotted.x, off) - inside) + abs(tongueInside(s, off + dotted.y) - inside), 1e-4);
    vec3 c = vTone.rgb;
    c *= mix(vec3(1.), vec3(.66, .52, .58), exp(-pow(side / .13, 2.)) * smoothstep(.05, .3, s) * smoothstep(.96, .70, s)); // the furrow along its middle
    vec2 cell = vec2(s * 30., side * 6.5); cell.y += .5 * mod(floor(cell.x), 2.); float bud = length(fract(cell) - .5);
    c *= 1. + .10 * smoothstep(.34, .16, bud) * smoothstep(.10, .35, off) * smoothstep(1.1, .5, dotted.x * 30. + dotted.y * 6.5); // small buds on both sides of that
    c = mix(c, c * vec3(.80, .66, .78), smoothstep(.45, .0, inside) * .55);
    if (!gl_FrontFacing) n = -n;
    c *= mix(.42, 1., smoothstep(.0, .45, s)) * mix(vec3(.80, .72, .78), vec3(1.08), smoothstep(-.5, .7, dot(n, sun)));
    c += .42 * pow(max(0., dot(n, normalize(sun + eyeward))), 36.) * vec3(1., .97, .94); // it is wet
    float facing = abs(dot(n, eyeward)), edged = (1. - smoothstep(-.5, .5, px - line * .9)) * smoothstep(.90, .55, facing); // its edge has a line where it ends against what lies behind
    c = mix(c, c * c * .45 + vec3(.05, .02, .05), .85 * max(edged, smoothstep(.26, .10, facing)));
    return vec4(c, clamp(px + .5, 0., 1.) * smoothstep(.0, .16, s));
}`;
