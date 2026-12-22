// The land in the scene: ground, houses and plants, as the worker sends them (land-worker.js). A little of it is put up
// per picture, so none has to wait, and houses and trees rise out of the ground.
import { BufferAttribute, BufferGeometry, DataTexture, FloatType, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, RedFormat, Sphere, Vector3 } from 'three';
import { LAND } from '../../three/ground.js';
import { NET_M, NET_SIDE } from '../../three/relief.js';
import { BLOCK_M } from '../../three/houses.js';
import { FETCH_M } from '../../three/scale.js';
import { SHEET_SIDE } from '../../three/sheet-cells.js';
import { SQUARE_M } from '../../three/squares.js';
import { SURFACE } from '../../three/surfaces.js';
import { createRidges } from './ridges.js';
import { createSigns } from './signs.js';
import { groundMaterial, houseMaterial, plantMaterial, shadowMaterial, shared } from './materials.js';

/** So many bytes go to the graphics card with one picture; what is larger goes alone. */
const BYTES_A_PICTURE = 600_000;
const RISE_MS = 650, HILLS_MS = 900;
/** The bare land reaches this many meshes of its net to every side of the child. */
const BARE = Math.ceil((FETCH_M * 1.1) / NET_M);
/** The order things are drawn in; what has no depth lies in this order. */
export const LAYER = { sky: 0, ridges: 1, land: 2, ground: 3, shadow: 4, house: 5, plant: 6, figure: 7 };

function housesOf({ positions, colors, uvs, surfaces, stands, indices }) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3, true));
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    geometry.setAttribute('surface', new BufferAttribute(surfaces, 1));
    geometry.setAttribute('stand', new BufferAttribute(stands, 2));
    geometry.setIndex(new BufferAttribute(indices, 1));
    return geometry;
}

/** A flat mesh: the height comes from the net. points: x, y; looks: red, green, blue, surface. */
function groundOf({ points, looks, indices }) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(points, 2, points instanceof Uint16Array));
    geometry.setAttribute('look', new BufferAttribute(looks, 4));
    geometry.setIndex(new BufferAttribute(indices, 1));
    return geometry;
}
/** The bare land around the child, one mesh of the net after the other, parted like the net. */
function bareLand() {
    const wide = BARE * 2 + 1, points = [], looks = [], indices = [];
    for (let j = 0; j < wide; j++) {
        for (let i = 0; i < wide; i++) {
            const at = j * wide + i;
            points.push(i - BARE, j - BARE);
            looks.push(...LAND.map((part) => Math.round(part * 255)), SURFACE.earth);
            if (i < wide - 1 && j < wide - 1) indices.push(at, at + 1, at + wide + 1, at, at + wide + 1, at + wide);
        }
    }
    return groundOf({ points: Float32Array.from(points), looks: Uint8Array.from(looks), indices: Uint16Array.from(indices) });
}

const sizeOf = ({ mesh, spots }) => (mesh ? Object.values(mesh).reduce((sum, array) => sum + array.byteLength, 0) : spots?.byteLength ?? 0);
/** Up from the ground, a little too far and back, like a pop-up book. */
const popped = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

/**
 * skins: the painted surfaces (skins.js), sheet: the plants (pictures.js), relief: createRelief(), for the page and the shaders.
 * still: nothing rises, it is just there.
 */
export function createWorld(scene, { skins, sheet, relief, still }) {
    const ground = groundMaterial(skins), bare = groundMaterial(skins, true), houses = houseMaterial(skins), plants = plantMaterial(sheet, SHEET_SIDE), shadows = shadowMaterial();
    const signs = createSigns(scene), ridges = createRidges(scene, { skins, relief, order: LAYER.ridges, still });
    const up = new Map(); // key -> { meshes, plants: how many, box: { x, y, side, tall, unit } for what is left out when it is out of sight }
    const rising = new Map(); // key -> { meshes, start }
    let ready = []; // messages of the worker that wait for their picture
    let share = 1, hills = null;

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
        }
        up.delete(key);
        rising.delete(key);
    }

    const lay = (mesh, x, y, side) => {
        mesh.position.set(x, y, 0);
        mesh.scale.set(side, side, 1);
        mesh.updateMatrix();
        mesh.matrixWorldNeedsUpdate = true;
        return mesh;
    };
    // bare land under everything, so a piece that is still missing is no hole
    const land = add(bareLand(), bare, LAYER.land);
    land.frustumCulled = false;
    // three.js cannot measure a mesh without heights
    land.geometry.boundingSphere = new Sphere(new Vector3(), BARE);

    // the net: all shaders look up the height of the land in it
    const heights = new DataTexture(new Float32Array(NET_SIDE ** 2), NET_SIDE, NET_SIDE, RedFormat, FloatType);
    heights.needsUpdate = true;
    shared.net.value = heights;

    /** Around what a square or a block fills: on hills it lies higher or lower. */
    function bound({ meshes: [mesh], box: { x, y, side, tall, unit } }) {
        let low = Infinity, high = -Infinity;
        for (let i = 0; i <= side + 1; i += NET_M / 2) for (let j = 0; j <= side + 1; j += NET_M / 2) { const at = relief.at(x + i, y + j); low = Math.min(low, at); high = Math.max(high, at); }
        const radius = Math.hypot(side, side, high - low + tall) / 2 + NET_M;
        mesh.geometry.boundingSphere = new Sphere(unit ? new Vector3(0.5, 0.5, (low + high) / 2) : new Vector3(x + side / 2, y + side / 2, (low + high + tall) / 2), unit ? radius / side : radius);
    }
    const settle = () => { for (const one of up.values()) if (one.box) bound(one); };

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
        net({ net }) {
            relief.take(net);
            heights.image.data.set(net.heights);
            heights.needsUpdate = true;
            shared.netAt.value.set(net.col, net.row);
            hills ??= { start: null };
            settle();
        },
        ground({ key, x, y, mesh }) {
            const one = { meshes: [lay(add(groundOf(mesh), ground, LAYER.ground), x, y, SQUARE_M)], box: { x, y, side: SQUARE_M, tall: 0, unit: true } };
            up.set(key, one);
            bound(one);
        },
        block({ key, x, y, mesh }) {
            // a house belongs to the block of its first corner and may reach out of it
            const one = { meshes: [add(housesOf(mesh), houses, LAYER.house)], box: { x: x - BLOCK_M, y: y - BLOCK_M, side: BLOCK_M * 2, tall: 40 } };
            up.set(key, one);
            bound(one);
            rise(key, one.meshes);
        },
        grove: ({ key, spots }) => plant(key, spots),
        signs: ({ list }) => signs.show(list),
        ridges: ridges.take,
        drop({ key }) { for (const one of [...up.keys()]) if (one === key || one.startsWith(`${key} `)) drop(one); }
    };

    return {
        /** One of every material, so the graphics card can get ready for them (solid.js). */
        materials: () => [ground, bare, houses, plants, shadows, signs.material, ridges.material],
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
            const moving = rising.size > 0 || (hills && relief.share < 1);
            if (moving && hills) {
                hills.start ??= now;
                const t = still ? 1 : Math.min(1, (now - hills.start) / HILLS_MS);
                shared.risen.value = relief.share = t * t * (3 - 2 * t);
                if (t === 1) settle();
            }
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
            return ridges.step(now) || count > 0 || moving;
        },
        plant,
        /** The child is here: the bare land lies around it. */
        around: (x, y) => lay(land, Math.round(x / NET_M) * NET_M, Math.round(y / NET_M) * NET_M, NET_M),
        /** part: how many of the plants are drawn (a slow phone). */
        thin(part) {
            share = part;
            for (const one of up.values()) if (one.plants) thin(one);
        },
        clear() {
            ready = [];
            signs.show([]);
            ridges.clear();
            hills = null;
            relief.clear();
            shared.risen.value = relief.share = 0;
            for (const key of [...up.keys()]) drop(key);
        }
    };
}
