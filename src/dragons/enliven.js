// Dragons that stand in the page as still pictures (dragonImage) come alive where they stand: lively.js draws them, here their pictures are laid in the place of the still ones. All of them breathe, asleep or not.
import { calm } from '../calm.js';
import { ALIVE_GAP, BREATHES } from '../data/dragonsAlive.js';
import { detail } from '../fidelity.js';
import { createLoop } from '../loop.js';
import { createLively } from './lively.js';
import { COMPACT, covered, LIVE, LIVE_ASPECT, SQUARE, stillPainted } from './painted/canvas.js';

const AWAY_MS = 300; // ms it waits while none of them is in sight

/** Where the live picture lies over the still one, shares of that one's side. */
export function boxOver(compact) {
    const place = compact ? COMPACT : SQUARE, high = place.height / LIVE.height, wide = high * LIVE_ASPECT;
    return { left: (1 - wide) / 2, top: place.floor - LIVE.floor * high, wide, high };
}

/**
 * stands: [{ id, dragon, picture: its dragonImage(), alone in a box that is as large as it and is positioned, size: px of its side, options: as it was asked for, near: 0..1, asleep }]
 * -> { liveOf(id): { set, action, setsOff } as of mountDragon, or null as long as its still picture is seen, can(id): whether it will come alive, leave() }
 */
export function enliven(stands) {
    const seen = new Map(stands.map(({ id }) => [id, false])), on = new Map(), breaths = [];
    const lively = createLively((id) => seen.get(id));
    const watcher = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) seen.set(stands.find(({ picture }) => picture === target).id, isIntersecting);
        loop.wake();
    });
    /** Its picture gets a little taller and shorter, which costs nothing: nothing is drawn for it. */
    function breathe(node, asleep, floor, late) {
        if (calm()) return;
        const { seconds, much } = BREATHES[asleep ? 'asleep' : 'awake'];
        node.style.transformOrigin = `50% ${floor * 100}%`;
        breaths.push(node.animate([{ transform: 'scaleY(1)' }, { transform: `scaleY(${1 + much})` }], { duration: seconds * 1000, delay: -late * 1000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', composite: 'add' }));
    }
    const entries = stands.map(({ id, dragon, picture, size, options = {}, near = 0, asleep = false }, index) => {
        let itself = false;
        stillPainted(picture).finally(() => { itself = true; loop.wake(); });
        watcher.observe(picture);
        breathe(picture, asleep, (options.compact ? COMPACT : SQUARE).floor, index * 1.3);
        return { id, dragon, size: size * boxOver(options.compact).high, options, key: id, near, asleep, ready: () => itself };
    });
    const loop = createLoop((ms) => {
        if (calm() || ![...seen.values()].includes(true)) return AWAY_MS;
        for (const id of lively.round(ms)) if (!on.has(id)) layOver(id);
        return lively.busy() ? 0 : ALIVE_GAP.looks[detail('scene')] / 2;
    }, () => covered(stands[0].picture));

    function layOver(id) {
        const index = stands.findIndex((one) => one.id === id), { picture, options } = stands[index], canvas = lively.pictureOf(id), { left, top, wide, high } = boxOver(options?.compact), share = (value) => `${value * 100}%`;
        canvas.style.cssText = `position:absolute;left:${share(left)};top:${share(top)};width:${share(wide)} !important;height:${share(high)} !important;max-width:none`;
        on.set(id, canvas);
        picture.after(canvas);
        picture.style.visibility = 'hidden';
        breathe(canvas, false, LIVE.floor, index * 1.3);
    }
    if (stands.length) { lively.show(entries); loop.start(); }
    return {
        liveOf: (id) => (on.has(id) ? lively.liveOf(id) : null),
        can: lively.can,
        leave() { loop.stop(); watcher.disconnect(); for (const one of breaths) one.cancel(); lively.leave(); },
    };
}
