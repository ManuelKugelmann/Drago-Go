// Sets a text on a card (Drachen-Paare, Wörter sortieren) and makes it small enough to be read there:
// no word broken or wider than the card, two lines at most. A sum is read as one thing: it stays on one line as long as the writing
// stays readable, and is only then broken, before a sign ("750" over "+ 168").
// Needs the card in the page. A card that gets another size later (the phone is turned) is fitted anew, with the words it shows.
import { sumParts } from './sum-parts.js';

export const SMALLEST = 14; // px: smaller writing is too hard to read for a child in grade 1 or 2
const STEP = 0.5;
const LINES = 2;
const HELD = '\u00a0'; // a space at which nothing is broken

// The cards that show fitted words: card -> { label, words, sum, smallest, wide, high: the size they were fitted for }
const shown = new WeakMap();
const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver((entries) => {
    for (const { target: card } of entries) {
        const now = shown.get(card);
        if (now?.label.parentNode !== card || !card.isConnected) { sizes.unobserve(card); shown.delete(card); continue; } // it shows something else by now, or is gone
        if (card.clientWidth === now.wide && card.clientHeight === now.high) continue;
        sized(card, now);
        Object.assign(now, { wide: card.clientWidth, high: card.clientHeight });
    }
}) : null;

/** A single word stays on one line, several words ("Gespräch zu zweit") on two, a sum on one if it can. smallest: px the writing may shrink to; inside: two lines must not be higher than the card within its padding, either. -> does it fit */
export function showFitted(card, text, smallest = SMALLEST, { inside = false } = {}) {
    const sum = sumParts(text), label = document.createElement('span');
    const words = (sum?.map((part) => part.replaceAll(' ', HELD)) ?? text.split(' ')).map((word) => {
        const span = document.createElement('span');
        span.textContent = word;
        return span;
    });
    label.append(...words.flatMap((span, index) => (index ? [' ', span] : [span])));
    card.replaceChildren(label);
    const fits = sized(card, { label, words, sum, smallest, inside });
    shown.set(card, { label, words, sum, smallest, inside, wide: card.clientWidth, high: card.clientHeight });
    sizes?.observe(card);
    return fits;
}

// The size of the writing at which those words fit the card as it is now. -> do they fit
function sized(card, { label, words, sum, smallest, inside }) {
    card.style.fontSize = '';
    const edge = getComputedStyle(card), room = () => card.clientWidth - parseFloat(edge.paddingLeft) - parseFloat(edge.paddingRight);
    // a word may hold spaces that do not break ("[vor dem Schlafen]."): then it is as long as a line and has to have room as one.
    // Both widths are counted in whole px: 1 px more is no word too wide, or a card as wide as its word would shrink it for nothing
    const whole = () => words.every((span) => span.getClientRects().length <= 1 && span.offsetWidth <= room() + 1);
    const low = () => !inside || label.offsetHeight <= card.clientHeight - parseFloat(edge.paddingTop) - parseFloat(edge.paddingBottom) + 1;
    const fits = () => whole() && low() && new Set(words.map((span) => Math.round(span.getBoundingClientRect().top))).size <= LINES;
    const first = parseFloat(getComputedStyle(card).fontSize);
    if (sum) {
        const one = () => whole() && new Set(words.map((span) => span.offsetTop)).size === 1; // a stone may lie askew: its own top, not the screen's
        let size = first; // not a number where the card is not in the page: then nothing is tried
        while (!one() && size - STEP >= smallest) {
            size -= STEP;
            card.style.fontSize = `${size}px`;
        }
        if (one()) return true;
        card.style.fontSize = '';
    }
    if (fits()) return true;
    const steps = Math.ceil((first - smallest) / STEP), at = (step) => { card.style.fontSize = `${Math.max(smallest, first - step * STEP)}px`; return fits(); }; // the last step ends at the smallest size, not below it
    if (!(steps >= 1) || !at(steps)) return false; // too long even in the smallest writing: nothing in between is tried, a board that looks for words asks about many of those
    for (let step = 1; step < steps; step++) if (at(step)) return true;
    return at(steps);
}
