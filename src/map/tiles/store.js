// The pieces of the map around the child: fetched (from the same places as the flat map, so the offline store of
// the service worker serves both), decoded and kept while they are near.
import { tileAt } from '../geo.js';
import { decodeTile } from './decode.js';

const RETRY_MS = 8000;

/**
 * template(): resolves to the address of a tile with {z}, {x}, {y}. zoom: which level is fetched. wanted: see decodeTile.
 * onTile(tile, things): a piece has arrived. onDrop(tile): a piece is far away and forgotten. onTrouble(): one failed.
 * -> { around(lat, lon, metres), things(), has(lat, lon), stop() }
 */
export function createTileStore({ template, zoom, wanted, frame, onTile, onDrop = () => {}, onTrouble = () => {} }) {
    const tiles = new Map(); // 'x/y' -> { x, y, z, things: null while it is on its way }
    const stopper = new AbortController();
    let all = null;

    async function fetchTile(key, tile) {
        try {
            const address = (await template()).replace('{z}', tile.z).replace('{x}', tile.x).replace('{y}', tile.y);
            const answer = await fetch(address, { signal: stopper.signal });
            // no piece there (the sea, abroad): an empty one, not a fault
            if (!answer.ok && answer.status !== 404 && answer.status !== 204) throw new Error(`map piece: ${answer.status}`);
            const bytes = answer.ok ? new Uint8Array(await answer.arrayBuffer()) : new Uint8Array();
            if (tiles.get(key) !== tile) return;
            tile.things = bytes.length ? decodeTile(bytes, tile, frame, wanted) : [];
            all = null;
            onTile(tile, tile.things);
        } catch (error) {
            if (stopper.signal.aborted || tiles.get(key) !== tile) return;
            onTrouble(error);
            // asked for again at the next look around, but not at once
            setTimeout(() => { if (tiles.get(key) === tile) tiles.delete(key); }, RETRY_MS);
        }
    }

    return {
        /** Fetches every piece within `metres` of the place and forgets those far beyond. */
        around(lat, lon, metres) {
            const at = tileAt(lat, lon, zoom), size = frame.ofTile(0, 0, zoom).size, reach = metres / size;
            for (let x = Math.floor(at.x - reach); x <= Math.floor(at.x + reach); x++) {
                for (let y = Math.floor(at.y - reach); y <= Math.floor(at.y + reach); y++) {
                    const key = `${x}/${y}`;
                    if (tiles.has(key)) continue;
                    const tile = { x, y, z: zoom, things: null };
                    tiles.set(key, tile);
                    fetchTile(key, tile);
                }
            }
            for (const [key, tile] of tiles) {
                const away = Math.max(tile.x - at.x, at.x - tile.x - 1, tile.y - at.y, at.y - tile.y - 1);
                if (away <= reach + 1) continue;
                tiles.delete(key);
                all = null;
                if (tile.things) onDrop(tile);
            }
        },
        /** Everything known, from all pieces. */
        things: () => (all ??= [...tiles.values()].flatMap((tile) => tile.things ?? [])),
        /** Whether the piece with this place has arrived. */
        has(lat, lon) {
            const at = tileAt(lat, lon, zoom);
            return Boolean(tiles.get(`${Math.floor(at.x)}/${Math.floor(at.y)}`)?.things);
        },
        stop: () => stopper.abort()
    };
}
