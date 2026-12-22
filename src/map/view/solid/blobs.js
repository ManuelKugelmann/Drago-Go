// The soft shadows of what moves on the map: a dark round on the ground under every dragon. It stays there while the dragon
// hops, only smaller and paler. All of them are drawn in one go.
import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh } from 'three';
import { blobMaterial } from './materials.js';
import { LAYER } from './world.js';

/** More dragons than that are never on the map. */
const MOST = 48;
/** As a share of the dragon's height: how wide it is. */
const WIDE = 0.62;

/** -> { material, lay([{ x, y, deck: how high over the land it stands, size: the height of the dragon, hop: how high it is off the ground, as a share of that }]) } */
export function createBlobs(scene) {
    const geometry = new InstancedBufferGeometry(), spots = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(DynamicDrawUsage), decks = new InstancedBufferAttribute(new Float32Array(MOST), 1).setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    geometry.setAttribute('blob', spots);
    geometry.setAttribute('deck', decks);
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.instanceCount = 0;
    const mesh = new Mesh(geometry, blobMaterial());
    mesh.renderOrder = LAYER.shadow + 0.7;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return {
        material: mesh.material,
        lay(dragons) {
            geometry.instanceCount = Math.min(MOST, dragons.length);
            for (let i = 0; i < geometry.instanceCount; i++) {
                const { x, y, deck, size, hop } = dragons[i], left = Math.max(0.4, 1 - 4 * hop);
                spots.setXYZW(i, x, y, size * WIDE * (0.5 + 0.5 * left), left);
                decks.setX(i, deck);
            }
            spots.needsUpdate = decks.needsUpdate = true;
        }
    };
}
