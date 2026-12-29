// The dragon book as an illuminated manuscript, on trial: every land is a painting in a golden frame on parchment, with vines around it and its words beside it. The dragons, what happens
// at a tap, the turning and the light of the hour are those of the book (scene.js). Fetched only with ?book=leaf (style.js); without it nothing of it is there.
import './leaf.css';
import { artPath } from '../../art.js';
import { BOOK_LANDS } from '../../data/bookLands.js';
import { BOOK_LEAVES } from '../../data/bookLeaves.js';
import { hashText } from '../../dragons/random.js';
import { fitWords } from '../../fit-words.js';
import { daytime } from '../../map/life.js';
import { unpacked } from '../../unpacked.js';
import { element } from '../element.js';
import { drawCarried, drawFoot, drawFrame, drawInitial, drawParchment, drawVines, outlineOf } from './draw.js';
import { borderOf } from './vines.js';

export { leafLayout as layout } from './layout.js';

const RATIO = 2, SKIN = 1; // pixels for each px at the most; the parchment is soft
const LETTER = { small: 34, full: 46 }; // px, the first letter
const LAMP = { dusk: 'brightness(0.88) sepia(0.12)', night: 'brightness(0.66) sepia(0.16)' }; // how the page is lit

/** A canvas of so many px. -> its context, in px, or null where it has that size already */
function sized(canvas, width, height, most) {
    const ratio = Math.min(window.devicePixelRatio || 1, most), size = [Math.round(width * ratio), Math.round(height * ratio)];
    if (canvas.width === size[0] && canvas.height === size[1]) return null;
    [canvas.width, canvas.height] = size;
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    return ctx;
}

/** The parchment all pages lie on. -> to be called with the size of the screen */
export function skin(screen) {
    const canvas = element('canvas', 'leaf-skin');
    screen.prepend(canvas);
    return (width, height) => {
        screen.style.setProperty('--leaf-light', LAMP[daytime(new Date().getHours())] ?? 'none');
        const ctx = sized(canvas, width, height, SKIN);
        if (ctx) drawParchment(ctx, width, height);
    };
}

/** What a page has beside its painting and its dragons. root: of a land; page: of bookPages(). -> to be called with every layout and the size of the screen */
export function dress(root, { category, can }) {
    const look = BOOK_LEAVES[category], painting = root.querySelector('.book-painting'), border = element('canvas', 'leaf-border'), study = element('canvas', 'leaf-foot'), text = `${can} ${BOOK_LANDS[category].likes.replace(/^\S+/, 'Sie')}`; // "Walddrachen lassen … Sie mögen …"
    const words = element('p', 'leaf-words'), letter = element('span', 'leaf-letter'), seed = hashText(category), art = Promise.all([look.foot, ...look.art].map((name) => unpacked(artPath(name)).catch(() => null)));
    letter.setAttribute('aria-hidden', 'true');
    words.setAttribute('role', 'note');
    words.setAttribute('aria-label', text); // read out with its first letter, which is a picture
    words.append(letter, text.slice(1));
    painting.after(border, study, words);
    let painted = null; // the vines that are there now
    return async ({ box, arch, picture, words: room, sign, plan, foot, small }, width, height) => {
        painting.style.clipPath = `path('${outlineOf({ left: box.left - picture.left, right: box.right - picture.left, top: box.top - picture.top, bottom: box.bottom - picture.top }, arch)}')`;
        root.classList.toggle('leaf-small', small);
        for (const [name, value] of Object.entries({ left: room.left, top: room.top + sign.height, width: room.width, height: room.height - sign.height })) words.style[name] = `${value}px`;
        const size = small ? LETTER.small : LETTER.full;
        letter.style.width = letter.style.height = `${size}px`;
        letter.replaceChildren(drawInitial(text[0], look.ground, size, Math.min(window.devicePixelRatio || 1, RATIO)));
        fitWords(words);
        study.hidden = !foot;
        if (foot) for (const [name, value] of Object.entries({ left: foot.left, top: foot.bottom - foot.height, width: foot.width, height: foot.height })) study.style[name] = `${value}px`;
        const ctx = sized(border, width, height, RATIO), below = foot && sized(study, foot.width, foot.height, RATIO), sheet = `${study.width}x${study.height}`;
        if (!ctx) return;
        const vines = painted = borderOf(width, height, plan, seed);
        drawVines(ctx, vines, look, seed);
        drawFrame(ctx, box, arch, look.ground);
        const [plant, ...carried] = await art;
        // unless the window has another size by now
        if (painted === vines) drawCarried(ctx, vines, look, carried.filter(Boolean));
        if (plant && below && sheet === `${study.width}x${study.height}`) drawFoot(below, plant, foot.width, foot.height, study.width / foot.width);
    };
}
