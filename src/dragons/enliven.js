// Dragons that stand in the page as still pictures (dragonImage) come alive where they stand: lively.js draws them, here their pictures are laid in the place of the still ones. All of them breathe, asleep or not.
import { calm } from '../calm.js';
import { ALIVE_GAP, BREATH_STEP, BREATHES } from '../data/dragonsAlive.js';
import { detail } from '../fidelity.js';
import { createLoop } from '../loop.js';
import { begunAt, breathOf } from './breath.js';
import { createLively } from './lively.js';
import { COMPACT, covered, LIVE, LIVE_ASPECT, SQUARE, stillPainted } from './painted/canvas.js';

const AWAY_MS = 300; // ms it waits while none of them is in sight
/** Seconds one breathes later than the one before it. */
export const APART = 1.3;

/** Where the live picture lies over the still one, shares of that one's side. */
export function boxOver(compact) {
    const place = compact ? COMPACT : SQUARE, high = place.height / LIVE.height, wide = high * LIVE_ASPECT;
    return { left: (1 - wide) / 2, top: place.floor - LIVE.floor * high, wide, high };
}

/** Lays a picture into the square its dragon has on the page: where: of boxOver(). */
function lay(picture, { left, top, wide, high }) {
    const share = (value) => `${value * 100}%`;
    picture.style.cssText = `position:absolute;left:${share(left)};top:${share(top)};width:${share(wide)} !important;height:${share(high)} !important;max-width:none`;
}
/** A still picture as broad as a live one (`broad` of dragonImage) lies where the live one will; any other fills its square by itself. -> whether it is such a one */
export function layBroad(picture) {
    const broad = picture.width > picture.height;
    if (broad) lay(picture, boxOver(false));
    return broad;
}

/** A picture of it, still or not, gets a little taller and shorter, in steps: it is not drawn anew for that, but the page is put together anew for each of them. late: seconds after the one beside it; floor: where its feet are, share of its height */
export function breathe(picture, { late = 0, asleep = false, floor }) {
    if (calm()) return;
    const step = BREATH_STEP[detail('scene')], { keys, duration } = breathOf(BREATHES[asleep ? 'asleep' : 'awake'], step);
    picture.style.transformOrigin = `50% ${floor * 100}%`;
    picture.animate(keys, { duration, iterations: Infinity }).startTime = begunAt(document.timeline.currentTime ?? 0, late, step);
}

/**
 * stands: [{ id, dragon, picture: its dragonImage(), alone in a square box that is positioned, and as large as that, size: px of its side, options: as it was asked for, near: 0..1, asleep }]
 * -> { add(stand): one more, liveOf(id): { set, action, setsOff } as of mountDragon, or null as long as its still picture is seen, can(id): whether it will come alive, leave() }
 * It ends by itself once all their pictures have left the page.
 */
export function enliven(stands = []) {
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

    function add({ id, dragon, picture, size, options = {}, near = 0, asleep = false }) {
        if (gone) return; // whoever asked has waited too long
        const one = { picture, compact: Boolean(options.compact), late: ones.size * APART, seen: false, live: null, asleep };
        ones.set(id, one);
        breathe(picture, { ...one, floor: (layBroad(picture) ? LIVE : one.compact ? COMPACT : SQUARE).floor });
        let itself = false;
        watcher.observe(picture);
        stillPainted(picture).finally(() => { itself = true; loop.wake(); });
        entries.push({ id, dragon, size: size * boxOver(one.compact).high, options, key: id, near, asleep, ready: () => itself });
        lively.show(entries);
        loop.start();
    }
    function layOver(id) {
        const one = ones.get(id);
        one.live = lively.pictureOf(id);
        lay(one.live, boxOver(one.compact));
        one.picture.after(one.live);
        one.picture.style.visibility = 'hidden';
        breathe(one.live, { ...one, floor: LIVE.floor });
    }
    function leave() { gone = true; loop.stop(); watcher.disconnect(); lively.leave(); }

    for (const stand of stands) add(stand);
    return { add, liveOf: (id) => (ones.get(id)?.live ? lively.liveOf(id) : null), can: lively.can, leave };
}
