// The land in the scene: ground, houses and plants, as the worker sends them (land-worker.js). A little of it is put up
// per picture, so none has to wait, and houses and trees rise out of the ground.
import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry } from 'three';
import { LAND } from '../../three/ground.js';
import { FETCH_M } from '../../three/scale.js';
import { SHEET_SIDE } from '../../three/sheet-cells.js';
import { SURFACE } from '../../three/surfaces.js';
import { groundMaterial, houseMaterial, plantMaterial, shadowMaterial } from './materials.js';

/** So many bytes go to the graphics card with one picture; what is larger goes alone. */
const BYTES_A_PICTURE = 600_000;
const RISE_MS = 650;
/** The order things are drawn in; what has no depth lies in this order. */
export const LAYER = { sky: 0, land: 1, ground: 2, ring: 3, shadow: 4, house: 5, plant: 6, figure: 7 };

function geometryOf({ positions, colors, uvs, surfaces, indices }) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3, true));
    if (uvs) geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    geometry.setAttribute('surface', new BufferAttribute(surfaces, 1));
    geometry.setIndex(new BufferAttribute(indices, 1));
    return geometry;
}

const sizeOf = ({ mesh, spots }) => (mesh ? Object.values(mesh).reduce((sum, array) => sum + array.byteLength, 0) : spots?.byteLength ?? 0);
/** Up from the ground, a little too far and back, like a pop-up book. */
const popped = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

/** skins: the painted surfaces (skins.js), sheet: the plants (pictures.js). still: nothing rises, it is just there. */
export function createWorld(scene, { skins, sheet, still }) {
    const houses = houseMaterial(skins), plants = plantMaterial(sheet, SHEET_SIDE), shadows = shadowMaterial();
    const up = new Map(); // key -> { meshes, plants: how many }
    const rising = new Map(); // key -> { meshes, start }
    let ready = []; // messages of the worker that wait for their picture
    let share = 1;

    const add = (geometry, material, order) => {
        const mesh = new Mesh(geometry, material);
        mesh.renderOrder = order;
        mesh.matrixAutoUpdate = false;
        scene.add(mesh);
        return mesh;
    };
    function drop(key) {
        for (const mesh of up.get(key)?.meshes ?? []) {
            scene.remove(mesh);
            mesh.geometry.dispose();
            if (mesh.renderOrder === LAYER.ground) mesh.material.dispose();
        }
        up.delete(key);
        rising.delete(key);
    }

    // bare land under everything, so a piece that is still missing is no hole
    const far = FETCH_M * 4;
    const plane = new PlaneGeometry(far, far), corners = plane.getAttribute('position').count;
    plane.setAttribute('color', new BufferAttribute(new Float32Array(corners * 3).map((_, i) => LAND[i % 3]), 3));
    plane.setAttribute('surface', new BufferAttribute(new Uint8Array(corners).fill(SURFACE.earth), 1));
    add(plane, groundMaterial(skins, [-far, -far, far, far]), LAYER.land);

    /** What the eye turns to in a grove: one upright square per plant. */
    function groveOf(spots, flat) {
        const geometry = new InstancedBufferGeometry();
        const y = flat ? -0.5 : 0;
        geometry.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, y, 0, 0.5, y, 0, 0.5, y + 1, 0, -0.5, y + 1, 0]), 3));
        geometry.setIndex([0, 1, 2, 0, 2, 3]);
        geometry.setAttribute('spot', new InstancedBufferAttribute(spots, 4));
        return geometry;
    }
    const thin = (one) => { for (const mesh of one.meshes) mesh.geometry.instanceCount = Math.ceil(one.plants * share); };

    /** Plants a grove under a name, or takes it away with an empty list. spots: x, y, height, cell of every plant. */
    function plant(key, spots) {
        const first = !up.has(key);
        drop(key);
        if (!spots.length) return;
        const meshes = [add(groveOf(spots, false), plants, LAYER.plant), add(groveOf(spots, true), shadows, LAYER.shadow)];
        // they are strewn wider than the empty shape three.js measures
        for (const mesh of meshes) mesh.frustumCulled = false;
        const grove = { meshes, plants: spots.length / 4 };
        up.set(key, grove);
        thin(grove);
        // what is only planted anew does not grow a second time
        if (first) rise(key, [meshes[0]]);
    }
    function rise(key, meshes) {
        if (still) return;
        for (const mesh of meshes) mesh.scale.z = 0.001;
        rising.set(key, { meshes, start: null });
    }
    const put = {
        ground({ key, edges, mesh }) {
            up.set(key, { meshes: [add(geometryOf(mesh), groundMaterial(skins, edges), LAYER.ground)] });
        },
        block({ key, mesh }) {
            const one = add(geometryOf(mesh), houses, LAYER.house);
            up.set(key, { meshes: [one] });
            rise(key, [one]);
        },
        grove: ({ key, spots }) => plant(key, spots),
        drop({ key }) { for (const one of [...up.keys()]) if (one === key || one.startsWith(`${key} `)) drop(one); }
    };

    return {
        /** One of every material, so the graphics card can get ready for them (solid.js). */
        materials: () => [groundMaterial(skins, [0, 0, 1, 1]), houses, plants, shadows],
        /** The worker has something ready. */
        take(message) { ready.push(message); },
        /** Puts up some of what is ready, and lets things rise. now: ms. -> whether anything new is to be seen */
        build(now) {
            let bytes = 0, count = 0;
            for (; count < ready.length && (count === 0 || bytes + sizeOf(ready[count]) < BYTES_A_PICTURE); count++) {
                bytes += sizeOf(ready[count]);
                put[ready[count].what](ready[count]);
            }
            ready.splice(0, count);
            const moving = rising.size > 0;
            for (const [key, one] of rising) {
                one.start ??= now;
                const t = Math.min(1, (now - one.start) / RISE_MS);
                for (const mesh of one.meshes) {
                    mesh.scale.z = Math.max(0.001, popped(t));
                    mesh.updateMatrix();
                    mesh.matrixWorldNeedsUpdate = true;
                }
                if (t === 1) rising.delete(key);
            }
            return count > 0 || moving;
        },
        plant,
        /** part: how many of the plants are drawn (a slow phone). */
        thin(part) {
            share = part;
            for (const one of up.values()) if (one.plants) thin(one);
        },
        clear() {
            ready = [];
            for (const key of [...up.keys()]) drop(key);
        }
    };
}
