// Draws a painted dragon from its parts: nets that follow bones, with living eyes behind the cut-open lids. One hidden
// WebGL canvas serves all dragons; the caller copies the finished picture from it.
import { depthAt, poseOf } from './pose.js';
import { follows, moved } from './skin.js';

const FAR = [0.76, 0.79, 0.87], LIT = [1, 1, 1]; // wing and arm on the far side lie in cool shade: darker, and their colours stronger
const ROOM = 1.7; // the picture is this many times as large as the dragon: room for raised arms and wings
const EYE = { x: 0.42, y: 0.26 }; // how far the iris travels (shares of its half size)

const VERTEX = `
attribute vec2 a_at, a_uv;
uniform vec4 u_view;
varying vec2 v_uv;
void main() { gl_Position = vec4(a_at * u_view.xy + u_view.zw, 0.0, 1.0); v_uv = a_uv; }`;
// u_tint: turns the colours of this one dragon. u_shut: how far the lid is down (over 1: no lid), u_lid: where it lies in the sheet
const FRAGMENT = `
precision mediump float;
uniform sampler2D u_picture;
uniform mat3 u_tint;
uniform float u_shut;
uniform vec3 u_light;
uniform vec4 u_lid;
varying vec2 v_uv;
void main() {
    vec4 color = texture2D(u_picture, v_uv);
    vec2 at = (v_uv - u_lid.xy) / u_lid.zw;
    float edge = u_shut * 1.15 - 0.55 * (at.x - 0.5) * (at.x - 0.5);
    float lid = step(u_shut, 1.5);
    color.rgb *= 1.0 - lid * 0.9 * smoothstep(edge - 0.09, edge - 0.05, at.y) * step(u_shut, 0.97); // the lashes
    color *= 1.0 - lid * smoothstep(edge - 0.02, edge + 0.02, at.y);
    vec3 tinted = u_tint * color.rgb;
    if (u_light.r < 1.0) tinted = u_light * mix(vec3(dot(tinted, vec3(0.213, 0.715, 0.072))), tinted, 1.4);
    gl_FragColor = vec4(clamp(tinted, 0.0, color.a), color.a);
}`;

let shared = null, unable = false; // unable: no WebGL on this phone, the whole picture is shown instead
function drawer() {
    if (unable) return null;
    if (shared) return shared.gl.isContextLost() ? null : shared;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) { unable = true; return null; }
    canvas.addEventListener('webglcontextlost', () => { shared = null; }, { once: true });
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { unable = true; return null; }
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const at = gl.getAttribLocation(program, 'a_at'), uv = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(at);
    gl.enableVertexAttribArray(uv);
    const uniform = Object.fromEntries(['u_view', 'u_tint', 'u_light', 'u_shut', 'u_lid'].map((name) => [name, gl.getUniformLocation(program, name)]));
    shared = { canvas, gl, at, uv, uniform, nets: new WeakMap() };
    return shared;
}

// A part that has no net of its own (eyeball, iris, lid) gets a small one.
function gridOf({ at: [left, top], size: [wide, tall] }, cells) {
    const points = [], triangles = [];
    for (let r = 0; r <= cells; r++) for (let c = 0; c <= cells; c++) {
        points.push([left + (wide * c) / cells, top + (tall * r) / cells]);
        if (r < cells && c < cells) { const i = r * (cells + 1) + c, below = i + cells + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { points, triangles };
}

// Puts the sheet and the nets of a species on the graphics card, once per species and context.
function loadNets(tool, sheet) {
    const known = tool.nets.get(sheet);
    if (known) return known;
    const { gl } = tool, { image, rig } = sheet, [sheetWide, sheetTall] = rig.size;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.generateMipmap(gl.TEXTURE_2D);
    const parts = {};
    for (const [name, part] of Object.entries(rig.parts)) {
        const { points, triangles } = part.points ? part : gridOf(part, name === 'lid' || name === 'farLid' ? 4 : 1);
        const [u, v, wide, tall] = part.from, uvs = new Float32Array(points.length * 2);
        points.forEach(([x, y], i) => {
            uvs[i * 2] = (u + ((x - part.at[0]) / part.size[0]) * wide) / sheetWide;
            uvs[i * 2 + 1] = (v + ((y - part.at[1]) / part.size[1]) * tall) / sheetTall;
        });
        const made = { points, count: triangles.length, follow: part.follow, values: new Float32Array(points.length * 2), at: gl.createBuffer(), uv: gl.createBuffer(), order: gl.createBuffer(),
            depth: name === 'arm' || name === 'wing' ? null : points.map((point) => depthAt(point, rig.face)), lid: [u / sheetWide, v / sheetTall, wide / sheetWide, tall / sheetTall] };
        gl.bindBuffer(gl.ARRAY_BUFFER, made.uv);
        gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, made.order);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
        parts[name] = made;
    }
    const loaded = { texture, parts };
    tool.nets.set(sheet, loaded);
    return loaded;
}

/** hue in degrees, colour and light as factors -> the matrix that does it (as the CSS filters of those names) */
export function tintOf({ hue, colour, light }) {
    const cos = Math.cos((hue * Math.PI) / 180), sin = Math.sin((hue * Math.PI) / 180), grey = [0.213, 0.715, 0.072];
    const turned = [
        [0.213 + cos * 0.787 - sin * 0.213, 0.715 - cos * 0.715 - sin * 0.715, 0.072 - cos * 0.072 + sin * 0.928],
        [0.213 - cos * 0.213 + sin * 0.143, 0.715 + cos * 0.285 + sin * 0.14, 0.072 - cos * 0.072 - sin * 0.283],
        [0.213 - cos * 0.213 - sin * 0.787, 0.715 - cos * 0.715 + sin * 0.715, 0.072 + cos * 0.928 + sin * 0.072],
    ];
    const rich = grey.map((_, r) => grey.map((share, c) => share * (1 - colour) + (r === c ? colour : 0)));
    const both = rich.map((row) => [0, 1, 2].map((c) => light * row.reduce((sum, value, k) => sum + value * turned[k][c], 0)));
    return new Float32Array([0, 1, 2].flatMap((c) => both.map((row) => row[c]))); // columns first
}

/**
 * sheet: { image, rig }. frame: of motion.js. scale: px on the target per px of the painting.
 * -> { canvas, side, floor } the picture (its upper left square of that side) and how far down in it the feet stand, in the middle; null without WebGL
 */
export function drawRig(sheet, frame, scale, tint) {
    const tool = drawer();
    if (!tool) return null;
    const { gl, canvas, uniform } = tool, { rig } = sheet, { texture, parts } = loadNets(tool, sheet), [left, top, right, bottom] = rig.box;
    const side = Math.ceil(Math.max(right - left, bottom - top) * scale * ROOM), pose = poseOf(rig, frame);
    if (canvas.height < side) canvas.width = canvas.height = side; // a new canvas is lower than it is wide
    gl.viewport(0, canvas.height - side, side, side);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const zoom = (2 * scale) / side, foot = 0.14; // the feet stand this far above the lower edge
    gl.uniform4f(uniform.u_view, zoom, -zoom, -((left + right) / 2) * zoom, -1 + 2 * foot + bottom * zoom);
    gl.uniformMatrix3fv(uniform.u_tint, false, tint);

    const paint = (name, place, { light = LIT, shut = 2 } = {}) => {
        const part = parts[name];
        part.points.forEach((point, i) => { const [x, y] = place(point, i, part); part.values[i * 2] = x; part.values[i * 2 + 1] = y; });
        gl.uniform3fv(uniform.u_light, light);
        gl.uniform1f(uniform.u_shut, shut);
        gl.uniform4fv(uniform.u_lid, part.lid);
        gl.bindBuffer(gl.ARRAY_BUFFER, part.uv);
        gl.vertexAttribPointer(tool.uv, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, part.at);
        gl.bufferData(gl.ARRAY_BUFFER, part.values, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(tool.at, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, part.order);
        gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_SHORT, 0);
    };
    const onHead = (dx = 0, dy = 0) => ([x, y], i, part) => moved(pose.head, [x + dx + pose.face[0] * part.depth[i], y + dy + pose.face[1] * part.depth[i]]);
    const headBone = 1 + rig.legs + rig.joints.neck.length - 1;
    const onBody = ([x, y], i, part) => {
        const follow = part.follow[i], k = part.depth[i] ? follow.findIndex((bone, at) => at % 2 === 0 && bone === headBone) : -1, deep = k < 0 ? 0 : part.depth[i] * follow[k + 1];
        return follows([x + pose.face[0] * deep, y + pose.face[1] * deep], follow, pose.body);
    };
    const [ex, ey] = frame.gaze.eye, [rx, ry] = rig.eye.size, dx = ex * EYE.x * rx, dy = ey * EYE.y * ry;

    paint('wing', (point) => moved(pose.farWing, point), { light: FAR });
    if (pose.farArm) paint('arm', (point, i, part) => follows(point, part.follow[i], pose.farArm), { light: FAR });
    paint('ball', onHead());
    paint('iris', onHead(dx, dy));
    paint('body', onBody);
    if (frame.lid > 0.02) paint('lid', onHead(), { shut: frame.lid });
    if (frame.lid > 0.5 && parts.farLid) paint('farLid', onHead());
    paint('wing', (point) => moved(pose.wing, point));
    paint('arm', (point, i, part) => follows(point, part.follow[i], pose.arm));
    return { canvas, side, floor: side * (1 - foot) };
}
