// Draws "Funkenfluss" with plain WebGL: one rectangle for the valley – bright where the sparks have been, without light and
// colour beyond the line (the void) – and one call for all sparks and patches of the void together. Each spark is a point with a picture from the sheet of
// sprites.js. "add": 1 lets a spark shine into what is behind it, 0 lays it over what is behind it.
import { ACROSS } from './sprites.js';
import { COLUMNS } from './flow.js';

export const FLOATS = 8; // per spark: x, y, size, turn, alpha, add, cell, tint
export const TINTS = 8;
export const EVENING = [0.6, 0.62, 0.86, 0]; // the light of the valley that is drawn in code: blue in the distance

const VALLEY_VERTEX = `
attribute vec2 corner; varying vec2 at; uniform vec2 size;
void main() { at = vec2(corner.x, 1.0 - corner.y) * size; gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0); }`;
const VALLEY_FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 at;
uniform sampler2D valley, line; uniform vec2 size, sun, lanes; uniform vec3 tint, hour; uniform float time, lowY, topY, bright, power, faded;
void main() {
    vec3 color = texture2D(valley, at / size).rgb;
    // the line jumps between two lanes: there the light creeps along the grass instead of ending at a ruler's edge
    float sway = sin(at.y * 0.055) * 5.0 + sin(at.y * 0.021 + 1.0) * 7.0 + (color.g - 0.5) * 40.0;
    vec2 here = vec2(0.0); // how far the line is, how much ember meets there
    float before = 0.0, after = 0.0; // the line a little to the left and to the right
    for (int i = -2; i <= 2; i++) {
        vec2 one = texture2D(line, vec2((at.x - lanes.x + sway + float(i) * 11.0) / lanes.y, 0.5)).ra;
        here += one / 5.0;
        if (i == -2) before = one.x;
        if (i == 2) after = one.x;
    }
    float edge = mix(lowY, topY, here.x) - bright * (size.y + 80.0)
        + sin(at.x * 0.045 + time * 0.9) * 4.0 + sin(at.x * 0.13 - time * 1.4) * 2.5 + (color.g - 0.5) * 26.0;
    // no edge: the void thins out into the light, as far to the side where the line jumps as up and down where it lies flat
    float steep = (after - before) * (topY - lowY) / 44.0;
    float off = (at.y - edge) / sqrt(1.0 + steep * steep);
    float lit = smoothstep(-34.0, 26.0, off);
    float grey = dot(color, vec3(0.32, 0.5, 0.18));
    // The void takes light and colour out of the land: a dull violet with a sickly green left in it, darker the deeper one looks into it,
    // and slowly moving. By evening and night it is darker too, so that the lit land stays the lighter one.
    float deep = smoothstep(0.0, 260.0, edge - at.y);
    float drift = 0.5 + 0.5 * sin(at.x * 0.017 + time * 0.13) * sin(at.y * 0.021 - time * 0.09);
    vec3 dull = (mix(vec3(grey), color, 0.1) * mix(vec3(0.46, 0.47, 0.50), vec3(0.34, 0.27, 0.46), 0.35 + 0.65 * deep) + vec3(0.03, 0.03, 0.055))
        * (1.0 - 0.22 * deep - 0.08 * drift) * (1.0 - 0.6 * faded);
    vec2 to = at - sun; float far = length(to);
    float warm = exp(-far * far / 48000.0);
    // the light of the hour in the distance, golden round the sun; full light once the star shines
    vec3 dusk = mix(hour, vec3(1.10, 1.0, 0.86), warm);
    vec3 shine = mix(color, vec3(grey), faded * (1.0 - warm)) * mix(dusk, vec3(1.06, 1.03, 0.98), bright) + tint * 0.07 * warm;
    vec3 mixed = mix(dull, shine, lit);
    // the seam glows where the sparks meet the void
    float seam = off / 17.0;
    mixed += (tint * 0.7 + 0.3) * exp(-seam * seam) * (0.07 + 0.42 * min(1.0, here.y * 1.6)) * (1.0 - bright);
    // the little magic sun: a round light, a ring of soft rays
    float angle = atan(to.y, to.x);
    float rays = 0.5 + 0.5 * sin(angle * 9.0 + time * 0.7) * sin(angle * 5.0 - time * 0.45);
    float pulse = 1.0 + 0.05 * sin(time * 2.1);
    float disc = smoothstep(19.0, 15.5, far / pulse);
    float halo = exp(-max(0.0, far - 14.0) / (9.0 + 5.0 * power + 9.0 * rays));
    mixed += (vec3(1.0, 0.74, 0.34) * 0.7 + tint * 0.2) * halo * (0.75 + 0.25 * power);
    mixed = mix(mixed, mix(vec3(1.0, 0.97, 0.84), vec3(1.0, 0.86, 0.5), smoothstep(6.0, 19.0, far)), disc);
    gl_FragColor = vec4(mixed, 1.0);
}`;
const SPARK_VERTEX = `
attribute vec4 place, look; uniform vec2 size; uniform float ratio, largest, left; uniform vec3 tints[${TINTS}];
varying vec4 color; varying vec2 cell; varying vec2 turn; varying float strong;
void main() {
    strong = look.x;
    gl_Position = vec4((place.x + left) / size.x * 2.0 - 1.0, 1.0 - place.y / size.y * 2.0, 0.0, 1.0);
    gl_PointSize = min(largest, place.z * ratio);
    color = vec4(tints[int(look.w + 0.5)] * look.x, look.x * (1.0 - look.y));
    cell = vec2(mod(look.z, ${ACROSS}.0), floor(look.z / ${ACROSS}.0 + 0.01));
    turn = vec2(cos(place.w), sin(place.w));
}`;
const SPARK_FRAGMENT = `
precision mediump float;
varying vec4 color; varying vec2 cell; varying vec2 turn; varying float strong; uniform sampler2D sheet;
void main() {
    vec2 p = gl_PointCoord - 0.5;
    p = vec2(p.x * turn.x + p.y * turn.y, p.y * turn.x - p.x * turn.y);
    if (max(abs(p.x), abs(p.y)) > 0.49) discard;
    vec4 light = texture2D(sheet, (cell + p + 0.5) / ${ACROSS}.0);
    // what is painted warm on the sheet (more red than blue) is the heart of a spark: it keeps its warmth in every colour
    float warm = clamp((light.r - light.b) * 4.0 / max(light.a, 0.05), 0.0, 1.0);
    gl_FragColor = vec4(light.rgb * mix(color.rgb, vec3(strong), warm), light.a * color.a);
}`;

function program(gl, vertex, fragment) {
    const made = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made) || 'shader');
    const places = {};
    for (let i = 0; i < gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS); i++) {
        const name = gl.getActiveUniform(made, i).name.replace('[0]', '');
        places[name] = gl.getUniformLocation(made, name);
    }
    return { made, places, attribute: (name) => gl.getAttribLocation(made, name) };
}

/**
 * -> { resize(layout, ratio, valley, hour), draw(scene, flow), free() }, or null when the browser gives no WebGL. valley: its picture, or null for the one it has.
 * createPlainPainter (flat.js) takes the same.
 * hour: [r, g, b, faded], what the valley is multiplied with far from the sun and how much colour it loses (EVENING for the drawn valley).
 * sheet: canvas of sprites.js. tints: colours 0..1, three numbers each. most: sparks there will ever be.
 */
export function createPainter(canvas, sheet, tints, most) {
    const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false });
    if (!gl) return null;
    const ground = program(gl, VALLEY_VERTEX, VALLEY_FRAGMENT), spark = program(gl, SPARK_VERTEX, SPARK_FRAGMENT);
    const texture = (unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
        for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    };
    [0, 1, 2].forEach(texture); // valley, line, sprites
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

    const corners = gl.createBuffer(), points = gl.createBuffer(), line = new Uint8Array(COLUMNS * 2);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.bufferData(gl.ARRAY_BUFFER, most * FLOATS * 4, gl.DYNAMIC_DRAW);
    const corner = ground.attribute('corner'), place = spark.attribute('place'), look = spark.attribute('look');
    const parts = []; // the first 128, 256 … sparks as arrays made once, so nothing new is made for a picture
    const partOf = (sparks, count) => { const at = Math.ceil(count / 128); return (parts[at] ??= sparks.subarray(0, Math.min(most, at * 128) * FLOATS)); };
    const largest = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];

    return {
        holds: true, // the valley lies on the graphics card after resize(): its canvas may be given back
        resize(layout, ratio, valley, [red, green, blue, faded = 0] = EVENING) {
            const { width, across, left, height, sunX, sunY, lowY, topY } = layout;
            canvas.width = Math.round(across * ratio);
            canvas.height = Math.round(height * ratio);
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.activeTexture(gl.TEXTURE0);
            if (valley) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, valley);
            gl.useProgram(ground.made);
            gl.uniform1i(ground.places.valley, 0);
            gl.uniform1i(ground.places.line, 1);
            gl.uniform2f(ground.places.size, across, height);
            gl.uniform2f(ground.places.lanes, left, width);
            gl.uniform2f(ground.places.sun, left + sunX, sunY);
            gl.uniform1f(ground.places.lowY, lowY);
            gl.uniform1f(ground.places.topY, topY);
            gl.uniform3f(ground.places.tint, tints[0], tints[1], tints[2]);
            gl.uniform3f(ground.places.hour, red, green, blue);
            gl.uniform1f(ground.places.faded, faded);
            gl.useProgram(spark.made);
            gl.uniform1i(spark.places.sheet, 2);
            gl.uniform2f(spark.places.size, across, height);
            gl.uniform1f(spark.places.left, left);
            gl.uniform1f(spark.places.ratio, ratio);
            gl.uniform1f(spark.places.largest, largest);
            gl.uniform3fv(spark.places.tints, tints);
        },
        /** scene: of scene.js, always the same one. */
        draw({ sparks, count, time, bright, power }, flow) {
            for (let i = 0; i < COLUMNS; i++) {
                line[i * 2] = flow.line[i] * 255;
                line[i * 2 + 1] = Math.min(1, flow.heat[i] * 0.4) * 255;
            }
            gl.disable(gl.BLEND);
            gl.useProgram(ground.made);
            gl.activeTexture(gl.TEXTURE1);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, COLUMNS, 1, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, line);
            gl.uniform1f(ground.places.time, time);
            gl.uniform1f(ground.places.bright, bright);
            gl.uniform1f(ground.places.power, power);
            gl.bindBuffer(gl.ARRAY_BUFFER, corners);
            gl.enableVertexAttribArray(corner);
            gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            if (!count) return;
            gl.enable(gl.BLEND);
            gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
            gl.useProgram(spark.made);
            gl.bindBuffer(gl.ARRAY_BUFFER, points);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, partOf(sparks, count));
            gl.enableVertexAttribArray(place);
            gl.enableVertexAttribArray(look);
            gl.vertexAttribPointer(place, 4, gl.FLOAT, false, FLOATS * 4, 0);
            gl.vertexAttribPointer(look, 4, gl.FLOAT, false, FLOATS * 4, 16);
            gl.drawArrays(gl.POINTS, 0, count);
        },
        /** Gives the graphics memory back at once; the map needs it again. */
        free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
}
