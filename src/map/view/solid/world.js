// The land in the scene: ground, houses and plants, as the worker sends them (land-worker.js). A little of it is put up
// per picture, so none has to wait, and houses and trees rise out of the ground.
import { BufferAttribute, BufferGeometry, DataTexture, FloatType, Frustum, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Matrix4, Mesh, RGFormat, RedFormat, Sphere, UnsignedByteType, Vector3 } from 'three';
import { deckAt, shapeOf } from '../../three/bridges.js';
import { FADE_M, TREES, treeSquares } from '../../three/crowns.js';
import { LAND } from '../../three/ground.js';
import { NET_M, NET_SIDE, SHADE_SIDE } from '../../three/relief.js';
import { BLOCK_M } from '../../three/houses.js';
import { EDGING_M, FETCH_M } from '../../three/scale.js';
import { passes } from '../../three/sight.js';
import { SHEET_SIDE } from '../../three/sheet-cells.js';
import { SQUARE_M } from '../../three/squares.js';
import { SURFACE } from '../../three/surfaces.js';
import { createAfar } from './afar.js';
import { createBlades } from './blades.js';
import { createPanorama } from './panorama.js';
import { createCountry } from './country.js';
import { createLanterns } from './lanterns.js';
import { createSigns } from './signs.js';
import { OPENING_M, edgingMaterial, groundMaterial, houseMaterial, houseShadowMaterial, landDepthMaterial, shared } from './materials.js';
import { crownMaterial, plantMaterial, shadowMaterial } from './plant-materials.js';

/** So many bytes go to the graphics card with one picture; what is larger goes alone. */
const BYTES_A_PICTURE = 600_000;
const RISE_MS = 650, HILLS_MS = 900;
/** The bare land reaches this many meshes of its net to every side of the child. */
const BARE = Math.ceil((FETCH_M * 1.1) / NET_M);
/** The order things are drawn in: what stands on the land comes first, so nothing is painted that it hides; then the ground from the top down to the bare land, and what is left is hills and sky. */
export const LAYER = { depth: 0, house: 1, plant: 2, ground: 3, land: 4, sky: 5, country: 6, shadow: 7, figure: 8 };

function edgingOf({ positions, colors, uvs, stands, indices }) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3, true));
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    geometry.setAttribute('stand', new BufferAttribute(stands, 2));
    geometry.setIndex(new BufferAttribute(indices, 1));
    return geometry;
}

function housesOf(mesh) {
    const geometry = edgingOf(mesh);
    geometry.setAttribute('surface', new BufferAttribute(mesh.surfaces, 1));
    geometry.setAttribute('mark', new BufferAttribute(mesh.marks, 4));
    return geometry;
}

function shadowOf({ points, darks, indices }) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(points, 2));
    geometry.setAttribute('dark', new BufferAttribute(darks, 1, true));
    geometry.setIndex(new BufferAttribute(indices, 1));
    return geometry;
}

/** A flat mesh: the height comes from the net. points: x, y; looks: red, green, blue, surface; ons: where on its way it lies (three/squares.js). */
function groundOf({ points, looks, ons, indices }) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(points, 2, points instanceof Uint16Array));
    geometry.setAttribute('look', new BufferAttribute(looks, 4));
    if (ons) geometry.setAttribute('on', new BufferAttribute(ons, 2));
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
            looks.push(...LAND.map((part) => Math.round(part * 255)), SURFACE.grass);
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
    const ground = groundMaterial(skins), bare = groundMaterial(skins, true), depth = landDepthMaterial(), houses = houseMaterial(skins), opened = houseMaterial(skins, true), edgings = edgingMaterial(skins), plants = plantMaterial(sheet, SHEET_SIDE), shadows = shadowMaterial(sheet, SHEET_SIDE), thrown = houseShadowMaterial(), crowns = crownMaterial(sheet, SHEET_SIDE);
    const blades = createBlades(scene, LAYER.plant);
    const lanterns = createLanterns(scene, { post: LAYER.house + 0.5, ground: LAYER.shadow + 0.6, light: LAYER.figure + 1.5 }, still);
    const signs = createSigns(scene, skins), country = createCountry(scene, { skins, relief, order: LAYER.country, still }), panorama = createPanorama(scene, { skins, relief, order: LAYER.country - 0.5, still }), afar = createAfar(scene, { skins, relief, order: LAYER.house, up: country.up });
    // key -> { meshes, box: { x, y, side, tall, unit } for what is left out when it is out of sight }; a block also { edging: one of its meshes, for near by }, a grove also { plants: how many, picture, body }
    const up = new Map();
    const rising = new Map(); // key -> { meshes, start }
    const decks = new Map(); // key -> the bridges of that block
    let ready = []; // messages of the worker that wait for their picture
    let share = 1, hills = null;
    const edges = new Frustum(), sight = new Matrix4();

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
        decks.delete(key);
    }

    const lay = (mesh, x, y, side) => {
        mesh.position.set(x, y, 0);
        mesh.scale.set(side, side, 1);
        mesh.updateMatrix();
        mesh.matrixWorldNeedsUpdate = true;
        return mesh;
    };
    // bare land under everything, so a piece that is still missing is no hole
    const land = add(bareLand(), bare, LAYER.land), landDepth = add(land.geometry, depth, LAYER.depth);
    land.frustumCulled = landDepth.frustumCulled = false;
    // three.js cannot measure a mesh without heights
    land.geometry.boundingSphere = new Sphere(new Vector3(), BARE);

    // the net: all shaders look up the height of the land in it
    const heights = new DataTexture(new Float32Array(NET_SIDE ** 2), NET_SIDE, NET_SIDE, RedFormat, FloatType);
    heights.needsUpdate = true;
    shared.net.value = heights;
    // and the light on it: as on flat land until the heights are there
    const lie = new DataTexture(new Uint8Array(new Uint16Array(SHADE_SIDE ** 2).fill(128).buffer), SHADE_SIDE, SHADE_SIDE, RGFormat, UnsignedByteType);
    lie.magFilter = lie.minFilter = LinearFilter;
    lie.needsUpdate = true;
    shared.lie.value = lie;

    /** Around what a square or a block fills: on hills it lies higher or lower. */
    function bound({ meshes, box: { x, y, side, tall, unit } }) {
        const [low, high] = relief.range(x, y, side);
        const radius = Math.hypot(side, side, high - low + tall) / 2 + NET_M;
        const sphere = new Sphere(unit ? new Vector3(0.5, 0.5, (low + high) / 2) : new Vector3(x + side / 2, y + side / 2, (low + high + tall) / 2), unit ? radius / side : radius);
        for (const mesh of meshes) mesh.geometry.boundingSphere = sphere;
    }
    const settle = () => { for (const one of up.values()) if (one.box) bound(one); };

    /** The shapes of a grove, as often as there are spots. as: 'picture' is one square per plant (the shadow uses it, too), 'body' all the squares of a round tree. */
    function groveOf(spots, as) {
        const geometry = new InstancedBufferGeometry();
        geometry.setAttribute('spot', spots);
        if (as === 'body') {
            const { corners, parts, indices } = treeSquares();
            geometry.setAttribute('position', new BufferAttribute(corners, 3));
            geometry.setAttribute('part', new BufferAttribute(parts, 1));
            geometry.setIndex(indices);
            return geometry;
        }
        geometry.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3));
        geometry.setIndex([0, 1, 2, 0, 2, 3]);
        return geometry;
    }
    const thin = (one) => { for (const mesh of one.meshes) mesh.geometry.instanceCount = Math.ceil(one.plants * share); };

    /** Plants a grove under a name, or takes it away with an empty list. spots: x, y, height, cell of every plant. */
    function plant(key, spots) {
        const first = !up.has(key);
        drop(key);
        if (!spots.length) return;
        const all = new InstancedBufferAttribute(spots, 4), low = [Infinity, Infinity], high = [-Infinity, -Infinity, 0];
        for (let i = 0; i < spots.length; i += 4) {
            for (const n of [0, 1]) { low[n] = Math.min(low[n], spots[i + n]); high[n] = Math.max(high[n], spots[i + n]); }
            high[2] = Math.max(high[2], spots[i + 2]);
        }
        const picture = add(groveOf(all, 'picture'), plants, LAYER.plant), shadow = add(groveOf(all, 'picture'), shadows, LAYER.shadow);
        // a grove is all trees or all small plants
        const body = spots[3] < TREES ? add(groveOf(all, 'body'), crowns, LAYER.plant) : null;
        // from above they are drawn up to half as tall again (TALLER in three/eye.js)
        const box = { x: low[0], y: low[1], side: Math.max(high[0] - low[0], high[1] - low[1]), tall: high[2] * 1.5 };
        const grove = { meshes: [picture, shadow, ...(body ? [body] : [])], picture, body, plants: spots.length / 4, box };
        up.set(key, grove);
        bound(grove);
        thin(grove);
        // what is only planted anew does not grow a second time
        if (first) rise(key, body ? [picture, shadow, body] : [picture, shadow]);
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
            lie.image.data.set(net.shade);
            lie.needsUpdate = true;
            shared.netAt.value.set(net.col, net.row);
            hills ??= { start: null };
            settle();
        },
        ground({ key, x, y, mesh }) {
            const one = { meshes: [lay(add(groundOf(mesh), ground, LAYER.ground), x, y, SQUARE_M)], box: { x, y, side: SQUARE_M, tall: 0, unit: true } };
            up.set(key, one);
            bound(one);
        },
        block({ key, x, y, mesh, edging, shadow, bridges }) {
            // a house belongs to the block of its first corner and may reach out of it
            const one = { house: add(housesOf(mesh), houses, LAYER.house), box: { x: x - BLOCK_M, y: y - BLOCK_M, side: BLOCK_M * 2, tall: 40 } };
            one.meshes = [one.house, add(shadowOf(shadow), thrown, LAYER.shadow)];
            if (edging.indices.length) one.meshes.push(one.edging = add(edgingOf(edging), edgings, LAYER.house + 0.5));
            if (bridges.length) decks.set(key, bridges.map(shapeOf));
            up.set(key, one);
            one.house.geometry.computeBoundingBox();
            bound(one);
            rise(key, one.meshes);
        },
        grove: ({ key, spots }) => plant(key, spots),
        signs: ({ list }) => signs.show(list),
        country: country.take,
        cover: country.cover,
        afar: afar.take,
        blades: blades.take,
        lanterns: lanterns.take,
        panorama: panorama.take,
        drop({ key }) { for (const one of [...up.keys()]) if (one === key || one.startsWith(`${key} `)) drop(one); }
    };

    return {
        /** One of every material, so the graphics card can get ready for them (solid.js). */
        materials: () => [ground, bare, depth, houses, edgings, plants, shadows, thrown, signs.material, country.material, panorama.material, crowns, ...afar.materials, ...blades.materials, ...lanterns.materials],
        /** The material that is needed only when a house hides the child. */
        later: opened,
        /** The worker has something ready. */
        take(message) { ready.push(message); },
        /** Is the ground there, with its hills? */
        stands: () => Boolean(hills),
        /** How high over the land one stands at a place: more than 0 on a bridge. */
        deck(x, y) {
            for (const shapes of decks.values()) { const high = deckAt(shapes, x, y); if (high) return high; }
            return 0;
        },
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
            return country.step(now) | panorama.step(now) | lanterns.step(now) | signs.step() || count > 0 || moving;
        },
        plant,
        /** How the lanterns shine (glowOf() in three/lanterns.js). */
        shine: lanterns.light,
        /** The child is here: the bare land lies around it. eye: where it is seen from; the groves near it have trees with a body, those beyond the built land are left out.
         *  open: a house hides the child, so those between it and the eye get the material with the opening. */
        around(x, y, camera, open) {
            const eye = camera.position;
            edges.setFromProjectionMatrix(sight.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
            country.look(edges.planes, eye);
            afar.look(edges.planes);
            for (const mesh of [land, landDepth]) lay(mesh, Math.round(x / NET_M) * NET_M, Math.round(y / NET_M) * NET_M, NET_M);
            for (const { picture, body, meshes, edging, house } of up.values()) {
                if (house) house.material = open && passes(house.geometry.boundingBox, [x, y], [eye.x, eye.y], OPENING_M) ? opened : houses;
                if (edging) edging.visible = shared.worked.value > 0 && edging.geometry.boundingSphere.center.distanceTo(eye) < EDGING_M[1] + BLOCK_M * 0.8;
                if (!picture) continue;
                const { center, radius } = picture.geometry.boundingSphere, away = center.distanceTo(eye) - radius;
                for (const mesh of meshes) mesh.visible = away < shared.ends.value.y;
                // a slow phone has pictures only
                if (body) { body.visible = shared.bodies.value > 0 && away < shared.bodies.value + FADE_M; picture.visible &&= !body.visible; }
            }
        },
        /** part: how many of the plants are drawn (a slow phone); life: leaves fall. */
        thin(part, life) {
            share = part;
            blades.show(life, part);
            lanterns.thin(part);
            afar.thin(part);
            for (const one of up.values()) if (one.plants) thin(one);
        },
        /** Everything is taken down; what is put up next stands in this land (lands.js). */
        clear({ vault }) {
            ready = [];
            signs.show([]);
            country.clear();
            panorama.clear(vault);
            afar.clear();
            blades.clear();
            lanterns.clear(Boolean(vault));
            hills = null;
            relief.clear();
            shared.risen.value = relief.share = 0;
            for (const key of [...up.keys()]) drop(key);
        }
    };
}
