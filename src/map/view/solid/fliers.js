// Butterflies by day, fireflies when it gets dark, birds in the sky: points of the world, so houses and trees hide them. One call for each kind; how
// they move the graphics card works out by itself, the page only says who lives around the child (three/fliers.js).
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector4 } from 'three';
import { BUTTERFLIES, FIREFLIES, FLIERS_M, FLOCK, MOST, flockAt, homesAround, whoFlies } from '../../three/fliers.js';
import { CUT, FAR, HAZE, LAND, PLACE, shared } from './materials.js';
import { LAYER } from './world.js';

const float = (number) => number.toFixed(2); // as the shaders want it
// own.x: how high above the ground, own.y: 0..1, another one for each. size(): metres -> px; much: how many are out, they come and go by their size
const LIVES = `attribute vec2 own; uniform float time, much, high; uniform vec3 reach; ${FAR} ${LAND}
    float size(float metres) { return metres * much * smoothstep(${float(FLIERS_M[1])}, ${float(FLIERS_M[0])}, distance(position.xy, reach.xy)) * projectionMatrix[1][1] * 0.5 * high / gl_Position.w; }
    void shown(float px) { gl_PointSize = px; if (px < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`;
const POINT = 'vec2 p = gl_PointCoord * 2.0 - 1.0;';

function butterflies(uniforms) {
    return new ShaderMaterial({
        uniforms,
        vertexShader: `${LIVES} varying vec2 vTurn; varying float vOpen; varying vec3 vHue;
            const vec3 hues[5] = vec3[5](vec3(0.98, 0.96, 0.88), vec3(0.97, 0.84, 0.36), vec3(0.93, 0.58, 0.28), vec3(0.56, 0.70, 0.93), vec3(0.98, 0.95, 0.80));
            void main() {
                float p = own.y * 40.0;
                vec2 at = position.xy + vec2(sin(time * 0.37 + p) * 9.0 + sin(time * 0.91 + p * 2.0) * 3.0, cos(time * 0.29 + p * 1.7) * 9.0 + sin(time * 0.83 + p * 2.6) * 3.0);
                vec3 place = vec3(at, land(at) + own.x + 1.6 * sin(time * 1.3 + p) + 0.6 * abs(sin(time * 7.0 + p)));
                ${PLACE}
                float turn = 0.7 * sin(time * 0.61 + p * 3.0);
                vTurn = vec2(cos(turn), sin(turn)); vOpen = 0.25 + 0.75 * abs(sin(time * 8.0 + p * 5.0)); vHue = hues[int(own.y * 4.99)];
                shown(size(${float(BUTTERFLIES.size)}));
            }`,
        fragmentShader: `varying vec2 vTurn; varying float vOpen; varying vec3 vHue; ${HAZE}
            void main() {
                ${POINT}
                p = vec2(dot(p, vTurn), dot(p, vec2(-vTurn.y, vTurn.x)));
                vec2 q = vec2(abs(p.x) / vOpen, p.y);
                float wing = min(length((q - vec2(0.46, -0.26)) / vec2(0.44, 0.42)), length((q - vec2(0.34, 0.42)) / vec2(0.30, 0.32))), body = length(p / vec2(0.08, 0.46));
                float there = smoothstep(1.12, 0.88, min(wing, body));
                if (there < 0.05) discard;
                vec3 c = mix(vHue, vHue * vec3(0.62, 0.55, 0.52), smoothstep(0.5, 1.0, wing));
                gl_FragColor = vec4(hazed(mix(vec3(0.26, 0.20, 0.17), c, smoothstep(0.7, 1.1, body))), there);
            }`,
        ...CUT
    });
}

function fireflies(uniforms) {
    return new ShaderMaterial({
        uniforms,
        vertexShader: `${LIVES} varying float vGlow;
            void main() {
                float p = own.y * 40.0;
                vec2 at = position.xy + vec2(sin(time * 0.23 + p) * 7.0 + sin(time * 0.61 + p * 2.0) * 2.0, cos(time * 0.19 + p * 1.7) * 7.0);
                vec3 place = vec3(at, land(at) + own.x + 1.2 * sin(time * 0.7 + p));
                ${PLACE}
                vGlow = smoothstep(-0.6, 0.6, sin(time * 1.1 + p * 3.0)) * (1.0 - smoothstep(320.0, 460.0, length(vSeen)));
                shown(size(${float(FIREFLIES.size)}));
            }`,
        fragmentShader: `varying float vGlow;
            void main() {
                ${POINT}
                float far = length(p), light = 0.75 * pow(max(0.0, 1.0 - far), 2.0) + smoothstep(0.24, 0.10, far);
                gl_FragColor = vec4(mix(vec3(0.86, 0.95, 0.42), vec3(1.0, 0.96, 0.66), smoothstep(0.28, 0.08, far)), light * vGlow);
            }`,
        transparent: true, depthWrite: false, blending: AdditiveBlending
    });
}

/** position: x beside the leader, y behind it, z: 0..1 its own. flock: the leader's place and where it flies, as an angle. */
function birds(uniforms) {
    return new ShaderMaterial({
        uniforms,
        vertexShader: `uniform vec4 flock; uniform float time, much, high; varying float vFlap; ${FAR}
            void main() {
                vec2 way = vec2(cos(flock.w), sin(flock.w));
                vec3 place = flock.xyz + vec3(vec2(-way.y, way.x) * position.x - way * position.y, 1.5 * sin(time * 0.9 + position.z * 9.0));
                ${PLACE}
                vFlap = 0.42 * sin(time * 8.0 + position.z * 5.0);
                gl_PointSize = 6.0 * much * projectionMatrix[1][1] * 0.5 * high / gl_Position.w;
            }`,
        fragmentShader: `varying float vFlap; ${HAZE}
            void main() {
                ${POINT}
                float x = abs(p.x), rise = p.y + 0.12 - vFlap * (0.3 - x) - 0.4 * x * x, wing = abs(rise) - 0.15 * (1.0 - x) * (1.0 + 0.8 * x);
                vec2 q = p - vec2(0.0, 0.02 + 0.3 * vFlap);
                float body = (length(q / vec2(0.10, 0.34)) - 1.0) * 0.1, tail = max(abs(q.x) - 0.45 * (q.y - 0.18), q.y - 0.5);
                float there = smoothstep(0.05, -0.03, min(wing, min(body, tail)));
                if (there < 0.05) discard;
                // light plumage, dark at the tips of the wings
                gl_FragColor = vec4(hazed(mix(vec3(0.93, 0.92, 0.89), vec3(0.38, 0.39, 0.45), max(smoothstep(0.35, 0.75, x), 0.45 * smoothstep(0.0, 0.1, rise)))), there);
            }`,
        ...CUT
    });
}

/** -> { materials, show(on), update({ seconds, x, y, floor: where the child is, daytime, weather, high: px of the picture }) } */
export function createFliers(scene) {
    const uniforms = () => ({ ...shared, much: { value: 0 }, high: { value: 1 } });
    const put = (geometry, material, order) => {
        const points = new Points(geometry, material);
        points.renderOrder = order;
        points.frustumCulled = points.visible = false;
        scene.add(points);
        return points;
    };
    const lives = (kind, material, order) => {
        const geometry = new BufferGeometry(), position = new BufferAttribute(new Float32Array(MOST * 3), 3), own = new BufferAttribute(new Float32Array(MOST * 2), 2);
        geometry.setAttribute('position', position);
        geometry.setAttribute('own', own);
        let square = null;
        return {
            points: put(geometry, material(uniforms()), order),
            around(x, y) {
                const here = `${Math.floor(x / kind.side)},${Math.floor(y / kind.side)}`;
                if (here === square) return;
                square = here;
                const homes = homesAround(x, y, kind);
                for (let i = 0; i < homes.length / 4; i++) { const [a, b, up, seed] = homes.slice(i * 4, i * 4 + 4); position.setXYZ(i, a, b, 0); own.setXY(i, up, seed); }
                position.needsUpdate = own.needsUpdate = true;
                geometry.setDrawRange(0, homes.length / 4);
            }
        };
    };
    // butterflies are cut out and hide what is behind them, so they come before the dragons; light comes after them
    const day = lives(BUTTERFLIES, butterflies, LAYER.figure - 0.5), night = lives(FIREFLIES, fireflies, LAYER.figure + 2);
    const line = new BufferGeometry(); // a loose V behind the leader
    line.setAttribute('position', new BufferAttribute(new Float32Array(Array.from({ length: FLOCK.birds }, (_, i) => [Math.ceil(i / 2) * (i % 2 ? 6 : -6), Math.ceil(i / 2) * 5 + (i % 3), (i * 0.37) % 1]).flat()), 3));
    const sky = put(line, birds({ ...uniforms(), flock: { value: new Vector4() } }), LAYER.figure - 0.5);

    let on = true, came = null; // came: the flock in the sky, and where the child was then
    return {
        materials: [day.points.material, night.points.material, sky.material],
        show(next) { on = next; },
        update({ seconds, x, y, floor, daytime, weather, high }) {
            const out = whoFlies(daytime, weather), set = (points, much) => {
                points.visible = on && much > 0;
                points.material.uniforms.much.value = much;
                points.material.uniforms.high.value = high;
                return points.visible;
            };
            if (set(day.points, out.butterflies)) day.around(x, y);
            if (set(night.points, out.fireflies)) night.around(x, y);
            const flock = flockAt(seconds);
            if (!set(sky, flock ? out.birds : 0)) return;
            if (came?.nth !== flock.nth) came = { nth: flock.nth, x, y, floor };
            sky.material.uniforms.flock.value.set(came.x + flock.x, came.y + flock.y, came.floor + FLOCK.high, Math.atan2(flock.way[1], flock.way[0]));
            line.setDrawRange(0, flock.birds);
        }
    };
}
