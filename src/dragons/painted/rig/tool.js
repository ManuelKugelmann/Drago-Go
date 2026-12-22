// The one hidden WebGL canvas on which all painted dragons are drawn, one after the other; the caller copies the picture.
const ROOM = 1.7; // the picture is this many times as large as the dragon: room for raised arms and wings
export const FOOT = 0.14; // the feet stand this far above the lower edge, share of the side

const VERTEX = `
attribute vec2 a_at, a_uv;
uniform vec4 u_view;
varying vec2 v_uv;
void main() { gl_Position = vec4(a_at * u_view.xy + u_view.zw, 0.0, 1.0); v_uv = a_uv; }`;
// u_tint: turns the colours of this one dragon. u_show: how solid it is. u_shut: how far the lid is down (over 1: no lid), u_lid: where it lies in the sheet
const FRAGMENT = `
precision mediump float;
uniform sampler2D u_picture;
uniform mat3 u_tint;
uniform float u_shut;
uniform vec3 u_light;
uniform vec4 u_lid;
uniform float u_show;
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
    gl_FragColor = vec4(clamp(tinted, 0.0, color.a), color.a) * u_show;
}`;

let shared = null, unable = false; // unable: no WebGL on this phone, the whole picture is shown instead
export function drawer() {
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
    const uniform = Object.fromEntries(['u_view', 'u_tint', 'u_light', 'u_shut', 'u_lid', 'u_show'].map((name) => [name, gl.getUniformLocation(program, name)]));
    shared = { canvas, gl, at, uv, uniform, nets: new WeakMap() };
    return shared;
}

/** A texture of a picture, sharp at small sizes too. */
export function textureOf(gl, image) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
}

/** Empties a square of that side for the next picture; room: px that must fit into it. -> its side */
export function clean({ gl, canvas }, room) {
    const side = Math.ceil(room * ROOM);
    if (canvas.height < side) canvas.width = canvas.height = side; // a new canvas is lower than it is wide
    gl.viewport(0, canvas.height - side, side, side);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return side;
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
