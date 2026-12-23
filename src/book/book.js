// "Drachenbuch": every kind of dragon there is. The ones the child has befriended are shown;
// the others are dark outlines with "???", so there is something left to find.
import './book.css';
import { openPhoto } from '../ar/photo.js';
import { setArt } from '../art.js';
import { kitMark } from '../kit/kit.js';
import { dragonImage } from '../dragons/canvas.js';
import { discoveries, EXPLORE_TEXT } from '../data/explore.js';
import { dragonSvg } from '../dragons/sprite.js';
import { load } from '../storage/storage.js';
import { bookPages } from './pages.js';

const PICTURE = 116; // CSS px

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

function picture(entry) {
    try {
        return dragonImage(entry.dragon, PICTURE, entry.known ? { growth: entry.growth } : undefined);
    } catch (error) {
        console.warn(error);
        const drawn = element('span', '');
        drawn.innerHTML = dragonSvg(entry.dragon, PICTURE);
        return drawn;
    }
}

function card(entry, crystals) {
    const item = element('li', `book-entry${entry.known ? '' : ' book-unknown'}`);
    const frame = element('div', 'book-picture');
    frame.setAttribute('aria-hidden', 'true');
    if (entry.known) setArt(frame, `book/${entry.dragon.category}`); // where such a dragon lives
    item.append(frame, element('h4', '', entry.known ? entry.name : '???'));
    if (entry.known) {
        item.append(
            element('p', 'book-about', `mag ${entry.subject}`),
            element('p', 'book-count', `${entry.count === 1 ? '1 Freund' : `${entry.count} Freunde`} · Stufe ${entry.level}`),
            marked('crystal', '✨', element('p', `book-crystals${entry.crystals > 0 ? ' book-crystals-some' : ''}`, ` ${entry.crystals} von ${crystals} Glitzerkristallen`)),
        );
        if (entry.discoveries > 0) item.append(marked('compass', '🧭', element('p', 'book-discoveries', ` ${discoveries(entry.discoveries)}`)));
        if (entry.away) {
            item.append(element('p', 'book-away', EXPLORE_TEXT.awayShort)); // no photo of a dragon that is not at home
            return { item, draw: () => frame.append(picture(entry)) };
        }
        const photo = element('button', 'book-photo secondary', 'Foto');
        photo.type = 'button';
        photo.setAttribute('aria-label', `Foto mit ${entry.name}`);
        photo.addEventListener('click', () => openPhoto(entry.dragon, { growth: entry.growth }).then(() => photo.focus()));
        item.append(photo);
    } else item.append(element('p', 'book-about', 'Noch nicht getroffen'));
    return { item, draw: () => frame.append(picture(entry)) };
}

/** Opens the book over the current screen. Resolves when the child closes it. */
/** Puts a mark of the interface kit before a line's text. */
const marked = (name, fallback, line) => { line.insertAdjacentHTML('afterbegin', kitMark(name, fallback)); return line; };

export async function openBook() {
    const [friends, growth, adventure, explore] = await Promise.all([load('friends', []), load('growth', {}), load('adventure', {}), load('explore', null)]);
    const book = bookPages(friends, growth, adventure, explore, Date.now());

    return new Promise((done) => {
        const screen = element('div', 'book');
        setArt(screen, 'book');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'book-title');
        const header = element('header', 'book-header');
        const title = element('h2', '', 'Drachenbuch');
        title.id = 'book-title';
        const back = element('button', 'book-close secondary', 'Zurück');
        back.type = 'button';
        header.append(title, back);
        screen.append(header, element('p', 'book-found', `${book.known} von ${book.total} Drachenarten gefunden`));

        const drawings = [];
        for (const page of book.pages) {
            const section = element('section', 'book-page');
            section.style.setProperty('--kind', page.color);
            const list = element('ul', 'book-list');
            for (const entry of page.entries) {
                const { item, draw } = card(entry, book.crystals);
                list.append(item);
                drawings.push(draw);
            }
            section.append(element('h3', '', page.name));
            if (page.can) section.append(element('p', 'book-can', page.can));
            section.append(list);
            screen.append(section);
        }

        back.addEventListener('click', () => {
            screen.remove();
            done();
        });
        document.body.append(screen);
        back.focus();

        // One picture per frame, so the book opens at once and fills in.
        (function drawNext() {
            if (!screen.isConnected || drawings.length === 0) return;
            drawings.shift()();
            requestAnimationFrame(drawNext);
        })();
    });
}
