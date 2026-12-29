// "Drachenküche": what lies ready on the table: little sacks for things that are counted, weights of brass for grams, cups for what is
// poured, coins and notes for a price, hourglasses for the time; painted (public/art/things/scoop-*, ../coins.js), drawn by code where a picture does not arrive. rank 0..3: from the smallest to the largest of the four.
import { artPath, artUrl } from '../../art.js';
import { coinThing } from '../coins.js';

const KIND = { pieces: 'sack', g: 'weight', ml: 'cup', min: 'glass', h: 'glass' };
const COIN_WIDE = 134; // px the largest coin takes among the others
const NOTE = 1.15; // a note is larger beside the coins than in one's hand, so its number can be read; four of them fit side by side
/** Width and height of the painted ones, true to scale within each kind. */
const SIZES = {
    sack: [[96, 69], [98, 122], [93, 168], [173, 192]],
    weight: [[88, 74], [60, 118], [105, 168], [161, 192]],
    cup: [[75, 100], [130, 103], [139, 160], [184, 192]],
    glass: [[64, 112], [78, 136], [92, 161], [108, 189]], // one picture in four sizes
};

const artOf = (kind, rank) => `things/scoop-${kind}${kind === 'glass' ? '' : `-${rank + 1}`}`;
/** Every picture that may lie on the table in a round. */
export const SCOOP_ARTS = [...new Set(Object.keys(SIZES).flatMap((kind) => SIZES[kind].map((_, rank) => artOf(kind, rank))))];

const INK = 'stroke="#3a2418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const SIZE = [0.66, 0.77, 0.88, 1];

const sack = '<path d="M-9 -34 q9 6 18 0 l4 -9 q-13 -5 -26 0 Z" fill="#e6c79a"/><path d="M-9 -34 q-17 14 -15 26 q2 9 24 9 q22 0 24 -9 q2 -12 -15 -26 q-9 6 -18 0 Z" fill="#d9b27c"/><path d="M-11 -34 q11 7 22 0" fill="none" stroke="#b4473f" stroke-width="4"/><path d="M-13 -20 q-4 6 -3 11" fill="none" stroke="#fff3d6" stroke-width="3" opacity="0.7"/>';
const weight = '<path d="M-6 -36 q-6 -11 6 -12 q12 1 6 12 v7 h-12 Z" fill="#e2ab45"/><path d="M-17 -30 h34 l7 31 h-48 Z" fill="#f0bf57"/><path d="M-13 -25 l-5 21" fill="none" stroke="#fff0b8" stroke-width="4" opacity="0.8"/>';
const cup = (level) => {
    const top = -4 - 32 * level, half = (y) => 15 + (-y / 42) * 5; // the glass is wider at its rim
    return `<path d="M20 -34 q16 2 13 15 q-3 9 -14 9" fill="none"/><path d="M-20 -42 h40 l-5 42 h-30 Z" fill="#eaf6fb"/><path d="M${-half(top)} ${top} h${2 * half(top)} l${15 - half(top)} ${-top} h-30 Z" fill="#e8737f" stroke-width="0"/><path d="M-20 -42 h40 l-5 42 h-30 Z" fill="none"/><path d="M-19 -30 h8 M-18 -20 h6 M-17 -10 h5" stroke-width="2"/>`;
};

const glass = '<path d="M-13 -40 q0 14 11 19 q-11 5 -11 17 h26 q0 -12 -11 -17 q11 -5 11 -19 Z" fill="#dfecec"/><path d="M-9 -7 q9 -9 18 0 l2 3 h-22 Z M-9 -32 h18 l-8 10 h-2 Z" fill="#e0b268" stroke="none"/><path d="M-18 -44 h36 v5 h-36 Z M-18 -5 h36 v5 h-36 Z" fill="#b0764a"/>';

/** The picture of a scoop as SVG; its foot stands in the middle of the lower edge. */
export function scoopSvg(unit, rank) {
    const inside = unit === 'pieces' ? sack : unit === 'g' ? weight : KIND[unit] === 'glass' ? glass : cup([0.3, 0.5, 0.75, 1][rank]);
    return `<svg viewBox="-36 -50 72 54" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g transform="scale(${SIZE[rank]})" ${INK}>${inside}</g></svg>`;
}

/** The thing itself, as an element whose size kitchen.css sets by --wide and --high (px of the painting). amount: what it is worth. */
export function scoopThing(unit, rank, amount) {
    if (unit === 'ct') {
        const { element, wide, high } = coinThing(amount), size = COIN_WIDE * (element.classList.contains('note') ? NOTE : 1);
        element.classList.add('kitchen-thing');
        element.style.setProperty('--wide', Math.round(wide * size));
        element.style.setProperty('--high', Math.round(high * size));
        return element;
    }
    const kind = KIND[unit] ?? 'cup', [wide, high] = SIZES[kind][rank], thing = document.createElement('span'), picture = new Image();
    thing.className = 'kitchen-thing';
    thing.style.cssText = `--wide: ${wide}; --high: ${high}`;
    picture.alt = '';
    picture.draggable = false;
    picture.onerror = () => { thing.innerHTML = scoopSvg(unit, rank); };
    picture.src = artPath(artOf(kind, rank));
    thing.append(picture);
    if (kind === 'cup') { // what is in it, laid over the painted juice in its own colour
        const liquid = document.createElement('i');
        liquid.className = 'kitchen-liquid';
        liquid.style.setProperty('--liquid', artUrl(`things/scoop-cup-${rank + 1}-liquid`));
        thing.append(liquid);
    }
    return thing;
}

/** A piece of what is bought, at its place in the basket (basket.js). Without its picture the basket stays empty there. */
export function goodThing({ art, x, y, wide, turn }) {
    const place = document.createElement('i'), picture = new Image();
    place.style.cssText = `--x:${x};--y:${y};--wide:${wide};--turn:${turn}deg`;
    picture.alt = '';
    picture.onerror = () => place.remove();
    picture.src = artPath(art);
    place.append(picture);
    return place;
}
