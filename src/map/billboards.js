// Pictures that stand in the map's own 3D scene: a custom WebGL layer that shares the depth buffer with the
// houses and roofs. A billboard is an upright sheet of a fixed size in metres at a place on the ground; it turns
// to the viewer, hides behind a house in front of it and grows and shrinks with the map like everything else.
import { MercatorCoordinate } from 'maplibre-gl';

const VERTEX = `#version 300 es
uniform mat4 u_matrix;
uniform vec3 u_base;
uniform vec3 u_right;
uniform vec2 u_size;
uniform vec2 u_frame; // x: left edge of the frame in the picture (0..1), y: its width
layout(location = 0) in vec2 a_corner; // x: -0.5..0.5, y: 0 (ground) .. 1 (top)
out vec2 v_uv;
void main() {
    v_uv = vec2(u_frame.x + (a_corner.x + 0.5) * u_frame.y, 1.0 - a_corner.y);
    vec3 at = u_base + u_right * (a_corner.x * u_size.x) + vec3(0.0, 0.0, a_corner.y * u_size.y);
    gl_Position = u_matrix * vec4(at, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
uniform sampler2D u_picture;
in vec2 v_uv;
out vec4 color;
void main() {
    color = texture(u_picture, v_uv);
    if (color.a < 0.04) discard; // the empty corners of a picture must not hide what stands behind
}`;

const FLATTEST_DEG = 25; // seen from steeper above than this, a sheet is stretched no further
const EARTH_M = 40075016.686;

/** Metres on the ground that `px` CSS pixels cover at zoom `zoom` and latitude `lat` (512 px tiles). */
export function metresOf(px, zoom, lat) {
    return px * EARTH_M * Math.cos(lat * Math.PI / 180) / (512 * 2 ** zoom);
}

function multiply(a, b) {
    const out = new Float64Array(16);
    for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return out;
}

/**
 * anchor: { lat, lon } – the place all billboards are measured from.
 * -> a MapLibre custom layer with
 *    put(key, { lon, lat, width, height, picture, frames?, seconds? })  width, height in metres; picture: a canvas
 *        or image; frames: pictures side by side in it that are shown one after the other within `seconds`
 *    redraw(key)   the picture has changed
 *    remove(key)
 */
export function createBillboardLayer(id, anchor) {
    const origin = MercatorCoordinate.fromLngLat([anchor.lon, anchor.lat], 0);
    const unit = origin.meterInMercatorCoordinateUnits();
    const model = [unit, 0, 0, 0, 0, -unit, 0, 0, 0, 0, unit, 0, origin.x, origin.y, origin.z, 1];
    const items = new Map();
    let map = null, gl = null, program = null, vao = null, quad = null, at = {}, tick = 0;

    const upload = (item) => {
        item.texture ??= gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, item.texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, item.picture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        item.stale = false;
    };

    return {
        id,
        type: 'custom',
        renderingMode: '3d',
        onAdd(theMap, context) {
            map = theMap;
            gl = context;
            const shader = (type, source) => {
                const s = gl.createShader(type);
                gl.shaderSource(s, source);
                gl.compileShader(s);
                if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
                return s;
            };
            program = gl.createProgram();
            gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
            gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
            for (const name of ['u_matrix', 'u_base', 'u_right', 'u_size', 'u_frame', 'u_picture']) at[name] = gl.getUniformLocation(program, name);
            vao = gl.createVertexArray();
            quad = gl.createBuffer();
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER, quad);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, 0, 0.5, 0, -0.5, 1, 0.5, 1]), gl.STATIC_DRAW);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            gl.bindVertexArray(null);
        },
        render(context, options) {
            if (!items.size) return;
            const bearing = map.getBearing() * Math.PI / 180, pitch = Math.max(FLATTEST_DEG, map.getPitch()) * Math.PI / 180;
            // east, north of: the viewer's right, and the direction the viewer looks along the ground
            const right = [Math.cos(bearing), -Math.sin(bearing)], away = [Math.sin(bearing), Math.cos(bearing)];
            // a sheet seen from above looks shorter than it is; it is drawn taller by as much, so the picture keeps its shape
            const stretch = 1 / Math.sin(pitch);
            const order = [...items.values()].sort((a, b) => (b.east * away[0] + b.north * away[1]) - (a.east * away[0] + a.north * away[1]));
            gl.useProgram(program);
            gl.uniformMatrix4fv(at.u_matrix, false, new Float32Array(multiply(options.defaultProjectionData.mainMatrix, model)));
            gl.uniform3f(at.u_right, right[0], right[1], 0);
            gl.uniform1i(at.u_picture, 0);
            gl.activeTexture(gl.TEXTURE0);
            gl.disable(gl.CULL_FACE);
            gl.enable(gl.DEPTH_TEST);
            gl.depthFunc(gl.LEQUAL);
            gl.depthMask(false); // far to near among themselves; the houses have written their depth already
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.bindVertexArray(vao);
            const now = performance.now() / 1000;
            let moving = false;
            for (const item of order) {
                if (item.stale) upload(item);
                gl.bindTexture(gl.TEXTURE_2D, item.texture);
                const frame = item.frames > 1 ? Math.floor(((now + item.offset) % item.seconds) / item.seconds * item.frames) : 0;
                moving ||= item.frames > 1;
                gl.uniform3f(at.u_base, item.east, item.north, 0);
                gl.uniform2f(at.u_size, item.width, item.height * stretch);
                gl.uniform2f(at.u_frame, frame / item.frames, 1 / item.frames);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            }
            gl.bindVertexArray(null);
            gl.depthMask(true);
            if (moving && !tick) tick = setTimeout(() => { tick = 0; map.triggerRepaint(); }, 120);
        },
        onRemove() {
            clearTimeout(tick);
            for (const item of items.values()) gl.deleteTexture(item.texture);
            gl.deleteBuffer(quad);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(program);
        },
        put(key, { lon, lat, width, height, picture, frames = 1, seconds = 1 }) {
            const here = MercatorCoordinate.fromLngLat([lon, lat], 0), old = items.get(key);
            items.set(key, { east: (here.x - origin.x) / unit, north: -(here.y - origin.y) / unit, width, height, picture, frames, seconds,
                offset: old?.offset ?? Math.random() * seconds, texture: old?.texture, stale: true });
            map?.triggerRepaint();
        },
        redraw(key) {
            const item = items.get(key);
            if (item) { item.stale = true; map?.triggerRepaint(); }
        },
        remove(key) {
            const item = items.get(key);
            if (!item) return;
            if (item.texture) gl?.deleteTexture(item.texture);
            items.delete(key);
            map?.triggerRepaint();
        }
    };
}
