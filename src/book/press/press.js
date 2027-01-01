// The press of the dragon book: it prints a picture as an old book has it, engraved lines and flat washes laid under them by hand. It works at the size the picture is shown, so that every stroke
// is as wide as the next one. One hidden WebGL canvas for all; where there is none, the pictures stay as they are painted.
import { BLUR, PRINT, SHEET } from './shaders.js';
import { INK, PAPER, rangeOf } from './tones.js';

const SMALL = 24, PEN = 0.62, LOOKS = 30; // points of the copy a picture is asked with how dark and how bright it is; px, how fine the pen is; ms between two looks whether the press is ready
const ENDLESS = [-1e5, -1e5, 1e5, 1e5];
let press = null, coming = null; // the press; that it is being got ready

function build(gl, kind, text) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    return shader;
}

function programOf(gl, fragment) {
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, SHEET], [gl.FRAGMENT_SHADER, fragment]]) gl.attachShader(program, build(gl, kind, text));
    gl.bindAttribLocation(program, 0, 'corner');
    gl.linkProgram(program);
    const places = new Map(), place = (name) => places.get(name) ?? places.set(name, gl.getUniformLocation(program, name)).get(name);
    return { program, set(name, ...values) { gl[`uniform${values.length}f`](place(name), ...values); }, sampler(name, unit) { gl.uniform1i(place(name), unit); } };
}

/** Whether the graphics chip could build it, without the page waiting for it: that takes up to a second. */
async function built(made) {
    if (!made) return false;
    const { gl, asks } = made, programs = [made.blur.program, made.print.program];
    while (asks && !gl.isContextLost() && programs.some((one) => !gl.getProgramParameter(one, asks.COMPLETION_STATUS_KHR))) await new Promise((go) => { setTimeout(go, LOOKS); });
    if (gl.isContextLost()) return false;
    const works = programs.every((one) => gl.getProgramParameter(one, gl.LINK_STATUS));
    if (!works) console.warn('the press', ...programs.map((one) => gl.getProgramInfoLog(one)));
    return works;
}

function setUp() {
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, depth: false });
    if (!gl) return null;
    const fine = Boolean(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float')); // eight bits show steps in a calm sky
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const texture = (unit, smaller) => {
        const one = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, one);
        for (const [name, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, smaller]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
        return one;
    };
    const art = texture(0, gl.LINEAR_MIPMAP_LINEAR), sheets = [1, 2].map((unit) => { const one = texture(unit, gl.NEAREST), frame = gl.createFramebuffer(); return { one, frame, unit }; });
    let size = '';
    const room = (width, height) => {
        if (size === `${width}x${height}`) return;
        size = `${width}x${height}`;
        for (const { one, frame, unit } of sheets) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.texImage2D(gl.TEXTURE_2D, 0, fine ? gl.RGBA16F : gl.RGBA8, width, height, 0, gl.RGBA, fine ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
            gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, one, 0);
        }
    };
    const asks = gl.getExtension('KHR_parallel_shader_compile'), blur = programOf(gl, BLUR), print = programOf(gl, PRINT); // asked for before they are linked: only then can Chrome tell without waiting
    return { canvas, gl, asks, art, sheets, room, blur, print };
}

const drop = (made) => made?.gl.getExtension('WEBGL_lose_context')?.loseContext();

/** Gets the press ready the first time. Whoever prints waits for it. */
export function pressReady() {
    if (coming) return coming;
    const made = setUp(), mine = coming = built(made).then((works) => { if (works && coming === mine) press = made; else drop(made); });
    return mine;
}

/** How dark and how bright a picture is, to be kept for one that is printed again and again. */
export function toneOfPicture(picture) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = canvas.height = SMALL;
    ctx.drawImage(picture, 0, 0, SMALL, SMALL);
    return rangeOf(ctx.getImageData(0, 0, SMALL, SMALL).data);
}

/**
 * Prints `picture` onto `canvas`, which has its size already (points of the screen).
 * px: so many of its points are one px; range: of toneOfPicture; engraved: 0 .. 1, how much of the shade is cut into strokes; whole: a painting that fills its room; wash: how strong the colours are; far: 0 .. 1, how far it sinks into the paper.
 * frame, runs: [left, top, right, lower edge] of the room it may fill, px, and how broad the edge is in which it runs out into the bare paper (tones.js).
 * shade: only its shape, in strokes of ink with nothing between them.
 * -> whether it did; if not, the canvas has the picture as it was.
 */
export function printOn(canvas, picture, { px, range = toneOfPicture(picture), engraved = 1, whole = false, wash = 0.94, shade = false, far = 0, frame = ENDLESS, runs = 1 }) {
    const { width, height } = canvas, ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'copy';
    if (!press || press.gl.isContextLost()) { ctx.drawImage(picture, 0, 0, width, height); return false; }
    const { gl, sheets: [across, down], blur, print } = press;
    if (press.canvas.width !== width || press.canvas.height !== height) Object.assign(press.canvas, { width, height });
    press.room(width, height);
    gl.viewport(0, 0, width, height);
    gl.activeTexture(gl.TEXTURE0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(blur.program);
    blur.set('up', 1); blur.set('fine', PEN * px); blur.set('paper', ...PAPER);
    for (const [to, from, first, way] of [[across, 0, 1, [1 / width, 0]], [down, across.unit, 0, [0, 1 / height]]]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, to.frame);
        blur.sampler('art', from); blur.set('first', first); blur.set('way', ...way);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(print.program);
    print.sampler('art', 0); print.sampler('lines', down.unit);
    print.set('size', width, height); print.set('range', ...range); print.set('paper', ...PAPER); print.set('ink', ...INK);
    print.set('up', -1); print.set('px', px); print.set('fine', PEN * px); print.set('engraved', engraved); print.set('whole', whole ? 1 : 0); print.set('wash', wash); print.set('shade', shade ? 1 : 0); print.set('far', far); print.set('frame', ...frame); print.set('runs', runs);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ctx.drawImage(press.canvas, 0, 0);
    return true;
}

/** Somebody not known yet: only a shade, in strokes. */
export function shadeOn(canvas, picture, px) {
    [canvas.width, canvas.height] = [picture.width, picture.height];
    if (printOn(canvas, picture, { px, range: [0, 1], shade: true })) return;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/** The book is shut: the graphics chip gets its room back. */
export function closePress() {
    drop(press);
    press = coming = null;
}
