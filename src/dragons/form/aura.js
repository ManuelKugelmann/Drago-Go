// What comes off a dragon as a 3D form (data/dragonAuras.js), stays behind its tail and comes with its breath (wake.js): small sprites among its limbs, hidden by what is before them.
import { AddEquation, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { driftOf, startsOf } from './drift.js';
import { CLOUDY, createWake, WAKE } from './wake.js';

const WARM = [1, 0.8, 0.42]; // the heart of every spark, whatever its land: a dragon's magic is warm light (docs/briefing.md)
const LANDING = 0.05, ROUND = 6, SLOWEST = 0.1; // heights over the ground where a drop goes out; seconds of one round, of one picture at the most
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
    bool cloud = now.y >= ${CLOUDY.toFixed(1)};
    float r = length(at), a, heart = 0.; vec3 c = mix(tone, last, cloud ? now.y - ${CLOUDY.toFixed(1)} : now.y);
    if (cloud) { float turn = atan(at.y, at.x); a = smoothstep(1., .15, r * (1. + .13 * sin(turn * 3. + now.y * 5.) + .08 * sin(turn * 7. - now.y * 4.))); a *= a * .75; c = mix(c, vec3(1.), .5 * (1. - own)); }
    else if (shape < .5) { a = .85 * smoothstep(.50, .22, r) + .30 * smoothstep(1., .2, r); heart = smoothstep(.40, .0, r); }
    else if (shape < 1.5) { vec2 b = abs(at); a = smoothstep(1., .0, r) * smoothstep(.16, .0, min(b.x, b.y) + .10 * r) + .8 * smoothstep(.30, .06, r); heart = smoothstep(.30, .08, r); }
    else if (shape < 2.5) { float wide = at.y < -.25 ? length(at + vec2(0., .25)) / .62 : abs(at.x) / max(.62 * (1. - (at.y + .25) / 1.2), .01); a = .8 * smoothstep(1., .7, wide) * step(at.y, .95); heart = .85 * smoothstep(.46, .05, length(at - vec2(.04, -.30))); c = mix(c, vec3(1.), .75 * smoothstep(.22, .05, length(at - vec2(-.18, -.25)))); }
    else { a = smoothstep(.95, .6, r); heart = .7 * smoothstep(.8, .1, r); }
    c = mix(c, mix(vec3(${WARM.join()}), vec3(1., .98, .9), heart * heart * .6), heart); // warm, and nearly white in its very middle
    a = min(a, 1.) * now.x; if (a < .01) discard;
    gl_FragColor = vec4(mix(airOver(c), c, max(own, heart)), 1.) * a;
}`;

/** aura: one of AURAS, about: whether it comes off its body too, air: as in form.js -> { mesh, show(at: 0..1 round and round, placeOf(bone, [x, y, z]) -> Vector3 in the world, large: px or units of a height,
 * floor: how high the ground lies there, nothing is seen below it, wake: what goes into step() of wake.js, places in heights), dispose() } */
export function createAura(aura, about, air) {
    const starts = about ? startsOf(aura) : [], many = starts.length + WAKE, geometry = new InstancedBufferGeometry(), plane = new PlaneGeometry(1, 1), middles = new InstancedBufferAttribute(new Float32Array(many * 3), 3), states = new InstancedBufferAttribute(new Float32Array(many * 4), 4);
    geometry.index = plane.index;
    geometry.setAttribute('position', plane.attributes.position);
    geometry.setAttribute('middle', middles);
    geometry.setAttribute('state', states);
    const uniforms = { tone: { value: new Vector3(...aura.tone) }, last: { value: new Vector3(...aura.last) }, shape: { value: aura.shape }, own: { value: aura.own }, large: { value: 1 }, ...air.uniforms };
    const material = new ShaderMaterial({ vertexShader, fragmentShader: `${air.code}\n${fragmentShader}`, uniforms, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }), mesh = new Mesh(geometry, material);
    mesh.frustumCulled = mesh.visible = false;
    mesh.renderOrder = 1; // what the body hides is known by then
    const above = (high, floor, large) => Math.min(1, Math.max(0, (high - floor) / (LANDING * large)));
    let wake = createWake(aura), before = null;
    return {
        mesh,
        show(at, placeOf, large, floor = -Infinity, now = null) {
            uniforms.large.value = large;
            starts.forEach((start, i) => {
                const { off: [x, y, z], size, light, turn, share } = driftOf(aura, start, at), place = placeOf(start.bone, start.at), high = place.y + y * large;
                middles.setXYZ(i, place.x + x * large, high, place.z + z * large);
                states.setXYZW(i, size, light * above(high, floor, large), turn, share);
            });
            if (now) {
                wake.step(before === null ? 0 : Math.min(SLOWEST, (((at - before) % 1) + 1) % 1 * ROUND), now);
                before = at;
                wake.each(({ at: [x, y, z], size, light, turn, share }, i) => {
                    middles.setXYZ(starts.length + i, x * large, y * large, z * large);
                    states.setXYZW(starts.length + i, size, light * above(y * large, floor, large), turn, share);
                });
            }
            middles.needsUpdate = states.needsUpdate = true;
            mesh.visible = true;
        },
        /** Nothing is left in the air: it is somewhere else now, or was not seen for a while. */
        clear() { mesh.visible = false; if (before !== null) wake = createWake(aura); before = null; },
        dispose(spared) { geometry.dispose(); plane.dispose(); if (!spared?.has(material)) material.dispose(); },
    };
}
