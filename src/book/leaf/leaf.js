// What a land of the dragon book has beside its painting and its dragons: the parchment it is written on, the golden frame, vines around it, the words with their large first letter, and somebody small who lives in the margin.
import './leaf.css';
import { artPath } from '../../art.js';
import { BOOK_LANDS } from '../../data/bookLands.js';
import { BOOK_LEAVES } from '../../data/bookLeaves.js';
import { hashText } from '../../dragons/random.js';
import { fitWords } from '../../fit-words.js';
import { unpacked } from '../../unpacked.js';
import { element } from '../element.js';
import { drawCarried, drawFoot, drawVines } from './draw.js';
import { drawDrollery } from './drollery.js';
import { drawFrame, outlineOf } from './gilding.js';
import { drawInitial } from './letter.js';
import { SHARP, sharp } from '../press/picture.js';
import { pressReady } from '../press/press.js';
import { layParchment, sized } from './page.js';
import { borderOf } from './vines.js';

export const LETTER = { small: 40, full: 62 }; // px, the first letter
const NUMBERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], LODGER = 46; // of the pages; px, how wide the one in the margin is

/** Lays sentences down as they are written in old books: the first letter is a picture (still read out with them). As many sentences as the place has room for, the first ones first.
 * -> { node, write(size: px of that letter, ground: its colour) } */
export function writing(sentences) {
    const node = element('p', 'leaf-words'), letter = element('span', 'leaf-letter');
    letter.setAttribute('aria-hidden', 'true');
    node.setAttribute('role', 'note');
    return {
        node,
        write(size, ground) {
            node.style.fontSize = '';
            letter.style.width = letter.style.height = `${size}px`;
            letter.replaceChildren(drawInitial(sentences[0][0], ground, size, sharp()));
            for (let many = sentences.length; many; many--) {
                const text = sentences.slice(0, many).join(' ');
                node.setAttribute('aria-label', text);
                node.replaceChildren(letter, text.slice(1));
                if (node.scrollHeight <= node.clientHeight) return;
            }
            fitWords(node); // even one is too much
        },
    };
}

export const lay = (node, { left, top, width, height }) => { for (const [name, value] of Object.entries({ left, top, width, height })) node.style[name] = `${value}px`; };
export const pictures = (names) => Promise.all(names.map((name) => unpacked(artPath(name)).catch(() => null)));

/** root: of a land; page: of bookPages(). -> to be called with every layout (layout.js) and the size of the screen */
export function dress(root, { category, can }) {
    const look = BOOK_LEAVES[category], painting = root.querySelector('.book-painting'), sign = root.querySelector('.book-sign'), skin = element('canvas', 'leaf-skin'), border = element('canvas', 'leaf-border'), study = element('canvas', 'leaf-foot');
    const { node: words, write } = writing([can, BOOK_LANDS[category].likes.replace(/^\S+/, 'Sie')]); // "Walddrachen lassen … Sie mögen …"
    const seed = hashText(category), art = pictures([look.foot, ...look.art]), number = element('span', 'leaf-number', NUMBERS[Object.keys(BOOK_LANDS).indexOf(category)]);
    number.setAttribute('aria-hidden', 'true');
    root.prepend(skin);
    painting.after(border, study, words, number);
    let painted = null; // the vines that are there now
    return async ({ box, arch, picture, words: room, sign: title, plan, foot, small }, width, height) => {
        layParchment(skin, width, height);
        painting.style.clipPath = `path('${outlineOf({ left: box.left - picture.left, right: box.right - picture.left, top: box.top - picture.top, bottom: box.bottom - picture.top }, arch)}')`;
        root.classList.toggle('leaf-small', small);
        lay(words, { ...room, top: room.top + title.height, height: room.height - title.height });
        write(small ? LETTER.small : LETTER.full, look.ground);
        study.hidden = !foot;
        if (foot) lay(study, { ...foot, top: foot.bottom - foot.height });
        const ctx = sized(border, width, height, SHARP), below = foot && sized(study, foot.width, foot.height, SHARP), sheet = `${study.width}x${study.height}`;
        if (!ctx) return;
        const vines = painted = borderOf(width, height, plan, seed), colours = [look.leaves[0], look.ground];
        drawVines(ctx, vines, look, seed);
        drawFrame(ctx, box, arch, [look.ground, look.leaves[0]], small ? 8 : 10);
        const [[plant, ...carried]] = await Promise.all([art, pressReady()]);
        if (painted !== vines) return; // the window has another size by now
        drawCarried(ctx, vines, look, carried.filter(Boolean));
        const end = room.left + room.width, free = room.width - sign.offsetWidth;
        if (!small && free > LODGER + 16) drawDrollery(ctx, end - LODGER / 2, room.top + title.height - 2, LODGER, colours, end - free + 12);
        if (plant && below && sheet === `${study.width}x${study.height}`) drawFoot(below, plant, foot.width, foot.height, study.width / foot.width);
    };
}
