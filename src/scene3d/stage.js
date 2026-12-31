// A small 3D stage on a canvas: flat surfaces that a picture is draped over, and upright picture sheets
// (billboards) that stand on real places in the world. Nearer things cover farther ones.
// This file is the only one that talks to WebGL; scenes use the stage through what createStage returns, so
// another renderer can take its place here without a scene noticing.
import { fidelity } from '../fidelity.js';
import { SUMMER } from '../map/three/seasons.js';
import { sizeOf } from '../unpacked.js';
import { airAt } from './air.js';
import { WALKED_TO, levelRight, project, sheetAcross } from './maths.js';
import { TURNING } from './season.js';
import { SHINE, setShine, sunFrom } from './shine.js';

// What a picture is looked up with. A phone may reckon mediump with 16 bits: then there are only some 2000 places in a picture, and the outlines of a larger painting break up into steps.
const FINE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define FINE highp
#else
#define FINE mediump
#endif`;

// A picture is seen as it was painted in the middle of the window only, as by somebody who walks along it: what is nearer than u_walk.z leans outwards beside the middle, what lies farther back
// inwards, the more the farther aside. u_walk.xy: how much of that, across and up; 0: the eye stands still.
const WALKED = `
uniform vec3 u_walk;
vec4 walked(vec4 at, float to) { at.xy *= 1.0 - u_walk.xy * (1.0 - u_walk.z / clamp(at.w, 0.1 * u_walk.z + 0.001, to * u_walk.z + 0.002)); return at; }
vec4 walked(vec4 at) { return walked(at, ${WALKED_TO}); }`;

const SURFACE_VERTEX = `${WALKED}
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = walked(u_matrix * vec4(a_position, 1.0)); v_seen = u_projector * vec4(a_position, 1.0); }`;

// The picture is thrown onto the surface from where the resting camera stands, like a slide projector:
// The light on a picture. u_light = red, green, blue, and how much of the picture's own colour is lost in it, as in the night.
const LIT = `
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`;

// u_sheet = (width, height, floor, lineY) of the draped picture (maths.js, drape).
const SURFACE_FRAGMENT = `${FINE}
precision mediump float;
uniform sampler2D u_picture;
uniform FINE vec4 u_sheet;
uniform float u_fade;
${LIT}
varying FINE vec4 v_seen;
void main() {
    FINE vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    FINE float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    FINE float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`;

const SHEET_VERTEX = `${WALKED}
attribute vec2 a_corner; // x: from the left edge to the right one; y: 0 its lower edge, 0.5 the line of its feet, 1 its upper edge
uniform mat4 u_matrix;
uniform vec3 u_at, u_right;
uniform vec3 u_size; // width, height, share of the height that hangs below the feet
uniform vec4 u_lies; // where the eye is; and 1: the part under its feet lies level before them
varying vec2 v_uv;
varying vec3 v_at;
void main() {
    float up = a_corner.y < 0.25 ? 0.0 : a_corner.y < 0.75 ? u_size.z : 1.0;
    vec3 place = u_at + u_right * a_corner.x * u_size.x + vec3(0.0, 1.0, 0.0) * (up - u_size.z) * u_size.y;
    // Seen in the same spot, but a little over what the thing stands on instead of in it: that does not cover its shadow and its toes.
    if (u_lies.w > 0.5 && a_corner.y < 0.25 && u_size.z > 0.0) place = u_lies.xyz + (place - u_lies.xyz) * (u_lies.y - u_at.y - 0.03) / (u_lies.y - place.y);
    gl_Position = walked(u_matrix * vec4(place, 1.0));
    v_uv = vec2(a_corner.x + 0.5, 1.0 - up);
    v_at = place;
}`;

// u_from_...: the colours of the place around the thing (around.js). u_shape: its form (blown.js); without one it is taken for a round thing.
const SHEET_FRAGMENT = `${FINE}
precision mediump float;
uniform sampler2D u_picture, u_shape;
uniform float u_shaped, u_much, u_side, u_tinted; // it has a form; how much light falls anew; -1: the picture is mirrored; 1: it is lit already and only takes on the colours of the place
uniform vec3 u_from_up, u_from_down, u_from_left, u_from_right;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
uniform vec4 u_foot; // share of its height, wobbles across, softness: over so much of it it runs out into the ground, not in a straight line; below the last share nothing is seen of it
uniform float u_blades; // it stands in grass: so many blades before its foot, from one side to the other
${LIT}
${SHINE}
${TURNING}
varying FINE vec2 v_uv;
varying vec3 v_at;
/** How much of this spot a row of blades hides. x: which blade; up: 0 at their roots, 1 where the highest one ends. Each has its own height, higher and lower ones stand together, and leans its own way. */
float blade(float x, float up) {
    float one = floor(x), left = 1.0 - up / (0.2 + (0.5 + 0.3 * sin(one * 0.83)) * fract(one * 0.618)), aside = (fract(one * 0.755 + 0.4) - 0.5) * 0.8 * (1.0 - left) * (1.0 - left);
    return left <= 0.0 ? 0.0 : 1.0 - smoothstep(0.32 * left, 0.32 * left + 0.16, abs(fract(x) - 0.5 - aside));
}
void main() {
    vec4 color = texture2D(u_picture, v_uv, -0.5); // a little sharper than the copies would be
    if (u_foot.x > 0.0) {
        float up = (1.0 - v_uv.y - u_foot.w) / u_foot.x, across = v_uv.x * u_foot.y, tuft = 0.5 + 0.3 * sin(across) + 0.2 * sin(across * 2.7 + 1.3);
        if (u_blades > 0.0) { if (up < 1.0) color *= smoothstep(0.0, 0.3, up) * (1.0 - max(blade(v_uv.x * u_blades, up), blade(v_uv.x * u_blades * 0.7 + 3.4, up * 1.3))); }
        else color *= smoothstep(0.0, u_foot.z, up - tuft * (1.0 - u_foot.z));
    }
    if (color.a < 0.02) discard;
    if (u_season.x + u_season.y + u_season.z > 0.0) color.rgb = inSeason(color.rgb, color.a, u_season.w);
    vec3 seen = color.rgb, lamps = vec3(0.0);
    if (u_much > 0.0) {
        vec3 faces = u_shaped > 0.5 ? facesOf(texture2D(u_shape, v_uv).rg) : normalize(vec3((v_uv.x - 0.5) * 1.5, (0.5 - v_uv.y) * 0.8, 0.8));
        faces.x *= u_side;
        vec2 to = u_shaped > 0.5 ? clamp(vec2(0.5) + faces.xy * 0.5 + (v_uv * vec2(1.0, -1.0) + vec2(-0.5, 0.5)) * 0.6, 0.0, 1.0) : vec2(v_uv.x, 1.0 - v_uv.y);
        seen *= (u_tinted > 0.5 ? 1.0 : turned(color.rgb, faces, u_much)) * mix(u_from_down, u_from_up, to.y) * mix(u_from_left, u_from_right, to.x);
        if (u_tinted < 0.5) lamps = lamplight(color.rgb, faces, v_at) * color.a;
    }
    vec3 shown = lit(color, mix(seen, u_haze.rgb * color.a, u_haze.a));
    if (u_white > 0.0) shown = snowed(shown, color.rgb, facesOf(texture2D(u_shape, v_uv).rg), color.a, u_light.rgb);
    gl_FragColor = vec4(min(shown + lamps, color.a), color.a * (1.0 - u_glow));
}`;

const PANEL_VERTEX = `${WALKED}
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
uniform float u_to;
varying vec2 v_uv;
void main() { gl_Position = walked(u_matrix * vec4(a_position, 1.0), u_to); v_uv = a_uv; }`;

// A panel has hard edges: what is clearly see-through is left out, so it can hide what lies behind it and holes stay holes.
const PANEL_FRAGMENT = `${FINE}
precision mediump float;
uniform sampler2D u_picture;
${LIT}
varying FINE vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`;

const MESH_VERTEX = `${WALKED}
attribute vec3 a_position;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_move;
varying vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec2 v_on;
varying vec3 v_at;
void main() { v_at = a_position + u_move; gl_Position = walked(u_matrix * vec4(v_at, 1.0)); v_uv = a_uv; v_color = a_color; v_far = gl_Position.w; v_on = gl_Position.xy; }`;

// What is painted has a form: light spots stand out, dark ones lie deep. Its slope gives the normal of a spot (pictures are painted upright and
// face the child, so right and up in the picture are right and up in the world); the sides towards the sun are lighter, and what is smooth shines
// where the eye sees the sun in it, so the shine wanders when the eye moves.
// u_forms = how deep the forms are, how strong the shine is, how small, 0; u_step = where the neighbours of a spot are in the picture.
const FORMED = `
uniform vec4 u_forms;
uniform FINE vec2 u_step;
uniform vec3 u_eye;
uniform sampler2D u_shape; // which way every spot faces, and in blue how much it shines by itself, where the painting has such a picture (scripts/shape-places.py)
uniform float u_shaped; // 1: it has one. Then the painting is as it was painted while the sun stands where the painter had it, and is lit anew when it does not
uniform float u_pulse; // how strongly what shines by itself does so right now, around 1
${SHINE}
float high(FINE vec2 uv) { return brightness(texture2D(u_picture, uv).rgb); }
vec3 formed(vec4 color, FINE vec2 uv, vec3 at) {
    if (u_forms.x <= 0.0) return color.rgb;
    if (u_shaped > 0.5) {
        vec3 faces = facesOf(texture2D(u_shape, uv).rg);
        float spark = pow(max(0.0, dot(faces, normalize(u_sun + normalize(u_eye - at)))), u_forms.z), bright = brightness(color.rgb) / max(color.a, 0.01);
        return color.rgb * turned(color.rgb, faces, u_forms.x) + color.a * u_forms.y * spark * smoothstep(0.1, 0.5, bright) * (1.0 - bright);
    }
    FINE vec2 x = vec2(u_step.x, 0.0), y = vec2(0.0, u_step.y);
    vec3 normal = normalize(vec3((vec2(high(uv - x), high(uv + y)) - vec2(high(uv + x), high(uv - y))) * u_forms.x, 1.0));
    float shine = pow(max(0.0, dot(normal, normalize(u_sun + normalize(u_eye - at)))), u_forms.z);
    return color.rgb * (1.0 + clamp(dot(normal, u_sun) - u_sun.z, -0.34, 0.42)) + color.a * u_forms.y * shine * smoothstep(0.3, 0.75, dot(color.rgb, vec3(0.3, 0.59, 0.11)));
}`;

// u_air = where the air begins to lie over things, and where nothing else is left. Outside u_field (x0, z0, x1, z1) u_mist holds instead,
// its third number world units beyond the rim (airAt in air.js is the same sum).
const MESH_FRAGMENT = `${FINE}
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_haze;
uniform vec2 u_air;
uniform vec4 u_field;
uniform vec3 u_mist;
uniform float u_solid; // what is more see-through than this is not there
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
// A painting lives (living.js): u_moves says what of it moves, red water, green what the wind moves, blue sky, red and blue at once water that
// falls (scripts/living-places.py). u_waves:
// angles that go round, two for the ripples, the sway of what stands, the gusts; u_airs: the angle of the clouds' shadows, how strong the wind is,
// how dark those shadows are, how much the clouds billow; u_dot: one dot of the painting. What does not move itself is never pulled along: a shore, a trunk, a rock stay.
uniform sampler2D u_moves;
uniform FINE vec2 u_dot;
uniform float u_living; // 1: this picture has one, and time goes on
uniform FINE vec4 u_waves;
uniform FINE vec4 u_airs;
${LIT}
${FORMED}
${TURNING}
varying FINE vec2 v_uv;
varying vec4 v_color;
varying float v_far;
varying vec2 v_on;
varying vec3 v_at;
void main() {
    FINE vec2 uv = v_uv;
    vec3 moves = vec3(0.0);
    float crest = 0.0, falls = 0.0;
    if (u_living > 0.5) {
        moves = texture2D(u_moves, uv).rgb;
        FINE vec2 px = uv / u_dot; // where this spot lies, in dots of the painting
        float fall = min(moves.r, moves.b);
        moves.rb -= fall;
        falls = fall * sin(px.y * 0.05 - 5.0 * u_waves.x + 2.3 * sin(px.x * 0.37) + 1.7 * sin(px.x * 0.113)); // bands of light run down it, every thread of it for itself
        // No two crests are alike: they lie unevenly far apart, bend in long and in short waves, and each is a row of short strokes that taper,
        // other ones in every row. On calm water without strokes of its own they were ruled lines else.
        FINE float rows = px.y * 0.21 + 2.3 * sin(px.y * 0.033 + 1.3) + 1.1 * sin(px.y * 0.071 - px.x * 0.004);
        FINE float ripple = sin(rows + u_waves.x + 1.7 * sin(px.x * 0.013 + u_waves.y) + 0.9 * sin(px.x * 0.047 - px.y * 0.023 - u_waves.y)), swell = sin(px.y * 0.083 - px.x * 0.017 - u_waves.y);
        FINE float stroke = sin(px.x * 0.041 + 5.0 * sin(rows * 0.37 + 0.6) + u_waves.y) * (0.6 + 0.4 * sin(px.x * 0.0173 - 3.0 * sin(rows * 0.23) - u_waves.y));
        float gust = 0.55 + 0.45 * sin(u_waves.w - v_at.x * 0.9 - v_at.z * 0.5);
        FINE vec2 off = moves.r * vec2(2.2 * ripple + 1.6 * swell, 0.5 * swell)
            + moves.g * u_airs.y * vec2((1.5 + 5.0 * gust) * sin(u_waves.z + v_at.x * 1.7 + px.y * 0.006) + 3.0 * gust, 0.0)
            + moves.b * u_airs.w * 1.6 * vec2(sin(px.y * 0.027 + u_waves.w), cos(px.x * 0.021 - u_waves.w));
        vec3 there = texture2D(u_moves, uv + off * u_dot).rgb;
        uv += off * u_dot * min(1.0, (there.r + there.g + there.b) / max(0.02, moves.r + moves.g + moves.b));
        crest = moves.r * pow(max(0.0, ripple), 6.0) * smoothstep(0.0, 0.55, stroke);
    }
    vec4 color = texture2D(u_picture, uv) * v_color;
    if (color.a < u_solid) discard;
    if (u_season.x + u_season.y + u_season.z > 0.0) color.rgb = inSeason(color.rgb, color.a, 1.0 - smoothstep(0.3, 1.0, v_at.y)); // near the ground it is grass;
    vec3 seen = lit(color, formed(color, uv, v_at));
    if (u_shaped > 0.5 && u_forms.x > 0.0) {
        vec3 shape = texture2D(u_shape, uv).rgb;
        vec3 faces = facesOf(shape.rg);
        if (u_white > 0.0) seen = snowed(seen, color.rgb, faces, color.a, u_light.rgb);
        seen = mix(seen + lamplight(color.rgb, faces, v_at) * color.a, color.rgb * u_pulse, shape.b);
    }
    if (u_living > 0.5) { // light on the crests, in the colour of the hour; and the shadows of the clouds, which drift over all that is not sky at all
        seen += crest * 0.09 * u_light.rgb * color.a;
        seen *= 1.0 + 0.08 * falls;
        FINE vec2 on = v_on / v_far; // where it is seen in the window, not where it stands: the net of a painting is coarse, and a shadow that went by its depth would show every piece of it between a near trunk and the far haze
        seen *= 1.0 - u_airs.z * (1.0 - smoothstep(0.0, 0.05, moves.b)) * smoothstep(0.25, 0.9, 0.5 + 0.5 * sin(on.x * 2.6 + on.y * 1.7 - u_airs.x)) * (0.5 + 0.5 * sin(on.x * 1.1 - on.y * 2.3 + 1.3));
    }
    vec2 reach = mix(u_air, u_mist.xy, smoothstep(0.0, u_mist.z, length(max(max(u_field.xy - v_at.xz, v_at.xz - u_field.zw), 0.0))));
    gl_FragColor = vec4(mix(seen, u_haze * color.a * (1.0 - u_glow), smoothstep(reach.x, reach.y, v_far)), color.a * (1.0 - u_glow));
}`;

const NO_PICTURE = ['round', 'tint'];
const BLADES = 24; // of grass before the foot of a thing, on each of the world's units
const NO_FORMS = [0, 0, 0, 0], STEP_PX = 1.5; // how far apart in the picture two spots are that make a slope
const EVEN = Object.fromEntries(['up', 'down', 'left', 'right'].map((side) => [side, [1, 1, 1]]));
const STANDS = [0, 0, 0]; // view.walk of an eye that stands still
const PLAIN = [1, 1, 1, 0], lightFrom = ([r, g, b, faded = 0]) => [r, g, b, faded];

// Orders a program and asks nothing about it: the graphics card builds it beside the game, and all that are ordered together are built
// side by side. Whoever asks how it went (proved) or where its parts are waits until it is built.
function order(gl, vertex, fragment) {
    const made = gl.createProgram(), shaders = [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].map(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(made, shader);
        return shader;
    });
    gl.linkProgram(made);
    // asked for once: the answer makes the graphics card and the page wait for each other
    const places = new Map();
    const kept = (name, ask) => { if (!places.has(name)) places.set(name, ask()); return places.get(name); };
    return { made, shaders, uniform: (name) => kept(name, () => gl.getUniformLocation(made, name)), attribute: (name) => kept(name, () => gl.getAttribLocation(made, name)) };
}

/** For one picture: tells a program a number, or four, only when they are others than it was told last. Not for longer: others draw in between, and after a lost context it is another program. */
function teller(gl, program) {
    const held = new Map();
    return (name, a, b, c, d) => {
        const was = held.get(name);
        if (!was) held.set(name, [a, b, c, d]);
        else if (was[0] === a && was[1] === b && was[2] === c && was[3] === d) return;
        else { was[0] = a; was[1] = b; was[2] = c; was[3] = d; }
        if (b === undefined) gl.uniform1f(program.uniform(name), a); else gl.uniform4f(program.uniform(name), a, b, c, d);
    };
}

/** Waits until the program is built. Throws what the graphics card says where it could not be. */
function proved(gl, { made, shaders }) {
    if (gl.isContextLost() || gl.getProgramParameter(made, gl.LINK_STATUS)) return;
    throw new Error([...shaders.map((shader) => gl.getShaderInfoLog(shader)), gl.getProgramInfoLog(made)].filter(Boolean).join('\n'));
}

const THING_PX = 640; // a picture whose sides are longer is no thing but a painting
const STEP_MS = 4; // so long pictures are handed to the graphics card in one go while a patient stage gathers, then the page gets its turn
const LOOK_AGAIN_MS = 15; // how often it looks whether its programs are built
const LONGEST_MS = 4000; // a patient stage waits no longer for its programs without asking outright

/**
 * -> the stage, or null where WebGL is missing. patient: nothing is asked of the graphics card that the page would have to wait for, until ready()
 * has been waited for or the first picture is drawn; without it the stage is checked at once and throws where it cannot be built.
 *   look(view)                       the camera (maths.js, camera); view.walk: [across, up, distance], see WALKED
 *   rest(view)                       the camera at rest: from now on upright sheets keep the facing they have under it, however the camera turns later
 *                                    (plain quads with a place and a facing, nothing sways when the eye moves a little); null: they turn with the camera again
 *   light([r, g, b, faded])          the light that lies on everything; [1, 1, 1] shows the pictures as they are painted;
 *                                    faded: 0 (unless given) to 1, how much of their colour is lost in it
 *   forms({ sun, deep, sheen, gloss })   what is painted on the meshes has a form (data/light.js): sun: where the light comes from, [right, up, towards the child];
 *                                    deep: how high the painted forms are, with a picture of the shape 0 .. 1, how much of the new light; sheen, gloss: how strong and
 *                                    how small the shine is; painted: where the painter's light comes from
 *   around({ up, down, left, right })   the colours of the place, as factors (around.js): sheets with a `form` take them on
 *   snow(share)                      so much snow lies on what faces up, where that is known
 *   season(mix)                      how much of each season there is (seasonMix() of map/three/seasons.js): what is green in the meshes and in sheets that are `grown` turns with it
 *   alive(now)                       the paintings with a picture of what moves in them (a mesh's `living`) do so: now of livingAt (living.js); null: they lie still
 *   lamps([{ at, color, strength, reach }], pulse)   what shines near by, three at most (shine.js): it lights the meshes with a shape and the sheets with a `form`;
 *                                    pulse: how strongly what shines by itself in the paintings does so right now, around 1
 *   surface(key, corners, picture, projector)   a flat four-cornered piece of the world; projector = { view, sheet, fade }:
 *                                    fade: how far down the picture it begins to run out (0.8 unless given; 1: not at all)
 *   panel(key, corners, picture, [u0, v0, u1, v1], to)   a flat piece with its own picture (or the given part of it) on it;
 *                                    see-through parts of the picture are holes; to: while the eye walks (view.walk) it lags behind as if it were no farther away than so many times u_walk.z
 *   mesh(key, { positions, uvs, colors }, picture, { soft })   triangles of any shape; colors: four numbers a corner, multiplied
 *                                    with the picture (none: plain white). A picture whose sides are powers of two is repeated.
 *                                    soft: see-through, laid over everything solid in the order they were made;
 *                                    edges: solid, with soft edges; front: these stand before all the rest: only they cover sheets that are `onTop`;
 *                                    back: the far layer of a painting. Nothing in it has an outline of its own, so it covers nobody: who reaches into it is seen whole;
 *                                    glow: the picture is light, for soft ones; plain: it keeps the light it was painted in, no form is made out of it: at a see-through edge that would look like a step; living: a picture of what moves in it (see alive); shape: a picture of which way every spot of it faces
 *   move(key, [x, y, z])             puts a mesh somewhere else; null takes it out of the picture
 *   remove(key)                      what hangs under that key is gone (a sheet, a panel, a mesh); a picture others may show stays
 *   forget(picture)                  nothing shows that picture any more: the graphics card gives it back
 *   lightOn(key, [r, g, b, faded])   a light of its own on one mesh or panel, instead of the one that lies on everything; null: that one again
 *   air([r, g, b], near, far, mist)  what is farther than `near` fades into this colour, and is gone at `far` (meshes only; sheets have `haze`);
 *                                    mist: { field: [x0, z0, x1, z1], near, far, soft } – outside that field the air is nearer, and sheets
 *                                    without a haze of their own take the air as the ground under them does
 *   sheet(key, { at, width, height, below, picture, onTop, haze })   an upright picture with its feet at `at`;
 *                                    below: share of its height under the feet; onTop: the ground never covers it;
 *                                    haze: [r, g, b, amount] from 0 to 1 – far things fade into the air;
 *                                    glow: 1 for something that shines (a sun, a spark);
 *                                    foot: over so much, in the world's units, it runs out unevenly into the ground; cut: above so much of its height; tufts: in tufts, as in grass; soft: else how softly, 0 to 1;
 *                                    light: its own light instead of the one that lies on everything;
 *                                    shared: many sheets show this picture and it never changes;
 *                                    turn: it does not face the camera but the way a wall does: radians, its right end lies farther back;
 *                                    turns: it goes on facing the camera where the others keep their facing (rest): a dragon that walks round, a spark;
 *                                    over: nothing painted ever covers it, it is what the child reaches for;
 *                                    lies: it stands on a mesh that covers sheets (`front`): the part under its feet lies level on that, not in it;
 *                                    form: light falls on it, 'round' or a picture of which way its spots face (blown.js), 'tint': only the colours of the
 *                                    place come over it, none: it stays as it is; outside: snow may lie on it; grown: it turns with the season, 'leaves' or 'grass'
 *   repaint(key)                     the picture of a sheet has changed (a live canvas)
 *   ready()                          see there: for a patient stage
 *   dispose()
 *   draw(bare)                       bare: only the sheets marked `always` and nothing else (the place is something else,
 *                                    e.g. a camera picture behind the canvas)
 */
export function createStage(canvas, { patient = false } = {}) {
    const asked = { alpha: true, premultipliedAlpha: true, antialias: true }, newer = canvas.getContext('webgl2', asked), gl = newer ?? canvas.getContext('webgl', asked); // newer: it makes smaller copies of pictures of any size
    if (!gl) return null;
    const samples = gl.getParameter(gl.SAMPLES);
    const asks = patient && gl.getExtension('KHR_parallel_shader_compile'); // it can say whether a program is built without waiting for it
    const surfaceProgram = order(gl, SURFACE_VERTEX, SURFACE_FRAGMENT), panelProgram = order(gl, PANEL_VERTEX, PANEL_FRAGMENT), sheetProgram = order(gl, SHEET_VERTEX, SHEET_FRAGMENT);
    const meshProgram = order(gl, MESH_VERTEX, MESH_FRAGMENT), programs = [surfaceProgram, panelProgram, sheetProgram, meshProgram];
    if (!patient) for (const one of programs.slice(0, 3)) proved(gl, one); // the meshes' one, the largest, has until the first mesh comes
    let meshProved = false;
    let gathers = patient, settled = null, gone = false; // gathers: pictures wait to be handed over bit by bit (ready())
    const waiting = [], copied = new WeakSet(); // { made, picture, small }; textures with smaller copies of a picture
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, 0, 0.5, 0, -0.5, 0.5, 0.5, 0.5, -0.5, 1, 0.5, 1]), gl.STATIC_DRAW);
    const surfaces = new Map(), panels = new Map(), meshes = new Map(), sheets = new Map(), textures = new Map();
    const textureOf = (picture) => textures.get(picture) ?? textures.set(picture, texture(picture)).get(picture); // one per picture, however many panels and surfaces show it
    const sizes = new Map(), sizeKnown = (picture) => sizes.get(picture) ?? sizes.set(picture, sizeOf(picture)).get(picture); // a picture whose pixels were let go after the hand-over no longer knows its size
    let view = null, steady = null, light = PLAIN, air = { color: [1, 1, 1], reach: [1e6, 1e7] }, forms = null, around = EVEN, lamps = [], pulse = 1, white = 0, season = SUMMER, alive = null;

    function handOver({ made, picture, small }) {
        gl.bindTexture(gl.TEXTURE_2D, made);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
        if (small) gl.generateMipmap(gl.TEXTURE_2D);
    }
    const notWaiting = (made) => { const at = waiting.findIndex((one) => one.made === made); if (at >= 0) waiting.splice(at, 1); };

    // small: with smaller copies for what is far away or drawn small; repeats: the picture goes on beyond its edges (for meshes; only pictures whose sides are powers of two)
    function texture(picture, small = false, repeats = small) {
        const made = gl.createTexture(), task = { made, picture, small };
        if (small) copied.add(made); // from now on: it may be painted anew before it was handed over
        gl.bindTexture(gl.TEXTURE_2D, made);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeats ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeats ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        if (gathers) waiting.push(task);
        else handOver(task);
        return made;
    }

    const even = (size) => size > 0 && (size & (size - 1)) === 0;
    // One that several show. A thing has smaller copies whatever its size, or its fine outline breaks into dots where it is drawn small; a painting that fills the window is drawn about as large as it is.
    const repeated = (picture) => { const repeats = even(picture.width) && even(picture.height); return texture(picture, repeats || (Boolean(newer) && Math.max(picture.width, picture.height) <= THING_PX), repeats); };

    // All that still waits, at once: the page stands still for it.
    function finish() {
        for (const one of programs) proved(gl, one);
        meshProved = true;
        while (waiting.length) handOver(waiting.shift());
        gathers = false;
    }

    const sharedOf = (picture) => { if (!textures.has(picture)) textures.set(picture, repeated(picture)); return textures.get(picture); };

    function drawMeshes() {
        if (!meshes.size) return;
        gl.useProgram(meshProgram.made);
        gl.uniformMatrix4fv(meshProgram.uniform('u_matrix'), false, view.matrix);
        gl.uniform3fv(meshProgram.uniform('u_walk'), view.walk ?? STANDS);
        gl.uniform3f(meshProgram.uniform('u_haze'), ...air.color);
        gl.uniform2f(meshProgram.uniform('u_air'), ...air.reach);
        gl.uniform4f(meshProgram.uniform('u_field'), ...(air.mist?.field ?? [0, 0, 0, 0]));
        gl.uniform3f(meshProgram.uniform('u_mist'), ...(air.mist ? [air.mist.near, air.mist.far, air.mist.soft] : [...air.reach, 1]));
        const fine = fidelity() !== 'light', formed = forms && fine;
        if (alive) { gl.uniform4f(meshProgram.uniform('u_waves'), ...alive.waves); gl.uniform4f(meshProgram.uniform('u_airs'), ...alive.air); }
        if (formed) {
            setShine(gl, meshProgram.uniform, forms, lamps);
            gl.uniform3f(meshProgram.uniform('u_eye'), ...view.eye);
            gl.uniform1i(meshProgram.uniform('u_shape'), 1);
            gl.uniform1f(meshProgram.uniform('u_pulse'), pulse);
            gl.uniform1f(meshProgram.uniform('u_white'), white);
        }
        gl.enable(gl.DEPTH_TEST);
        const places = [['a_position', 3, 0], ['a_uv', 2, 12], ['a_color', 4, 20]].map(([name, size, from]) => [meshProgram.attribute(name), size, from]);
        for (const [place] of places) gl.enableVertexAttribArray(place);
        const all = [...meshes.values()].filter((one) => one.at), edged = all.some((one) => one.edges), front = all.some((one) => one.front || one.back);
        // what has soft edges comes last, first its colours, then once more only for the depth where it is not see-through
        for (const [soft, edges, depthOnly] of edged || front ? [[false, false], [true, false], [false, true], [false, true, true]] : [[false, false], [true, false]]) {
            if (front && edges && !depthOnly) { gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); } // the mask holds for clearing, too
            gl.depthFunc(soft ? gl.LEQUAL : gl.LESS); // light may lie exactly on what it shines on
            gl.depthMask(!soft && (!edges || Boolean(depthOnly)));
            gl.colorMask(!depthOnly, !depthOnly, !depthOnly, !depthOnly);
            // an edge hides who stands behind it by as much as it is there, so its outline on a dragon is smooth; without several samples a pixel it hides all or nothing
            if (depthOnly && samples > 1) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
            gl.uniform1f(meshProgram.uniform('u_solid'), !depthOnly ? 0 : samples > 1 ? 0.1 : 0.5);
            for (const one of all) {
                if (one.soft !== soft || one.edges !== edges) continue;
                gl.uniform4f(meshProgram.uniform('u_light'), ...(one.glow ? PLAIN : one.light ?? light));
                gl.uniform1f(meshProgram.uniform('u_glow'), one.glow ? 1 : 0);
                gl.uniform4f(meshProgram.uniform('u_season'), ...(one.glow ? SUMMER : season));
                gl.uniform3f(meshProgram.uniform('u_move'), ...one.at);
                gl.uniform4f(meshProgram.uniform('u_forms'), ...(formed && !one.glow && !depthOnly ? forms.how : NO_FORMS));
                gl.uniform2f(meshProgram.uniform('u_step'), ...one.step);
                gl.uniform1f(meshProgram.uniform('u_shaped'), one.shape ? 1 : 0);
                if (one.shape && formed) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, one.shape); gl.activeTexture(gl.TEXTURE0); }
                const lives = Boolean(fine && alive && one.living); // a device that has stepped down in the middle of it shows the painting as it is
                gl.uniform1f(meshProgram.uniform('u_living'), lives ? 1 : 0);
                gl.uniform1i(meshProgram.uniform('u_moves'), lives ? 2 : 0); // without one it points at the picture itself: a sampler without a picture is a warning with every drawing
                if (lives) { gl.uniform2f(meshProgram.uniform('u_dot'), ...one.dot); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, one.living); gl.activeTexture(gl.TEXTURE0); }
                gl.bindTexture(gl.TEXTURE_2D, one.texture);
                gl.bindBuffer(gl.ARRAY_BUFFER, one.buffer);
                for (const [place, size, from] of places) gl.vertexAttribPointer(place, size, gl.FLOAT, false, 36, from);
                gl.drawArrays(gl.TRIANGLES, 0, one.count);
            }
        }
        gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        gl.depthFunc(gl.LESS);
        gl.depthMask(true);
        gl.colorMask(true, true, true, true);
        for (const [place] of places) gl.disableVertexAttribArray(place);
    }

    function drawSurfaces() {
        gl.useProgram(surfaceProgram.made);
        gl.uniformMatrix4fv(surfaceProgram.uniform('u_matrix'), false, view.matrix);
        gl.uniform3fv(surfaceProgram.uniform('u_walk'), view.walk ?? STANDS);
        gl.uniform4f(surfaceProgram.uniform('u_light'), ...light);
        gl.depthMask(true);
        gl.enable(gl.DEPTH_TEST);
        const position = surfaceProgram.attribute('a_position');
        for (const one of surfaces.values()) {
            const { sheet } = one.projector;
            gl.uniformMatrix4fv(surfaceProgram.uniform('u_projector'), false, one.projector.view.matrix);
            gl.uniform4f(surfaceProgram.uniform('u_sheet'), sheet.width, sheet.height, sheet.floor, sheet.lineY);
            gl.uniform1f(surfaceProgram.uniform('u_fade'), one.projector.fade ?? 0.8);
            gl.bindTexture(gl.TEXTURE_2D, one.texture);
            gl.bindBuffer(gl.ARRAY_BUFFER, one.buffer);
            gl.enableVertexAttribArray(position);
            gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
    }

    function drawPanels() {
        gl.useProgram(panelProgram.made);
        gl.uniformMatrix4fv(panelProgram.uniform('u_matrix'), false, view.matrix);
        gl.uniform3fv(panelProgram.uniform('u_walk'), view.walk ?? STANDS);
        gl.depthMask(true);
        gl.enable(gl.DEPTH_TEST);
        const position = panelProgram.attribute('a_position'), uv = panelProgram.attribute('a_uv');
        for (const one of panels.values()) {
            gl.uniform4f(panelProgram.uniform('u_light'), ...(one.light ?? light));
            gl.uniform1f(panelProgram.uniform('u_to'), one.to);
            gl.bindTexture(gl.TEXTURE_2D, one.texture);
            gl.bindBuffer(gl.ARRAY_BUFFER, one.buffer);
            gl.enableVertexAttribArray(position);
            gl.enableVertexAttribArray(uv);
            gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 20, 0);
            gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 20, 12);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.disableVertexAttribArray(uv);
    }

    function drawSheets(bare) {
        gl.useProgram(sheetProgram.made);
        gl.uniformMatrix4fv(sheetProgram.uniform('u_matrix'), false, view.matrix);
        gl.uniform3fv(sheetProgram.uniform('u_walk'), view.walk ?? STANDS);
        // upright sheets turn towards the camera around their own foot, unless they keep the facing of the camera at rest (sheetAcross)
        const across = levelRight(view);
        gl.bindBuffer(gl.ARRAY_BUFFER, corners);
        const corner = sheetProgram.attribute('a_corner');
        gl.enableVertexAttribArray(corner);
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
        gl.depthMask(false); // see-through edges: drawn far to near instead of written into the depth
        const formed = !bare && forms && fidelity() !== 'light';
        if (formed) {
            setShine(gl, sheetProgram.uniform, forms, lamps);
            gl.uniform1i(sheetProgram.uniform('u_shape'), 1);
            for (const [side, color] of Object.entries(around)) gl.uniform3f(sheetProgram.uniform(`u_from_${side}`), ...color);
        }
        const front = !bare && [...meshes.values()].some((one) => one.front && one.at); // then only that is left in the depth
        const order = [], tell = teller(gl, sheetProgram), [eyeX, eyeY, eyeZ] = view.eye;
        for (const one of sheets.values()) if (!bare || one.always) order.push({ one, depth: project(view, one.at).depth });
        order.sort((a, b) => a.one.over - b.one.over || b.depth - a.depth);
        let bound = null;
        for (const { one, depth } of order) {
            if (one.over || (one.onTop && !front)) gl.disable(gl.DEPTH_TEST); else gl.enable(gl.DEPTH_TEST);
            const misty = air.mist && !one.haze[3] && !one.glow && !one.over;
            gl.uniform3f(sheetProgram.uniform('u_at'), ...one.at);
            gl.uniform3f(sheetProgram.uniform('u_right'), ...sheetAcross(one, across, steady));
            gl.uniform3f(sheetProgram.uniform('u_size'), one.width, one.height, one.below);
            tell('u_lies', eyeX, eyeY, eyeZ, one.lies ? 1 : 0);
            if (misty) tell('u_haze', air.color[0], air.color[1], air.color[2], airAt(air, depth, one.at[0], one.at[2])); else tell('u_haze', one.haze[0], one.haze[1], one.haze[2], one.haze[3]);
            tell('u_glow', one.glow);
            gl.uniform4f(sheetProgram.uniform('u_foot'), one.foot / one.height, one.width * 9, one.soft, one.cut);
            tell('u_blades', one.tufts ? Math.abs(one.width) * BLADES : 0);
            const lit = one.glow ? PLAIN : one.light ?? light, now = one.grown ? season : SUMMER;
            tell('u_light', lit[0], lit[1], lit[2], lit[3]);
            tell('u_much', formed && one.form ? forms.how[0] : 0);
            tell('u_shaped', one.shape ? 1 : 0);
            tell('u_tinted', one.form === 'tint' ? 1 : 0);
            tell('u_white', formed && one.outside && one.shape ? white : 0);
            tell('u_season', now[0], now[1], now[2], one.grown === 'grass' ? 1 : 0);
            tell('u_side', Math.sign(one.width));
            if (one.shape && formed) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, one.shape); gl.activeTexture(gl.TEXTURE0); }
            if (one.texture !== bound) { bound = one.texture; gl.bindTexture(gl.TEXTURE_2D, bound); }
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 6);
        }
        gl.depthMask(true);
    }

    return {
        look(next) { view = next; },
        rest(of) { steady = of && levelRight(of); },
        light(colour) { light = lightFrom(colour); },
        forms({ sun, painted = sun, deep, sheen = 0, gloss = 20 }) { forms = { ...sunFrom(sun, painted), how: [deep, sheen, gloss, 0] }; },
        around(colors) { around = colors; },
        snow(lies) { white = lies; },
        season(now) { season = now; },
        lamps(list, now = 1) { lamps = list; pulse = now; },
        alive(now) { alive = now; },
        surface(key, points, picture, projector) {
            const buffer = surfaces.get(key)?.buffer ?? gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            // as a strip: near left, near right, far left, far right
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points.flat()), gl.STATIC_DRAW);
            surfaces.set(key, { buffer, texture: textureOf(picture), projector });
        },
        panel(key, points, picture, [u0, v0, u1, v1] = [0, 0, 1, 1], to = WALKED_TO) {
            // as a strip: lower left, lower right, upper left, upper right
            const uvs = [[u0, v1], [u1, v1], [u0, v0], [u1, v0]];
            const buffer = panels.get(key)?.buffer ?? gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points.flatMap((point, i) => [...point, ...uvs[i]])), gl.STATIC_DRAW);
            panels.set(key, { buffer, texture: textureOf(picture), light: panels.get(key)?.light ?? null, to });
        },
        mesh(key, { positions, uvs, colors }, picture, { soft = false, edges = false, front = false, back = false, glow = false, plain = false, shape = null, living = null } = {}) {
            if (!gathers && !meshProved) { proved(gl, meshProgram); meshProved = true; }
            const count = positions.length / 3, all = new Float32Array(count * 9);
            for (let n = 0, to = 0; n < count; n++) {
                for (let i = 0; i < 3; i++) all[to++] = positions[n * 3 + i];
                for (let i = 0; i < 2; i++) all[to++] = uvs[n * 2 + i];
                for (let i = 0; i < 4; i++) all[to++] = colors ? colors[n * 4 + i] : 1;
            }
            const known = meshes.get(key), buffer = known?.buffer ?? gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
            const [wide, tall] = sizeKnown(picture);
            meshes.set(key, { step: plain ? [0, 0] : [STEP_PX / wide, STEP_PX / tall], dot: [1 / wide, 1 / tall], shape: shape && sharedOf(shape), living: living && sharedOf(living), buffer, count, soft, edges, front, back, glow, at: known?.at ?? [0, 0, 0], light: known?.light ?? null, texture: sharedOf(picture) });
        },
        move(key, at) { const one = meshes.get(key); if (one) one.at = at; },
        lightOn(key, colour) { const one = meshes.get(key) ?? panels.get(key); if (one) one.light = colour && lightFrom(colour); },
        air(color, near, far, mist = null) { air = { color, reach: [near, far], mist }; },
        sheet(key, { at, width, height, below = 0, picture, onTop = false, always = false, haze = [0, 0, 0, 0], glow = 0, foot = 0, cut = 0, tufts = false, soft = 0.7, light: own = null, shared = false, form = null, over = false, turn = null, turns = false, outside = false, grown = null, lies = false }) {
            const known = sheets.get(key);
            const made = shared ? sharedOf(picture) : known?.picture === picture ? known.texture : texture(picture, Boolean(newer), false);
            if (known && known.texture !== made && !known.shared) { notWaiting(known.texture); gl.deleteTexture(known.texture); }
            sheets.set(key, { at, width, height, below, picture, onTop, always, haze, glow, foot, cut, tufts, soft, light: own && lightFrom(own), shared, over, across: turn === null ? null : [Math.cos(turn), 0, -Math.sin(turn)], turns, outside, grown, lies, form, shape: form && !NO_PICTURE.includes(form) ? textureOf(form) : null, texture: made });
        },
        remove(key) {
            const one = sheets.get(key);
            if (one && !one.shared) { notWaiting(one.texture); gl.deleteTexture(one.texture); }
            sheets.delete(key);
            for (const kept of [panels, meshes]) { // their pictures stay, others may show them
                const one = kept.get(key);
                if (one) { gl.deleteBuffer(one.buffer); kept.delete(key); }
            }
        },
        forget(picture) {
            const made = textures.get(picture);
            if (!made) return;
            notWaiting(made);
            gl.deleteTexture(made);
            textures.delete(picture);
            sizes.delete(picture);
        },
        repaint(key) {
            const one = sheets.get(key);
            if (!one) return;
            notWaiting(one.texture);
            gl.bindTexture(gl.TEXTURE_2D, one.texture);
            if (copied.delete(one.texture)) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); // what is painted anew again and again has no smaller copies
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, one.picture);
        },
        /**
         * For a patient stage, after everything was hung: -> a promise of whether it can be drawn. Until then its programs are built beside the
         * game and its pictures are handed to the graphics card a few at a time, so the page never stands still for them.
         * Whoever draws before that gets everything at once, as on a stage that is not patient. What is hung later is taken at once.
         */
        ready() {
            settled ??= new Promise((done) => {
                const since = performance.now(), end = (fine) => { gathers = false; done(fine); };
                setTimeout(function step() {
                    if (gone || gl.isContextLost()) return end(false);
                    const began = performance.now();
                    while (waiting.length) { handOver(waiting.shift()); if (performance.now() - began >= STEP_MS) break; }
                    const built = !asks || began - since > LONGEST_MS || programs.every((one) => gl.getProgramParameter(one.made, asks.COMPLETION_STATUS_KHR));
                    if (!built || waiting.length) return void setTimeout(step, waiting.length ? 0 : LOOK_AGAIN_MS); // between the pictures of the screen
                    try { finish(); } catch (error) { console.warn(error); return end(false); }
                    return end(true);
                }, 0);
            });
            return settled;
        },
        draw(bare = false) {
            if (!view) return;
            if (gathers) finish();
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            if (!bare) { drawPanels(); drawSurfaces(); drawMeshes(); } // panels are solid; a surface may run out softly over them
            drawSheets(bare);
        },
        dispose() { gone = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
}
