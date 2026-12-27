// What the child has changed in the land, and what a cell is now. Pure.
// Stored under the key `land` as { seed, cells: { [chunk]: { 'x,y': kind } }, hits: { [lump id]: right answers so far } }: only what differs from the
// land as the seed makes it (ground.js). kind: 'air' (dug away) or a piece of PIECES (data/land.js). x in a chunk counts from the chunk's first column.
// things: the garden's things that stand in it (room.js).
import { LAND, PIECES } from '../data/land.js';
import { RUBBLE } from '../data/rubble.js';
import { strike } from '../clear/heap.js';
import { validThings } from './room.js';

const STORED = ['air', ...Object.keys(PIECES)];
const chunkOf = (x) => Math.floor(x / LAND.chunk), keyOf = (x, y) => `${x - chunkOf(x) * LAND.chunk},${y}`;
const whole = (value) => Number.isInteger(value);

/** A stored land with everything unknown or broken removed. seed: for a land that is new. */
export function validLand(value, seed) {
    const cells = {}, hits = {};
    for (const [chunk, kept] of Object.entries(value?.cells ?? {})) {
        if (!/^-?\d+$/.test(chunk) || typeof kept !== 'object' || !kept) continue;
        const fine = Object.entries(kept).filter(([key, kind]) => /^\d+,-?\d+$/.test(key) && Number(key.split(',')[0]) < LAND.chunk && STORED.includes(kind));
        if (fine.length) cells[chunk] = Object.fromEntries(fine);
    }
    for (const [id, count] of Object.entries(value?.hits ?? {})) if (/^-?\d+,-?\d+$/.test(id) && whole(count) && count > 0) hits[id] = count;
    return { seed: whole(value?.seed) ? value.seed : seed, cells, hits, things: validThings(value?.things) };
}

/** Whether a lump has come away. */
export const lumpGone = (land, lump) => (land.hits[lump.id] ?? 0) >= RUBBLE[lump.rubble].hits;

/** The cell as the seed makes it and as the lumps stand now: { kind, lump? }. kind: 'air', 'earth', 'clay', 'deep', or a lump's look. */
function grown(ground, land, x, y) {
    const lump = ground.lumpAt(x, y);
    if (lump) return lumpGone(land, lump) ? { kind: 'air' } : { kind: lump.look, lump };
    return { kind: ground.plainAt(x, y) };
}

/** What a cell is now: { kind, lump?: the lump it belongs to, built: whether the child has set it there }. */
export function cellAt(ground, land, x, y) {
    const kept = land.cells[chunkOf(x)]?.[keyOf(x, y)];
    return kept ? { kind: kept, built: kept !== 'air' } : { ...grown(ground, land, x, y), built: false };
}

/** Whether something stands or lies on it: a ladder is no ground. */
export const isGround = ({ kind }) => kind !== 'air' && !PIECES[kind]?.open;
/** Whether nothing is there, so a piece can be set. */
export const isFree = ({ kind }) => kind === 'air';

/** The land with a cell set to 'air' or a piece. What is the same as the seed makes it is not kept. */
export function withCell(ground, land, x, y, kind) {
    const chunk = chunkOf(x), key = keyOf(x, y), { [key]: _, ...rest } = land.cells[chunk] ?? {}, { [chunk]: __, ...others } = land.cells;
    const kept = grown(ground, land, x, y).kind === kind ? rest : { ...rest, [key]: kind };
    return { ...land, cells: Object.keys(kept).length ? { ...others, [chunk]: kept } : others };
}

/** One right answer at a lump. -> { land, gives: what goes into the purse when it has come away, else null } */
export function hitLump(land, lump) {
    const { hits, gives } = strike([{ id: lump.id, kind: lump.rubble }], land.hits, lump.id);
    return { land: { ...land, hits }, gives };
}
