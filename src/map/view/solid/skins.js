// The painted surfaces of the 3D map as one texture, a layer for each number of SURFACE. A worker paints them
// (skin-worker.js); until a layer is there it is plain.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { artPath } from '../../../art.js';
import { SKIN_PX, SURFACE } from '../../three/surfaces.js';

/** The ground and the strips between its kinds come as painted pictures (public/art/map); where one does not load, the worker paints it. */
const GROUND = { grass: 'ground/meadow', wood: 'ground/wood', gravel: 'ground/gravel', rock: 'ground/rock', paving: 'ground/paving', terrace: 'ground/terrace', border: 'borders', edging: 'edges' };
const addresses = () => Object.fromEntries(Object.entries(GROUND).map(([name, file]) => [name, new URL(artPath(`map/${file}`), document.baseURI).href]));

/** share: 1, or 0.5: half as wide and high, a quarter of the memory. -> { texture, step(): puts the next painting on that is ready -> whether there was one } */
export function createSkins(share = 1) {
    const layers = Object.keys(SURFACE).length, px = SKIN_PX * share, layer = px * px * 4;
    const painted = new Map(); // surface -> its painting, until the graphics card has it
    /** What the renderer reads a layer from: its painting, else grey without a painting (alpha 0), the same for all. All layers in one piece would be 23 MB. */
    function layered() {
        const plain = new Uint8Array(new Uint32Array(layer / 4).fill(0x00808080).buffer);
        return { BYTES_PER_ELEMENT: 1, subarray: (from) => painted.get(from / layer) ?? plain };
    }
    const texture = new DataArrayTexture(null, px, px, layers);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = share < 1 ? 1 : 4; // a phone that gets the small ones is slow: up to four reads for one are not for it, and from farther away only the tones are left of a painting
    const ready = [];
    let worker = null, waits = false; // waits: something is still to go to the graphics card
    /** The graphics card has all of them: the page need not keep them, too. */
    const release = () => { if (!worker && !ready.length && !waits) texture.image.data = null; };
    const upload = (...numbers) => { for (const i of numbers) texture.addLayerUpdate(i); waits = texture.needsUpdate = true; };
    texture.onUpdate = () => { waits = false; painted.clear(); release(); };
    /** All of them, the plain ones first; later only the layer that was painted. */
    function paint() {
        worker?.terminate();
        ready.length = 0;
        painted.clear();
        texture.image.data ??= layered();
        upload(...Array(layers).keys());
        const mine = worker = new Worker(new URL('./skin-worker.js', import.meta.url), { type: 'module' });
        mine.postMessage({ pictures: addresses(), half: share < 1 });
        mine.onmessage = ({ data: painting }) => {
            if (mine !== worker) return;
            if (painting) return ready.push(painting);
            mine.terminate();
            worker = null;
            release();
        };
    }
    paint();
    return {
        texture,
        step() {
            const next = ready.shift();
            if (!next) return false;
            painted.set(next.surface, next.pixels);
            upload(next.surface);
            return true;
        },
        /** The graphics card has forgotten everything: they are painted once more. */
        renew: paint
    };
}
