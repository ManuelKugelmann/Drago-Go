// Draws a painted puppet: every part of the dragon is a net of small patches that follows its bones (gaits.js).
// One hidden WebGL canvas serves all dragons; the finished picture is copied to where it is wanted.
import { moved, shares, turnedAt } from './bones.js';
import { poseOf } from './gaits.js';

const PATCH = 36; // px of the painting
const FAR = 0.74; // the legs and the wing on the far side lie in shade
const ORDER = ['farWing', 'farHind', 'farFront', 'body', 'nearHind', 'nearFront', 'wing'];

const VERTEX = `
attribute vec2 a_at, a_uv;
uniform vec4 u_view; // scale x, y and shift x, y from painting to clip space
varying vec2 v_uv;
void main() { gl_Position = vec4(a_at * u_view.xy + u_view.zw, 0.0, 1.0); v_uv = a_uv; }`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D u_picture;
uniform vec3 u_light;
varying vec2 v_uv;
void main() { vec4 color = texture2D(u_picture, v_uv); gl_FragColor = vec4(color.rgb * u_light, color.a); }`;

let shared = null;
function drawer() {
    if (shared) return shared;
    const canvas = document.createElement('canvas'), wants = { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true };
    const fine = canvas.getContext('webgl2', wants), gl = fine ?? canvas.getContext('webgl', wants); // WebGL 2 can keep smaller copies of the sheet for small dragons
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const at = gl.getAttribLocation(program, 'a_at'), uv = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(at);
    gl.enableVertexAttribArray(uv);
    shared = { canvas, gl, fine: !!fine, at, uv, view: gl.getUniformLocation(program, 'u_view'), light: gl.getUniformLocation(program, 'u_light') };
    return shared;
}

// The net over one part: its points at rest, which bones each follows, and the triangles.
function netOf({ at: [left, top], from: [u, v, wide, tall] }, [sheetWide, sheetTall], lines) {
    const columns = Math.max(1, Math.round(wide / PATCH)), rows = Math.max(1, Math.round(tall / PATCH));
    const points = [], uvs = [], triangles = [];
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= columns; c++) {
        const x = (c / columns) * wide, y = (r / rows) * tall;
        points.push([left + x, top + y]);
        uvs.push((u + x) / sheetWide, (v + y) / sheetTall);
        if (r < rows && c < columns) { const i = r * (columns + 1) + c, below = i + columns + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { points, uvs: new Float32Array(uvs), triangles: new Uint16Array(triangles), follow: lines && points.map((point) => shares(point, lines)) };
}

const pairs = (joints) => joints.slice(1).map((point, i) => [joints[i], point]);

/**
 * image: the sheet with the parts. rig: of data/puppets. stage: its name there.
 * -> draw(ctx, time, how, { x, ground, scale, flip }): paints the dragon with its paws on the line `ground`, its middle at x;
 *    how: { walk, glide } of gaits.js. Returns the pose (speed, …). null where WebGL is missing.
 */
export function createPuppet(image, rig, stage) {
    const tool = drawer();
    if (!tool) return null;
    const { gl } = tool, { size, parts } = rig;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, tool.fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);

    if (tool.fine) gl.generateMipmap(gl.TEXTURE_2D);

    const trunkLine = [rig.legs.nearHind[0], rig.legs.nearFront[0]];
    const nets = { body: netOf(parts.body, size, [trunkLine, ...pairs(rig.neck), rig.crown, ...pairs(rig.tail)]), wing: netOf(parts.wing, size) };
    for (const [name, joints] of Object.entries(rig.legs)) nets[name] = netOf(parts[name], size, pairs(joints));
    const buffers = Object.fromEntries(Object.entries(nets).map(([name, net]) => {
        const made = { at: gl.createBuffer(), uv: gl.createBuffer(), order: gl.createBuffer(), values: new Float32Array(net.points.length * 2) };
        gl.bindBuffer(gl.ARRAY_BUFFER, made.uv);
        gl.bufferData(gl.ARRAY_BUFFER, net.uvs, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, made.order);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, net.triangles, gl.STATIC_DRAW);
        return [name, made];
    }));
    const { root, far } = rig.wing, reach = Math.max(...nets.wing.points.map(([x, y]) => Math.hypot(x - root[0], y - root[1])));
    const middle = (trunkLine[0][0] + trunkLine[1][0]) / 2, margin = 1.8;

    function place(name, pose) {
        const net = nets[name === 'farWing' ? 'wing' : name], { values } = buffers[name === 'farWing' ? 'wing' : name];
        if (net.follow) {
            const moves = name === 'body' ? pose.body : pose.legs[name];
            net.points.forEach((point, i) => {
                let x = 0, y = 0;
                net.follow[i].forEach((share, k) => { if (share > 0.002) { const to = moved(moves[k], point); x += to[0] * share; y += to[1] * share; } });
                values[i * 2] = x;
                values[i * 2 + 1] = y;
            });
            return values;
        }
        const shift = name === 'farWing' ? far : [0, 0], turn = turnedAt([0, 0], pose.wing.turn);
        net.points.forEach(([px, py], i) => {
            const vx = px - root[0], vy = py - root[1], open = pose.wing.open(Math.min(1, Math.hypot(vx, vy) / reach) + (name === 'farWing' ? 0.25 : 0));
            const [x, y] = moved(turn, [vx, vy * open]), to = moved(pose.wing.trunk, [root[0] + shift[0] + x, root[1] + shift[1] + y]);
            values[i * 2] = to[0];
            values[i * 2 + 1] = to[1];
        });
        return values;
    }

    return function draw(ctx, time, how, { x, ground, scale, flip = false }) {
        const pose = poseOf(rig, stage, time, how), side = Math.ceil(1168 * scale * margin), { canvas } = tool;
        if (canvas.width < side || canvas.height < side) canvas.width = canvas.height = side;
        gl.viewport(0, canvas.height - side, side, side);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        // the paws' line lies at 80 % of the picture, the middle of the trunk in its middle
        const zoom = (2 * scale) / side;
        gl.uniform4f(tool.view, zoom, -zoom, -middle * zoom, -0.6 + pose.sole * zoom);
        for (const name of ORDER) {
            const key = name === 'farWing' ? 'wing' : name, made = buffers[key], light = name.startsWith('far') ? (name === 'farWing' ? FAR : 0.88) : 1;
            gl.uniform3f(tool.light, light, light, Math.min(1, light * 1.06));
            gl.bindBuffer(gl.ARRAY_BUFFER, made.uv);
            gl.vertexAttribPointer(tool.uv, 2, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, made.at);
            gl.bufferData(gl.ARRAY_BUFFER, place(name, pose), gl.DYNAMIC_DRAW);
            gl.vertexAttribPointer(tool.at, 2, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, made.order);
            gl.drawElements(gl.TRIANGLES, nets[key].triangles.length, gl.UNSIGNED_SHORT, 0);
        }
        ctx.save();
        ctx.translate(x, ground);
        if (flip) ctx.scale(-1, 1);
        ctx.drawImage(canvas, 0, 0, side, side, -side / 2, -side * 0.8, side, side);
        ctx.restore();
        return pose;
    };
}
