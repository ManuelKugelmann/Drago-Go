// The dragon that goes along in the land: it stands on the ground beside what the child is working at, walks there, hops up steps and flutters
// over what it cannot walk (rules in roam.js). It is a picture of its own over the land, so the
// land paints nothing while only the dragon moves.
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { CELL_PX } from '../data/land.js';
import { mountDragon, tallOf, walkOf } from '../dragons/canvas.js';
import { LIVE } from '../dragons/painted/canvas.js';
import { touched } from '../dragons/touched.js';
import { asideAt, inSight, settled, wayBeside, wayInto } from './roam.js';

const YOUNG = 2; // cells: a young dragon is a metre high (data/sizes.js), and a cell is half a metre
const ASPECT = 1.5; // of a live dragon's picture, wide to high
const WIDE = 1.1; // a dragon is about so wide for its height, from snout to tail
const HOP = 0.3, ARC = 0.9, FLY_MS = 520, FAR_MS = 60, FAR_MOST = 12; // cells a hop and a flutter rise; a flutter takes so long, and so much more for every cell it goes, up to so many
const MISS = 10; // px: a finger that misses the dragon by so much still means it

/**
 * host: the land's screen; friend: the dragon that goes along, with its growth. what(x, y): 'ground', 'open' or 'air' (roam.js);
 * rise(x, y): cells its feet stand higher than the ground at x (not a whole column) in the row y: on the planks of a bridge;
 * seenIn(x, y): { name, much } of the place whose colours lie on it in that cell (mountDragon's place);
 * spotOf(x, y): where the feet are of who stands at a point of the land, on the screen, px; nearOf(): how large the land is seen (less from far, more in a large window); far(): whether it is seen from far; start: { x, y } the cell it is in at first (it finds the nearest place with room).
 * -> { place(): puts it where the land is now, beside(cells, windows, end): it comes to what was worked at, as far as that is in sight; end: the point where a way ends that was dug: into that, if it has room there,
 *      sight(windows): it comes into the first of the windows that has a place for it (each of roam.js windowOf), settle(): the land around it has changed,
 *      feel(action): of mountDragon, tall, wide: cells it takes, column: where it is at first, where(): its column now, stands(): the room it takes there in the window,
 *      under(x, y): whether its own shape lies under that point of the window (not the ground beside it, not while it walks or is seen from far),
 *      stroked(element, quiet): from now on it feels a finger that comes down on `element`, which lies over it (mountDragon's feel), leave() }
 */
export function createCompanion(host, friend, { what, spotOf, nearOf, far = () => false, start, rise = () => 0, seenIn = () => null }) {
    const node = element('div', 'land-dragon');
    let live = null, colours = '';
    try { live = mountDragon(node, friend, { mood: 'happy', growth: friend.growth, ground: true, look: 'child', lively: true }); } catch (error) { console.warn(error); }
    const high = (YOUNG * CELL_PX) / (LIVE.height * tallOf(0)), wide = high * ASPECT, tall = Math.ceil((tallOf(friend.growth) / tallOf(0)) * YOUNG - 0.15);
    const walk = walkOf(friend, { mood: 'happy', growth: friend.growth }), pace = (walk.stride * LIVE.height * high) / walk.seconds / CELL_PX; // cells a second
    node.style.width = `${wide}px`;
    host.append(node);

    let at = settled(what, start, tall), seen = { x: at.x, y: at.y, lift: 0 }, legs = [], began = 0, frame = 0, walks = false; // at: where it is going; seen: where it is drawn
    // at.aside: how far beside the middle of a cell, on its way from one place to the next; standing, as the ground is just now (roam.js)
    const footOf = (at) => spotOf(at.x + 0.5 + (at.aside ?? asideAt(what, at.x, at.y)), at.y + 1), between = ([ax, ay], [bx, by], share) => [ax + (bx - ax) * share, ay + (by - ay) * share];
    function place() {
        const [x, y] = seen.over ? between(footOf(seen.over.from), footOf(seen.over.to), seen.over.share) : footOf(seen), by = nearOf(); // as small or as large as everything
        node.style.transform = `translate(${(x - (wide / 2) * by).toFixed(1)}px, ${(y - (LIVE.floor * high + (seen.lift + rise(seen.x + 0.5, Math.round(seen.y))) * CELL_PX) * by).toFixed(1)}px)${by === 1 ? '' : ` scale(${by.toFixed(3)})`}`;
    }
    /** Where it has come to, the colours of that place lie on it: the meadow's on the lawn, the earth's in a tunnel. */
    function tint() {
        const place = seenIn(Math.round(seen.x), Math.round(seen.y)), key = place ? `${place.name} ${place.much}` : '';
        if (key !== colours) { colours = key; live?.set({ place }); }
    }
    function rest() {
        frame = 0;
        if (!seen.over) seen = { x: seen.x, y: seen.y, lift: 0 }; // it stands: where exactly in its cell follows from the ground as it is now
        if (walks) live?.action('stand');
        walks = false;
        live?.set({ look: 'child' });
        tint();
    }
    function move(now) {
        const leg = legs[0];
        if (!leg) return rest();
        began ||= now;
        const share = Math.min(1, (now - began) / leg.ms), soft = leg.flies ? share * share * (3 - 2 * share) : share;
        const [fromEdge, toEdge] = leg.asides ??= [leg.from, leg.to].map((each) => asideAt(what, each.x, each.y));
        seen = { aside: fromEdge + (toEdge - fromEdge) * soft, x: leg.from.x + (leg.to.x - leg.from.x) * soft, y: leg.from.y + (leg.to.y - leg.from.y) * soft, lift: Math.sin(share * Math.PI) * (leg.flies ? ARC : leg.to.y === leg.from.y ? 0 : HOP), over: leg.flies && share < 1 ? { ...leg, share: soft } : null }; // in the air it goes straight, whatever floors lie under it
        place();
        if (share >= 1) { legs.shift(); began = 0; tint(); if (legs[0]) begin(legs[0]); }
        frame = requestAnimationFrame(move);
    }
    function begin(leg) {
        if (leg.to.x !== leg.from.x) live?.set({ facing: leg.to.x > leg.from.x ? 'right' : 'left' });
        if (leg.flies) { if (walks) live?.action('stand'); walks = false; live?.action('pounce'); } else if (!walks) { walks = true; live?.action('walk'); }
    }
    /** It goes over these places, one after the other. */
    function go(way) {
        if (!way.length) return;
        if (calm()) { at = way[way.length - 1]; seen = { x: at.x, y: at.y, lift: 0 }; tint(); return place(); } // no walking about: it is there
        let from = at;
        for (const to of way) {
            const far = Math.hypot(to.x - from.x, to.y - from.y);
            legs.push({ from, to, flies: to.flies, ms: to.flies ? FLY_MS + Math.min(far, FAR_MOST) * FAR_MS : (far / pace) * 1000 });
            from = to;
        }
        at = from;
        if (frame) return;
        begin(legs[0]);
        frame = requestAnimationFrame(move);
    }
    /** Where it is seen from `from`: in the first of the windows that has a place for it; in none: where it is. */
    const seenFrom = (from, windows) => windows.reduce((found, window) => found ?? inSight(what, from, window, tall), null) ?? from;
    place();
    tint();
    return {
        place,
        tall,
        wide: tall * WIDE,
        column: at.x,
        /** The column it is in, or on its way to. */
        where: () => at.x,
        /** The room it takes there in the window, px. */
        stands() { const [left, top] = spotOf(at.x + 0.5 - (tall * WIDE) / 2, at.y + 1 - tall), [right, foot] = spotOf(at.x + 0.5 + (tall * WIDE) / 2, at.y + 1); return { left, right, top, foot }; },
        beside(cells, windows, into = null) { const way = (into && wayInto(what, at, into, tall)) ?? (cells.length ? wayBeside(what, at, cells, tall) : []), end = way[way.length - 1] ?? at, seen = seenFrom(end, windows); go(seen === end ? way : [seen]); },
        sight(windows) { const next = seenFrom(at, windows); if (next !== at) go([next]); },
        settle() { const next = settled(what, at, tall); if (next !== at) go([next]); },
        feel: (action, options) => live?.action(action, options),
        under(x, y) { const picture = live && !walks && !far() ? node.querySelector('canvas') : null; return Boolean(picture) && touched(picture, picture.getBoundingClientRect(), x, y, MISS); },
        stroked(element, quiet) { live?.feel(element, undefined, { quiet: () => walks || quiet() }); },
        leave() { cancelAnimationFrame(frame); live?.destroy(); node.remove(); },
    };
}
