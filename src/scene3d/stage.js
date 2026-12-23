// A small 3D stage on a canvas: flat surfaces that a picture is draped over, and upright picture sheets
// (billboards) that stand on real places in the world. Nearer things cover farther ones.
// This file is the only one that talks to WebGL; scenes use the stage through what createStage returns, so
// another renderer can take its place here without a scene noticing.
import { project } from './maths.js';

const SURFACE_VERTEX = `
attribute vec3 a_position;
uniform mat4 u_matrix, u_projector;
varying vec4 v_seen;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_seen = u_projector * vec4(a_position, 1.0); }`;

// The picture is thrown onto the surface from where the resting camera stands, like a slide projector:
// The light on a picture. u_light = red, green, blue, and how much of the picture's own colour is lost in it, as in the night.
const LIT = `
uniform vec4 u_light;
vec3 lit(vec4 color, vec3 seen) { return min(mix(seen, vec3(dot(seen, vec3(0.3, 0.59, 0.11))), u_light.a) * u_light.rgb, color.a); }`;

// u_sheet = (width, height, floor, lineY) of the draped picture (maths.js, drape).
const SURFACE_FRAGMENT = `
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_sheet;
uniform float u_fade;
${LIT}
varying vec4 v_seen;
void main() {
    vec2 at = v_seen.xy / v_seen.w;
    // beside and above the picture it goes on as its own mirror image: a wide screen sees farther than the picture reaches
    float down = abs(u_sheet.z - (at.y - u_sheet.w) / u_sheet.y);
    float across = 1.0 - abs(mod(0.5 + at.x / u_sheet.x, 2.0) - 1.0);
    // the picture runs out softly at its lower edge, from u_fade on
    vec4 color = texture2D(u_picture, vec2(across, down)) * (1.0 - smoothstep(u_fade, u_fade + 0.2, down));
    gl_FragColor = vec4(lit(color, color.rgb), color.a);
}`;

const SHEET_VERTEX = `
attribute vec2 a_corner;
uniform mat4 u_matrix;
uniform vec3 u_at, u_right;
uniform vec3 u_size; // width, height, share of the height that hangs below the feet
varying vec2 v_uv;
void main() {
    vec3 place = u_at + u_right * a_corner.x * u_size.x + vec3(0.0, 1.0, 0.0) * (a_corner.y - u_size.z) * u_size.y;
    gl_Position = u_matrix * vec4(place, 1.0);
    v_uv = vec2(a_corner.x + 0.5, 1.0 - a_corner.y);
}`;

const SHEET_FRAGMENT = `
precision mediump float;
uniform sampler2D u_picture;
uniform vec4 u_haze; // colour of the air and how much of it lies over the picture
uniform float u_glow; // 1: the picture is light and only makes brighter what lies behind it
${LIT}
varying vec2 v_uv;
void main() {
    vec4 color = texture2D(u_picture, v_uv);
    if (color.a < 0.02) discard;
    gl_FragColor = vec4(lit(color, mix(color.rgb, u_haze.rgb * color.a, u_haze.a)), color.a * (1.0 - u_glow));
}`;

const PANEL_VERTEX = `
attribute vec3 a_position;
attribute vec2 a_uv;
uniform mat4 u_matrix;
varying vec2 v_uv;
void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_uv = a_uv; }`;

// A panel has hard edges: what is clearly see-through is left out, so it can hide what lies behind it and holes stay holes.
const PANEL_FRAGMENT = `
precision mediump float;
uniform sampler2D u_picture;
${LIT}
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); if (color.a < 0.5) discard; gl_FragColor = vec4(lit(color, color.rgb), color.a); }`;

const PLAIN = [1, 1, 1, 0], lightFrom = ([r, g, b, faded = 0]) => [r, g, b, faded];

function program(gl, vertex, fragment) {
    const made = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made));
    // asked for once: the answer makes the graphics card and the page wait for each other
    const places = new Map();
    const kept = (name, ask) => { if (!places.has(name)) places.set(name, ask()); return places.get(name); };
    return { made, uniform: (name) => kept(name, () => gl.getUniformLocation(made, name)), attribute: (name) => kept(name, () => gl.getAttribLocation(made, name)) };
}

/**
 * -> the stage, or null where WebGL is missing.
 *   look(view)                       the camera (maths.js, camera)
 *   light([r, g, b, faded])          the light that lies on everything; [1, 1, 1] shows the pictures as they are painted;
 *                                    faded: 0 (unless given) to 1, how much of their colour is lost in it
 *   surface(key, corners, picture, projector)   a flat four-cornered piece of the world; projector = { view, sheet, fade }:
 *                                    fade: how far down the picture it begins to run out (0.8 unless given; 1: not at all)
 *   panel(key, corners, picture, [u0, v0, u1, v1])   a flat piece with its own picture (or the given part of it) on it;
 *                                    see-through parts of the picture are holes
 *   sheet(key, { at, width, height, below, picture, onTop, haze })   an upright picture with its feet at `at`;
 *                                    below: share of its height under the feet; onTop: the ground never covers it;
 *                                    haze: [r, g, b, amount] from 0 to 1 – far things fade into the air;
 *                                    glow: 1 for something that shines (a sun, a spark);
 *                                    light: its own light instead of the one that lies on everything
 *   repaint(key)                     the picture of a sheet has changed (a live canvas)
 *   dispose()
 *   draw(bare)                       bare: only the sheets marked `always` and nothing else (the place is something else,
 *                                    e.g. a camera picture behind the canvas)
 */
export function createStage(canvas) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return null;
    const surfaceProgram = program(gl, SURFACE_VERTEX, SURFACE_FRAGMENT), panelProgram = program(gl, PANEL_VERTEX, PANEL_FRAGMENT), sheetProgram = program(gl, SHEET_VERTEX, SHEET_FRAGMENT);
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, 0, 0.5, 0, -0.5, 1, 0.5, 1]), gl.STATIC_DRAW);
    const surfaces = new Map(), panels = new Map(), sheets = new Map(), textures = new Map();
    const textureOf = (picture) => textures.get(picture) ?? textures.set(picture, texture(picture)).get(picture); // one per picture, however many panels and surfaces show it
    let view = null, light = PLAIN;

    function texture(picture) {
        const made = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, made);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
        // pictures of any size: no smaller copies, edges held
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return made;
    }

    function drawSurfaces() {
        gl.useProgram(surfaceProgram.made);
        gl.uniformMatrix4fv(surfaceProgram.uniform('u_matrix'), false, view.matrix);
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
        gl.uniform4f(panelProgram.uniform('u_light'), ...light);
        gl.depthMask(true);
        gl.enable(gl.DEPTH_TEST);
        const position = panelProgram.attribute('a_position'), uv = panelProgram.attribute('a_uv');
        for (const one of panels.values()) {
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
        // upright sheets turn towards the camera around their own foot
        const flat = Math.hypot(view.right[0], view.right[2]);
        gl.uniform3f(sheetProgram.uniform('u_right'), view.right[0] / flat, 0, view.right[2] / flat);
        gl.bindBuffer(gl.ARRAY_BUFFER, corners);
        const corner = sheetProgram.attribute('a_corner');
        gl.enableVertexAttribArray(corner);
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
        gl.depthMask(false); // see-through edges: drawn far to near instead of written into the depth
        const order = [...sheets.values()].filter((one) => !bare || one.always).sort((a, b) => project(view, b.at).depth - project(view, a.at).depth);
        for (const one of order) {
            if (one.onTop) gl.disable(gl.DEPTH_TEST); else gl.enable(gl.DEPTH_TEST);
            gl.uniform3f(sheetProgram.uniform('u_at'), ...one.at);
            gl.uniform3f(sheetProgram.uniform('u_size'), one.width, one.height, one.below);
            gl.uniform4f(sheetProgram.uniform('u_haze'), ...one.haze);
            gl.uniform1f(sheetProgram.uniform('u_glow'), one.glow);
            gl.uniform4f(sheetProgram.uniform('u_light'), ...(one.glow ? PLAIN : one.light ?? light));
            gl.bindTexture(gl.TEXTURE_2D, one.texture);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.depthMask(true);
    }

    return {
        look(next) { view = next; },
        light(colour) { light = lightFrom(colour); },
        surface(key, points, picture, projector) {
            const buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            // as a strip: near left, near right, far left, far right
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points.flat()), gl.STATIC_DRAW);
            surfaces.set(key, { buffer, texture: textureOf(picture), projector });
        },
        panel(key, points, picture, [u0, v0, u1, v1] = [0, 0, 1, 1]) {
            // as a strip: lower left, lower right, upper left, upper right
            const uvs = [[u0, v1], [u1, v1], [u0, v0], [u1, v0]];
            const buffer = panels.get(key)?.buffer ?? gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points.flatMap((point, i) => [...point, ...uvs[i]])), gl.STATIC_DRAW);
            panels.set(key, { buffer, texture: textureOf(picture) });
        },
        sheet(key, { at, width, height, below = 0, picture, onTop = false, always = false, haze = [0, 0, 0, 0], glow = 0, light: own = null }) {
            const known = sheets.get(key);
            const made = known?.picture === picture ? known.texture : texture(picture);
            if (known && known.texture !== made) gl.deleteTexture(known.texture);
            sheets.set(key, { at, width, height, below, picture, onTop, always, haze, glow, light: own && lightFrom(own), texture: made });
        },
        repaint(key) {
            const one = sheets.get(key);
            if (!one) return;
            gl.bindTexture(gl.TEXTURE_2D, one.texture);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, one.picture);
        },
        draw(bare = false) {
            if (!view) return;
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            if (!bare) { drawPanels(); drawSurfaces(); } // panels are solid; a surface may run out softly over them
            drawSheets(bare);
        },
        dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
}
