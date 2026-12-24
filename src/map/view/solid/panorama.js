// The mountains at the horizon (three/panorama.js) in the light of the hour: a strip far behind the hills, coloured as a drawing: a light and a shaded side, thin lines
// where one mountain stands before the next, rock and snow at the heights they have, in the same air as the land.
import { BufferAttribute, BufferGeometry, CustomBlending, DataTexture, LinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, RGBAFormat, ShaderMaterial, SrcAlphaFactor, Vector2, ZeroFactor } from 'three';
import { EYE_M } from '../../three/horizon.js';
import { HIGH_STEP, TO_M, snowFrom } from '../../three/panorama.js';
import { SURFACE } from '../../three/surfaces.js';
import { BEHIND, LEFT_OVER, SKIN, VEIL, skinned } from './materials.js';

const RISE_MS = 1400, PARTS = 96;
/** It stands so far away, metres. */
const AT = 65_000;

function material(skins) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), up: { value: 0 }, drawn: { value: null }, point: { value: new Vector2(1, 1) }, snowy: { value: snowFrom(new Date().getMonth()) } },
        vertexShader: `uniform float up; varying vec2 vUv; varying float vRise;
            void main() {
                vUv = uv; vec3 place = (modelMatrix * vec4(position.xy, mix(${EYE_M}.0, position.z, up), 1.0)).xyz;
                vRise = (place.z - cameraPosition.z) / distance(place.xy, cameraPosition.xy);
                gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0); ${BEHIND}
            }`,
        fragmentShader: `uniform sampler2D drawn; uniform vec2 point; uniform vec3 light; uniform float snowy; varying vec2 vUv; varying float vRise; ${VEIL} ${SKIN}
            void main() {
                vec4 seen = texture2D(drawn, vUv);
                if (seen.a < 0.02) discard;
                vec4 over = texture2D(drawn, vUv + vec2(0.0, point.y));
                vec3 brush = skin(${SURFACE.wood}.0, vUv / point * vec2(0.16, 0.30));
                float sun = smoothstep(0.60, 0.70, seen.r + 0.10 * (brush.g - 1.0)), high = seen.g * ${255 * HIGH_STEP}.0 + 420.0 * (brush.r - 1.0);
                vec3 wood = mix(vec3(0.25, 0.37, 0.43), vec3(0.40, 0.53, 0.50), sun), rock = mix(vec3(0.42, 0.49, 0.61), vec3(0.70, 0.71, 0.71), sun), snow = mix(vec3(0.68, 0.77, 0.90), vec3(0.98, 0.97, 0.95), sun);
                vec3 c = mix(mix(wood, rock, smoothstep(1250.0, 1700.0, high)), snow, max(smoothstep(snowy, snowy + 400.0, high + 500.0 * (sun - 0.5)), 0.7 * weather.w)) * mix(vec3(1.0), brush, 0.35);
                // the line of a drawing, in a deep tone of the mountain itself: at its edge before the sky and before what is farther
                float line = max(smoothstep(0.012, 0.035, over.b - seen.b), 0.8 * (1.0 - over.a));
                c = mix(c, c * vec3(0.42, 0.50, 0.66), 0.75 * line);
                // the more air the farther; the feet stand in the mist of the plain, and behind clouds little is left
                c = airy(c * light, seen.b * ${TO_M}.0);
                // the feet stand in the haze of the plain, and behind clouds little is left
                gl_FragColor = vec4(mix(c, veil(vRise), max(0.35 * (1.0 - smoothstep(0.0, 0.022, vRise)), 0.6 * smoothstep(0.4, 1.0, weather.y))), seen.a);
            }`,
        // it blends, but is not called transparent (far.js)
        ...LEFT_OVER, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor
    });
}

function strip({ from, wide, low, high }) {
    const points = [], uvs = [], indices = [];
    for (let i = 0; i <= PARTS; i++) {
        const turn = from + (i / PARTS) * wide;
        for (const v of [0, 1]) { points.push(Math.sin(turn) * AT, Math.cos(turn) * AT, EYE_M + Math.tan(low + (high - low) * v) * AT); uvs.push(i / PARTS, v); }
        if (i < PARTS) { const at = i * 2; indices.push(at, at + 2, at + 3, at, at + 3, at + 1); }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    geometry.setIndex(indices);
    return geometry;
}

/** still: they do not rise, they are just there. -> { material, take({ x, y, panorama }), step(now) -> whether they move, clear() } */
export function createPanorama(scene, { skins, relief, order, still }) {
    const paint = material(skins), { uniforms } = paint, mesh = new Mesh(new BufferGeometry(), paint);
    mesh.renderOrder = order;
    mesh.frustumCulled = mesh.visible = false;
    scene.add(mesh);
    let start = null;
    const drop = () => { mesh.visible = false; mesh.geometry.dispose(); uniforms.drawn.value?.dispose(); uniforms.drawn.value = null; };
    return {
        material: paint,
        take({ x, y, panorama }) {
            drop();
            if (!panorama) return;
            const { columns, rows, data } = panorama, texture = new DataTexture(data, columns, rows, RGBAFormat);
            texture.minFilter = texture.magFilter = LinearFilter;
            texture.needsUpdate = true;
            uniforms.drawn.value = texture;
            uniforms.point.value.set(1 / columns, 1 / rows);
            mesh.geometry = strip(panorama);
            mesh.position.set(x, y, 0);
            mesh.visible = true;
        },
        step(now) {
            if (!mesh.visible) return false;
            mesh.position.z = relief.at(mesh.position.x, mesh.position.y);
            start ??= now;
            const t = still ? 1 : Math.min(1, (now - start) / RISE_MS), was = uniforms.up.value;
            uniforms.up.value = 1 - (1 - t) ** 3;
            return was < 1;
        },
        clear() { drop(); start = null; uniforms.up.value = 0; }
    };
}
