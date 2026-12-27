// Draws the egg's body (egg-form.js) with the painting of its shell round it, in the light of the place it lies in: whole, with cracks, and in pieces. By the renderer the dragons' 3D forms use.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, LinearFilter, Mesh, OrthographicCamera, Scene, ShaderMaterial, Vector3, Vector4 } from 'three';
import { deskOf, stay } from '../dragons/form/desk.js';
import { breakage, fallen, shellAt, shellNet } from './egg-form.js';

const MOST = 28; // pieces, as the shader has room for
const EMBER = '#ff9440', MEMBRANE = '#d9c3ac', EDGE = '#f1e6d2', INK = '#3a2a22', FAR = 6;
const TREMBLES = [0.35, 0, -1]; // the axis it rocks about

const vertexShader = `
attribute vec3 looks, bent; attribute float piece;
uniform vec4 off[${MOST}], turned[${MOST}]; uniform vec3 middles[${MOST}];
varying vec3 vLooks, vBent, vRest, vAt; varying float vPiece;
vec3 spin(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
    vRest = position; vBent = bent; vPiece = piece;
    vec3 at = position, normal = looks;
    if (piece > -0.5) { int i = int(piece + 0.5); vec3 middle = middles[i]; at = middle + spin(turned[i], position - middle) + off[i].xyz; normal = spin(turned[i], looks); }
    vec4 world = modelMatrix * vec4(at, 1.0);
    vAt = world.xyz; vLooks = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * world;
}`;

const fragmentShader = `
uniform vec3 seeds[${MOST}]; uniform vec4 off[${MOST}]; uniform int many, loose, pass;
uniform sampler2D shell, within;
uniform vec3 pip, eye, sun, sunLight, sky, ground, ember, membrane, edgeColour, ink;
uniform float crack, warm, light, opened, sway;
varying vec3 vLooks, vBent, vRest, vAt; varying float vPiece;
float band(float t) { return mix(t, smoothstep(0.18, 0.62, t), 0.55); }
void main() {
    vec3 bent = normalize(vBent);
    int best = 0, next = 1; float most = -2.0, more = -2.0;
    for (int i = 0; i < many; i++) { float near = dot(bent, seeds[i]); if (near > most) { next = best; more = most; best = i; most = near; } else if (near > more) { next = i; more = near; } }
    if (vPiece > -0.5 ? best != int(vPiece + 0.5) : best < loose) discard;
    float edge = (most - more) / length(seeds[best] - seeds[next]);
    bool moved = off[best].w > 0.5, front = gl_FrontFacing;
    if (pass == 0 ? (front || moved) : (!front && !moved)) discard; // the walls behind who sits in it, then all that lies before

    vec3 n = normalize(vLooks) * (front ? 1.0 : -1.0); float high = clamp(vAt.y, 0.0, 1.0), towards = max(0.0, dot(n, eye));
    float lit = band(max(0.0, dot(n, sun) * 0.62 + 0.38)), close = moved ? 1.0 : mix(0.5, 1.0, smoothstep(-0.02, 0.34, vAt.y));
    vec3 falls = (mix(ground, sky, 0.5 + 0.5 * n.y) + sunLight * lit) * close + ember * warm * 0.34 * max(0.0, 0.55 - n.y) * (1.0 - smoothstep(0.0, 0.75, high));
    vec3 colour;
    float reveals = crack - acos(clamp(dot(bent, pip), -1.0, 1.0)), gap = (0.006 + 0.012 * clamp(reveals, 0.0, 1.0)) * smoothstep(0.0, 0.1, reveals), line = reveals > 0.0 ? 1.0 - smoothstep(gap * 0.4, gap, edge) : 0.0;
    bool open = moved || off[next].w > 0.5;
    if (front) {
        vec2 uv = vec2(vRest.x / 0.77 * 0.94 + 0.5, vRest.y * 0.95 + 0.025);
        colour = texture2D(shell, uv).rgb * falls;
        // held against the light one sees what lives in it: vessels, and who grows there
        float thin = warm * smoothstep(0.15, 0.95, towards) * (1.0 - 0.7 * opened) * smoothstep(-0.05, 0.3, vRest.z);
        float vessels = texture2D(within, uv).r, body = texture2D(within, uv + vec2(sway, sway * 0.4)).g;
        float through = thin * (1.0 - 0.5 * vessels) * (1.0 - 0.86 * body);
        colour = mix(colour, colour * vec3(0.92, 0.6, 0.42), 0.5 * thin * max(vessels, body));
        colour += ember * colour * through * 0.8 + ember * through * 0.08;
        colour = mix(colour, ink, 0.62 * (1.0 - smoothstep(0.02, 0.24, towards)));
    } else colour = mix(membrane, membrane * vec3(1.0, 0.82, 0.74), smoothstep(0.02, 0.0, edge)) * falls * (moved ? 0.72 : 0.45 + 0.42 * opened) + ember * light * 0.16;
    if (open) { float rim = 1.0 - smoothstep(0.016, 0.024, edge); colour = mix(colour, edgeColour * (falls * 0.8 + 0.12), rim); colour = mix(colour, ink, 0.5 * (smoothstep(0.014, 0.02, edge) - smoothstep(0.022, 0.03, edge))); }
    else colour = mix(colour, mix(ink * 0.7, ember * 1.15, light * 0.8), line);
    gl_FragColor = vec4(min(colour, 1.0), 1.0);
}`;

const vectors = (Kind) => Array.from({ length: MOST }, () => new Kind(0, 0, 0, 0));
const tone = (hex) => { const { r, g, b } = new Color().setStyle(hex, ''); return new Vector3(r, g, b); };
const textured = (canvas) => { const made = new CanvasTexture(canvas); made.minFilter = LinearFilter; made.generateMipmaps = false; return made; };

/**
 * seed: the egg's own. painting: the shell seen from before, within: what shows through it (within.js), canvases both. view: VIEW of shell.js.
 * light: { sun: where it comes from, eye: where the child looks from, both as directions in the place; sunLight, sky, ground: how bright, three numbers each }
 * -> { hole: [x, y] px of the picture, draw(pen, { front, turn, crack: radians from the hole, gone(piece's order): seconds since it fell or null, warm, light: 0..1, opened: 0..1, sway }), renew(): `within` was painted anew, drop() }
 */
export function createBody({ seed, painting, within, view, light }) {
    const { pip, pieces, ...form } = breakage(seed), net = shellNet({ pieces, ...form }), geometry = new BufferGeometry(), release = stay(), loose = pieces.filter((one) => one.loose);
    for (const [name, values, size] of [['position', net.at, 3], ['looks', net.looks, 3], ['bent', net.bent, 3], ['piece', net.piece, 1]]) geometry.setAttribute(name, new BufferAttribute(values, size));
    const shell = textured(painting), shows = textured(within), eye = new Vector3(...light.eye).normalize();
    const uniforms = {
        seeds: { value: vectors(Vector3) }, middles: { value: vectors(Vector3) }, off: { value: vectors(Vector4) }, turned: { value: vectors(Vector4) }, many: { value: pieces.length }, loose: { value: loose.length }, pass: { value: 0 },
        shell: { value: shell }, within: { value: shows }, pip: { value: new Vector3(...pip) }, eye: { value: eye }, sun: { value: new Vector3(...light.sun).normalize() },
        ...Object.fromEntries(['sunLight', 'sky', 'ground'].map((name) => [name, { value: new Vector3(...light[name]) }])),
        ember: { value: tone(EMBER) }, membrane: { value: tone(MEMBRANE) }, edgeColour: { value: tone(EDGE) }, ink: { value: tone(INK) }, crack: { value: 0 }, warm: { value: 0 }, light: { value: 0 }, opened: { value: 0 }, sway: { value: 0 },
    };
    pieces.forEach(({ middle }, i) => uniforms.seeds.value[i].set(...middle));
    loose.forEach((one, i) => uniforms.middles.value[i].set(...shellAt(one.middle).at));
    const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: DoubleSide }), mesh = new Mesh(geometry, material), group = new Group().add(mesh), scene = new Scene().add(group);
    mesh.frustumCulled = false;
    const { wide, high, foot: [x, y], egg } = view, camera = new OrthographicCamera(-x / egg, (wide - x) / egg, y / egg, (y - high) / egg, 0.1, FAR * 2), axis = new Vector3(...TREMBLES).normalize();
    camera.position.copy(eye).multiplyScalar(FAR);
    camera.lookAt(0, 0, 0);
    const hole = new Vector3(...shellAt(pip).at);
    camera.updateMatrixWorld();
    hole.project(camera);
    return {
        loose: loose.length,
        hole: [((hole.x + 1) / 2) * wide, ((1 - hole.y) / 2) * high],
        draw(pen, { front, turn = 0, crack = 0, gone = () => null, ...rest }) {
            const { renderer } = deskOf(pen.canvas.width), side = pen.canvas.width;
            uniforms.pass.value = front ? 1 : 0;
            uniforms.crack.value = crack;
            for (const [name, value] of Object.entries(rest)) uniforms[name].value = value;
            loose.forEach((one, i) => {
                const seconds = gone(i), { off, turn: q } = fallen(one, seconds ?? 0);
                uniforms.off.value[i].set(...off, seconds === null ? 0 : 1);
                uniforms.turned.value[i].set(...q);
            });
            group.quaternion.setFromAxisAngle(axis, turn);
            renderer.render(scene, camera);
            pen.drawImage(renderer.domElement, 0, renderer.domElement.height - side, side, side, 0, 0, side, side);
        },
        renew() { shows.needsUpdate = true; },
        drop() { release(); geometry.dispose(); material.dispose(); shell.dispose(); shows.dispose(); },
    };
}
