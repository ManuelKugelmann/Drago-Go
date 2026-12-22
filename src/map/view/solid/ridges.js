// The hills and mountains behind the land (three/horizon.js), drawn over the sky and under everything else.
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { ROWS, WAYS, footOf } from '../../three/horizon.js';
import { ridgeMaterial } from './materials.js';

const RISE_MS = 1400;

/** Two points per direction and row, the foot and the edge; the farthest row first, so the nearer ones cover it. */
function rowsOf() {
    const points = [], sides = [], indices = [];
    for (let row = ROWS.length - 1; row >= 0; row--) {
        const { at } = ROWS[row];
        for (let way = 0; way <= WAYS; way++) {
            const turn = (way / WAYS) * 2 * Math.PI, first = points.length / 3;
            for (const edge of [0, 1]) {
                points.push(Math.sin(turn) * at, Math.cos(turn) * at, footOf(ROWS[row]));
                sides.push(edge, row, turn * at);
            }
            if (way < WAYS) indices.push(first, first + 2, first + 3, first, first + 3, first + 1);
        }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(Float32Array.from(points), 3));
    geometry.setAttribute('side', new BufferAttribute(Float32Array.from(sides), 3));
    geometry.setAttribute('ridge', new BufferAttribute(new Float32Array(points.length), 3));
    geometry.setIndex(new BufferAttribute(Uint16Array.from(indices), 1));
    return geometry;
}

/** still: they do not rise, they are just there. -> { material, take(ridges), step(now) -> whether they move, clear() } */
export function createRidges(scene, { skins, relief, order, still }) {
    const material = ridgeMaterial(skins), mesh = new Mesh(rowsOf(), material), { ridge } = mesh.geometry.attributes;
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    let start = null;
    return {
        material,
        take({ x, y, heights, tops, rims, sea }) {
            let i = 0;
            for (let row = ROWS.length - 1; row >= 0; row--) {
                for (let way = 0; way <= WAYS; way++) {
                    const at = row * WAYS + (way % WAYS);
                    for (let edge = 0; edge < 2; edge++, i++) ridge.setXYZ(i, heights[at], tops[at], rims[way % WAYS]);
                }
            }
            ridge.needsUpdate = true;
            material.uniforms.sea.value = sea;
            mesh.position.set(x, y, 0);
            mesh.visible = true;
        },
        step(now) {
            if (!mesh.visible) return false;
            mesh.position.z = relief.at(mesh.position.x, mesh.position.y);
            start ??= now;
            const t = still ? 1 : Math.min(1, (now - start) / RISE_MS), was = material.uniforms.up.value;
            material.uniforms.up.value = 1 - (1 - t) ** 3;
            return was < 1;
        },
        clear() { mesh.visible = false; start = null; material.uniforms.up.value = 0; }
    };
}
