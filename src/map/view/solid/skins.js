// The painted surfaces of the 3D map as one texture, a layer for each number of SURFACE. A worker paints them
// (skin-worker.js); until a layer is there it is plain.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { artPath } from '../../../art.js';
import { SKIN_PX, SURFACE } from '../../three/surfaces.js';

/** The ground and the strips between its kinds come as painted pictures (public/art/map); where one does not load, the worker paints it. */
const GROUND = { grass: 'ground/meadow', wood: 'ground/wood', gravel: 'ground/gravel', rock: 'ground/rock', paving: 'ground/paving', terrace: 'ground/terrace', border: 'borders', edging: 'edges' };
const addresses = () => Object.fromEntries(Object.entries(GROUND).map(([name, file]) => [name, new URL(artPath(`map/${file}`), document.baseURI).href]));

/** -> { texture, step(): puts the next painting on that is ready -> whether there was one } */
export function createSkins() {
    const layers = Object.keys(SURFACE).length, layer = SKIN_PX * SKIN_PX * 4;
    /** Grey without a painting (alpha 0), a point at a time: 22 MB byte by byte would be felt when the map opens. */
    const plain = () => new Uint8Array(new Uint32Array((layer * layers) / 4).fill(0x00808080).buffer);
    const texture = new DataArrayTexture(null, SKIN_PX, SKIN_PX, layers);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    const ready = [];
    let worker = null, waits = false; // waits: something is still to go to the graphics card
    /** The graphics card has all of them: the page need not keep them, too. */
    const release = () => { if (!worker && !ready.length && !waits) texture.image.data = null; };
    const upload = (...numbers) => { for (const i of numbers) texture.addLayerUpdate(i); waits = texture.needsUpdate = true; };
    texture.onUpdate = () => { waits = false; release(); };
    /** All of them, the plain ones first; later only the layer that was painted. */
    function paint() {
        worker?.terminate();
        ready.length = 0;
        texture.image.data ??= plain();
        upload(...Array(layers).keys());
        const mine = worker = new Worker(new URL('./skin-worker.js', import.meta.url), { type: 'module' });
        mine.postMessage({ pictures: addresses() });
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
            texture.image.data.set(next.pixels, next.surface * layer);
            upload(next.surface);
            return true;
        },
        /** The graphics card has forgotten everything: they are painted once more. */
        renew: paint
    };
}
