// What a dragon would like: each thing itself lies before it and can be tapped, a few words at its foot.
import './bubbles.css';
import { wishLine } from '../../data/wishes.js';
import { element } from '../dom.js';
import { carryBerries, isOn } from '../carry.js';
import { jointed } from '../../games/games.js';
import { wishSvg } from '../things.js';
import { proposals } from '../wishes.js';

const NEAR = 24; // px beside the dragon that still mean the dragon
const EDGE = 8; // px that stay free under the words
const OVER = 1; // px that a word may stand out over its thing at each side: two of them never touch
const LETTERS = 0.94; // of the letters of the row, under the things (bubbles.css)

/**
 * wishes: [{ kind, id?, name?, food?, treats?, eats?: what the dragon would get out of the basket, null: nothing }]. onWish(wish, button, from): from: where a berry was let go, that was taken out of the basket.
 * screen: where a berry is shown on its way; dragon: the element that lies over the dragon; mouth(open): it holds its mouth open for a berry. -> one button for each
 */
export function wishBubbles(wishes, onWish, { screen, dragon, mouth }) {
    return wishes.map((wish) => {
        const one = element('button', 'world-wish'), line = jointed(wishLine(wish), wish.id); // a long name of a game may break at its joints
        one.type = 'button';
        one.innerHTML = wishSvg(wish);
        one.append(element('span', '', line));
        one.addEventListener('click', () => onWish(wish, one));
        if (wish.kind === 'other') one.classList.add('world-other');
        if (wish.kind === 'basket') {
            one.classList.add('world-basket');
            carryBerries(one, {
                screen, thing: () => wish.eats ?? 'berry', canCarry: () => (wish.eats === undefined ? wish.food > 0 : Boolean(wish.eats)), at: (x, y) => (isOn(dragon, x, y, NEAR) ? dragon : null), give: (_, from) => onWish(wish, one, from), over: (who) => mouth(Boolean(who)),
                taken: (out) => { one.querySelector('svg').outerHTML = wishSvg(!out ? wish : (wish.eats ?? 'berry') === 'berry' ? { ...wish, food: wish.food - 1 } : { ...wish, treats: wish.treats.filter((id) => id !== wish.eats) }); },
            });
        }
        return one;
    });
}

/**
 * Fills the row with what the dragon would like, and beside it the chest out of which the child proposes another game.
 * own: its wishes; games: all that fit it; turned(open): another page is there, open: not its own wishes. tools: as in wishBubbles(), and poses: its photo can be taken here.
 */
export function fillWishes(row, own, games, onWish, tools, turned) {
    const pages = proposals(own, games, tools.poses);
    const show = (page) => row.replaceChildren(...wishBubbles(pages[page], (wish, ...how) => {
        if (wish.kind !== 'other') return onWish(wish, ...how);
        const next = (page + 1) % pages.length;
        show(next);
        turned(next > 0);
    }, tools));
    show(0);
}

/** How far down the row lies when it is beside a dragon whose feet are at y: the things stand on the same ground, their words below. high: of the screen. All px. */
export function besideTop(row, y, high) {
    const picture = row.querySelector('svg');
    return Math.max(EDGE, Math.min(y - (picture?.getBoundingClientRect().height ?? 0), high - row.offsetHeight - EDGE));
}

// A long word in large letters is wider than its thing on a small phone: then the letters of all the things are a little smaller, never below 14 px; those of the narrow chest, if they have to, by themselves.
export function fitWords(row) {
    const spans = [...row.children].map((one) => one.querySelector('span'));
    for (const span of spans) span.style.removeProperty('--word');
    const shares = spans.map((span) => (span.parentElement.clientWidth + 2 * OVER) / span.offsetWidth), chest = (span) => span.parentElement.classList.contains('world-other');
    const all = Math.min(1, ...shares.filter((_, i) => !chest(spans[i])));
    spans.forEach((span, i) => { const share = chest(span) ? Math.min(all, shares[i]) : all; if (share < 1) span.style.setProperty('--word', `max(14px, ${share * LETTERS}em)`); });
}
