// The pieces of the map around the child: out of the map that comes with the game, or else fetched (the service worker keeps them for
// offline), decoded and handed on while they are near.
import { tileAt } from '../geo.js';

/** How long to wait before a piece that failed is asked for again; twice as long every time, up to the second number. */
const RETRY_MS = 8000, RETRY_MOST_MS = 64000;

/**
 * template(): resolves to the address of a tile with {z}, {x}, {y}. zoom: which level is fetched. decode(bytes, tile): what is
 * in it, now or soon; bytes is empty where there is no piece. own(tile): resolves to the same content out of the game's own map, or to undefined
 * where it ends: only then is anything fetched. onTile(tile, content): a piece has arrived. onDrop(tile): a piece is far away and forgotten. onTrouble(): one failed.
 * -> { around(lat, lon, metres), again(), stop() }
 */
export function createTileStore({ template, zoom, decode, own = async () => undefined, frame, onTile, onDrop = () => {}, onTrouble = () => {} }) {
    const tiles = new Map(); // 'x/y' -> { x, y, z, there: whether it has arrived, own: out of the game's own map }
    const failed = new Map(); // 'x/y' -> how often
    const stopper = new AbortController();

    const ask = async (tile) => fetch((await template()).replace('{z}', tile.z).replace('{x}', tile.x).replace('{y}', tile.y), { signal: stopper.signal });

    async function fetched(tile) {
        const answer = await ask(tile);
        // no piece there (the sea, abroad): an empty one, not a fault
        if (!answer.ok && answer.status !== 404 && answer.status !== 204) throw new Error(`map piece: ${answer.status}`);
        return decode(answer.ok ? new Uint8Array(await answer.arrayBuffer()) : new Uint8Array(), tile);
    }

    async function getTile(key, tile) {
        try {
            const mine = await own(tile);
            tile.own = mine !== undefined;
            const content = tile.own ? mine : await fetched(tile);
            if (tiles.get(key) !== tile || stopper.signal.aborted) return;
            tile.there = true;
            failed.delete(key);
            onTile(tile, content);
        } catch (error) {
            if (stopper.signal.aborted || tiles.get(key) !== tile) return;
            onTrouble(error);
            // asked for again at the next look around, but not at once: a piece abroad fails every time
            const times = failed.get(key) ?? 0;
            failed.set(key, times + 1);
            setTimeout(() => { if (tiles.get(key) === tile) tiles.delete(key); }, Math.min(RETRY_MOST_MS, RETRY_MS * 2 ** times));
        }
    }

    return {
        /** Fetches every piece within `metres` of the place, the nearest first, and forgets those far beyond. */
        around(lat, lon, metres) {
            const at = tileAt(lat, lon, zoom), size = frame.ofTile(0, 0, zoom).size, reach = metres / size;
            const missing = [];
            for (let x = Math.floor(at.x - reach); x <= Math.floor(at.x + reach); x++) {
                for (let y = Math.floor(at.y - reach); y <= Math.floor(at.y + reach); y++) {
                    if (!tiles.has(`${x}/${y}`)) missing.push({ x, y, z: zoom, there: false });
                }
            }
            const away = (tile) => Math.max(tile.x - at.x, at.x - tile.x - 1, tile.y - at.y, at.y - tile.y - 1);
            for (const tile of missing.sort((a, b) => away(a) - away(b))) {
                const key = `${tile.x}/${tile.y}`;
                tiles.set(key, tile);
                getTile(key, tile);
            }
            for (const [key, tile] of tiles) {
                if (away(tile) <= reach + 1) continue;
                tiles.delete(key);
                if (tile.there) onDrop(tile);
            }
        },
        /** Asks once more for every piece that was fetched, for a service worker that has only now come and keeps what it sees. */
        again() { for (const tile of tiles.values()) if (tile.there && !tile.own) ask(tile).catch(() => {}); },
        stop: () => stopper.abort()
    };
}
