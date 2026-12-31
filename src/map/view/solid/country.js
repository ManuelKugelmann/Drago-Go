// The country between the built land and the mountains (three/country.js): one net over the coarse heights, coloured with fields, and with the woods and
// villages that are really there (three/cover.js), in the same air as everything before and behind it.
import { BufferAttribute, BufferGeometry, DataTexture, DynamicDrawUsage, LinearFilter, Mesh, RGBAFormat } from 'three';
import { CORNERS_A_WAY, CROWN_STEP, RINGS, RING_SHARE, WAYS, countryCorners } from '../../three/country.js';
import { COVER_SIDE } from '../../three/cover.js';
import { createBoxes, holds, isUnder, mayBeSeen, runOf } from '../../three/slices.js';
import { countryMaterial, shared } from './materials.js';

const RISE_MS = 1400;
/** Only the slices that are seen are drawn, and one more to each side, so that not every turn of the view asks for others. */
const SLICES = 24, SPARE = 1;
/** What is nearer to the eye than this share of the way to the end of the built land lies under it, woods and all. */
const UNDER = 0.9;

/** still: it does not rise, it is just there. -> { material, up: how far it has risen, a uniform, take({ x, y, points, on }), cover({ x, y, cover }), step(now) -> whether it moves, look(planes: the edges of the picture, eye), clear() } */
export function createCountry(scene, { skins, relief, order, still }) {
    const material = countryMaterial(skins), geometry = new BufferGeometry(), mesh = new Mesh(geometry, material), many = RINGS.length * WAYS;
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(many * 3), 3));
    geometry.setAttribute('on', new BufferAttribute(new Uint8Array(many * 2), 2, true));
    geometry.setIndex(new BufferAttribute(countryCorners(), 1).setUsage(DynamicDrawUsage));
    mesh.renderOrder = order;
    mesh.frustumCulled = mesh.visible = false;
    scene.add(mesh);
    let start = null, slices = [], drawn = [0, SLICES];
    const uncover = () => { shared.cover.value?.dispose(); shared.cover.value = null; shared.coverAt.value.set(0, 0, 0); };
    return {
        material,
        up: material.uniforms.up,
        take({ x, y, points, on }) {
            for (const [name, array] of [['position', points], ['on', on]]) { geometry.attributes[name].array.set(array); geometry.attributes[name].needsUpdate = true; }
            mesh.position.set(x, y, 0);
            material.uniforms.middle.value.set(x, y);
            mesh.visible = true;
            // the triangles reach from one ring to the next
            const boxes = createBoxes(SLICES, { share: RING_SHARE });
            for (let i = 0; i < many; i++) boxes.add(points[i * 3], points[i * 3 + 1], points[i * 3 + 2], points[i * 3 + 2] + on[i * 2 + 1] * CROWN_STEP);
            slices = boxes.done();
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
        look(planes, eye) {
            if (!mesh.visible) return;
            const { x, y, z } = mesh.position, run = runOf(slices.map((boxes) => boxes.some((corners) => !isUnder(corners, eye.x - x, eye.y - y, UNDER * shared.ends.value.x) && mayBeSeen(corners, planes, x, y, z))));
            if (holds(drawn, run, SLICES) && drawn[1] <= run[1] + 4 * SPARE) return;
            const long = run[1] && Math.min(SLICES, run[1] + 2 * SPARE), ways = WAYS / SLICES, { index } = geometry;
            drawn = [(run[0] - SPARE + SLICES) % SLICES, long];
            countryCorners(drawn[0] * ways, long * ways, index.array);
            geometry.setDrawRange(0, long * ways * CORNERS_A_WAY);
            index.clearUpdateRanges();
            index.addUpdateRange(0, long * ways * CORNERS_A_WAY);
            index.needsUpdate = true;
        },
        clear() { mesh.visible = false; start = null; material.uniforms.up.value = 0; uncover(); }
    };
}
