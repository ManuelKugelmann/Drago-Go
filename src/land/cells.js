// What the child has changed in the land, and what a cell is now. Pure.
// Stored under the key `land` as { seed, cells: { [chunk]: { 'x,y': kind } }, hits: { [lump id]: right answers so far } }: only what differs from the
// land as the seed makes it (ground.js). kind: 'air' (dug away) or a piece of PIECES (data/land.js). x in a chunk counts from the chunk's first column.
// dug: { [chunk]: { 'x,y': its points } }: the cells the shovel cut through, as field.js writes them; without that a cell that is gone has the shape of its clod.
// things: the garden's things that stand in it (room.js). beams: what runs from point to point (joints.js).
import { DIG, LAND, PIECES } from '../data/land.js';
import { RUBBLE } from '../data/rubble.js';
import { strike } from '../clear/heap.js';
import { validBeams } from './joints.js';
import { validThings } from './room.js';

const STORED = ['air', ...Object.keys(PIECES)];
const chunkOf = (x) => Math.floor(x / LAND.chunk), keyOf = (x, y) => `${x - chunkOf(x) * LAND.chunk},${y}`;
const CUT = new RegExp(`^[A-Za-z0-9+-]{${DIG.fine ** 2}}$`);
const whole = (value) => Number.isInteger(value);

/** A stored land with everything unknown or broken removed. seed: for a land that is new. */
export function validLand(value, seed) {
    const hits = {}, chunks = (all, right) => Object.fromEntries(Object.entries(all ?? {}).flatMap(([chunk, kept]) => {
        if (!/^-?\d+$/.test(chunk) || typeof kept !== 'object' || !kept) return [];
        const fine = Object.entries(kept).filter(([key, one]) => /^\d+,-?\d+$/.test(key) && Number(key.split(',')[0]) < LAND.chunk && right(one));
        return fine.length ? [[chunk, Object.fromEntries(fine)]] : [];
    }));
    const cells = chunks(value?.cells, (kind) => STORED.includes(kind)), dug = chunks(value?.dug, (cut) => typeof cut === 'string' && CUT.test(cut));
    for (const [id, count] of Object.entries(value?.hits ?? {})) if (/^-?\d+,-?\d+$/.test(id) && whole(count) && count > 0) hits[id] = count;
    return { seed: whole(value?.seed) ? value.seed : seed, cells, dug, hits, things: validThings(value?.things), beams: validBeams(value?.beams) };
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
/** Natural ground, and earth that was set back: what the shovel cuts through. */
export const isSoil = (cell) => isGround(cell) && (cell.kind === 'earth' || !PIECES[cell.kind]);
/** Whether nothing is there, so a piece can be set. */
export const isFree = ({ kind }) => kind === 'air';

/** One of the store's lists, by chunks, with a cell in it, or without it: null. */
function listed(all, x, y, one) {
    const chunk = chunkOf(x), { [keyOf(x, y)]: _, ...rest } = all[chunk] ?? {}, { [chunk]: __, ...others } = all, kept = one === null ? rest : { ...rest, [keyOf(x, y)]: one };
    return Object.keys(kept).length ? { ...others, [chunk]: kept } : others;
}

/** How the shovel cut through a cell (field.js), or undefined. */
export const dugIn = (land, x, y) => land.dug[chunkOf(x)]?.[keyOf(x, y)];
/** The land with a cell cut like that, or as if the shovel had never been there: null. */
export const withCut = (land, x, y, cut) => ({ ...land, dug: listed(land.dug, x, y, cut) });

/** The land with a cell set to 'air' or a piece. What is the same as the seed makes it is not kept. What is set there fills the shovel's cut. */
export function withCell(ground, land, x, y, kind) {
    const cells = listed(land.cells, x, y, grown(ground, land, x, y).kind === kind ? null : kind);
    return { ...land, cells, dug: kind === 'air' || !dugIn(land, x, y) ? land.dug : listed(land.dug, x, y, null) };
}

/** One right answer at a lump. -> { land, gives: what goes into the purse when it has come away, else null } */
export function hitLump(land, lump) {
    const { hits, gives } = strike([{ id: lump.id, kind: lump.rubble }], land.hits, lump.id);
    return { land: { ...land, hits }, gives };
}
