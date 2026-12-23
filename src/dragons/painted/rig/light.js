// The light that falls on a dragon: where the sun of the place stands, and what glows near by (a fire, embers, its own flames). The forms of
// its skin (relief.js) turn towards it or away. Without any of that it looks as painted. Gentle: hardly more than 1.4 times as bright.
/** Where the painters' light comes from: right, up, towards us. */
export const PAINTED_SUN = [-0.452, 0.602, 0.658];
const LAMPS = 5; // four of the place, and one for all that glows on the dragon itself: each costs time on every point
const OWN = 0.55; // so strong at most is that one

// The head is the lightest and has the fullest colours, tail and hind feet are the calmest, in every light: so the eye finds its face. From so near to so far (heights of the dragon) it changes.
const FACE = { from: 0.17, to: 1, light: [1.07, 0.83], colour: [1.07, 0.84] };

export const LIGHT_UNIFORMS = ['u_head', 'u_lit', 'u_sun', 'u_stand', 'u_lamp', 'u_glow'];

// u_stand: the point between its feet, px of the canvas, and how many of its heights one px is. u_lamp: where each lamp is, in its heights from there, and how strong; u_glow: its colour
// u_head: the middle of its head, px of the canvas, and how many of its heights one px is
export const LIGHT_DECLARED = `
uniform highp vec3 u_head;
vec3 nearHead(vec3 color) {
    float far = smoothstep(${FACE.from.toFixed(2)}, ${FACE.to.toFixed(2)}, length((gl_FragCoord.xy - u_head.xy) * u_head.z));
    return max(vec3(0.0), mix(vec3(dot(color, vec3(0.213, 0.715, 0.072))), color, mix(${FACE.colour.join(', ')}, far)) * mix(${FACE.light.join(', ')}, far));
}
uniform float u_lit;
uniform vec3 u_sun;
uniform highp vec3 u_stand;
uniform highp vec4 u_lamp[${LAMPS}];
uniform vec3 u_glow[${LAMPS}];
vec3 lit(vec3 color, highp vec3 normal) {
    normal = normalize(vec3(normal.xy * 1.5, normal.z));
    const vec3 PAINTED = vec3(${PAINTED_SUN.join(', ')});
    float turned = (dot(normal, u_sun) - u_sun.z) - (dot(normal, PAINTED) - PAINTED.z);
    highp vec3 here = vec3((gl_FragCoord.xy - u_stand.xy) * u_stand.z, 0.0);
    vec3 more = vec3(0.0);
    for (int i = 0; i < ${LAMPS}; i++) {
        if (u_lamp[i].w <= 0.0) break;
        highp vec3 way = u_lamp[i].xyz - here;
        highp float far = dot(way, way) + 0.01;
        more += u_glow[i] * (u_lamp[i].w * max(0.0, 1.25 * dot(normal, way / sqrt(far)) - 0.1) / (1.0 + 2.6 * far));
    }
    more *= min(1.0, 0.6 / max(0.001, max(more.r, max(more.g, more.b))));
    // a blue skin throws back little of a red light: some of it shows on every colour. A pale one is bright already and must not turn white
    return color * clamp(1.0 + 0.55 * turned, 0.72, 1.3) + more * mix(color, vec3(dot(color, vec3(0.213, 0.715, 0.072))), 0.5) * (1.0 - 0.8 * color * color);
}`;

const unit = (way) => { const long = Math.hypot(...way) || 1; return way.map((v) => v / long); };

/** The lights of the scene for a dragon that is painted looking right and shown mirrored where flip is below 0. */
export const mirrored = (lights = [], flip = 1) => (flip < 0 ? lights.map((one) => ({ ...one, at: [-one.at[0], one.at[1], one.at[2]] })) : lights);

/** What glows on the dragon as one lamp in the middle of it all, so nothing jumps when a spark goes out. -> a list of one or none */
export function together(glows) {
    const sum = glows.reduce((all, { strength }) => all + strength, 0);
    if (sum <= 0.01) return [];
    return [{ at: [0, 1, 2].map((i) => glows.reduce((all, { at, strength }) => all + at[i] * strength, 0) / sum), color: glows[0].color, strength: Math.min(OWN, sum / 2) }];
}

/** sun: [right, up, towards us] or nothing, lights: [{ at, color, strength }] in heights of the dragon from its feet, already mirrored. -> what shine() wants: the strongest of them; null if all is as painted */
export function gather({ sun, lights = [], flip = 1 }) {
    const lamps = lights.filter(({ strength }) => strength > 0.01).sort((a, b) => b.strength - a.strength).slice(0, LAMPS);
    if (!sun && !lamps.length) return null;
    const from = unit(sun ?? PAINTED_SUN);
    if (sun && flip < 0) from[0] = -from[0]; // the painters' light is turned with the picture, the sun of the place is not
    const lamp = new Float32Array(4 * LAMPS), glow = new Float32Array(3 * LAMPS);
    lamps.forEach(({ at, color, strength }, i) => { lamp.set([...at, Math.min(1, strength)], 4 * i); glow.set(color, 3 * i); });
    return { sun: from, lamp, glow };
}

/** Where the middle of its head is from now on: x to the right of its feet, y up, px. */
export function headAt({ gl, uniform, canvas, tall }, side, foot, x, y) {
    gl.uniform3f(uniform.u_head, side / 2 + x, canvas.height - side + foot * side + y, 1 / tall);
}

/** From now on this light falls on what is painted (tool.lit, of gather; tool.tall: px of the dragon, tool.head: where its head is, in its heights). side: of the square in work, foot: how far above its lower edge the feet stand, a share of it. */
export function shine(tool, side, foot) {
    const { gl, uniform, canvas, lit, head, tall } = tool;
    headAt(tool, side, foot, head[0] * tall, head[1] * tall);
    gl.uniform1f(uniform.u_lit, lit ? 1 : 0);
    if (!lit) return;
    gl.uniform3fv(uniform.u_sun, lit.sun);
    gl.uniform3f(uniform.u_stand, side / 2, canvas.height - side + foot * side, 1 / tall);
    gl.uniform4fv(uniform.u_lamp, lit.lamp);
    gl.uniform3fv(uniform.u_glow, lit.glow);
}
