// The land in the scene: ground, houses and plants around the child, built piece by piece so that no frame waits.
import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry } from 'three';
import { groundOf, LAND } from '../../three/ground.js';
import { blocksOf, raiseBlock } from '../../three/houses.js';
import { groundMaterial, houseMaterial, plantMaterial, shadowMaterial } from './materials.js';
import { FETCH_M, HOUSES_M } from '../../three/scale.js';
import { SHEET_SIDE } from '../../three/sheet-cells.js';

/** What may be spent on building in one frame. */
const BUDGET_MS = 5;
/** The order things are drawn in; what has no depth lies in this order. */
export const LAYER = { sky: 0, land: 1, ground: 2, ring: 3, shadow: 4, house: 5, plant: 6, figure: 7 };

function geometryOf({ positions, colors, uvs, strokes, indices }) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    // a byte per colour is plenty and a quarter of the memory
    geometry.setAttribute('color', new BufferAttribute(Uint8Array.from(colors, (c) => Math.min(255, Math.round(c * 255))), 3, true));
    if (uvs) geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    if (strokes) geometry.setAttribute('stroke', new BufferAttribute(strokes, 1));
    geometry.setIndex(new BufferAttribute(indices, 1));
    return geometry;
}

export function createWorld(scene, { brush, sheet }) {
    const houses = houseMaterial(brush), plants = plantMaterial(sheet, SHEET_SIDE), shadows = shadowMaterial();
    const pieces = new Map(); // 'x/y' -> { ground: Mesh, blocks: [{ x, y, houses, mesh }], frame }
    const groves = new Map(); // name -> { mesh, shadow }
    let waiting = []; // blocks without a mesh, the nearest first

    const add = (geometry, material, order) => {
        const mesh = new Mesh(geometry, material);
        mesh.renderOrder = order;
        mesh.matrixAutoUpdate = false;
        scene.add(mesh);
        return mesh;
    };
    const drop = (mesh) => {
        scene.remove(mesh);
        mesh.geometry.dispose();
    };

    // bare land under everything, so a piece that is still missing is no hole
    const far = FETCH_M * 4;
    const plane = new PlaneGeometry(far, far), corners = plane.getAttribute('position').count;
    plane.setAttribute('color', new BufferAttribute(new Float32Array(corners * 3).map((_, i) => LAND[i % 3]), 3));
    plane.setAttribute('stroke', new BufferAttribute(new Float32Array(corners), 1));
    add(plane, groundMaterial(brush, [-far, -far, far, far]), LAYER.land);

    /** What the eye turns to in a grove: one upright square per plant. */
    function groveOf(list, flat) {
        const geometry = new InstancedBufferGeometry();
        const y = flat ? -0.5 : 0;
        geometry.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, y, 0, 0.5, y, 0, 0.5, y + 1, 0, -0.5, y + 1, 0]), 3));
        geometry.setIndex([0, 1, 2, 0, 2, 3]);
        geometry.setAttribute('spot', new InstancedBufferAttribute(new Float32Array(list.flat()), 4));
        geometry.instanceCount = list.length;
        return geometry;
    }

    return {
        addPiece(key, things, piece, frame) {
            const ground = add(geometryOf(groundOf(things)), groundMaterial(brush, piece), LAYER.ground);
            const blocks = blocksOf(things, piece);
            pieces.set(key, { ground, blocks, frame });
        },
        dropPiece(key) {
            const piece = pieces.get(key);
            if (!piece) return;
            pieces.delete(key);
            drop(piece.ground);
            piece.ground.material.dispose();
            for (const block of piece.blocks) if (block.mesh) drop(block.mesh);
            waiting = waiting.filter((one) => !piece.blocks.includes(one.block));
        },
        /** The child is at x, y: puts the houses that are missing around there in line, and takes down those far away. */
        around(x, y) {
            waiting = [];
            for (const { blocks, frame } of pieces.values()) {
                for (const block of blocks) {
                    const away = Math.hypot(block.x - x, block.y - y);
                    if (block.mesh && away > HOUSES_M * 1.5) { drop(block.mesh); block.mesh = null; }
                    if (!block.mesh && away < HOUSES_M) waiting.push({ away, block, frame });
                }
            }
            waiting.sort((a, b) => b.away - a.away);
        },
        /** Builds for a few milliseconds. -> whether anything new is to be seen */
        build() {
            if (!waiting.length) return false;
            const end = performance.now() + BUDGET_MS;
            do {
                const { block, frame } = waiting.pop();
                const mesh = raiseBlock(block, frame);
                if (mesh.indices.length) block.mesh = add(geometryOf(mesh), houses, LAYER.house);
            } while (waiting.length && performance.now() < end);
            return true;
        },
        /** Plants a grove under a name, or takes it away with an empty list. list: [[x, y, height, cell]]. */
        plant(name, list) {
            const old = groves.get(name);
            if (old) { drop(old.mesh); drop(old.shadow); groves.delete(name); }
            if (!list.length) return;
            const mesh = add(groveOf(list, false), plants, LAYER.plant), shadow = add(groveOf(list, true), shadows, LAYER.shadow);
            // they are strewn wider than the empty shape three.js measures
            mesh.frustumCulled = shadow.frustumCulled = false;
            groves.set(name, { mesh, shadow, count: list.length });
        },
        /** share: how many of the plants are drawn (a slow phone). */
        thin(share) {
            for (const { mesh, shadow, count } of groves.values()) mesh.geometry.instanceCount = shadow.geometry.instanceCount = Math.ceil(count * share);
        },
        clear() {
            for (const key of [...pieces.keys()]) this.dropPiece(key);
            for (const name of [...groves.keys()]) this.plant(name, []);
        },
        get busy() { return waiting.length > 0; }
    };
}
