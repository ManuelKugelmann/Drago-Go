// Butterflies by day, fireflies when it gets dark: points of the world; birds in the sky: small bodies. Houses and trees hide them all. One call for each kind; how
// they move the graphics card works out by itself, the page only says who lives around the child (three/fliers.js).
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Mesh, Points, ShaderMaterial, Vector4 } from 'three';
import { WRIST, birdForm, flockPlaces } from '../../three/bird.js';
import { BUTTERFLIES, FIREFLIES, FLIERS_M, FLOCK, MOST, flockAt, homesAround, whoFlies } from '../../three/fliers.js';
import { CUT, FAR, HAZE, LAND, PLACE, shared } from './materials.js';
import { LAYER } from './world.js';

/** The birds are drawn so many times as large as bird.js makes them. */
const BIRD = 1.35;
/** From so near on, metres from the eye, a butterfly or a firefly does not get any larger. */
const NEAR_M = 60;
const float = (number) => number.toFixed(2); // as the shaders want it
// own.x: how high above the ground, own.y: 0..1, another one for each. size(): metres -> px; much: how many are out, they come and go by their size
const LIVES = `attribute vec2 own; uniform float time, much, high; uniform vec3 reach; ${FAR} ${LAND}
    float size(float metres) { return metres * much * smoothstep(${float(FLIERS_M[1])}, ${float(FLIERS_M[0])}, distance(position.xy, reach.xy)) * projectionMatrix[1][1] * 0.5 * high / max(${float(NEAR_M)}, gl_Position.w); }
    void shown(float px) { gl_PointSize = px; if (px < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`;
const POINT = 'vec2 p = gl_PointCoord * 2.0 - 1.0;';

function butterflies(uniforms) {
    return new ShaderMaterial({
        uniforms,
        vertexShader: `${LIVES} varying vec2 vTurn; varying float vOpen, vSoft; varying vec3 vHue;
            const vec3 hues[5] = vec3[5](vec3(0.95, 0.93, 0.86), vec3(0.93, 0.80, 0.38), vec3(0.87, 0.53, 0.27), vec3(0.50, 0.63, 0.84), vec3(0.93, 0.88, 0.72));
            void main() {
                float p = own.y * 40.0;
                vec2 at = position.xy + vec2(sin(time * 0.37 + p) * 9.0 + sin(time * 0.91 + p * 2.0) * 3.0, cos(time * 0.29 + p * 1.7) * 9.0 + sin(time * 0.83 + p * 2.6) * 3.0);
                vec3 place = vec3(at, land(at) + own.x + 1.6 * sin(time * 1.3 + p) + 0.6 * abs(sin(time * 7.0 + p)));
                ${PLACE}
                float turn = 0.7 * sin(time * 0.61 + p * 3.0);
                vTurn = vec2(cos(turn), sin(turn)); vOpen = 0.25 + 0.75 * abs(sin(time * 8.0 + p * 5.0)); vHue = hues[int(own.y * 4.99)];
                float px = size(${float(BUTTERFLIES.size)});
                vSoft = clamp(3.0 / max(px, 1.0), 0.03, 0.2);
                shown(px);
            }`,
        fragmentShader: `varying vec2 vTurn; varying float vOpen, vSoft; varying vec3 vHue; ${HAZE}
            void main() {
                ${POINT}
                p = vec2(dot(p, vTurn), dot(p, vec2(-vTurn.y, vTurn.x)));
                // one side, seen from the root of its wings, up is positive; how far out on the upper and on the lower wing, 1 is the edge
                vec2 q = vec2(abs(p.x) / vOpen - 0.04, -p.y - 0.04);
                float r = length(q), a = atan(q.y, q.x);
                float fore = r / max(0.001, 0.98 * pow(max(0.0, cos((a - 0.62) * 1.5)), 0.55) * (1.0 - 0.10 * sin((a - 0.62) * 2.4)));
                float hind = r / max(0.001, 0.72 * sqrt(max(0.0, cos((a + 0.80) * 1.55))) * (1.0 + 0.035 * cos(a * 15.0)));
                float wing = min(fore, hind), body = length((p - vec2(0.0, 0.02)) / vec2(0.065, 0.44));
                float there = smoothstep(1.0 + vSoft, 1.0 - vSoft, min(wing, body));
                if (there < 0.05) discard;
                // dark at the edge and at the tips, with a light spot there; veins, the line where the wings meet, and a spot on the lower one
                float tip = fore < hind ? smoothstep(0.62, 0.80, r) * smoothstep(0.25, 0.75, a) : 0.0;
                float dark = max(max(0.75 * smoothstep(0.80, 0.94, wing), 0.85 * tip), max(0.35 * smoothstep(0.10, 0.0, abs(fore - hind)) * smoothstep(0.2, 0.5, r), max(0.18 * smoothstep(0.16, 0.0, abs(sin(a * 6.0))) * smoothstep(0.35, 0.6, wing), 0.45 * smoothstep(0.10, 0.07, length(q - vec2(0.30, -0.36))))));
                vec3 c = mix(vHue * (0.86 + 0.2 * smoothstep(0.9, 0.1, wing)), mix(vec3(0.27, 0.21, 0.19), vHue * 0.5, 0.25), dark);
                c = mix(c, vec3(0.97, 0.95, 0.90), tip * smoothstep(0.075, 0.045, length(q - vec2(0.60, 0.52))));
                gl_FragColor = vec4(hazed(mix(vec3(0.24, 0.18, 0.16), c, smoothstep(0.8, 1.1, body))), there);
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
                float before = max(gl_Position.w - ${float(FIREFLIES.before)}, gl_Position.w * 0.5); // tested as if it were so much nearer: the ground must not cut its light off
                gl_Position.z = (projectionMatrix[3][2] - projectionMatrix[2][2] * before) / before * gl_Position.w;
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

/** Small bodies (three/bird.js). position, tone: a corner of the bird; at: its place in the flock. flock: the leader's place and where it flies, as an angle; lean: into the bend. */
function birds(uniforms) {
    return new ShaderMaterial({
        uniforms,
        vertexShader: `attribute float tone; attribute vec4 at; uniform vec4 flock; uniform float time, much, lean; varying float vTone; varying vec3 vPlace; ${FAR}
            void main() {
                float p = at.w * 6.28, wing = abs(position.x), wrist = ${float(WRIST)}, side = sign(position.x);
                // a few beats, then it glides with its wings a little raised; the outer half of the wing follows the inner one
                float beats = smoothstep(-0.35, 0.15, sin(time * 0.8 + p)), beat = time * 9.0 + p * 3.0;
                float inner = 0.14 + beats * 0.55 * sin(beat), outer = inner - 0.10 + beats * 0.55 * sin(beat - 1.1);
                vec3 q = position;
                if (tone > 1.5 && wing > 0.0) {
                    float within = min(wing, wrist), rest = wing - within;
                    q.x = side * (within * cos(inner) + rest * cos(outer)); q.z += within * sin(inner) + rest * sin(outer);
                }
                q.z -= beats * 0.10 * sin(beat); // the trunk rises as the wings press down
                float tilt = -0.45 * lean + 0.12 * sin(time * 0.7 + p), way = flock.w + 0.07 * sin(time * 0.5 + p * 2.0);
                q.xz = vec2(q.x * cos(tilt) + q.z * sin(tilt), q.z * cos(tilt) - q.x * sin(tilt));
                vec2 ahead = vec2(cos(way), sin(way)), right = vec2(ahead.y, -ahead.x), lead = vec2(cos(flock.w), sin(flock.w));
                vec3 place = flock.xyz + vec3(vec2(lead.y, -lead.x) * at.x - lead * at.y, at.z + 1.5 * sin(time * 0.9 + p)) + ${float(BIRD)} * much * vec3(right * q.x + ahead * q.y, q.z);
                vTone = tone; vPlace = place;
                ${PLACE}
            }`,
        fragmentShader: `varying float vTone; varying vec3 vPlace; ${HAZE}
            void main() {
                // dark above, light below; the wings from below are lit through a little, darker towards their tips
                vec3 normal = normalize(cross(dFdx(vPlace), dFdy(vPlace))); // it looks towards the eye
                float under = smoothstep(0.25, -0.25, normal.z);
                vec3 back = vec3(0.27, 0.29, 0.34), belly = vec3(0.80, 0.77, 0.71);
                vec3 c = vTone < 1.5 ? mix(back, belly, smoothstep(0.35, 0.75, vTone)) : mix(mix(vec3(0.33, 0.35, 0.40), vec3(0.58, 0.57, 0.57), under), back, 0.85 * smoothstep(2.0, 2.7, vTone));
                gl_FragColor = vec4(hazed(c * (0.88 + 0.2 * max(normal.z, 0.0))), 1.0);
            }`,
        side: DoubleSide
    });
}

/** -> { materials, show(on), update({ seconds, x, y, floor: where the child is, daytime, weather, high: px of the picture }) } */
export function createFliers(scene) {
    const uniforms = () => ({ ...shared, much: { value: 0 }, high: { value: 1 } });
    const put = (points, order) => {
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
            points: put(new Points(geometry, material(uniforms())), order),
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
    const form = birdForm(), corners = form.length / 4, flying = new BufferGeometry(), all = flockPlaces(FLOCK.birds); // one bird after the other, so a smaller flock is the first ones
    flying.setAttribute('position', new BufferAttribute(new Float32Array(all.flatMap(() => form.filter((_, i) => i % 4 < 3))), 3));
    flying.setAttribute('tone', new BufferAttribute(new Float32Array(all.flatMap(() => form.filter((_, i) => i % 4 === 3))), 1));
    flying.setAttribute('at', new BufferAttribute(new Float32Array(all.flatMap((place) => Array(corners).fill(place).flat())), 4));
    const sky = put(new Mesh(flying, birds({ ...uniforms(), flock: { value: new Vector4() }, lean: { value: 0 } })), LAYER.figure - 0.5);

    let on = true, came = null; // came: the flock in the sky, and where the child was then
    return {
        materials: [day.points.material, night.points.material, sky.material],
        show(next) { on = next; },
        update({ seconds, x, y, floor, daytime, weather, icy, high }) {
            const out = whoFlies(daytime, weather, icy ? 1 : shared.season.value.z), set = (points, much) => {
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
            sky.material.uniforms.lean.value = flock.lean;
            flying.setDrawRange(0, flock.birds * corners);
        }
    };
}
