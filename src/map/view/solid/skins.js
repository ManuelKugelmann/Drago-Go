// The painted surfaces of the 3D map as one texture, a layer for each number of SURFACE. A worker paints them
// (skin-worker.js); until a layer is there it is plain.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { SKIN_PX, SURFACE } from '../../three/surfaces.js';

/** -> { texture, step(): puts the next painting on that is ready -> whether there was one } */
export function createSkins() {
    const layers = Object.keys(SURFACE).length, layer = SKIN_PX * SKIN_PX * 4;
    const data = new Uint8Array(layer * layers).fill(128);
    for (let i = 3; i < data.length; i += 4) data[i] = 0;
    const texture = new DataArrayTexture(data, SKIN_PX, SKIN_PX, layers);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    // all of them once, the plain ones, too; later only the layer that was painted
    for (let i = 0; i < layers; i++) texture.addLayerUpdate(i);
    texture.needsUpdate = true;
    const ready = [], worker = new Worker(new URL('./skin-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data: painting }) => { if (painting) ready.push(painting); else worker.terminate(); };
    return {
        texture,
        step() {
            const next = ready.shift();
            if (!next) return false;
            data.set(next.pixels, next.surface * layer);
            texture.addLayerUpdate(next.surface);
            texture.needsUpdate = true;
            return true;
        }
    };
}
