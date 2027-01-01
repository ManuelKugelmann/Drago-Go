// A dragon of the book that was tapped has a page of its own: it stands there before a thin wash of colour, its name and what it likes are written under it. Its crystals lie there, those not
// found yet as shadows, and the camera to take its photo.
import './near.css';
import { openPhoto } from '../ar/photo.js';
import { openRoom } from '../ar/room/room.js';
import { calm } from '../calm.js';
import { BOOK_TEXT } from '../data/bookLands.js';
import { BOOK_LEAVES } from '../data/bookLeaves.js';
import { BOOK_NATURE } from '../data/bookNature.js';
import { discoveries } from '../data/explore.js';
import { ROOM_TEXT } from '../data/room.js';
import { hashText } from '../dragons/random.js';
import { speak } from '../dragons/speech.js';
import { flip } from '../page-turn.js';
import { asSignpost } from '../signpost.js';
import { element } from './element.js';
import { drawCarried, drawVines } from './leaf/draw.js';
import { drawFrame, outlineOf } from './leaf/gilding.js';
import { drawAir, drawHills } from './leaf/hills.js';
import { lay, LETTER, pictures, writing } from './leaf/leaf.js';
import { nearLayout } from './leaf/near-layout.js';
import { layParchment, sized } from './leaf/page.js';
import { borderOf } from './leaf/vines.js';
import { mountPrinted } from './press/living.js';
import { hangPrint, SHARP } from './press/picture.js';

const CRYSTALS = 5, FINE = 0.8, AIR = 1.75; // pictures of them; how fine the strokes on small things are; how high the wash behind the dragon goes, in heights of a dragon

function thing(words, label, open) {
    const node = element('button', 'book-camera'), picture = element('span', 'book-thing');
    node.append(picture, element('span', '', words));
    node.setAttribute('aria-label', label);
    node.addEventListener('click', () => open().then(() => node.focus()));
    return node;
}

/** What is written about it: "Frostling mag Mathe und haucht Eisblumen an die Fenster." */
const told = ({ name, subject, count, discoveries: many, away, dragon }) => [
    BOOK_TEXT.nature.replace('{name}', name).replace('{subject}', subject).replace('{nature}', BOOK_NATURE[dragon.species]),
    ...(away ? [BOOK_TEXT.away] : []), ...(count > 1 ? [BOOK_TEXT.many.replace('{n}', count)] : []), ...(many > 0 ? [`${discoveries(many)}.`] : []),
];

/** screen: the book; sheet: the page of its land, which is turned over; entry: of bookPages(); crystals: how many one dragon can find. onClose(): after the page has been turned back. */
export function bringNear(screen, sheet, entry, crystals, onClose) {
    const { category } = entry.dragon, look = BOOK_LEAVES[category], seed = hashText(entry.dragon.species), art = pictures(look.art);
    const near = element('div', 'book-near'), skin = element('canvas', 'leaf-skin'), border = element('canvas', 'leaf-border'), dragon = element('button', 'book-near-dragon'), stand = element('span', 'book-stand');
    near.setAttribute('role', 'dialog');
    near.setAttribute('aria-modal', 'true');
    near.setAttribute('aria-label', entry.name);
    dragon.setAttribute('aria-label', entry.name);
    dragon.append(stand);
    const title = element('h3', 'leaf-title', entry.name), { node: words, write } = writing(told(entry)), row = element('div', 'book-crystals'), things = element('div', 'book-things');
    title.append(' ', element('small', '', `Stufe ${entry.level}`));
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', `${entry.crystals} von ${crystals} großen Glutkristallen`);
    row.append(...Array.from({ length: crystals }, (_, n) => element('span', n < entry.crystals ? 'book-crystal' : 'book-crystal book-crystal-missing')));
    if (!entry.away) { // no photo of a dragon that is not at home
        things.append(thing(BOOK_TEXT.photo, `Foto mit ${entry.name}`, () => openPhoto(entry.dragon, { growth: entry.growth })),
            thing(ROOM_TEXT.open, `Zimmer aufräumen mit ${entry.name}`, () => openRoom(entry.dragon, { growth: entry.growth })));
    }
    const close = element('button', 'book-close secondary', 'Zurück');
    near.append(skin, border, title, words, row, things, dragon, close);
    asSignpost(close);
    screen.append(near);

    let live = null, painted = null;
    async function paint({ box, arch, dragon: { floor, size }, small, plan }, width, height) {
        const ctx = sized(border, width, height, SHARP);
        if (!ctx) return;
        const vines = painted = borderOf(width, height, plan, seed), colours = [look.ground, look.leaves[0]];
        drawVines(ctx, vines, look, seed);
        ctx.save();
        ctx.clip(new Path2D(outlineOf(box, arch)));
        drawAir(ctx, { ...box, top: Math.max(box.top, floor - size * AIR) }, look.field);
        drawHills(ctx, box, floor, look.hills, seed);
        ctx.restore();
        drawFrame(ctx, box, arch, colours, small ? 8 : 11);
        const carried = (await art).filter(Boolean);
        if (painted === vines) drawCarried(ctx, vines, look, carried);
    }
    function printThings() {
        [...row.children].forEach((one, n) => hangPrint(one, `things/crystal-${(n % CRYSTALS) + 1}`, { fine: FINE, shade: n >= entry.crystals, missing: '◆' }));
        const [camera, shelf] = things.querySelectorAll('.book-thing');
        if (camera) hangPrint(camera, 'things/camera', { fine: FINE, missing: '📷' });
        if (shelf) hangPrint(shelf, 'things/toy-tidy', { fine: FINE });
    }
    const place = () => {
        const { clientWidth: width, clientHeight: height } = near;
        if (!width) return;
        const layout = nearLayout(width, height), { x, floor, size, holder } = layout.dragon;
        near.classList.toggle('leaf-small', layout.small);
        layParchment(skin, width, height);
        paint(layout, width, height);
        for (const [node, name] of [[title, 'name'], [words, 'words'], [row, 'crystals'], [things, 'things']]) lay(node, layout[name]);
        printThings();
        write(layout.small ? LETTER.small : LETTER.full, look.ground);
        lay(dragon, { left: x - size / 2, top: floor - size, width: size, height: size });
        stand.style.width = `${holder}px`;
        if (live) return;
        live = mountPrinted(stand, entry.dragon, { growth: entry.growth, mood: 'happy', ground: true, lively: true, place: { name: category, much: 1 } });
        live.feel(dragon); // poked and stroked
    };
    const sizes = new ResizeObserver(place);
    place();
    sizes.observe(near);
    const lies = calm() ? Promise.resolve() : flip(sheet, true);
    lies.then(() => { sheet.style.visibility = 'hidden'; });
    speak(live, BOOK_TEXT.likes.replace('{subject}', entry.subject));

    let leaving = false;
    async function leave() {
        if (leaving) return;
        leaving = true;
        await lies;
        sheet.style.visibility = '';
        if (!calm()) await flip(sheet, false);
        sizes.disconnect();
        live?.destroy();
        near.remove();
        onClose();
    }
    close.addEventListener('click', leave);
    close.focus();
}
