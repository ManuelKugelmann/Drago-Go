// A dragon of the book that was tapped comes to the front of its land and tells about itself. Its glitter crystals lie before it,
// those not found yet as shadows, and the camera to take its photo.
import '../base/world/bubbles.css';
import './near.css';
import { openPhoto } from '../ar/photo.js';
import { openRoom } from '../ar/room/room.js';
import { artPath } from '../art.js';
import { BOOK_LANDS, BOOK_TEXT } from '../data/bookLands.js';
import { discoveries, EXPLORE_TEXT } from '../data/explore.js';
import { ROOM_TEXT } from '../data/room.js';
import { mountDragon } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { kitMark } from '../kit/kit.js';
import { speaks } from '../kit/speaks.js';
import { asSignpost } from '../signpost.js';
import { element } from './element.js';

const CRYSTALS = 5; // pictures of them
const HOLDER = 1.5 / 0.85; // a live dragon's box: so many times as wide as a grown dragon is high
const LARGEST = 300; // px, a dragon: its painting has no more to show

const ROUND = 390; // px of a high screen that the way out, its words, the crystals and the camera need
const sizeIn = ({ clientWidth: wide, clientHeight: high }) => Math.min(LARGEST, wide > high ? Math.min(wide * 0.36, high * 0.56) : Math.min(wide * 0.66, high * 0.36, high > 500 ? high - ROUND : Infinity));

function crystal(n, found) {
    const one = element('span', found ? 'book-crystal' : 'book-crystal book-crystal-missing'), picture = element('img', '');
    picture.src = artPath(`things/crystal-${(n % CRYSTALS) + 1}`);
    picture.alt = '';
    picture.addEventListener('error', () => { one.textContent = '◆'; });
    one.append(picture);
    return one;
}

/** entry: of bookPages(); crystals: how many one dragon can find. onClose(): after it has gone back to its place. */
export function bringNear(screen, entry, crystals, onClose) {
    const near = element('div', 'book-near'), dragon = element('button', 'book-near-dragon'), stand = element('span', 'book-stand');
    near.setAttribute('role', 'dialog');
    near.setAttribute('aria-modal', 'true');
    near.setAttribute('aria-label', entry.name);
    dragon.setAttribute('aria-label', entry.name);
    const { stone } = BOOK_LANDS[entry.dragon.category];
    if (stone) {
        const under = element('img', 'book-stone');
        under.src = artPath(stone);
        under.alt = '';
        under.addEventListener('error', () => under.remove());
        dragon.append(under);
    }
    dragon.append(stand);

    const words = [BOOK_TEXT.likes.replace('{subject}', entry.subject), ...(entry.count > 1 ? [BOOK_TEXT.many.replace('{n}', entry.count)] : [])].join(' ');
    const bubble = element('div', 'book-near-bubble'), name = element('h3', '', entry.name);
    name.append(' ', element('small', '', `Stufe ${entry.level}`));
    bubble.append(name, element('p', '', words));
    if (entry.discoveries > 0) {
        const line = element('p', '', ` ${discoveries(entry.discoveries)}`);
        line.insertAdjacentHTML('afterbegin', kitMark('compass', '🧭'));
        bubble.append(line);
    }
    if (entry.away) bubble.append(element('p', '', EXPLORE_TEXT.awayShort));
    speaks(bubble);

    const ground = element('div', 'book-near-ground'), row = element('div', 'book-crystals');
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', `${entry.crystals} von ${crystals} Glitzerkristallen`);
    row.append(...Array.from({ length: crystals }, (_, n) => crystal(n, n < entry.crystals)));
    ground.append(row);
    if (!entry.away) { // no photo of a dragon that is not at home
        const things = element('div', 'world-wishes'), photo = element('button', 'world-wish book-camera'), room = element('button', 'world-wish book-camera');
        photo.innerHTML = kitMark('camera', '📷');
        photo.append(element('span', '', BOOK_TEXT.photo));
        photo.setAttribute('aria-label', `Foto mit ${entry.name}`);
        photo.addEventListener('click', () => openPhoto(entry.dragon, { growth: entry.growth }).then(() => photo.focus()));
        room.append(Object.assign(new Image(), { src: artPath('things/toy-tidy'), alt: '' }), element('span', '', ROOM_TEXT.open));
        room.setAttribute('aria-label', `Zimmer aufräumen mit ${entry.name}`);
        room.addEventListener('click', () => openRoom(entry.dragon, { growth: entry.growth }).then(() => room.focus()));
        things.append(photo, room);
        ground.append(things);
    }

    const close = element('button', 'book-close secondary', 'Zurück');
    near.append(bubble, dragon, ground, close);
    asSignpost(close);
    screen.append(near);
    screen.classList.add('book-one-near');

    let live = null;
    const place = () => {
        if (!near.clientWidth) return;
        near.style.setProperty('--size', `${sizeIn(near)}px`);
        stand.style.width = `${sizeIn(near) * HOLDER}px`;
        if (live) return;
        live = mountDragon(stand, entry.dragon, { growth: entry.growth, mood: 'happy', ground: true, lively: true, place: { name: entry.dragon.category, much: 1 } });
        live.feel(dragon); // poked and stroked
    };
    const sizes = new ResizeObserver(place);
    place();
    sizes.observe(near);
    speak(live, words);

    const leave = () => {
        sizes.disconnect();
        live?.destroy();
        near.remove();
        screen.classList.remove('book-one-near');
        onClose();
    };
    close.addEventListener('click', leave);
    near.addEventListener('click', (event) => { if (event.target === near) leave(); });
    close.focus();
}
