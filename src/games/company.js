// The child's dragon in a game that shows none itself: it stands in the game's picture on what the screen names in options.stands (stand.js), as large as there is room.
// A board seen from above has no place for it: there it comes at the end of the round.
import { mountDragon, tallOf } from '../dragons/canvas.js';
import { behindOf } from '../dragons/extents.js';
import { fidelity } from '../fidelity.js';
import { LOOK_REACH, lookAt, sightsOf } from '../motion-steps.js';
import { isWide } from './place.js';
import { paintedBox, standOf } from './stand.js';
import { boxOf, isSideways, pointOn } from './zoom.js';

const GAP = { full: 50, light: 120 }, SLOW = 2.6; // ms between two pictures of it: the game needs the device more; so many times as long where fruit flies
const LOOK_MS = 1100; // ms until it looks at the child again
const WIDE = 1.5; // its picture, width by height
const NEARBY = 280, WITHIN = 0.45; // px, or as this share of the shorter side of a large window: from farther away its balloon does not point at it
const LOOK_SIDE = 0.7; // further to its back it would turn round on the spot

/** overlay: the game (shell.js); stands: [{ on: selector (left out: the whole window), x, y, high, part (stand.js), sideways: only so, or only upright (false), painted: only where the wide painting hangs (place.js), whose size this is; x, y and part are shares of it then; false: only where the upright one hangs, under: selector of what else hangs over it, clear: of what it must not stand before, slow: the game itself needs quick pictures }], the first that has room is taken; place: what the picture throws back on it; placed(): called when it stands somewhere else, or is gone. -> { come(), go(), live(): the dragon while it stands there, else null, mouth(), watch(thing) } */
export function createCompany(overlay, friend, stands = [], place, placed = () => {}) {
    const node = overlay.querySelector('.game-dragon'), words = overlay.querySelector('.game-say');
    let live = null, looking = 0, here = false, between = false, crown = null;
    const sizes = new ResizeObserver(soon), parts = new MutationObserver(soon), grown = tallOf(friend.growth), behind = behindOf(friend.species, friend.look);
    let due = 0;

    /** The box of a thing; of the words and of what hangs on them where they lie in the head: they may have come down to the dragon (--say-down, shell.js), and its place does not go by that. */
    function atTop(thing) {
        const box = boxOf(thing), by = thing.closest('.game-say, .game-count') ? parseFloat(overlay.style.getPropertyValue('--say-down')) || 0 : 0;
        return { ...box, top: box.top - by, bottom: box.bottom - by };
    }

    /** Once in a picture of the screen, however much changes in the game. */
    function soon() { due ||= requestAnimationFrame(settle); }

    function settle() {
        due = 0;
        const all = boxOf(overlay), lies = isSideways(all.width, all.height), wide = isWide(all.width, all.height);
        let spot = null, at = null;
        for (const each of here ? stands : []) {
            const on = each.on ? overlay.querySelector(each.on) : overlay;
            if (!on || (each.sideways ?? lies) !== lies || Boolean(each.painted ?? wide) !== wide) continue;
            sizes.observe(on);
            const [hangs, clear] = [each.under, each.clear].map((one) => one && overlay.querySelector(one));
            spot = standOf(each.painted ? paintedBox(all, each.painted) : boxOf(on), each, atTop(words), all, grown, hangs && atTop(hangs), behind, clear && boxOf(clear));
            if (spot) { at = each; break; }
        }
        node.hidden = !spot;
        crown = spot?.head ?? null;
        if (!spot) return placed();
        between = spot.between;
        node.style.cssText = `left:${(spot.left - all.left + overlay.scrollLeft).toFixed(1)}px;top:${(spot.top - all.top + overlay.scrollTop).toFixed(1)}px;width:${spot.width.toFixed(1)}px`;
        live ??= mountDragon(node, friend, { mood: 'happy', growth: friend.growth, gap: GAP[fidelity()] * (at.slow ? SLOW : 1), ground: true, look: 'child', place });
        live.set({ sights: sightsOf({ ...spot, height: spot.width / WIDE }, [words, overlay.querySelector('.game-stage')].map(boxOf)) }); // what it says is asked there, and the child works here
        placed();
    }
    /** Its head on the glass, px; null: it is not there. */
    function headAt() {
        const canvas = !node.hidden && node.querySelector('canvas')?.getBoundingClientRect(), head = live?.head?.() ?? { x: 0.5, y: 0.35 };
        return canvas?.width ? { x: canvas.left + head.x * canvas.width, y: canvas.top + head.y * canvas.height } : null;
    }

    return {
        come() {
            if (!stands.length || here) return;
            here = true;
            for (const each of [overlay, words]) sizes.observe(each);
            parts.observe(overlay.querySelector('.game-stage'), { childList: true, subtree: true });
            settle();
        },
        go() {
            here = false;
            clearTimeout(looking);
            cancelAnimationFrame(due);
            due = 0;
            sizes.disconnect();
            parts.disconnect();
            live?.destroy();
            live = null;
            node.hidden = true;
            crown = null;
            placed();
        },
        /** Where its head is while it stands still, by its place alone: { x: its middle, top, size }, px of the game; null: it is not there. */
        head: () => crown,
        live: () => (node.hidden ? null : live),
        /** Where it speaks: px from the upper left corner of its words; undefined: it is not there, null: too far away, or something hangs between. */
        mouth() {
            const head = headAt();
            if (!head) return undefined;
            if (between) return null;
            const { x, y } = pointOn(words, { clientX: head.x, clientY: head.y }), past = (at, long) => Math.max(-at, at - long, 0);
            return Math.hypot(past(x, words.offsetWidth), past(y, words.offsetHeight)) > Math.max(NEARBY, WITHIN * Math.min(overlay.clientWidth, overlay.clientHeight)) ? null : [x, y];
        },
        /** It looks at the thing the child touches, then at the child again. */
        watch(thing) {
            const head = headAt(), to = thing?.getBoundingClientRect();
            if (!live || !head || !to) return;
            clearTimeout(looking);
            const look = lookAt(head, { x: to.left + to.width / 2, y: to.top + to.height / 2 }, LOOK_REACH);
            live.set({ look: { x: Math.max(-LOOK_SIDE, Math.min(LOOK_SIDE, look.x)), y: look.y } });
            looking = setTimeout(() => live?.set({ look: 'child' }), LOOK_MS);
        },
    };
}
