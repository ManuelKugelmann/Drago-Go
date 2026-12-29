// A dragon of the book that was tapped has a page of its own: it stands there on a ground of gold, its name and what it likes are written under it. Its crystals lie there, those not
// found yet as shadows, and the camera to take its photo.
import './near.css';
import { openPhoto } from '../ar/photo.js';
import { openRoom } from '../ar/room/room.js';
import { artPath } from '../art.js';
import { calm } from '../calm.js';
import { BOOK_TEXT } from '../data/bookLands.js';
import { BOOK_LEAVES } from '../data/bookLeaves.js';
import { BOOK_NATURE } from '../data/bookNature.js';
import { discoveries } from '../data/explore.js';
import { ROOM_TEXT } from '../data/room.js';
import { mountDragon } from '../dragons/canvas.js';
import { hashText } from '../dragons/random.js';
import { speak } from '../dragons/speech.js';
import { kitMark } from '../kit/kit.js';
import { flip } from '../page-turn.js';
import { asSignpost } from '../signpost.js';
import { element } from './element.js';
import { drawCarried, drawVines } from './leaf/draw.js';
import { drawField, drawFrame, outlineOf } from './leaf/gilding.js';
import { drawHills } from './leaf/hills.js';
import { lay, LETTER, pictures, RATIO, writing } from './leaf/leaf.js';
import { nearLayout } from './leaf/near-layout.js';
import { layParchment, sized } from './leaf/page.js';
import { borderOf } from './leaf/vines.js';

const CRYSTALS = 5; // pictures of them

function crystal(n, found) {
    const one = element('span', found ? 'book-crystal' : 'book-crystal book-crystal-missing'), picture = element('img', '');
    picture.src = artPath(`things/crystal-${(n % CRYSTALS) + 1}`);
    picture.alt = '';
    picture.addEventListener('error', () => { one.textContent = '◆'; });
    one.append(picture);
    return one;
}

function thing(mark, words, label, open) {
    const node = element('button', 'book-camera');
    node.append(mark, element('span', '', words));
    node.setAttribute('aria-label', label);
    node.addEventListener('click', () => open().then(() => node.focus()));
    return node;
}

/** What is written about it: "Frostling mag Mathe und haucht Eisblumen an die Fenster." */
const told = ({ name, subject, count, discoveries: many, away, dragon }) => [
    BOOK_TEXT.nature.replace('{name}', name).replace('{subject}', subject).replace('{nature}', BOOK_NATURE[dragon.species]),
    ...(count > 1 ? [BOOK_TEXT.many.replace('{n}', count)] : []), ...(many > 0 ? [`${discoveries(many)}.`] : []), ...(away ? [BOOK_TEXT.away] : []),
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
    row.append(...Array.from({ length: crystals }, (_, n) => crystal(n, n < entry.crystals)));
    if (!entry.away) { // no photo of a dragon that is not at home
        const camera = element('span', 'book-thing');
        camera.innerHTML = kitMark('camera', '📷');
        things.append(thing(camera, BOOK_TEXT.photo, `Foto mit ${entry.name}`, () => openPhoto(entry.dragon, { growth: entry.growth })),
            thing(Object.assign(new Image(), { src: artPath('things/toy-tidy'), alt: '' }), ROOM_TEXT.open, `Zimmer aufräumen mit ${entry.name}`, () => openRoom(entry.dragon, { growth: entry.growth })));
    }
    const close = element('button', 'book-close secondary', 'Zurück');
    near.append(skin, border, title, words, row, things, dragon, close);
    asSignpost(close);
    screen.append(near);

    let live = null, painted = null;
    async function paint({ box, arch, dragon: { floor }, small, plan }, width, height) {
        const ctx = sized(border, width, height, RATIO);
        if (!ctx) return;
        const vines = painted = borderOf(width, height, plan, seed), colours = [look.ground, look.leaves[0]];
        drawVines(ctx, vines, look, seed);
        ctx.save();
        ctx.clip(new Path2D(outlineOf(box, arch)));
        drawField(ctx, box, look.field, small ? 22 : 30);
        drawHills(ctx, box, floor, look.hills, seed);
        ctx.restore();
        drawFrame(ctx, box, arch, colours, small ? 8 : 11);
        const carried = (await art).filter(Boolean);
        if (painted === vines) drawCarried(ctx, vines, look, carried);
    }
    const place = () => {
        const { clientWidth: width, clientHeight: height } = near;
        if (!width) return;
        const layout = nearLayout(width, height), { x, floor, size, holder } = layout.dragon;
        near.classList.toggle('leaf-small', layout.small);
        layParchment(skin, width, height);
        paint(layout, width, height);
        for (const [node, name] of [[title, 'name'], [words, 'words'], [row, 'crystals'], [things, 'things']]) lay(node, layout[name]);
        write(layout.small ? LETTER.small : LETTER.full, look.ground, layout.small ? 1 : undefined);
        lay(dragon, { left: x - size / 2, top: floor - size, width: size, height: size });
        stand.style.width = `${holder}px`;
        if (live) return;
        live = mountDragon(stand, entry.dragon, { growth: entry.growth, mood: 'happy', ground: true, lively: true, place: { name: category, much: 1 } });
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
