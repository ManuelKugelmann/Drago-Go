// Paints a dragon of skin.js and skeleton.js onto any 2D canvas, from any side. The points are bent on the graphics card.
// First the coloured body with its depth, then the ink: lines where the depth jumps, so the outline is right from every side.
import { skeletonOf } from './skeleton.js';
import { skinOf } from './skin.js';

const REACH = 2.6; // the picture's side, in heights of the dragon: room for wings and tail
const FLOOR = 0.78; // where the ground lies in it, from the top

const BODY_VERTEX = (count) => `#version 300 es
in vec3 a_place; in vec2 a_uv; in vec4 a_bones, a_weights;
uniform mat4 u_bones[${count}], u_view;
out vec2 v_uv;
void main() {
    vec4 place = vec4(0.0);
    for (int i = 0; i < 4; i++) place += u_bones[int(a_bones[i])] * vec4(a_place, 1.0) * a_weights[i];
    gl_Position = u_view * place;
    v_uv = a_uv;
}`;
const BODY_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D u_skin;
in vec2 v_uv;
out vec4 colour;
void main() { vec4 skin = texture(u_skin, v_uv); if (skin.a < 0.3) discard; colour = vec4(skin.rgb / skin.a, 1.0 - 0.8 * gl_FragCoord.z); }`;
const INK_VERTEX = `#version 300 es
in vec2 a_place;
out vec2 v_uv;
void main() { gl_Position = vec4(a_place, 0.0, 1.0); v_uv = a_place * 0.5 + 0.5; }`;
const INK_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D u_body;
uniform float u_width; // of the line, as a share of the picture
in vec2 v_uv;
out vec4 colour;
void main() {
    vec4 body = texture(u_body, v_uv);
    float jump = 0.0;
    for (int i = 0; i < 12; i++) { float turn = float(i) * 0.5236; jump = max(jump, texture(u_body, v_uv + vec2(cos(turn), sin(turn)) * u_width).a - body.a); }
    float ink = smoothstep(0.03, 0.06, jump), cover = max(step(0.1, body.a), ink);
    colour = vec4(mix(body.rgb, vec3(0.2, 0.12, 0.09), ink) * cover, cover);
}`;

function programOf(gl, vertex, fragment, names) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    names.forEach((name, i) => gl.bindAttribLocation(program, i, name));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'program not linked');
    const places = new Map();
    return { program, at: (name) => places.get(name) ?? (places.set(name, gl.getUniformLocation(program, name)), places.get(name)) };
}

let shared = null;
function tool() {
    if (shared) return shared;
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const ink = programOf(gl, INK_VERTEX, INK_FRAGMENT, ['a_place']), whole = gl.createVertexArray(), body = gl.createTexture(), depth = gl.createRenderbuffer(), frame = gl.createFramebuffer();
    gl.bindVertexArray(whole);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    let side = 0;
    const grow = (wanted) => {
        if (wanted <= side) return side;
        side = canvas.width = canvas.height = Math.ceil(wanted / 64) * 64;
        gl.bindTexture(gl.TEXTURE_2D, body);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, side, side, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, side, side);
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, body, 0);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
        return side;
    };
    shared = { canvas, gl, ink, whole, body, frame, grow };
    return shared;
}

/**
 * image: the skin. rig: one stage of data/puppets/<species>-skin.json. light: fewer points (skin.js).
 * -> draw(ctx, seconds, how, { x, ground, height, turn, tip }) : its paws on the line `ground`, its middle at x, `height` px tall;
 *    turn: radians, 0 = seen from its left side, plus = it faces us; tip: how far we look down on it. -> its speed in px a second.
 *    null where the graphics card cannot do it.
 */
export function createDragon(image, rig, stage, { light = false } = {}) {
    const shop = tool();
    if (!shop) return null;
    const { gl, canvas } = shop, skin = skinOf(rig, { light });
    const paint = programOf(gl, BODY_VERTEX(skin.count), BODY_FRAGMENT, ['a_place', 'a_uv', 'a_bones', 'a_weights']), net = gl.createVertexArray(), texture = gl.createTexture(), matrices = new Float32Array(skin.count * 16);
    gl.bindVertexArray(net);
    for (const [i, [values, size, type]] of [[skin.positions, 3, gl.FLOAT], [skin.uvs, 2, gl.FLOAT], [skin.bones, 4, gl.UNSIGNED_BYTE], [skin.weights, 4, gl.FLOAT]].entries()) {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, type, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, skin.indices, gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); // so the empty ground of the sheet does not bleed into small dragons
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    return function draw(ctx, seconds, how, { x, ground, height, turn = 0, tip = 0.2 }) {
        const { speed } = skeletonOf(rig, stage, seconds, how, matrices), side = Math.ceil(height * REACH), full = shop.grow(side), zoom = 2 / REACH, down = 2 * FLOOR - 1;
        const c = Math.cos(turn), s = Math.sin(turn), cp = Math.cos(tip), sp = Math.sin(tip);
        gl.bindVertexArray(net);
        gl.bindFramebuffer(gl.FRAMEBUFFER, shop.frame);
        gl.viewport(0, 0, side, side);
        gl.enable(gl.DEPTH_TEST);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(paint.program);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniformMatrix4fv(paint.at('u_bones'), false, matrices);
        // turned around its height, then tipped towards us; depth runs from -1 near to 1 far
        gl.uniformMatrix4fv(paint.at('u_view'), false, [c * zoom, s * sp * zoom, -s * cp * 0.5, 0, 0, cp * zoom, -sp * 0.5, 0, -s * zoom, c * -sp * zoom, -c * cp * 0.5, 0, 0, -down, 0, 1]);
        gl.drawElements(gl.TRIANGLES, skin.indices.length, gl.UNSIGNED_SHORT, 0);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, full, full);
        gl.disable(gl.DEPTH_TEST);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(shop.ink.program);
        gl.bindTexture(gl.TEXTURE_2D, shop.body);
        gl.uniform1f(shop.ink.at('u_width'), Math.max(0.8, height / 230) / full);
        gl.bindVertexArray(shop.whole);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        ctx.drawImage(canvas, 0, full - side, side, side, x - side / 2, ground - side * FLOOR, side, side);
        return speed * height;
    };
}
