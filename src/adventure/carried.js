// What the dragon carries floats over it, and the shrine shows its seats large while the dragon is near (its painted seats
// are enough from afar): nothing is counted beside the level. Every thing is a picture, as often as it is there; the
// numbers are said to screen readers only. In a window where the dragon's words hang over its head (bubble.js) what it carries floats beside the
// tail of their balloon, always: under the tail it would be hidden, and it shall not jump when words come and go.
import { kitMark } from '../kit/kit.js';
import { hangsAtDragon } from './bubble.js';
import { spotOf } from './view.js';

const OVER = { dragon: 1.2, shrine: 1.05 }; // tiles above the ground of their tile
const HALF = 56; // CSS px: half a row as it mostly is; a wider one is measured, so every row stays inside the picture at the edges
const HANDFUL = 6, STEP = 13; // more of a kind than a handful lie closer on each other, in the room a handful takes: so the fullest bag of the summit is narrower than the smallest phone, and nothing jumps with the seventh berry. STEP: CSS px from one of a handful to the next (adventure.css)
const ASIDE = 16; // CSS px from the middle of the dragon to what floats beside the balloon's tail
const APART = 150; // CSS px: nearer than this side by side, two rows would read as one
export const HEAD = 64; // CSS px: under the name and the way back
const ROW = 30; // CSS px: the height of a row with room around it
const NEAR = 3; // tiles: so close to the shrine its seats are shown large

const many = (count, mark) => mark.repeat(Math.max(0, count));

/** root: the place's element with ul.adventure-bag and ol.adventure-seats in it. -> { show(state), lay(scene, pose, ended): px where what the dragon carries begins, or null } */
export function createCarried(root, island) {
    const bag = root.querySelector('.adventure-bag'), seats = root.querySelector('.adventure-seats');
    const shrine = island.things.find((thing) => thing.kind === 'shrine');
    const berry = kitMark('berry', island.theme === 'cave' ? '🫐' : '🍓'), key = kitMark('key', '🔑');
    const gem = '<span class="adventure-ember" aria-hidden="true"></span>', hollow = '<span class="adventure-ember is-wanted" aria-hidden="true"></span>';
    let empty = true, wide = 0; // wide: CSS px of what is carried, as it lies

    let size = null; // of the picture, asked once per size of the screen
    // Where a row lies: over its tile, inside the picture; null when its tile is out of sight or nothing is to show.
    function over(at, tiles, shown, half = HALF) {
        const seen = shown && at && at.x > 0 && at.x < size.width && at.y > HEAD && at.y < size.height;
        return seen ? { x: Math.max(half, Math.min(size.width - half, at.x)), y: Math.max(HEAD + ROW, at.y - at.unit * tiles) } : null;
    }
    // Written only when it has changed: this is asked for with every picture of a walk, and every write makes the page look at its styles again.
    const lain = new Map();
    function put(element, lies) {
        const now = lies ? `translate(${Math.round(lies.x)}px, ${Math.round(lies.y)}px) translate(${lies.from ?? '-50%'}, -100%)` : null;
        if (lain.get(element) === now) return;
        lain.set(element, now);
        element.hidden = !lies;
        if (lies) element.style.transform = now;
    }

    return {
        /** What is carried and what lies in the shrine, as pictures. */
        show(state) {
            const kinds = [
                [state.berries, berry, `${state.berries} ${island.berry}${state.berries === 1 ? '' : 'n'}`],
                [state.keys, key, `${state.keys} Schlüssel`],
                [state.gems, gem, `${state.gems} ${state.gems === 1 ? 'Glutkristall' : 'Glutkristalle'}`],
            ].filter(([count]) => count > 0);
            empty = !kinds.length;
            bag.innerHTML = kinds.map(([count, mark, words]) => `<li${count > HANDFUL ? ` class="is-many" style="--step: ${(((HANDFUL - 1) * STEP) / (count - 1)).toFixed(2)}px"` : ''}>${many(count, mark)}<small>${words}</small></li>`).join('');
            const hidden = bag.hidden; // measured as it would lie: only here, when what is carried has changed
            bag.hidden = false;
            wide = bag.offsetWidth;
            bag.hidden = hidden;
            seats.setAttribute('aria-label', `Im ${island.shrine} liegen ${state.placed} von ${island.gems} Glutkristallen`);
            seats.innerHTML = Array.from({ length: island.gems }, (_, n) => (n < state.placed ? `<li>${gem}</li>` : `<li>${hollow}</li>`)).join('');
        },
        /** Puts both where the dragon and the shrine are in the picture. ended: the place's story is told, nothing floats any more. */
        lay(scene, pose, ended) {
            size ??= root.getBoundingClientRect();
            const here = spotOf(scene, pose);
            const near = shrine && Math.max(Math.abs(pose.x - shrine.x), Math.abs(pose.y - shrine.y)) <= NEAR;
            const mine = over(here, OVER.dragon, !ended && !empty, Math.max(HALF, wide / 2)), its = over(shrine && spotOf(scene, shrine), OVER.shrine, !ended && near);
            // the dragon beside the shrine: the seats go up a row, so neither lies on the other
            if (mine && its && Math.abs(mine.x - its.x) < APART && Math.abs(mine.y - its.y) < ROW) its.y = mine.y - ROW;
            // beside the tail: to the left of it, its right edge at the tail; to the right where the picture ends at the left; over the dragon where neither side has the room
            const room = Math.max(HALF * 2, wide), left = mine && here.x - ASIDE >= room, beside = left || (mine && here.x + ASIDE + room <= size.width);
            put(bag, beside && hangsAtDragon(size.width, size.height) ? { x: here.x + (left ? -ASIDE : ASIDE), y: mine.y, from: left ? '-100%' : '0' } : mine);
            put(seats, its);
            return mine ? mine.y - ROW : null;
        },
        /** The screen has another size. */
        resized() { size = null; },
    };
}
