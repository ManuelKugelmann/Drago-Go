// What comes off a dragon as a 3D form (data/dragonAuras.js): small sprites among its limbs, hidden by what is before them.
import { AddEquation, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { driftOf, startsOf } from './drift.js';

const LANDING = 0.05; // heights over the ground where a drop goes out
const vertexShader = `
attribute vec3 middle; attribute vec4 state; // size, light, turn, how far on its way
uniform float large; varying vec2 at; varying vec2 now;
void main() {
    at = position.xy * 2.; now = state.yw;
    float c = cos(state.z), s = sin(state.z);
    vec4 seen = viewMatrix * vec4(middle, 1.); seen.xy += mat2(c, s, -s, c) * position.xy * 2. * state.x * large;
    gl_Position = projectionMatrix * seen;
}`;
const fragmentShader = `
uniform vec3 tone, last; uniform float shape, own; varying vec2 at; varying vec2 now;
void main() {
    float r = length(at), a; vec3 c = mix(tone, last, now.y);
    if (shape < .5) { a = .85 * smoothstep(.50, .22, r) + .30 * smoothstep(1., .2, r); c = mix(c, vec3(1., .97, .86), .55 * smoothstep(.34, .0, r)); }
    else if (shape < 1.5) { vec2 b = abs(at); a = smoothstep(1., .0, r) * smoothstep(.16, .0, min(b.x, b.y) + .10 * r) + .8 * smoothstep(.30, .06, r); }
    else if (shape < 2.5) { float wide = at.y < -.25 ? length(at + vec2(0., .25)) / .62 : abs(at.x) / max(.62 * (1. - (at.y + .25) / 1.2), .01); a = .8 * smoothstep(1., .7, wide) * step(at.y, .95); c = mix(c, vec3(1.), .75 * smoothstep(.22, .05, length(at - vec2(-.18, -.25)))); }
    else a = smoothstep(.95, .6, r);
    a = min(a, 1.) * now.x; if (a < .01) discard;
    gl_FragColor = vec4(mix(airOver(c), c, own), 1.) * a;
}`;

/** aura: one of AURAS, air: as in form.js -> { mesh, show(at: 0..1 round and round, placeOf(bone, [x, y, z]) -> Vector3 in the world, large: px or units of a height, floor: how high the ground lies there, nothing is seen below it), dispose() } */
export function createAura(aura, air) {
    const starts = startsOf(aura), geometry = new InstancedBufferGeometry(), plane = new PlaneGeometry(1, 1), middles = new InstancedBufferAttribute(new Float32Array(starts.length * 3), 3), states = new InstancedBufferAttribute(new Float32Array(starts.length * 4), 4);
    geometry.index = plane.index;
    geometry.setAttribute('position', plane.attributes.position);
    geometry.setAttribute('middle', middles);
    geometry.setAttribute('state', states);
    const uniforms = { tone: { value: new Vector3(...aura.tone) }, last: { value: new Vector3(...aura.last) }, shape: { value: aura.shape }, own: { value: aura.own }, large: { value: 1 }, ...air.uniforms };
    const material = new ShaderMaterial({ vertexShader, fragmentShader: `${air.code}\n${fragmentShader}`, uniforms, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }), mesh = new Mesh(geometry, material);
    mesh.frustumCulled = mesh.visible = false;
    mesh.renderOrder = 1; // what the body hides is known by then
    return {
        mesh,
        show(at, placeOf, large, floor = -Infinity) {
            uniforms.large.value = large;
            starts.forEach((start, i) => {
                const { off: [x, y, z], size, light, turn, share } = driftOf(aura, start, at), place = placeOf(start.bone, start.at), high = place.y + y * large;
                middles.setXYZ(i, place.x + x * large, high, place.z + z * large);
                states.setXYZW(i, size, light * Math.min(1, Math.max(0, (high - floor) / (LANDING * large))), turn, share);
            });
            middles.needsUpdate = states.needsUpdate = true;
            mesh.visible = true;
        },
        dispose() { geometry.dispose(); plane.dispose(); material.dispose(); },
    };
}
