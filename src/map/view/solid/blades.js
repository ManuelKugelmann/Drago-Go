// Grass one can tell the blades of, around the child (three/blades.js): thin dark tufts and light ones, small flowers on their tips, swaying in the gusts; and single leaves that fall from
// the trees. The graphics card moves them by itself.
import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector2 } from 'three';
import { BLADES_M } from '../../three/blades.js';
import { UPRIGHT } from '../../three/eye.js';
import { CLOUDS, FAR, HAZE, LAND, PLACE, shared } from './materials.js';
import { WIND } from './plant-materials.js';

/** Blades of a tuft, the flowers on it, and how high and wide a blade is seen from the usual distance, metres; from near by it is this share of that, or it would be as tall as a child. */
const BLADES = 11, FLOWERS = 3, TALL_M = 2.7, WIDE_M = 0.19, FLOWER_M = 0.5, NEAR = 0.6;
/** The blades one after the other: a slow phone draws only the first ones, FEW, and makes them so many times as wide. The flowers sit on the first three. */
const ORDER = [1, 4, 7, 0, 10, 5, 9, 2, 8, 3, 6], FEW = 7, FEW_WIDER = 1.4;
/** Leaves of a tree on their way at once, how long one falls, seconds, how large it is and how far the wind carries it. */
const LEAVES = 3, FALLS_S = 9, LEAF_M = 0.62, CARRIED_M = 7, NEAR_M = 45;
const float = (number) => number.toFixed(3);

const TUFT = `attribute vec4 spot; attribute vec4 blade; uniform float time; uniform vec3 reach; uniform vec4 season; uniform vec2 right, less; varying vec3 vOn; varying float vOwn, vKind; varying vec2 vAt; ${FAR} ${LAND} ${UPRIGHT} ${WIND}
    float dice(float n) { return fract(sin(n * 12.9898 + spot.w * 78.233 + dot(spot.xy, vec2(0.37, 0.71))) * 43758.5453); }
    void main() {
        // blade: which one, how far along it, -1 to 1 across, and 1 for a flower; less: how far the grass reaches, as a share, and how much wider a blade is, on a slow phone
        float n = blade.x, up = min(blade.y, 1.0), there = 1.0 - smoothstep(${float(BLADES_M[0])}, ${float(BLADES_M[1])}, distance(spot.xy, reach.xy) / less.x + 34.0 * dice(77.0)); vKind = floor(spot.w); vOwn = dice(n + 31.0);
        // in autumn few of them still bloom, in winter none
        if (there < 0.02 || (blade.w > 0.5 && (vKind < 0.5 || dice(83.0) < 0.75 * season.y + season.z))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float scale = spot.z * there * mix(${float(NEAR)}, 1.0, smoothstep(80.0, 260.0, distance(cameraPosition.xy, spot.xy))), tall = ${float(TALL_M)} * scale * (0.5 + 0.5 * dice(n));
        // they spread out of one foot, the outer ones bend more, and all give way to the wind
        float side = (n + 0.5) / ${BLADES}.0 * 2.0 - 1.0, lean = side * (0.55 + 0.5 * dice(n + 5.0)) + 14.0 * wind(spot.xy + side) * up;
        vec2 away = vec2(-right.y, right.x) * (dice(n + 9.0) - 0.5) * 0.7 * scale;
        float along = (side * 0.22 * scale + lean * up * up * tall * 0.75), high = tall * (up - 0.18 * abs(lean) * up * up);
        vec3 place = vec3(spot.xy + right * along + away * (0.4 + up), 0.0); place.z = land(place.xy) - 0.05; vec3 upright = uprightAt(place); place += upright * high;
        if (blade.w > 0.5) { place.xy += right * blade.z * ${float(FLOWER_M)} * scale; place += upright * ((blade.y > 1.5 ? 1.0 : -1.0) * ${float(FLOWER_M)} * scale - (high - tall * 0.86)); vOn = vec3(blade.z, blade.y > 1.5 ? 1.0 : -1.0, 1.0); }
        else { place.xy += right * blade.z * ${float(WIDE_M / 2)} * less.y * scale * (1.0 - up * up); vOn = vec3(blade.z, up, 0.0); }
        vAt = spot.xy; ${PLACE}
    }`;
const TUFT_PAINT = `varying vec3 vOn; varying float vOwn, vKind; varying vec2 vAt; ${HAZE} ${CLOUDS}
    void main() {
        vec3 c;
        if (vOn.z > 0.5) {
            float far = length(vOn.xy), turn = atan(vOn.y, vOn.x);
            if (far > 0.66 + 0.34 * cos(5.0 * turn + 6.0 * vOwn)) discard;
            c = vKind < 1.5 ? vec3(0.97, 0.95, 0.88) : vKind < 2.5 ? vec3(0.95, 0.80, 0.42) : vKind < 3.5 ? vec3(0.70, 0.66, 0.86) : vec3(0.90, 0.60, 0.52);
            c = mix(vec3(0.93, 0.76, 0.36), c * (0.86 + 0.14 * far), smoothstep(0.22, 0.30, far));
        } else {
            // two of three blades are drawn dark, as with a brush, the others stand in the light
            c = vOwn < 0.55 ? mix(vec3(0.22, 0.36, 0.20), vec3(0.32, 0.48, 0.26), vOn.y) : mix(vec3(0.30, 0.45, 0.23), vec3(0.68, 0.75, 0.42), vOn.y);
            // from afar they are only a little darker or lighter than the meadow
            c = mix(c, vec3(0.40, 0.53, 0.28), 0.8 * smoothstep(90.0, 210.0, length(vSeen)));
            c = mix(dried(c), vec3(0.90, 0.94, 0.98), 0.8 * weather.w * vOn.y);
        }
        gl_FragColor = vec4(hazed(c * clouds(vAt)), 1.0);
    }`;

const LEAF = `attribute vec4 spot; uniform float time; uniform vec4 season; varying vec2 vOn; varying float vOwn, vLight; ${FAR} ${LAND} ${WIND}
    float dice(float n) { return fract(sin(n * 12.9898 + spot.w * 78.233 + dot(spot.xy, vec2(0.37, 0.71))) * 43758.5453); }
    void main() {
        // one round after the other, each from another twig
        float n = position.z, clock = time / ${float(FALLS_S)} + dice(n), round_ = floor(clock), t = fract(clock), turn = 6.2832 * dice(n + round_), p = 6.2832 * dice(n + round_ + 0.5);
        vOwn = dice(n + round_ + 3.0); vOn = position.xy;
        // on some rounds nothing falls: on none of them in autumn, on all of them from bare trees
        float there = step(0.35 * (1.0 - season.y) + 2.0 * season.w, dice(n + round_ + 7.0)) * smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.94, 1.0, t)) * smoothstep(0.0, 0.2, 200.0 - length((viewMatrix * vec4(spot.xy, 0.0, 1.0)).xyz) * 0.5);
        if (there < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec2 at = spot.xy + vec2(cos(turn), sin(turn)) * spot.z * 0.28 + vec2(0.86, 0.5) * ${float(CARRIED_M)} * t * (0.6 + vOwn) + vec2(sin(time * 1.7 + p), cos(time * 1.3 + p)) * 0.9 * t;
        float high = spot.z * 0.62 * (1.0 - t) + 0.35 * sin(time * 2.4 + p) * (1.0 - t);
        // it rocks to and fro and turns over
        float rock = 0.9 * sin(time * 2.2 + p), roll = time * (0.8 + vOwn) + p;
        vec3 a = vec3(cos(roll), sin(roll), 0.0), b = vec3(-sin(roll) * sin(rock), cos(roll) * sin(rock), cos(rock)); vLight = 0.75 + 0.35 * abs(cos(rock));
        // near the eye it is seen no larger than from ${NEAR_M} m, and right before it there is none
        vec3 middle = vec3(at, land(at) + high + 0.2); float away = length((viewMatrix * vec4(middle, 1.0)).xyz);
        there *= min(1.0, away / ${float(NEAR_M)}) * smoothstep(4.0, 12.0, away);
        vec3 place = middle + (a * position.x + b * position.y) * ${float(LEAF_M)} * there; ${PLACE}
    }`;
const LEAF_PAINT = `varying vec2 vOn; varying float vOwn, vLight; ${HAZE}
    void main() {
        float wide = 0.52 * (1.0 - vOn.y * vOn.y) * (1.0 - 0.25 * vOn.y);
        if (abs(vOn.x) > wide) discard;
        vec3 c = vOwn < 0.45 ? vec3(0.52, 0.62, 0.30) : vOwn < 0.8 ? vec3(0.72, 0.64, 0.32) : vec3(0.70, 0.46, 0.28);
        c = mix(c, leafIn(fract(vOwn * 7.7)), season.y);
        gl_FragColor = vec4(hazed(c * vLight * (vOn.x > 0.0 ? 1.0 : 0.86)), 1.0);
    }`;

function tuft() {
    const blades = [], indices = [], add = (...corner) => blades.push(...corner) / 4 - 1;
    // the flowers sit on the tips of some of them: 1 is their lower edge, 2 their upper one
    for (const n of ORDER.slice(0, FLOWERS)) {
        const [a, b, c, d] = [add(n, 1, -1, 1), add(n, 1, 1, 1), add(n, 2, 1, 1), add(n, 2, -1, 1)];
        indices.push(a, b, c, a, c, d);
    }
    for (const n of ORDER) {
        const [a, b, c, d, tip] = [add(n, 0, -1, 0), add(n, 0, 1, 0), add(n, 0.55, -1, 0), add(n, 0.55, 1, 0), add(n, 1, 0, 0)];
        indices.push(a, b, d, a, d, c, c, d, tip);
    }
    return { name: 'blade', size: 4, corners: blades, indices };
}
function leaves() {
    const corners = [], indices = [];
    for (let n = 0; n < LEAVES; n++) { const first = n * 4; corners.push(-1, -1, n, 1, -1, n, 1, 1, n, -1, 1, n); indices.push(first, first + 1, first + 2, first, first + 2, first + 3); }
    return { name: 'position', size: 3, corners, indices };
}

/** -> { materials, take({ tufts, leaves }), show(on: whether leaves fall, share: how many of the tufts, the nearest), clear() } */
export function createBlades(scene, order) {
    const less = { value: new Vector2(1, 1) }, kinds = [[tuft(), TUFT, TUFT_PAINT], [leaves(), LEAF, LEAF_PAINT]].map(([shape, vertexShader, fragmentShader]) => {
        const mesh = new Mesh(new InstancedBufferGeometry(), new ShaderMaterial({ uniforms: { ...shared, less }, vertexShader, fragmentShader, side: DoubleSide }));
        mesh.renderOrder = order;
        mesh.frustumCulled = mesh.visible = false;
        scene.add(mesh);
        return { shape, mesh };
    });
    let part = 1, falling = true;
    const count = () => kinds.forEach(({ mesh }, i) => { const all = mesh.geometry.attributes.spot?.count ?? 0; mesh.geometry.instanceCount = i ? all : Math.ceil(all * part); mesh.visible = all > 0 && (i === 0 || falling); if (!i) mesh.geometry.setDrawRange(0, part < 1 ? FLOWERS * 6 + FEW * 9 : Infinity); });
    return {
        materials: kinds.map(({ mesh }) => mesh.material),
        take(message) {
            for (const [i, { shape, mesh }] of kinds.entries()) {
                const geometry = new InstancedBufferGeometry();
                geometry.setAttribute(shape.name, new BufferAttribute(Float32Array.from(shape.corners), shape.size));
                // three.js counts the corners by their position
                if (shape.name !== 'position') geometry.setAttribute('position', new BufferAttribute(new Float32Array((shape.corners.length / shape.size) * 3), 3));
                geometry.setIndex(shape.indices);
                geometry.setAttribute('spot', new InstancedBufferAttribute([message.tufts, message.leaves][i], 4));
                mesh.geometry.dispose();
                mesh.geometry = geometry;
            }
            count();
        },
        show(on, share) { falling = on; part = share; less.value.set(Math.sqrt(part), part < 1 ? FEW_WIDER : 1); count(); },
        clear() { for (const { mesh } of kinds) mesh.visible = false; }
    };
}
