// Draws the roofs as real sloped planes: a custom WebGL layer inside the map that shares its depth
// buffer with the houses. Vertices are metres relative to an anchor, lit once on the CPU.
import { MercatorCoordinate } from 'maplibre-gl';

const VERTEX = `#version 300 es
uniform mat4 u_matrix;
layout(location = 0) in vec3 a_position;
layout(location = 1) in vec3 a_color;
out vec3 v_color;
void main() {
    v_color = a_color;
    gl_Position = u_matrix * vec4(a_position, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 v_color;
out vec4 color;
void main() {
    color = vec4(v_color, 1.0);
}`;

/** 4x4 matrices, column-major, in double precision (the map's matrix is too fine for floats). */
function multiply(a, b) {
    const out = new Float64Array(16);
    for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return out;
}

/** Light from the north-west, fairly high: the same side the painted trees are lit from. */
const LIGHT = (() => {
    const v = [-0.45, 0.55, 0.7];
    const length = Math.hypot(...v);
    return v.map((n) => n / length);
})();

/** Brightness 0.55–1.1 of a triangle in the light. points: [[east, north, up] × 3] */
export function shadeOf(points) {
    const [a, b, c] = points;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(...n) || 1;
    n = n.map((x) => x / length);
    if (n[2] < 0) n = n.map((x) => -x); // roofs face up, whichever way the triangle is wound
    const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    return 0.55 + 0.55 * lit;
}

/**
 * anchor: { lat, lon } – the place all vertices are measured from.
 * -> a MapLibre custom layer with setTriangles(Float32Array of [east, north, up, r, g, b] per vertex).
 */
export function createRoofLayer(id, anchor) {
    const origin = MercatorCoordinate.fromLngLat([anchor.lon, anchor.lat], 0);
    const unit = origin.meterInMercatorCoordinateUnits();
    // east = +x, north = -y (mercator y grows southward), up = +z
    const model = [unit, 0, 0, 0, 0, -unit, 0, 0, 0, 0, unit, 0, origin.x, origin.y, origin.z, 1];
    let map = null, program = null, vao = null, buffer = null, matrixAt = null;
    let pending = null, count = 0;

    return {
        id,
        type: 'custom',
        renderingMode: '3d',
        onAdd(theMap, gl) {
            map = theMap;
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
            matrixAt = gl.getUniformLocation(program, 'u_matrix');
            vao = gl.createVertexArray();
            buffer = gl.createBuffer();
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
            gl.enableVertexAttribArray(1);
            gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
            gl.bindVertexArray(null);
        },
        render(gl, options) {
            if (pending) {
                gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                gl.bufferData(gl.ARRAY_BUFFER, pending, gl.STATIC_DRAW);
                count = pending.length / 6;
                pending = null;
            }
            if (!count) return;
            gl.useProgram(program);
            gl.uniformMatrix4fv(matrixAt, false, new Float32Array(multiply(options.defaultProjectionData.mainMatrix, model)));
            // The map marks its GL state dirty after a custom layer, so these settings do not leak.
            gl.disable(gl.CULL_FACE);
            gl.enable(gl.DEPTH_TEST);
            gl.depthFunc(gl.LEQUAL);
            gl.depthMask(true);
            gl.disable(gl.BLEND);
            gl.bindVertexArray(vao);
            gl.drawArrays(gl.TRIANGLES, 0, count);
            gl.bindVertexArray(null);
        },
        onRemove(theMap, gl) {
            gl.deleteBuffer(buffer);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(program);
        },
        setTriangles(data) {
            pending = data;
            map?.triggerRepaint();
        }
    };
}
