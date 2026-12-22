// The offline base map of Bavaria: coarse land, main ways and heights for when the map pieces cannot be fetched.
// It answers in the form the fetched pieces answer in (tiles/decode.js), so drawing and the game's rules need no
// special case. Pure: the file comes through `slice`, unpacking through `unpack`; nothing is fetched or kept here.
import { tileAt } from '../geo.js';
import { createFrame } from '../tiles/frame.js';
import { AREA_CLASSES, AREAS_BOTTOM_UP, LINE_CLASSES } from './classes.js';
import { decodeHeights, decodeLines, entersSquare, outlines } from './decode.js';
import { readStart } from './file.js';

/** Unpacked pieces kept at a time: the one the child is in and its neighbours. */
const KEPT = 9;

/**
 * slice(from, to): resolves to those bytes of the file (a Uint8Array) – from a Blob in the cache, so only the
 * pieces asked for are ever in memory. unpack(bytes): resolves to the unpacked bytes (gzip).
 * -> { meta, covers(lat, lon), read(anchor, radius), heightAt(lat, lon) }
 */
export async function openBase({ slice, unpack }) {
    const { meta, pieces } = await readStart(slice);
    const { zoom, cells: side, heightCells, heightStep, extent } = meta;
    const kept = new Map(); // 'x/y' -> resolves to { cells, heights, lines }; the last ones asked for
    const ready = new Map(); // the same pieces once they are unpacked, for heightAt

    function piece(key) {
        const entry = pieces.get(key);
        if (!entry) return null;
        let loading = kept.get(key);
        kept.delete(key);
        if (!loading) {
            const part = async ([from, to]) => unpack(await slice(from, to));
            loading = Promise.all([part(entry.areas), part(entry.heights), part(entry.lines)]).then(([areas, heights, lines]) => {
                if (areas.length !== side * side) throw new Error(`offline map: piece ${key} has ${areas.length} cells`);
                const unpacked = { cells: areas, heights: decodeHeights(heights, heightCells), lines: decodeLines(lines) };
                if (kept.get(key) === loading) ready.set(key, unpacked);
                return unpacked;
            });
            loading.catch(() => { if (kept.get(key) === loading) kept.delete(key); }); // a piece that failed is asked for anew
        }
        kept.set(key, loading);
        for (const old of kept.keys()) {
            if (kept.size <= KEPT) break;
            kept.delete(old);
            ready.delete(old);
        }
        return loading;
    }

    /** One thing of the map, in the form of tiles/decode.js. coarse: it comes from here and not from a real piece – a cell of 100 m says nothing about gardens. */
    const thing = (kind, named, parts) => {
        const box = [Infinity, Infinity, -Infinity, -Infinity];
        for (const [x, y] of parts.flat(kind === 'area' ? 2 : 1)) {
            box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
        }
        return { layer: named.layer, class: named.class, kind, parts, box, props: { ...named.props }, coarse: true };
    };

    return {
        meta,
        /** Whether the file knows the land at this place. */
        covers(lat, lon) {
            const at = tileAt(lat, lon, zoom);
            return pieces.has(`${Math.floor(at.x)}/${Math.floor(at.y)}`);
        },

        /**
         * Everything within `radius` metres of the anchor { lat, lon }: -> [{ layer, class, kind: 'area' | 'line', parts, box, props, coarse: true }],
         * bottom first. Points are [x, y] in metres from the anchor, x east, y north. Areas are outlines along whole
         * cells (outer edge first, then holes), so they reach a little beyond the radius and are cut straight there;
         * lines come whole when a part of them is near.
         */
        async read(anchor, radius) {
            const frame = createFrame(anchor), size = frame.ofTile(0, 0, zoom).size, at = tileAt(anchor.lat, anchor.lon, zoom), reach = radius / size;
            // the cells the square around the anchor touches, out of all pieces it reaches, as one grid: so an outline
            // does not stop where two pieces meet. Cells are counted from the north-west corner of the whole map.
            const cell = size / side, corner = frame.ofTile(0, 0, zoom);
            const west = Math.floor((at.x - reach) * side), north = Math.floor((at.y - reach) * side);
            const wide = Math.ceil((at.x + reach) * side) - west, high = Math.ceil((at.y + reach) * side) - north;
            const grid = new Uint8Array(wide * high), lines = new Map(); // lines: class number -> parts
            for (let y = Math.floor(at.y - reach); y <= Math.floor(at.y + reach); y++) {
                for (let x = Math.floor(at.x - reach); x <= Math.floor(at.x + reach); x++) {
                    const loaded = await piece(`${x}/${y}`);
                    if (!loaded) continue;
                    for (let j = Math.max(north, y * side); j < Math.min(north + high, (y + 1) * side); j++) {
                        const from = (j - y * side) * side, i0 = Math.max(west, x * side), i1 = Math.min(west + wide, (x + 1) * side);
                        grid.set(loaded.cells.subarray(from + i0 - x * side, from + i1 - x * side), (j - north) * wide + i0 - west);
                    }
                    const { left, top } = frame.ofTile(x, y, zoom), unit = size / extent;
                    for (const { code, points } of loaded.lines) {
                        const line = points.map(([px, py]) => [left + px * unit, top - py * unit]);
                        if (entersSquare(line, radius)) lines.set(code, [...(lines.get(code) ?? []), line]);
                    }
                }
            }
            const metres = ([i, j]) => [corner.left + (west + i) * cell, corner.top - (north + j) * cell];
            const areas = new Map(AREAS_BOTTOM_UP.filter((code) => grid.includes(code)).map((code) => [code, outlines(grid, wide, high, code).map((rings) => rings.map((ring) => ring.map(metres)))]));
            return [
                ...[...areas].map(([code, parts]) => thing('area', AREA_CLASSES[code], parts)),
                ...LINE_CLASSES.map((named, code) => lines.has(code) && thing('line', named, lines.get(code))).filter(Boolean)
            ];
        },

        /**
         * Metres above the sea at a place, between the measured corners; null outside the file, and for a piece
         * that read() has not brought in yet (or that has been put away since).
         */
        heightAt(lat, lon) {
            const at = tileAt(lat, lon, zoom), x = Math.floor(at.x), y = Math.floor(at.y), loaded = ready.get(`${x}/${y}`);
            if (!loaded) return null;
            const across = heightCells + 1, px = (at.x - x) * heightCells, py = (at.y - y) * heightCells;
            const i = Math.min(heightCells - 1, Math.floor(px)), j = Math.min(heightCells - 1, Math.floor(py)), fx = px - i, fy = py - j;
            const corner = (di, dj) => loaded.heights[(j + dj) * across + i + di];
            return heightStep * ((corner(0, 0) * (1 - fx) + corner(1, 0) * fx) * (1 - fy) + (corner(0, 1) * (1 - fx) + corner(1, 1) * fx) * fy);
        }
    };
}
