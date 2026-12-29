// The building site: planks laid end to end across the gap and struts from joint to joint. Pure.
// A joint is where a plank ends, a firm point (bank, rock) or a free knot; all places are cells of the level's grid.
import { BUILDER_MATERIALS } from '../../data/builder.js';

export const REACH = 6.5; // cells the longest strut of wood spans, and a rope
export const ROPE = 'rope';
export const STEEL = 'steel'; // reaches further, where it is sold (level.steel)
export const WOOD = 'wood'; // what a strut is made of where nothing else is said

const keyOf = (x, y) => `${x},${y}`;
/** Where the joint with this key lies, in cells: [x, y] */
export const cellOf = (key) => key.split(',').map(Number);

/** level: see src/data/builder.js. pile: [{ cells, value, text }] */
export function createSite(level, pile) {
    return { level, planks: pile.map((plank, id) => ({ ...plank, id, at: null })), struts: [], used: 0 };
}

const laid = (site) => site.planks.filter((plank) => plank.at !== null).sort((a, b) => a.at - b.at);

/** The planks on the bridge, from left to right. */
export const laidPlanks = laid;

/** The open stretches of the deck: [{ from, to }], none when the deck is closed. */
export function openings(site) {
    const open = [];
    let at = 0;
    for (const plank of laid(site)) {
        if (plank.at > at) open.push({ from: at, to: plank.at });
        at = plank.at + plank.cells;
    }
    if (at < site.level.gap) open.push({ from: at, to: site.level.gap });
    return open;
}

export const isClosed = (site) => openings(site).length === 0;

/** Where a plank held at `x` (its middle) would lie: against the nearest end it fits to. null when it fits nowhere. */
export function slotFor(site, id, x) {
    const { cells } = site.planks[id];
    let best = null, off = Infinity;
    for (const { from, to } of openings(site)) {
        if (to - from < cells) continue;
        for (const at of [from, to - cells]) {
            const far = Math.abs(at + cells / 2 - x);
            if (far < off) { off = far; best = at; }
        }
    }
    return best;
}

/** Lays a plank at the slot nearest to `x`. -> whether it lies now */
export function lay(site, id, x) {
    const at = site.planks[id].at === null ? slotFor(site, id, x) : null;
    if (at === null) return false;
    site.planks[id].at = at;
    return true;
}

/** Every joint there is now: [{ key, x, y, kind: 'bank' | 'firm' | 'free' | 'deck' }] */
export function joints(site) {
    const { gap, firm = [], free = [] } = site.level;
    const list = [{ x: 0, y: 0, kind: 'bank' }, { x: gap, y: 0, kind: 'bank' }];
    for (const [x, y] of firm) list.push({ x, y, kind: 'firm' });
    for (const [x, y] of free) list.push({ x, y, kind: 'free' });
    const ends = new Set();
    for (const plank of laid(site)) { ends.add(plank.at); ends.add(plank.at + plank.cells); }
    for (const x of [...ends].sort((a, b) => a - b)) if (x > 0 && x < gap) list.push({ x, y: 0, kind: 'deck' });
    return list.map((joint) => ({ ...joint, key: keyOf(joint.x, joint.y) }));
}

const isFirm = (joint) => joint.kind === 'bank' || joint.kind === 'firm';
const sameEnds = (strut, a, b) => (strut.a === a && strut.b === b) || (strut.a === b && strut.b === a);

/** How far the longest strut reaches at this site: as far as wood, or as steel where it is sold. */
export const reachOf = (site) => (site.level.steel ? BUILDER_MATERIALS[STEEL].reach : REACH);

const farBetween = (site, a, b) => {
    const all = joints(site), p = all.find((joint) => joint.key === a), q = all.find((joint) => joint.key === b);
    return Math.hypot(p.x - q.x, p.y - q.y);
};

/** What a strut between these two joints is made of when it is set: wood as far as wood reaches, steel beyond. */
export const madeOf = (site, a, b) => (farBetween(site, a, b) > REACH ? STEEL : WOOD);

/** Why no strut goes from joint a to joint b (keys): 'same', 'firm', 'deck', 'far', 'twice', 'none' (no strut left) – or null. */
export function strutFault(site, a, b) {
    const all = joints(site), p = all.find((joint) => joint.key === a), q = all.find((joint) => joint.key === b);
    if (!p || !q || a === b) return 'same';
    if (p.y === 0 && q.y === 0) return 'deck';
    if (isFirm(p) && isFirm(q)) return 'firm';
    if (Math.hypot(p.x - q.x, p.y - q.y) > reachOf(site)) return 'far';
    if (site.struts.some((strut) => sameEnds(strut, a, b))) return 'twice';
    return strutsLeft(site) > 0 ? null : 'none';
}

/** How many more struts may be set: as many as the level has; within a budget only the bill is to stay short (`room`). */
export const strutsLeft = (site) => (site.level.room ?? site.level.struts) - site.struts.length;

/** Puts a strut between two joints. of: what it is made of (BUILDER_MATERIALS); where nothing is said wood, or steel where wood does not reach. -> whether it stands now */
export function join(site, a, b, of = null) {
    if (strutFault(site, a, b)) return false;
    of ??= madeOf(site, a, b);
    site.struts.push({ id: `s${site.used++}`, a, b, ...(of === WOOD ? {} : { of }) });
    return true;
}

/**
 * A tap on a strut that is paid for: a wooden one becomes a rope, a rope goes away. Where steel is sold every piece goes away at once: no rope is
 * as long as a girder, and one in place of the beam would always fall there (the rock lies below). -> 'rope' | 'gone'
 */
export function turnStrut(site, id) {
    const strut = site.struts.find((each) => each.id === id);
    if (strut.of || site.level.steel) { takeStrut(site, id); return 'gone'; }
    strut.of = ROPE;
    return 'rope';
}

export function takeStrut(site, id) {
    site.struts = site.struts.filter((strut) => strut.id !== id);
}

/** Puts a plank back on the pile; struts that lose their joint go back, too. */
export function takePlank(site, id) {
    site.planks[id].at = null;
    const keys = new Set(joints(site).map((joint) => joint.key));
    site.struts = site.struts.filter((strut) => keys.has(strut.a) && keys.has(strut.b));
}

/** The bridge as nodes and bars for truss.js; free knots nothing is tied to stay out. A plank is called p0, p1 … */
export function blueprint(site) {
    const tied = new Set(site.struts.flatMap((strut) => [strut.a, strut.b]));
    const nodes = joints(site).filter((joint) => joint.kind !== 'free' || tied.has(joint.key)).map((joint) => ({ ...joint, fixed: isFirm(joint) }));
    const place = new Map(nodes.map((node, index) => [node.key, index]));
    const bars = laid(site).map((plank) => ({ id: `p${plank.id}`, kind: 'plank', a: place.get(keyOf(plank.at, 0)), b: place.get(keyOf(plank.at + plank.cells, 0)) }));
    for (const strut of site.struts) bars.push({ id: strut.id, kind: 'strut', a: place.get(strut.a), b: place.get(strut.b), ...(strut.of ? BUILDER_MATERIALS[strut.of] : {}) });
    return { nodes, bars };
}
