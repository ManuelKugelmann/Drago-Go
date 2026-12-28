// The ground as a real surface on the graphics card: a band of pieces (bandOf in course.js), painted with the pictures of
// ground.js. Edges are smooth at every distance, and one picture of it takes one copy instead of hundreds of rows.
// A device that cannot do it gets the rows (drawGround in course.js).
import { FLOATS, HAZE, MELT, NEAREST, PIECES, SHADE, bandOf, hide } from './course.js';

const LOWER = 6, GROWS = 32; // css px: where the picture of the ground begins under the horizon at first, and by how much it grows when a hill rises above that

const VERTEX = `#version 300 es
in vec2 a_place;
in vec3 a_ground;
uniform vec3 u_screen;
out highp vec3 v_ground;
void main() { gl_Position = vec4((a_place.x / u_screen.x * 2.0 - 1.0) * a_ground.z, (1.0 - (a_place.y - u_screen.z) / u_screen.y * 2.0) * a_ground.z, 0.0, a_ground.z); v_ground = a_ground; }`;
// v_ground: metres from the middle of the way, metres along it, metres from the eye. A picture is only looked at where it is seen.
const fragment = (levels, dapples) => `#version 300 es
precision highp float;
uniform sampler2D ${levels.map((_, i) => `u_level${i}`).join(', ')};
uniform vec3 u_haze;
${dapples ? 'uniform sampler2D u_dapples;' : ''}
in highp vec3 v_ground;
out vec4 o_color;
void main() {
    vec2 at = vec2(v_ground.x, -v_ground.y), dx = dFdx(at), dy = dFdy(at);
    float away = abs(at.x), over;
    vec3 color = vec3(0.0);
${levels.map(({ half, deep }, i) => {
        const size = `vec2(${(1 / (2 * half)).toFixed(8)}, ${(1 / deep).toFixed(8)})`, look = `textureGrad(u_level${i}, at * ${size} + vec2(0.5, 0.0), dx * ${size}, dy * ${size}).rgb`, from = i && levels[i - 1].half;
        return `    ${i ? `over = smoothstep(${(from * MELT).toFixed(3)}, ${from.toFixed(3)}, away);\n    if (over > 0.0${i < levels.length - 1 ? ` && away < ${half.toFixed(3)}` : ''}) color = mix(color, ${look}, over);` : `if (away < ${half.toFixed(3)}) color = ${look};`}`;
    }).join('\n')}
    ${dapples ? `color *= mix(vec3(1.0), vec3(${dapples.tone.join(', ')}), ${dapples.much.toFixed(3)} * texture(u_dapples, vec2(v_ground.x / ${dapples.wide.toFixed(1)} + 0.5, -v_ground.y / ${dapples.deep.toFixed(1)})).r);` : ''}
    color *= mix(vec3(1.0), vec3(${SHADE.tone.map((share) => share.toFixed(3)).join(', ')}), clamp((${SHADE.within.toFixed(1)} - v_ground.z) / ${(SHADE.within - NEAREST).toFixed(1)}, 0.0, 1.0)); // shadeAt in course.js
    o_color = vec4(mix(color, u_haze, clamp((v_ground.z - ${HAZE.from.toFixed(1)}) / ${HAZE.over.toFixed(1)}, 0.0, ${HAZE.most})), 1.0);
}`;

function program(gl, levels, dapples) {
    const made = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(levels, dapples)]]) {
        const shader = gl.createShader(kind);
        gl.shaderSource(shader, text);
        gl.compileShader(shader);
        gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null;
}

function upload(gl, unit, picture) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    const slanted = gl.getExtension('EXT_texture_filter_anisotropic'); // else the way is a blur a few metres ahead
    if (slanted) gl.texParameteri(gl.TEXTURE_2D, slanted.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(slanted.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}

/** levels: of prepareGround. haze: a colour, #rrggbb. dapples: the shade of trees (dapples.js), or null: it costs one more look into a picture for every pixel. Its canvas has the pixels of the flight, and only as many as the ground needs: nothing over the highest hill so far. -> { draw(ctx, view) -> whether it could, drop() }, or null where it cannot be done */
export function createSurface(levels, haze, dapples = null) {
    // no smoothing of outlines: every piece ends in a level line
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    const made = gl && program(gl, levels, dapples);
    if (!made) return null;
    const band = new Float32Array((PIECES + 1) * 2 * FLOATS), step = FLOATS * 4;
    gl.useProgram(made);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, band.byteLength, gl.DYNAMIC_DRAW);
    for (const [name, many, from] of [['a_place', 2, 0], ['a_ground', 3, 8]]) {
        const at = gl.getAttribLocation(made, name);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, many, gl.FLOAT, false, step, from);
    }
    levels.forEach(({ canvas: picture }, i) => { upload(gl, i, picture); gl.uniform1i(gl.getUniformLocation(made, `u_level${i}`), i); });
    if (dapples) { upload(gl, levels.length, dapples.canvas); gl.uniform1i(gl.getUniformLocation(made, 'u_dapples'), levels.length); }
    gl.uniform3fv(gl.getUniformLocation(made, 'u_haze'), [1, 3, 5].map((at) => parseInt(haze.slice(at, at + 2), 16) / 255));
    const screen = gl.getUniformLocation(made, 'u_screen');
    let top = 0, under = null; // where its picture begins, css px, and for which horizon
    return {
        draw(ctx, view) {
            if (gl.isContextLost()) return false;
            if (under !== view.horizon) { under = view.horizon; top = Math.max(0, under + LOWER); }
            while (top > 0 && view.skyline < top) top = Math.max(0, top - GROWS);
            const tall = view.height - top, width = Math.round(view.width * view.ratio), height = Math.round(tall * view.ratio);
            if (canvas.width !== width || canvas.height !== height) { Object.assign(canvas, { width, height }); gl.viewport(0, 0, width, height); }
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform3f(screen, view.width, tall, top);
            const corners = bandOf(view, band);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, band, 0, corners * FLOATS);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, corners);
            ctx.drawImage(canvas, 0, top, view.width, tall);
            hide(view);
            return true;
        },
        drop() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
}
