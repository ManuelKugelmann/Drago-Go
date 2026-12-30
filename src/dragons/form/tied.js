// The ribbon of ribbon.js as a mesh on the bones of a dragon: cloth, in the light that falls on the dragon, with the same thin line at its edges.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, NoColorSpace, ShaderMaterial, SkinnedMesh } from 'three';
import { ribbonOf } from './ribbon.js';
import { INKED, LAMP } from './shade.js';

const WARM = [1.05, 1.03, 1], COOL = [0.60, 0.57, 0.68], LARGEST = 1.6; // px its line is wide
const CLOTH = {
    vertexShader: `#include <common>
#include <skinning_pars_vertex>
attribute vec2 cloth; varying vec2 on; varying vec3 vN, vP;
void main() {
    on = cloth;
    vec3 transformed = position, objectNormal = normal;
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec4 there = modelMatrix * vec4(transformed, 1.);
    vN = mat3(modelMatrix) * objectNormal; vP = there.xyz;
    gl_Position = projectionMatrix * viewMatrix * there;
}`,
    fragmentShader: `uniform vec3 sun, lampAt[2], lampTone[2], tone; uniform float line; varying vec2 on; varying vec3 vN, vP;
${LAMP}${INKED}
void main() {
    vec3 n = normalize(vN), to = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(cameraPosition - vP);
    float edge = clamp((on.x - 1.) / max(fwidth(on.x), 1e-4) + min(line * 1.6, ${LARGEST.toFixed(1)}) + .5, 0., 1.), faces = dot(n, to);
    if (faces < 0.) n = -n;
    float lit = dot(n, sun) * .5 + .5;
    vec3 c = tone * on.y * (.95 + .08 * sin(on.x * 5.)), made = c * (mix(vec3(${COOL}), vec3(${WARM}), smoothstep(.24, .66, lit)) + lamp(n, lampAt[0], lampTone[0]) + lamp(n, lampAt[1], lampTone[1]));
    made = mix(made, inked(c, vP, lit), .82 * max(edge, smoothstep(.22, .06, abs(faces)))); // where it turns away, its line goes on
    gl_FragColor = vec4(airOver(made), 1.);
}`,
};

/** mesh: of the dragon, at: where its bones are at rest, tone: of ribbonTone(), uniforms: of its form (sun, lampAt, lampTone, line), air: as there -> { mesh, dispose() } or null: it has no neck to tie it round */
export function createTied(dragon, at, tone, uniforms, air) {
    const { attributes: { position, rough, skinIndex, skinWeight }, index } = dragon.geometry, made = ribbonOf({ positions: position.array, rough: rough.array, held: skinIndex.array, weights: skinWeight.array, index: index.array }, at);
    if (!made) return null;
    const geometry = new BufferGeometry(), { sun, lampAt, lampTone, line } = uniforms;
    for (const [key, size] of [['position', 3], ['normal', 3], ['cloth', 2], ['skinWeight', 4]]) geometry.setAttribute(key, new BufferAttribute(Float32Array.from(made[key]), size));
    geometry.setAttribute('skinIndex', new BufferAttribute(Float32Array.from(made.skinIndex), 4)); // decimals, as in form.js (attributeOf)
    geometry.setIndex(made.index);
    const material = new ShaderMaterial({ vertexShader: CLOTH.vertexShader, fragmentShader: `${air.code}\n${CLOTH.fragmentShader}`, uniforms: { sun, lampAt, lampTone, line, tone: { value: new Color().setRGB(...tone, NoColorSpace) }, ...air.uniforms }, side: DoubleSide });
    const mesh = new SkinnedMesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.bind(dragon.skeleton, dragon.bindMatrix);
    return { mesh, dispose(spared) { geometry.dispose(); if (!spared?.has(material)) material.dispose(); } };
}
