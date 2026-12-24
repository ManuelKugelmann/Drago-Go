// Markings on the skin (src/data/dragonMarks.js), put on by the graphics card: they hang on the thigh and turn with the back, so they
// lie on the same spot of the body in every pose. Only what the colour table takes for the skin of the body gets them.
import { MARKS } from '../../../data/dragonMarks.js';
import { VIEW } from '../views.js';

const MOST = 8, FORMS = ['round', 'heart', 'star', 'stripe', 'flake', 'ring'];
const BACK = { halfBack: [-0.05, 0.36], back: [0, 0.36] }, BACK_UNIT = 0.3; // the middle of the back in these views and what 1 is there, shares of the dragon's height

export const hasMarks = (look) => Object.hasOwn(MARKS, look?.marks ?? '');

/** What the shader needs of a marking. colour: [red, green, blue] 0..1, bright: how bright the body is. */
export function marksOf(look, colour, bright) {
    const { form, side, back } = MARKS[look.marks], listOf = (places) => ({ count: places.length, places: Float32Array.from({ length: MOST * 4 }, (_, i) => { const value = places[i >> 2]?.[i % 4] ?? 0; return i % 4 === 3 ? (value * Math.PI) / 180 : value; }) });
    return { form: FORMS.indexOf(form), side: listOf(side), back: listOf(back), colour, bright };
}

const way = ({ haunch, nape }) => Math.atan2(nape[1] - haunch[1], nape[0] - haunch[0]);
/** How far it is from the thigh to the neck of the standing dragon: 1 for the places. */
export const unitOf = ({ stand: { haunch, nape } }) => Math.hypot(nape[0] - haunch[0], nape[1] - haunch[1]);
/** How far the back has turned in this pose. */
export const turnOf = (points, cell) => way(points[cell]) - way(points.stand);
/** Where the marking hangs in a turned view, null: it is not to be seen. -> { x: from the middle, y: up from the feet, unit } shares of the picture */
export const placeInView = (view) => (BACK[view] ? { x: BACK[view][0] * VIEW.tall, y: BACK[view][1] * VIEW.tall, unit: BACK_UNIT * VIEW.tall } : null);

export const MARK_UNIFORMS = ['u_marks', 'u_marked', 'u_markForm', 'u_markAt', 'u_markTurn', 'u_markColour'];

// u_marked: how many, 0: none. u_markAt: where they hang in the picture, and how many of their units its width and height are. u_markColour: and how bright the body is.
export const MARKS_DECLARED = `
uniform highp vec4 u_marks[${MOST}];
uniform int u_marked;
uniform int u_markForm;
uniform highp vec4 u_markAt;
uniform highp vec2 u_markTurn;
uniform vec4 u_markColour;
float strokeAt(highp vec2 p, highp vec2 to) { return length(p - to * clamp(dot(p, to) / dot(to, to), 0.0, 1.0)); } // how far from the line between the middle and there
float formAt(highp vec2 p) { // under 0: inside
    if (u_markForm == 0) return length(p) - 1.0 + 0.05 * sin(3.0 * atan(p.y, p.x) + 1.0);
    if (u_markForm == 3) return length(vec2(p.x / (0.3 - 0.16 * p.y), p.y)) - 1.0;
    if (u_markForm == 1) { p = vec2(abs(p.x) * 1.08, p.y * 1.05 + 0.12); highp float up = p.y - 0.75 * sqrt(p.x) * (1.0 - 0.18 * p.x); return length(vec2(p.x, up)) - 0.85; }
    if (u_markForm == 5) { // a rosette: a broken ring, wider here and thinner there
        highp float round = atan(p.y, p.x);
        return max(abs(length(p) - 0.7) - 0.24 - 0.07 * sin(2.0 * round + 0.6), 0.34 * (cos(3.0 * round) - 0.82));
    }
    if (u_markForm == 4) { // six arms, each with a twig to either side
        highp float arm = mod(atan(p.x, p.y) + 0.523599, 1.047198) - 0.523599;
        highp vec2 q = length(p) * vec2(cos(arm), abs(sin(arm)));
        return min(strokeAt(q, vec2(0.95, 0.0)), strokeAt(q - vec2(0.5, 0.0), vec2(0.2, 0.3))) - 0.1;
    }
    highp float turn = mod(atan(p.x, p.y) + 0.628319, 1.256637) - 0.628319;
    highp vec2 q = length(p) * vec2(cos(turn), abs(sin(turn)));
    return dot(q - vec2(1.0, 0.0), normalize(vec2(0.3, 0.59)));
}
// Skin draws nothing with a ruler: every edge wanders a little, each marking in its own way.
highp vec2 grownAt(highp vec2 p, highp float own) {
    float much = u_markForm == 1 || u_markForm == 4 ? 0.4 : 1.0; // a heart and a flake have to stay one
    return p + much * (0.075 * vec2(sin(4.3 * p.y + 1.9 * p.x + own), sin(3.7 * p.x - 2.3 * p.y + 1.7 * own)) + 0.03 * vec2(sin(11.0 * p.y + 5.0 * p.x + own), sin(12.0 * p.x - 6.0 * p.y + own)));
}
vec3 marked(vec3 color, vec3 painted, highp vec2 uv, float skin) {
    highp vec2 p = (uv - u_markAt.xy) * u_markAt.zw;
    p = vec2(p.x * u_markTurn.x + p.y * u_markTurn.y, p.x * u_markTurn.y - p.y * u_markTurn.x);
    float cover = 0.0;
    for (int i = 0; i < u_marked; i++) {
        highp vec4 one = u_marks[i];
        highp vec2 q = (p - one.xy) / one.z;
        if (dot(q, q) > 2.6) continue;
        highp float c = cos(one.w), s = sin(one.w);
        highp vec2 inside = grownAt(vec2(c * q.x + s * q.y, c * q.y - s * q.x), 2.4 * float(i));
        cover = max(cover, (1.0 - smoothstep(-0.2, 0.12, formAt(inside))) * (0.86 + 0.14 * sin(5.0 * inside.x + 1.0) * sin(6.0 * inside.y)));
    }
    float light = clamp(dot(painted, vec3(0.213, 0.715, 0.072)) / u_markColour.a, 0.45, 1.25);
    return mix(color, min(u_markColour.rgb * light, 1.0), 0.74 * cover * skin);
}`;

/** What is painted from now on has these markings. at: { u, v: where they hang in the picture, wide, tall: how many units it is, turn }, null: none */
export function mark({ gl, uniform }, marks, at, seen = 'side') {
    gl.uniform1i(uniform.u_marked, marks && at ? marks[seen].count : 0);
    if (!marks || !at) return;
    gl.uniform4fv(uniform.u_marks, marks[seen].places);
    gl.uniform1i(uniform.u_markForm, marks.form);
    gl.uniform4f(uniform.u_markAt, at.u, at.v, at.wide, at.tall);
    gl.uniform2f(uniform.u_markTurn, Math.cos(at.turn), Math.sin(at.turn));
    gl.uniform4f(uniform.u_markColour, ...marks.colour, marks.bright);
}
