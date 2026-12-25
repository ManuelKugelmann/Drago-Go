// What the dragon carries floats over it, and the shrine shows its seats large while the dragon is near (its painted seats
// are enough from afar): nothing is counted beside the level. Every thing is a picture, as often as it is there; the
// numbers are said to screen readers only.
import { kitMark } from '../kit/kit.js';
import { spotOf } from './view.js';

const OVER = { dragon: 1.2, shrine: 1.05 }; // tiles above the ground of their tile
const HALF = 56; // CSS px: half the widest row, so it stays inside the picture at the edges
const APART = 150; // CSS px: nearer than this side by side, two rows would read as one
export const HEAD = 64; // CSS px: under the name and the way back
const ROW = 30; // CSS px: the height of a row with room around it
const TIP = 32; // CSS px: the bubble's tip stays clear of its round corners
const NEAR = 3; // tiles: so close to the shrine its seats are shown large

const many = (count, mark) => mark.repeat(Math.max(0, count));

/** root: the place's element with ul.adventure-bag and ol.adventure-seats in it. -> { show(state), lay(scene, pose, ended) } */
export function createCarried(root, island) {
    const bag = root.querySelector('.adventure-bag'), seats = root.querySelector('.adventure-seats'), talk = root.querySelector('.adventure-talk');
    const shrine = island.things.find((thing) => thing.kind === 'shrine');
    const berry = kitMark('berry', island.theme === 'cave' ? '🫐' : '🍓'), key = kitMark('key', '🔑'), gem = kitMark('gem', '💎'), hollow = kitMark('gem-empty', '◇');
    let empty = true;

    let size = null, words = null; // of the picture and of the bubble, asked once per size of the screen
    // Where a row lies: over its tile, inside the picture; null when its tile is out of sight or nothing is to show.
    function over(at, tiles, shown) {
        const seen = shown && at && at.x > 0 && at.x < size.width && at.y > HEAD && at.y < size.height;
        return seen ? { x: Math.max(HALF, Math.min(size.width - HALF, at.x)), y: Math.max(HEAD + ROW, at.y - at.unit * tiles) } : null;
    }
    // Written only when it has changed: this is asked for with every picture of a walk, and every write makes the page look at its styles again.
    const lain = new Map();
    let tip = null;
    function put(element, lies) {
        const now = lies ? `translate(${Math.round(lies.x)}px, ${Math.round(lies.y)}px) translate(-50%, -100%)` : null;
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
                [state.gems, gem, `${state.gems} ${state.gems === 1 ? 'Edelstein' : 'Edelsteine'}`],
            ].filter(([count]) => count > 0);
            empty = !kinds.length;
            bag.innerHTML = kinds.map(([count, mark, words]) => `<li>${many(count, mark)}<small>${words}</small></li>`).join('');
            seats.setAttribute('aria-label', `Im Schrein liegen ${state.placed} von ${island.gems} Edelsteinen`);
            seats.innerHTML = Array.from({ length: island.gems }, (_, n) => (n < state.placed ? `<li>${gem}</li>` : `<li>${hollow}</li>`)).join('');
        },
        /** Puts both where the dragon and the shrine are in the picture. ended: the place's story is told, nothing floats any more. */
        lay(scene, pose, ended) {
            size ??= root.getBoundingClientRect();
            words ??= talk.getBoundingClientRect();
            const here = spotOf(scene, pose);
            // the bubble's tip points at the dragon, as far as the bubble reaches
            const points = here ? Math.round(Math.max(TIP, Math.min(words.width - TIP, here.x - words.left))) : tip;
            if (points !== tip) talk.style.setProperty('--tip', `${tip = points}px`);
            const near = shrine && Math.max(Math.abs(pose.x - shrine.x), Math.abs(pose.y - shrine.y)) <= NEAR;
            const mine = over(here, OVER.dragon, !ended && !empty), its = over(shrine && spotOf(scene, shrine), OVER.shrine, !ended && near);
            // the dragon beside the shrine: the seats go up a row, so neither lies on the other
            if (mine && its && Math.abs(mine.x - its.x) < APART && Math.abs(mine.y - its.y) < ROW) its.y = mine.y - ROW;
            put(bag, mine);
            put(seats, its);
        },
        /** The screen has another size. */
        resized() { size = words = null; },
    };
}
