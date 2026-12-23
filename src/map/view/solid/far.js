// The woods and villages far behind the land (three/far.js): upright strips, each painted by the graphics card as a row of
// treetops or of small houses, over the hills (ridges.js) and under everything else. All of them are drawn in one go.
import { BufferAttribute, CustomBlending, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, SrcAlphaFactor, Vector2, ZeroFactor } from 'three';
import { CHURCH, FAR_M, FAR_PARTS, NEEDLES, VILLAGE } from '../../three/far.js';
import { VEIL, shared } from './materials.js';

const RISE_MS = 1400;

function farMaterial() {
    return new ShaderMaterial({
        uniforms: { ...shared, up: { value: 0 }, middle: { value: new Vector2() } },
        vertexShader: `attribute vec4 spot; attribute vec2 what; uniform vec2 right, middle; uniform vec3 upright; uniform float up; varying vec2 vAt; varying float vRise, vAway, vKind, vOwn;
            void main() {
                vKind = floor(what.x + 0.5); vOwn = what.y * 91.0; vAt = position.xy; vAway = distance(spot.xy, middle);
                // the farther, the taller they are painted, as one remembers them
                float tall = (vKind == ${CHURCH}.0 ? 58.0 : vKind == ${VILLAGE}.0 ? 34.0 : 40.0) * sqrt(spot.w / 160.0) * (0.85 + 0.3 * what.y) * up;
                vec3 place = (modelMatrix * vec4(spot.xyz + vec3(right * (position.x - 0.5) * spot.w, 0.0) + upright * (position.y - 0.12) * tall, 1.0)).xyz;
                vRise = (place.z - cameraPosition.z) / distance(place.xy, cameraPosition.xy);
                gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0); gl_Position.z = 0.0;
            }`,
        fragmentShader: `uniform vec3 light; uniform float lamps, up; varying vec2 vAt; varying float vRise, vAway, vKind, vOwn; ${VEIL}
            float dice(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
            vec4 all = vec4(0.0); float lamp = 0.0;
            // something with its upper edge at top lies over what is there already; within: 0 beside it, 1 on it
            void lay(vec3 c, float top, float soft, float within) { all = mix(all, vec4(c, 1.0), clamp((top - vAt.y) / soft + 0.5, 0.0, 1.0) * within); }
            void lay(vec3 c, float top, float soft) { lay(c, top, soft, 1.0); }
            void main() {
                float soft = max(0.01, fwidth(vAt.y)), ends = smoothstep(0.0, 0.2, vAt.x) * smoothstep(1.0, 0.8, vAt.x);
                // between the corners it is not quite a whole number any more
                int kind = int(vKind + 0.5); bool trees = kind < ${VILLAGE}, needles = kind == ${NEEDLES};
                vec3 leaf = needles ? vec3(0.13, 0.33, 0.34) : vec3(0.22, 0.42, 0.20);
                // treetops, those behind darker and higher
                for (int k = 0; k < (trees ? 3 : 0); k++) {
                    float row = float(k), x = vAt.x * (needles ? 11.0 : 8.0) + row * 0.37 + vOwn, one = floor(x), off = fract(x) * 2.0 - 1.0, own = dice(one + row * 31.0);
                    float high = (0.98 - 0.24 * row) * (0.72 + 0.28 * own) * (0.35 + 0.65 * ends), top = needles ? high * (1.0 - 0.62 * abs(off)) : high * (1.0 - 0.36 * off * off);
                    float lit = 1.0 - smoothstep(0.0, 0.42, (top - vAt.y) / high);
                    lay(leaf * (0.72 + 0.16 * row + 0.12 * own) * mix(0.80, needles ? 1.30 : 1.45, lit * (off < 0.15 ? 1.0 : 0.55)), top, soft);
                }
                if (!trees) {
                    // two rows of houses, the one behind higher and paler, no two alike, and round trees before each
                    for (int k = 0; k < 2; k++) {
                        float row = float(k), x = vAt.x * (6.2 + 1.6 * row) + vOwn + row * 5.3, one = floor(x) + row * 17.0, own = dice(one), size = 0.62 + 0.38 * dice(one + 11.0);
                        float fine = fwidth(vAt.x) * (6.2 + 1.6 * row) * 2.0 / size, off = abs(fract(x) - 0.5 - (1.0 - size) * (dice(one + 5.0) - 0.5) * 0.8) * 2.0 / size, wall = 0.40 - 0.18 * row + 0.12 * dice(one + 7.0);
                        if (own > 0.2 && ends > 0.25) {
                            vec3 tile = mix(own < 0.75 ? vec3(0.80, 0.33, 0.16) : own < 0.88 ? vec3(0.60, 0.22, 0.14) : vec3(0.30, 0.40, 0.56), vec3(0.62, 0.52, 0.46), 0.35 * (1.0 - row));
                            // one side of the roof lies in the light
                            lay(tile * (0.88 + 0.22 * step(fract(x), 0.5)), wall + (0.17 + 0.12 * dice(one + 2.0)) * (1.0 - smoothstep(dice(one + 9.0) * 0.55, 0.9, off)), soft, clamp((0.9 - off) / fine + 0.5, 0.0, 1.0));
                            lay(vec3(0.93, 0.88, 0.76) * (0.90 + 0.10 * row), wall, soft, clamp((0.76 - off) / fine + 0.5, 0.0, 1.0));
                            if (off < 0.76) { lamp = lamps * step(0.4, dice(one + 3.0)) * step(0.12, off) * step(off, 0.42) * step(vAt.y, wall - 0.05) * step(wall - 0.13, vAt.y); }
                        }
                        float tree = vAt.x * (9.0 - 2.0 * row) + vOwn * 1.7 + row * 3.1, crown = floor(tree), round = fract(tree) * 2.0 - 1.0, tall = (0.44 - 0.20 * row) * (0.5 + 0.7 * dice(crown + 23.0)) * (0.35 + 0.65 * ends) * (1.0 - 0.45 * round * round);
                        if (dice(crown + 41.0) > 0.35) { if (vAt.y < tall) lamp = 0.0; lay(leaf * (0.95 + 0.35 * dice(crown + 13.0)), tall, soft); }
                    }
                    if (kind == ${CHURCH}) {
                        float side = abs(vAt.x - 0.5) / 0.024;
                        if (side < 1.25) lay(dice(vOwn) < 0.5 ? vec3(0.22, 0.42, 0.40) : vec3(0.62, 0.24, 0.16), 0.74 + 0.26 * (1.0 - side / 1.25), soft);
                        if (side < 1.0) lay(vec3(0.95, 0.91, 0.80), 0.74, soft);
                    }
                }
                if (all.a < 0.02) discard;
                vec3 c = mix(all.rgb, vec3(0.90, 0.95, 1.0), 0.8 * weather.w * smoothstep(0.2, 0.42, vAt.y));
                // their feet are lost in the mist; the nearest just come out of it, and the farthest are blue with air. An eye high above looks down into the mist, not along it
                float thick = max(0.60 + 0.10 * (1.0 - smoothstep(1250.0, 1900.0, vAway)) + 0.18 * smoothstep(2500.0, ${FAR_M}.0, vAway), smoothstep(0.0, 0.8, weather.z));
                float down = smoothstep(0.02, 0.075, -vRise);
                thick = mix(thick, 0.95, down);
                gl_FragColor = vec4(mix(mix(c * light, veil(vRise), thick), vec3(1.0, 0.82, 0.46), lamp * (0.8 - 0.5 * down) * (1.0 - smoothstep(0.0, 0.8, weather.z))), all.a * up * smoothstep(0.02, 0.42, vAt.y));
            }`,
        // it blends, but is not called transparent: three.js draws all that is transparent after the land and the houses, and then it would cover them
        depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor
    });
}

/** still: they do not rise, they are just there. -> { material, take({ x, y, spots }), step(now) -> whether they move, clear(), leave(): none any more, for a slow phone } */
export function createFar(scene, { relief, order, still }) {
    const material = farMaterial();
    let mesh = null, start = null, left = false;
    const drop = () => { if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); mesh = null; } };
    return {
        material,
        take({ x, y, spots }) {
            drop();
            if (left || !spots.length) return;
            const geometry = new InstancedBufferGeometry(), numbers = new InstancedInterleavedBuffer(spots, FAR_PARTS);
            geometry.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
            geometry.setIndex([0, 1, 2, 0, 2, 3]);
            geometry.setAttribute('spot', new InterleavedBufferAttribute(numbers, 4, 0));
            geometry.setAttribute('what', new InterleavedBufferAttribute(numbers, 2, 4));
            geometry.instanceCount = spots.length / FAR_PARTS;
            mesh = new Mesh(geometry, material);
            mesh.renderOrder = order;
            mesh.frustumCulled = false;
            material.uniforms.middle.value.set(x, y);
            scene.add(mesh);
        },
        step(now) {
            if (!mesh) return false;
            const { x, y } = material.uniforms.middle.value;
            mesh.position.z = relief.at(x, y);
            start ??= now;
            const t = still ? 1 : Math.min(1, (now - start) / RISE_MS), was = material.uniforms.up.value;
            material.uniforms.up.value = 1 - (1 - t) ** 3;
            return was < 1;
        },
        clear() { drop(); start = null; material.uniforms.up.value = 0; },
        leave() { left = true; drop(); }
    };
}
