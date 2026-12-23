// What the dragon book tells about a dragon the child has met: a paper card over its land.
import { openPhoto } from '../ar/photo.js';
import { BOOK_TEXT } from '../data/bookLands.js';
import { discoveries, EXPLORE_TEXT } from '../data/explore.js';
import { kitMark } from '../kit/kit.js';
import { element } from './element.js';

/** Puts a mark of the interface kit before a line's text. */
const marked = (name, fallback, line) => { line.insertAdjacentHTML('afterbegin', kitMark(name, fallback)); return line; };

/** entry: of bookPages(); crystals: how many one dragon can find. onClose(): after it has gone. */
export function openCard(screen, entry, crystals, onClose) {
    const veil = element('div', 'book-veil'), card = element('div', 'book-card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', entry.name);
    const close = element('button', 'book-card-close secondary', 'Zurück');
    card.append(
        element('h3', '', entry.name),
        element('p', '', `mag ${entry.subject}`),
        element('p', '', `${entry.count === 1 ? '1 Freund' : `${entry.count} Freunde`} · Stufe ${entry.level}`),
        marked('crystal', '✨', element('p', entry.crystals > 0 ? 'book-crystals-some' : '', ` ${entry.crystals} von ${crystals} Glitzerkristallen`)),
    );
    if (entry.discoveries > 0) card.append(marked('compass', '🧭', element('p', '', ` ${discoveries(entry.discoveries)}`)));
    const keys = element('div', 'book-card-keys');
    if (entry.away) card.append(element('p', '', EXPLORE_TEXT.awayShort)); // no photo of a dragon that is not at home
    else {
        const photo = element('button', 'secondary', BOOK_TEXT.photo);
        photo.setAttribute('aria-label', `Foto mit ${entry.name}`);
        photo.addEventListener('click', () => openPhoto(entry.dragon, { growth: entry.growth }).then(() => photo.focus()));
        keys.append(photo);
    }
    keys.append(close);
    card.append(keys);
    veil.append(card);
    const leave = () => { veil.remove(); onClose(); };
    close.addEventListener('click', leave);
    veil.addEventListener('click', (event) => { if (event.target === veil) leave(); });
    screen.append(veil);
    close.focus();
}
