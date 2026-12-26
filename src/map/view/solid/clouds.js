// Heaped clouds in the sky (three/clouds.js), painted, in the light of the hour: they stand before the sky and behind the mountains. Until their picture is there, and where it is
// missing, the sky has only the soft ones it draws itself (skyMaterial()).
import { BufferAttribute, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, SrcAlphaFactor, TextureLoader, ZeroFactor } from 'three';
import { artPath } from '../../../art.js';
import { CLOUD_HIGH, CLOUD_SHEET, cloudsAround } from '../../three/clouds.js';
import { BEHIND, LEFT_OVER, shared } from './materials.js';

/** So far away they are drawn, metres: anywhere between the eye and the end of the world. */
const AT = 1000;

function material(sheet) {
    const [cols, rows] = CLOUD_SHEET;
    return new ShaderMaterial({
        uniforms: { ...shared, sheet },
        vertexShader: `attribute vec4 cloud; attribute vec3 look; uniform float time; uniform vec4 weather; varying vec2 vUv; varying float vThere, vLow;
            void main() {
                float around = cloud.x + time * cloud.w, foot = cloud.y, wide = tan(cloud.z * 0.5) * 2.0;
                vThere = smoothstep(look.z - 0.12, look.z, weather.y + 0.02) * (1.0 - weather.z);
                if (vThere < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vec3 to = vec3(sin(around) * cos(foot), cos(around) * cos(foot), sin(foot)), side = vec3(cos(around), -sin(around), 0.0), high = cross(side, to);
                vec3 place = cameraPosition + (to + side * position.x * wide + high * position.y * wide * ${CLOUD_HIGH.toFixed(3)}) * ${AT}.0;
                vUv = (vec2(mod(look.x, ${cols}.0), ${rows - 1}.0 - floor(look.x / ${cols}.0)) + vec2(0.5 + position.x * look.y, position.y)) / vec2(${cols}.0, ${rows}.0);
                vLow = foot + position.y * cloud.z * 0.6;
                gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0); ${BEHIND}
            }`,
        fragmentShader: `uniform sampler2D sheet; uniform vec3 haze, blue, light, glow; uniform vec4 weather; uniform float lamps; varying vec2 vUv; varying float vThere, vLow;
            void main() {
                vec4 seen = texture2D(sheet, vUv);
                if (seen.a < 0.02) discard;
                // the painting tells how light a place is: its rims take the light of the hour, its body the colour of the air
                float lit = smoothstep(0.42, 0.98, seen.r), body = smoothstep(0.30, 0.75, seen.b);
                vec3 shade = mix(blue * 0.72, mix(blue, haze, 0.62), body), rim = mix(light, max(light, glow * 1.05), 0.45) * vec3(1.03, 1.0, 0.93);
                vec3 c = mix(shade, mix(rim, haze, 0.12 + 0.5 * weather.y), lit * mix(1.0, 0.35, lamps));
                // low over the land the air lies before them
                c = mix(c, mix(haze, glow, 0.35 * weather.x), 0.62 * (1.0 - smoothstep(0.0, 0.42, vLow)));
                gl_FragColor = vec4(c, seen.a * vThere);
            }`,
        ...LEFT_OVER, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor
    });
}

/** order: when they are drawn. heaped: a uniform of the sky, 1 as soon as they are there. onChange(): something looks different now. -> { show(whether there is a sky for them) } */
export function createClouds(scene, { order, heaped, onChange }) {
    let sky = true, there = false;
    const show = () => { mesh.visible = sky && there; };
    const sheet = { value: null }, geometry = new InstancedBufferGeometry(), { places, looks } = cloudsAround(), mesh = new Mesh(geometry, material(sheet));
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.setAttribute('cloud', new InstancedBufferAttribute(places, 4));
    geometry.setAttribute('look', new InstancedBufferAttribute(looks, 3));
    mesh.renderOrder = order;
    mesh.frustumCulled = mesh.visible = false;
    scene.add(mesh);
    new TextureLoader().load(artPath('map/clouds'), (texture) => {
        texture.minFilter = LinearMipmapLinearFilter;
        texture.magFilter = LinearFilter;
        sheet.value = texture;
        there = true;
        show();
        heaped.value = 1;
        onChange();
    }, undefined, () => {});
    return { show(next) { sky = next; show(); } };
}
