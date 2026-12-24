// The country between the built land and the mountains (three/country.js): one net over the coarse heights, coloured with fields, and with the woods and
// villages that are really there (three/cover.js), in the same air as everything before and behind it.
import { BufferAttribute, BufferGeometry, DataTexture, LinearFilter, Mesh, RGBAFormat } from 'three';
import { RINGS, WAYS, countryCorners } from '../../three/country.js';
import { COVER_SIDE } from '../../three/cover.js';
import { countryMaterial, shared } from './materials.js';

const RISE_MS = 1400;

/** still: it does not rise, it is just there. -> { material, up: how far it has risen, a uniform, take({ x, y, points, on }), cover({ x, y, cover }), step(now) -> whether it moves, clear() } */
export function createCountry(scene, { skins, relief, order, still }) {
    const material = countryMaterial(skins), geometry = new BufferGeometry(), mesh = new Mesh(geometry, material), many = RINGS.length * WAYS;
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(many * 3), 3));
    geometry.setAttribute('on', new BufferAttribute(new Uint8Array(many * 2), 2, true));
    geometry.setIndex(new BufferAttribute(countryCorners(), 1));
    mesh.renderOrder = order;
    mesh.frustumCulled = mesh.visible = false;
    scene.add(mesh);
    let start = null;
    const uncover = () => { shared.cover.value?.dispose(); shared.cover.value = null; shared.coverAt.value.set(0, 0, 0); };
    return {
        material,
        up: material.uniforms.up,
        take({ x, y, points, on }) {
            for (const [name, array] of [['position', points], ['on', on]]) { geometry.attributes[name].array.set(array); geometry.attributes[name].needsUpdate = true; }
            mesh.position.set(x, y, 0);
            material.uniforms.middle.value.set(x, y);
            mesh.visible = true;
        },
        cover({ x, y, cover }) {
            uncover();
            const texture = new DataTexture(cover, COVER_SIDE, COVER_SIDE, RGBAFormat);
            texture.minFilter = texture.magFilter = LinearFilter;
            texture.needsUpdate = true;
            shared.cover.value = texture;
            shared.coverAt.value.set(x, y, 1);
        },
        step(now) {
            if (!mesh.visible) return false;
            mesh.position.z = relief.at(mesh.position.x, mesh.position.y);
            start ??= now;
            const t = still ? 1 : Math.min(1, (now - start) / RISE_MS), was = material.uniforms.up.value;
            material.uniforms.up.value = 1 - (1 - t) ** 3;
            return was < 1;
        },
        clear() { mesh.visible = false; start = null; material.uniforms.up.value = 0; uncover(); }
    };
}
