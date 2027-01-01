// A player on the wall of "Wer spielt?": a shelf with their dragons on it, the sign with the name under it. So a child who does not read yet finds itself, too.
import { artPath } from '../art.js';
import { growthOf } from '../care/growth.js';
import { NAMELESS, NO_NAME } from '../data/players.js';
import { dragonImage } from '../dragons/canvas.js';
import { APART, breathe } from '../dragons/enliven.js';
import { COMPACT } from '../dragons/painted/canvas.js';
import { peek } from './idb.js';
import { onShelf } from './players-value.js';

const PX = 150; // a dragon is painted that large, the shelf shows it smaller

/** text: the name, '' for who has none; data: what the button carries as data attributes; id: whose dragons stand there, left out: somebody new. An empty nest stands for whoever has no dragon yet. */
export function playerShelf(text, data, id = null) {
    const shelf = Object.assign(document.createElement('button'), { type: 'button', className: 'name-shelf' }), stands = document.createElement('span'), ledge = document.createElement('span'), sign = document.createElement('span');
    stands.className = 'shelf-stands';
    ledge.className = 'shelf-ledge';
    sign.className = `name-sign ${id ? '' : 'quiet'}`.trim();
    sign.textContent = text || NO_NAME;
    sign.style.setProperty('--letters', sign.textContent.length);
    if (!text) shelf.ariaLabel = NAMELESS;
    stands.ariaHidden = ledge.ariaHidden = 'true';
    Object.assign(shelf.dataset, data);
    shelf.append(stands, ledge, sign);
    const nest = () => stands.append(Object.assign(document.createElement('img'), { src: artPath('things/nest'), alt: '', className: 'shelf-nest' }));
    if (!id) nest();
    else peek(id, ['friends', 'growth']).then(([friends, book]) => {
        const sizes = Object.fromEntries((friends ?? []).map((friend) => [friend.id, growthOf(book?.[friend.id]).growth]));
        if (!friends?.length) nest();
        for (const [index, friend] of onShelf(friends ?? [], sizes).entries()) {
            const picture = dragonImage(friend, PX, { mood: 'happy', growth: sizes[friend.id], compact: true });
            picture.style.cssText = ''; // as large as the shelf allows, not as it was asked for
            stands.append(picture);
            breathe(picture, { late: index * APART, floor: COMPACT.floor });
        }
    }).catch((error) => console.warn(error));
    return shelf;
}
