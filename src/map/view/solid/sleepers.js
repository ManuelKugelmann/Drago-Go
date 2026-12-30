// What rises from a dragon that sleeps on the map: three letters, z Z Z, one after the other, each larger than the one before. They stand in the scene over its head: far ones are small, trees and houses
// cover them, and the light of the hour lies on them. All of them are drawn in one go.
import { BufferAttribute, CanvasTexture, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LinearMipmapLinearFilter, Mesh, ShaderMaterial } from 'three';
import { UPRIGHT } from '../../three/eye.js';
import { FAR, HAZE, PLACE, shared } from './materials.js';
import { LAYER } from './world.js';

const MOST = 48, SIDE = 128;
/** The three letters, as shares of the dragon's height: how high each is, how far beside the first and above it. */
const LETTERS = [[0.13, 0, 0], [0.18, 0.12, 0.12], [0.25, 0.30, 0.29]];
/** Over the head of one that lies: so far beside its middle and above its feet. */
const HEAD = [0.17, 0.40];

/** The letter, cut out of something thick: its edge shows below and at the right. */
function letter() {
    const canvas = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE }), ctx = canvas.getContext('2d');
    ctx.font = `bold ${SIDE * 0.92}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#3d3350';
    for (let i = 6; i >= 0; i--) ctx.strokeText('Z', SIDE / 2 - 3 + i, SIDE * 0.80 + i);
    ctx.fillStyle = '#b59a72';
    for (let i = 6; i > 0; i--) ctx.fillText('Z', SIDE / 2 - 3 + i, SIDE * 0.80 + i);
    ctx.fillStyle = '#fff4da';
    ctx.fillText('Z', SIDE / 2 - 3, SIDE * 0.80);
    const texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    return texture;
}

/** sleeper: where its feet are, and how high it is; heads: 1 if its head lies at the right, -1 at the left. still: nothing moves. */
export function sleepMaterial(still = false) {
    return new ShaderMaterial({
        defines: still ? { STILL: '' } : {},
        uniforms: { ...shared, picture: { value: null } },
        vertexShader: `attribute vec4 sleeper; attribute float heads; attribute vec4 one; uniform vec2 right; uniform float time; varying vec2 vUv; varying float vThere; ${FAR} ${UPRIGHT}
            void main() {
                #ifdef STILL
                    float gone = 0.4;
                #else
                    float gone = fract(time / 4.2 + fract(dot(sleeper.xy, vec2(0.137, 0.271))) - 0.13 * one.w);
                #endif
                // each comes out of the head small and tilted, stands over it for a while, and drifts on
                float comes = smoothstep(0.0, 0.22, gone), goes = smoothstep(0.62, 0.90, gone), tilt = 0.12 * (goes + 1.5 * comes - 1.5) * heads; vThere = comes * (1.0 - goes);
                vec2 on = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * position.xy * one.x * mix(0.6, 1.0, comes);
                on += vec2((${HEAD[0].toFixed(2)} + one.y) * heads, ${HEAD[1].toFixed(2)} + one.z + one.x * (0.5 - 0.35 * (1.0 - comes) + 0.45 * goes));
                vec3 place = sleeper.xyz + (vec3(right * on.x, 0.0) + uprightAt(sleeper.xyz) * on.y) * sleeper.w;
                vUv = position.xy + 0.5; ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D picture; varying vec2 vUv; varying float vThere; ${HAZE}
            void main() {
                vec4 c = texture2D(picture, vUv); float a = c.a * vThere;
                if (a < 0.02) discard;
                gl_FragColor = vec4(airy(c.rgb / max(c.a, 0.01) * mix(vec3(1.0), light, 0.4), 0.6 * length(vSeen) * (1.0 - weather.z)), a);
            }`,
        side: DoubleSide, transparent: true, depthWrite: false
    });
}

/** -> { lay([{ x, y, z: where its feet are, size: its height, heads: 1 or -1 }]) } */
export function createSleepers(scene, still) {
    const geometry = new InstancedBufferGeometry(), moving = (parts) => new InstancedBufferAttribute(new Float32Array(MOST * parts), parts).setUsage(DynamicDrawUsage), spots = moving(4), heads = moving(1);
    const corners = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(LETTERS.flatMap(() => corners.flatMap(([x, y]) => [x, y, 0]))), 3));
    geometry.setAttribute('one', new BufferAttribute(new Float32Array(LETTERS.flatMap(([high, beside, above], i) => corners.flatMap(() => [high, beside, above, i]))), 4));
    geometry.setAttribute('sleeper', spots);
    geometry.setAttribute('heads', heads);
    geometry.setIndex(LETTERS.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((corner) => i * 4 + corner)));
    geometry.instanceCount = 0;
    const mesh = new Mesh(geometry, sleepMaterial(still));
    mesh.renderOrder = LAYER.figure + 1.5;
    mesh.frustumCulled = mesh.visible = false;
    scene.add(mesh);
    return {
        lay(sleepers) {
            mesh.visible = sleepers.length > 0;
            if (!mesh.visible) return;
            mesh.material.uniforms.picture.value ??= letter();
            geometry.instanceCount = Math.min(MOST, sleepers.length);
            for (let i = 0; i < geometry.instanceCount; i++) {
                const { x, y, z, size, heads: way } = sleepers[i];
                spots.setXYZW(i, x, y, z, size);
                heads.setX(i, way);
            }
            spots.needsUpdate = heads.needsUpdate = true;
        }
    };
}
