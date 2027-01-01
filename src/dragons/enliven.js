// Dragons that stand in the page as still pictures (dragonImage) come alive where they stand: lively.js draws them, here their pictures are laid in the place of the still ones. All of them breathe, asleep or not.
import { calm } from '../calm.js';
import { ALIVE_GAP, BREATHES } from '../data/dragonsAlive.js';
import { detail } from '../fidelity.js';
import { createLoop } from '../loop.js';
import { createLively } from './lively.js';
import { COMPACT, covered, LIVE, LIVE_ASPECT, SQUARE, stillPainted } from './painted/canvas.js';

const AWAY_MS = 300; // ms it waits while none of them is in sight
const APART = 1.3; // seconds one breathes later than the one before it

/** Where the live picture lies over the still one, shares of that one's side. */
export function boxOver(compact) {
    const place = compact ? COMPACT : SQUARE, high = place.height / LIVE.height, wide = high * LIVE_ASPECT;
    return { left: (1 - wide) / 2, top: place.floor - LIVE.floor * high, wide, high };
}

/**
 * stands: [{ id, dragon, picture: its dragonImage(), alone in a box that is as large as it and is positioned, size: px of its side, options: as it was asked for, near: 0..1, asleep }]
 * -> { add(stand): one more, liveOf(id): { set, action, setsOff } as of mountDragon, or null as long as its still picture is seen, can(id): whether it will come alive, leave() }
 * drawn: false where the device has too little to give for so many: they breathe as still pictures
 * It ends by itself once all their pictures have left the page.
 */
export function enliven(stands = [], { drawn = true } = {}) {
    const ones = new Map(), entries = [], lively = createLively((id) => ones.get(id).seen); // id -> { picture, place: shares of its box, late: seconds, seen, live: its canvas once it is alive }
    let hung = false, gone = false;
    const watcher = new IntersectionObserver((news) => {
        for (const { target, isIntersecting } of news) for (const one of ones.values()) if (one.picture === target) one.seen = isIntersecting;
        loop.wake();
    });
    const loop = createLoop((ms) => {
        const all = [...ones.values()], here = all.some(({ picture }) => picture.isConnected);
        if (hung && !here) { leave(); return AWAY_MS; }
        hung ||= here;
        if (calm() || !all.some(({ seen }) => seen)) return AWAY_MS;
        for (const id of lively.round(ms)) if (!ones.get(id).live) layOver(id);
        return lively.busy() ? 0 : ALIVE_GAP.looks[detail('scene')] / 2;
    }, () => { const [{ picture }] = ones.values(); return picture.isConnected && covered(picture); });

    /** Its picture gets a little taller and shorter, which costs next to nothing: it is not drawn anew for that. */
    function breathe(node, { late, breathes: { seconds, much } }, floor) {
        if (calm()) return;
        node.style.transformOrigin = `50% ${floor * 100}%`;
        node.animate([{ transform: 'scaleY(1)' }, { transform: `scaleY(${1 + much})` }], { duration: seconds * 1000, delay: -late * 1000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', composite: 'add' });
    }
    function add({ id, dragon, picture, size, options = {}, near = 0, asleep = false }) {
        if (gone) return; // whoever asked has waited too long
        const one = { picture, compact: Boolean(options.compact), late: ones.size * APART, seen: false, live: null, breathes: BREATHES[asleep ? 'asleep' : 'awake'] };
        ones.set(id, one);
        breathe(picture, one, (one.compact ? COMPACT : SQUARE).floor);
        if (!drawn) return;
        let itself = false;
        watcher.observe(picture);
        stillPainted(picture).finally(() => { itself = true; loop.wake(); });
        entries.push({ id, dragon, size: size * boxOver(one.compact).high, options, key: id, near, asleep, ready: () => itself });
        lively.show(entries);
        loop.start();
    }
    function layOver(id) {
        const one = ones.get(id), { left, top, wide, high } = boxOver(one.compact), share = (value) => `${value * 100}%`;
        one.live = lively.pictureOf(id);
        one.live.style.cssText = `position:absolute;left:${share(left)};top:${share(top)};width:${share(wide)} !important;height:${share(high)} !important;max-width:none`;
        one.picture.after(one.live);
        one.picture.style.visibility = 'hidden';
        breathe(one.live, one, LIVE.floor);
    }
    function leave() { gone = true; loop.stop(); watcher.disconnect(); lively.leave(); }

    for (const stand of stands) add(stand);
    return { add, liveOf: (id) => (ones.get(id)?.live ? lively.liveOf(id) : null), can: lively.can, leave };
}
