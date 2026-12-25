// The one hidden WebGL canvas on which all painted dragons are drawn, one after the other; the caller copies the picture.
import { sceneRatio } from '../../../scene3d/fitted.js';
import { createShelf } from '../../../shelf.js';
import { NO_MORE } from '../body.js';
import { TABLE } from '../colours.js';
import { mark, MARK_UNIFORMS, MARKS_DECLARED } from './marks.js';
import { LIGHT_UNIFORMS, shine } from './light.js';
import { SOFTENED } from './soften.js';
import { form, RELIEF_DECLARED, RELIEF_UNIFORMS } from './relief.js';
import { hide, HIDE_DECLARED, HIDE_UNIFORMS } from './hide.js';
import { sparing } from './sparing.js';

const GROWS = 64; // px, so that two dragons of almost the same size need it only once
const FIRST = 0.47, WIDEST = 600; // height of the dragon in a meeting, share of the window's smaller side, of so many px at most. The canvas begins with room for that: to let it grow means to wait for all the graphics card has under way, a second for the first dragon
const ROOM = 1.7; // the picture is this many times as large as the dragon: room for raised arms and wings
export const FOOT = 0.14; // the feet stand this far above the lower edge, share of the side
// So many pictures and species stay on the graphics card, and besides them all that were drawn a moment ago: in the
// garden more species than that may be in view, and loading them anew for each picture would be slow.
let begun = 0; // when the picture in work was begun: that is exact enough for a shelf, and no clock is asked forty times
const PICTURES = 4, SMALL = 16, SPECIES = 8, MOMENT = { rest: 4000, now: () => begun };
const UNUSED = 20000; // ms: what no picture asked for that long goes, while others are still painted
const AT_REST = 6000; // ms without a drawing: then all of it goes, on the map that is as much as the map itself. It comes again from the unpacked pictures

export const SWELLS = 32; // so many places can swell on the graphics card
const VERTEX = `#version 300 es
in vec2 a_at, a_uv;
uniform vec4 u_view;
uniform int u_swells;
uniform vec4 u_place[${SWELLS}];
uniform vec2 u_shift[${SWELLS}];
out vec2 v_uv;
void main() {
    vec2 at = a_at;
    for (int i = 0; i < u_swells; i++) { // swell() of body.js
        vec2 d = at - u_place[i].xy;
        float far = dot(d, d) * u_place[i].z;
        if (far < ${NO_MORE.toFixed(1)}) at += (d * u_place[i].w + u_shift[i]) * exp(-far);
    }
    gl_Position = vec4(at * u_view.xy + u_view.zw, 0.0, 1.0);
    v_uv = a_uv;
}`;
// u_table: other colours for the whole painting (colours.js), u_worn: 1 if this dragon wears any. u_tint: turns the colours of this one dragon. u_show: how solid it is.
// u_eye: where the eye lies in the sheet, px of the painting per sheet (0: no face here); u_mouth: the corner of the mouth, px from the eye;
// u_jaw: as u_eye, for the mouth that opens; u_gape: x of its corner and of the front lip, px it is open there (0: shut); u_line: y of the line between, a + b t + c t^2 + d t^3
// u_deep: for a mouth seen from the front, that is shut at both ends: how far below it the chin gives way (0: seen from the side)
// u_off: the head is taken off: all above the line y = u_off.x + u_off.y x that lies right of x = u_off.z, px from the eye (u_off.w 0: it stays on)
// u_look: brow, frown, smile, blush (src/data/dragonMoods.js), each moves a small soft spot of the painting. u_shut: how far the lid is down (over 1: no lid), u_lid: where it lies in the sheet
const FRAGMENT = `#version 300 es
precision mediump float;
precision mediump sampler3D;
uniform sampler2D u_picture;
uniform sampler3D u_table;
uniform float u_worn;
uniform mat3 u_tint;
uniform float u_shut;
uniform vec3 u_light;
uniform vec4 u_lid;
uniform float u_show;
uniform vec4 u_eye;
uniform vec2 u_mouth;
uniform vec4 u_look;
uniform highp vec4 u_jaw;
uniform vec3 u_gape;
uniform vec4 u_line;
uniform highp float u_deep;
uniform vec4 u_off;
vec3 dressed(vec3 color) { return texture(u_table, min(color, 1.0) * ${((TABLE - 1) / TABLE).toFixed(6)} + ${(0.5 / TABLE).toFixed(6)}).rgb; }${RELIEF_DECLARED}${MARKS_DECLARED}${SOFTENED}${HIDE_DECLARED}
in highp vec2 v_uv;
out vec4 o_color;
float near(vec2 at, vec2 size) { vec2 d = at / size; return exp(-dot(d, d)); }
void main() {
    highp mat2 across = mat2(dFdx(v_uv), dFdy(v_uv));
    highp vec2 from = v_uv;
    vec2 face = (v_uv - u_eye.xy) * u_eye.zw;
    vec2 brow = face - vec2(-28.0, -60.0), corner = face - u_mouth;
    if (u_eye.z > 0.0) from -= (near(brow, vec2(40.0, 22.0)) * vec2(0.0, -11.0 * u_look.x + 0.4 * u_look.y * brow.x) + near(corner, vec2(40.0, 38.0)) * smoothstep(40.0, 74.0, face.y) * vec2(-5.0, -21.0) * u_look.z) / u_eye.zw;
    // the mouth: what lies under its line comes down, less the lower it is, and the gap shows the inside
    float inside = 0.0, gone = 0.0;
    vec3 throat = vec3(0.0);
    if (u_gape.z > 0.0) {
        highp vec2 at = (from - u_jaw.xy) * u_jaw.zw;
        float way = (at.x - u_gape.x) / (u_gape.y - u_gape.x), t = clamp(way, 0.0, 1.0), wide = u_gape.y - u_gape.x;
        float below = at.y - (u_line.x + t * (u_line.y + t * (u_line.z + t * u_line.w)));
        bool ahead = u_deep > 0.0;
        float open = u_gape.z * (ahead ? pow(4.0 * t * (1.0 - t), 0.75) : t * (2.0 - t)), deep = ahead ? u_deep : 1.1 * wide, line = 0.016 * wide;
        // seen from the side the gap ends in front, a little rounded, with the line of the far lip
        float front = (u_gape.y - at.x) / wide + 0.05 * (1.0 - pow(abs(2.0 * below / (open + 0.001) - 1.0), 2.0)) - 0.035;
        if (ahead) front = 1.0;
        if (below > 0.0 && below < deep && !(ahead && (way < 0.0 || way > 1.0))) {
            if (way > 1.0) gone = smoothstep(0.02 * wide, 0.035 * wide, below) * (1.0 - smoothstep(0.3 * wide, 0.4 * wide, below)); // the snout keeps its lower rim
            if (way < 1.0 || below > 0.04 * wide) at.y -= below - max(0.0, below - open) * deep / (deep - open);
            from = at / u_jaw.zw + u_jaw.xy;
            float soft = 1.0 - smoothstep(open - line, open, below);
            inside = soft * smoothstep(-0.008, 0.008, front);
            if (way < 1.0) gone = soft * (1.0 - smoothstep(-0.008, 0.008, front));
            vec2 tongue = vec2((way - (ahead ? 0.5 : 0.6)) / 0.29, (below - open) / (0.6 * open + 0.001));
            throat = mix(vec3(0.36, 0.09, 0.15), vec3(0.93, 0.47, 0.5), 1.0 - smoothstep(0.8, 1.0, length(tongue)));
            throat = mix(vec3(0.05, 0.03, 0.05), throat, smoothstep(0.02, 0.035, front));
        }
    }
    vec4 color = texture(u_picture, from), painted = color;
    if (u_worn > 0.5 && color.a > 0.0) color.rgb = dressed(color.rgb / color.a) * color.a;
    if (u_marked > 0 && color.a > 0.01) color.rgb = marked(color.rgb / color.a, painted.rgb / painted.a, v_uv, texture(u_table, min(painted.rgb / painted.a, 1.0) * ${((TABLE - 1) / TABLE).toFixed(6)} + ${(0.5 / TABLE).toFixed(6)}).a) * color.a;
    if (u_steep > 0.0 && u_shaped > 0.5 && color.a > 0.01) color.rgb = formed(color.rgb / color.a, painted.rgb / painted.a, v_uv, across) * color.a;
    if (u_hide > 0.0) color.rgb = hidden(color.rgb, painted, from);
    if (u_soft > 0.0) color.rgb = softened(color.rgb, color.a);
    color.rgb = nearHead(color.rgb);
    if (u_lit > 0.5 && color.a > 0.01) {
        highp vec2 rise;
        highp float level, wide;
        color.rgb = lit(color.rgb, u_steep > 0.0 ? bent(v_uv, across, 1.8, rise, level, wide) : vec3(0.0, 0.0, 1.0));
    }
    if (u_eye.z > 0.0) color.rgb = mix(color.rgb, vec3(0.98, 0.42, 0.45) * color.a, 0.5 * u_look.w * near(corner - vec2(-48.0, -16.0), vec2(30.0, 20.0)));
    color = mix(color, vec4(throat, 1.0), inside) * (1.0 - gone);
    if (u_off.w > 0.0) color *= max(smoothstep(-3.0, 3.0, face.y - u_off.x - u_off.y * face.x), 1.0 - smoothstep(-3.0, 3.0, face.x - u_off.z));
    vec2 at = (v_uv - u_lid.xy) / u_lid.zw;
    // on its way down the lid arches over the eyeball, shut it is a line that hangs down
    float bend = mix(-1.1, 0.55, smoothstep(0.55, 0.95, u_shut));
    float edge = u_shut * 1.15 - bend * (at.x - 0.5) * (at.x - 0.5) + 0.4 * u_look.y * (at.x - 0.5) * step(u_shut, 0.9);
    float lid = step(u_shut, 1.5);
    color.rgb *= 1.0 - lid * 0.9 * smoothstep(edge - 0.09, edge - 0.05, at.y) * step(u_shut, 0.97); // the lashes
    color *= 1.0 - lid * smoothstep(edge - 0.02, edge + 0.02, at.y);
    vec3 tinted = u_tint * color.rgb;
    if (u_light.r < 1.0) tinted = u_light * mix(vec3(dot(tinted, vec3(0.213, 0.715, 0.072))), tinted, 1.4);
    o_color = vec4(clamp(tinted, 0.0, color.a), color.a) * u_show;
}`;

let shared = null, ordered = null, unable = false; // unable: no WebGL on this phone, the whole picture is shown instead

/** Orders the drawing program ahead: the graphics card makes it ready beside the game. Whoever draws at once has to wait for it. */
function orderDrawer() {
    if (unable || shared || ordered) return;
    const canvas = document.createElement('canvas');
    makeRoom({ canvas }, FIRST * Math.min(window.innerWidth, window.innerHeight, WIDEST) * sceneRatio());
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false });
    if (!gl) { unable = true; return; }
    canvas.addEventListener('webglcontextlost', () => { shared = ordered = null; }, { once: true });
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    const asks = gl.getExtension('KHR_parallel_shader_compile'); // before it is linked: only then can Chrome tell without waiting, half a second the first time
    gl.linkProgram(program);
    ordered = { canvas, gl, program, asks };
}

const LOOK_AGAIN_MS = 15;
/** Orders the drawing program. -> a promise: whoever draws from then on does not have to wait for it */
export function drawerReady() {
    orderDrawer();
    return new Promise((ready) => {
        (function look() {
            const { gl, program, asks } = ordered ?? {};
            if (shared || !asks || gl.isContextLost()) ready(); // nothing to wait for, or no way to know: the first picture waits then
            else if (!gl.getProgramParameter(program, asks.COMPLETION_STATUS_KHR)) setTimeout(look, LOOK_AGAIN_MS);
            else { drawer(); ready(); } // what is still to be asked of the graphics card is asked here, not in the middle of a picture
        })();
    });
}

/** -> what draws the parts of all dragons, null where that cannot be done */
export function drawer() {
    if (shared) return shared.gl.isContextLost() ? null : shared;
    orderDrawer();
    if (unable) return null;
    const { canvas, gl, program } = ordered;
    if (gl.isContextLost()) return null;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { unable = true; return null; }
    gl.useProgram(program);
    sparing(gl);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const at = gl.getAttribLocation(program, 'a_at'), uv = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(at);
    gl.enableVertexAttribArray(uv);
    const uniform = Object.fromEntries(['u_view', 'u_swells', 'u_place', 'u_shift', 'u_table', 'u_worn', 'u_soft', 'u_tint', 'u_light', 'u_shut', 'u_lid', 'u_show', 'u_eye', 'u_mouth', 'u_look', 'u_jaw', 'u_gape', 'u_line', 'u_deep', 'u_off', ...RELIEF_UNIFORMS, ...HIDE_UNIFORMS, ...LIGHT_UNIFORMS, ...MARK_UNIFORMS].map((name) => [name, gl.getUniformLocation(program, name)]));
    gl.uniform1i(uniform.u_table, 1); // its own place, beside the painting
    gl.uniform1i(uniform.u_heights, 2);
    shared = { canvas, gl, at, uv, uniform,
        lying: new WeakMap(), // numbers that never change -> where they lie on the graphics card
        // what lies on the graphics card is freed at once: left to the browser, it may stay for long
        textures: createShelf(PICTURES, { ...MOMENT, free: (texture) => gl.deleteTexture(texture) }),
        small: createShelf(SMALL, { ...MOMENT, free: (texture) => gl.deleteTexture(texture) }),
        tables: createShelf(SPECIES, { ...MOMENT, free: (table) => gl.deleteTexture(table) }),
        heights: createShelf(SPECIES, { ...MOMENT, free: (texture) => gl.deleteTexture(texture) }),
        nets: createShelf(SPECIES, { ...MOMENT, free: ({ texture, parts }) => {
            gl.deleteTexture(texture);
            for (const part of Object.values(parts)) for (const buffer of [part.at, part.uv, part.order]) gl.deleteBuffer(buffer);
        } }),
    };
    return shared;
}

function tableTexture(gl, table) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_3D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); // not allowed for these; textureOf switches it on again
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA, TABLE, TABLE, TABLE, 0, gl.RGBA, gl.UNSIGNED_BYTE, table);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, name, value);
    return texture;
}

/** What is drawn from now on wears this tint and these colours. tint: of tintOf */
export function dress({ gl, uniform, tables }, { matrix, colours }) {
    gl.uniformMatrix3fv(uniform.u_tint, false, matrix);
    gl.uniform1f(uniform.u_worn, colours ? 1 : 0);
    if (!colours) return;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_3D, tables.get(colours.key, () => tableTexture(gl, colours.table)));
    gl.activeTexture(gl.TEXTURE0);
}

let resting = 0;
function restLater() {
    resting ||= setTimeout(function look() {
        const left = AT_REST - (performance.now() - begun), shelves = [shared.textures, shared.small, shared.tables, shared.heights, shared.nets];
        resting = left > 0 ? setTimeout(look, AT_REST) : 0;
        for (const shelf of shelves) if (resting) shelf.sweep(UNUSED); else shelf.clear();
    }, AT_REST);
}

/** A texture of a picture, sharp at small sizes too. */
export function textureOf(gl, image) {
    restLater();
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
}

/** Puts a picture on the graphics card before it is painted for the first time. */
export function pictureReady(image) {
    const tool = drawer();
    if (tool && image) tool.textures.get(image, () => textureOf(tool.gl, image));
}

/** The canvas gets large enough for a dragon of so many px. It waits until all that is under way on the graphics card is done, so not in the middle of a movement. -> the side of its square */
export function makeRoom({ canvas }, room) {
    const side = Math.ceil(room * ROOM);
    if (canvas.height < side) canvas.width = canvas.height = Math.ceil(side / GROWS) * GROWS; // a new canvas is lower than it is wide
    return side;
}

/** Empties a square of that side for the next picture; room: px that must fit into it. -> its side */
export function clean(tool, room) {
    const { gl, canvas } = tool, side = makeRoom(tool, room);
    begun = performance.now();
    gl.viewport(0, canvas.height - side, side, side);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    shine(tool, side, FOOT);
    return side;
}

const placed = new Float32Array(SWELLS * 4), shifts = new Float32Array(SWELLS * 2);
/** Tells the shader which places swell (as for swell in body.js) in the nets that are painted with swells: their number. */
export function tellSwells({ gl, uniform }, places) {
    placed.fill(0);
    shifts.fill(0);
    places.forEach(([x, y, reach, share, right = 0, down = 0], i) => { placed.set([x, y, 1 / (reach * reach), share], i * 4); shifts.set([right, down], i * 2); });
    gl.uniform4fv(uniform.u_place, placed);
    gl.uniform2fv(uniform.u_shift, shifts);
}

/** Tells the shader of an open mouth, null: shut. */
export function openJaw({ gl, uniform }, jaw) {
    gl.uniform3fv(uniform.u_gape, jaw ? jaw.gape : [0, 1, 0]);
    gl.uniform1f(uniform.u_deep, jaw?.deep ?? 0);
    if (jaw) { gl.uniform4fv(uniform.u_jaw, jaw.eye); gl.uniform4fv(uniform.u_line, jaw.line); }
}

const NOWHERE = [0, 0];
// Numbers that stay as they are lie on the graphics card as long as somebody holds them here.
function lay({ gl, lying }, kind, values) {
    const there = lying.get(values), buffer = there ?? gl.createBuffer();
    gl.bindBuffer(kind, buffer);
    if (there) return;
    gl.bufferData(kind, kind === gl.ELEMENT_ARRAY_BUFFER ? new Uint16Array(values) : values, gl.STATIC_DRAW);
    lying.set(values, buffer);
}

/**
 * Paints a net with a picture on it; the picture's texture is kept for a while.
 * at: places, x from the middle, y down from the feet, or counted from where `from` says, and swells: so many of tellSwells move them; zoom: what one of their units is on the square (2: all of it). uv: places in the picture, stays: that row is never filled anew nor made anew for a picture; triangles never are. feet: the one between its feet.
 * small: a picture of a few px; those lie on a shelf of their own and push none of the large ones off theirs.
 * eye: it is one, its pupil stays as dark as it is painted (soften.js).
 * jaw: { eye, gape, line } of an open mouth (mouth.js),  for the shader. marks: where its markings hang (marks.js), null: it has none here.
 */
export function paintNet(tool, image, { at, uv, stays = false, feet = [0, 0], triangles, zoom, tint, show = 1, small = false, eye = false, jaw = null, marks = null, from = NOWHERE, swells = 0 }) {
    const { gl, uniform } = tool;
    tool.scratch ??= [gl.createBuffer(), gl.createBuffer()];
    gl.bindTexture(gl.TEXTURE_2D, (small ? tool.small : tool.textures).get(image, () => textureOf(gl, image)));
    gl.uniform4f(uniform.u_view, zoom, -zoom, -from[0] * zoom, -1 + 2 * FOOT + from[1] * zoom);
    gl.uniform1i(uniform.u_swells, swells);
    dress(tool, tint);
    form(tool, image, tint.element);
    if (eye) gl.uniform1f(uniform.u_hide, 0); else hide(tool, image, tint.element);
    gl.uniform2fv(uniform.u_feet, feet);
    gl.uniform3f(uniform.u_light, 1, 1, 1);
    gl.uniform1f(uniform.u_soft, eye ? 0 : 1);
    gl.uniform1f(uniform.u_shut, 2);
    gl.uniform4f(uniform.u_lid, 0, 0, 1, 1);
    gl.uniform1f(uniform.u_show, show);
    gl.uniform4f(uniform.u_eye, 0, 0, 0, 0);
    openJaw(tool, jaw);
    mark(tool, tint.marks, marks, marks?.seen);
    for (const [buffer, place, values] of [[tool.scratch[0], tool.at, at], [tool.scratch[1], tool.uv, uv]]) {
        if (stays && values === uv) lay(tool, gl.ARRAY_BUFFER, uv);
        else {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, values, gl.DYNAMIC_DRAW);
        }
        gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
    }
    lay(tool, gl.ELEMENT_ARRAY_BUFFER, triangles);
    gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
}

/** hue in degrees, colour and light as factors, warm: -1..1 more blue or more golden -> { matrix } that does it (as the CSS filters of those names), with colours: of colours.js, put on before, and element: whose forms it has (relief.js) */
export function tintOf({ hue, colour, light, warm = 0, colours = null, element = null, marks = null }) {
    const cos = Math.cos((hue * Math.PI) / 180), sin = Math.sin((hue * Math.PI) / 180), grey = [0.213, 0.715, 0.072];
    const turned = [
        [0.213 + cos * 0.787 - sin * 0.213, 0.715 - cos * 0.715 - sin * 0.715, 0.072 - cos * 0.072 + sin * 0.928],
        [0.213 - cos * 0.213 + sin * 0.143, 0.715 + cos * 0.285 + sin * 0.14, 0.072 - cos * 0.072 - sin * 0.283],
        [0.213 - cos * 0.213 - sin * 0.787, 0.715 - cos * 0.715 + sin * 0.715, 0.072 + cos * 0.928 + sin * 0.072],
    ];
    const rich = grey.map((_, r) => grey.map((share, c) => share * (1 - colour) + (r === c ? colour : 0)));
    const both = rich.map((row, r) => [0, 1, 2].map((c) => light * (1 + warm * [0.07, 0.01, -0.09][r]) * row.reduce((sum, value, k) => sum + value * turned[k][c], 0)));
    return { matrix: new Float32Array([0, 1, 2].flatMap((c) => both.map((row) => row[c]))), colours, element, marks }; // columns first
}
