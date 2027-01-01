// A player on the wall of "Wer spielt?": a shelf with their dragons on it, the sign with the name under it. So a child who does not read yet finds itself, too.
import { artPath } from '../art.js';
import { growthOf } from '../care/growth.js';
import { NAMELESS, NO_NAME } from '../data/players.js';
import { dragonImage } from '../dragons/canvas.js';
import { peek } from './idb.js';
import { onShelf } from './players-value.js';

const PX = 150; // a dragon is painted that large, the shelf shows it smaller

/** text: the name, '' for who has none; data: what the button carries as data attributes; id: whose dragons stand there, left out: somebody new; alive: of enliven(), for all shelves of the wall. An empty nest stands for whoever has no dragon yet. */
export function playerShelf(text, data, id = null, alive = null) {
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
        for (const friend of onShelf(friends ?? [], sizes)) {
            const options = { mood: 'happy', growth: sizes[friend.id], compact: true }, picture = dragonImage(friend, PX, options), stand = document.createElement('span');
            picture.style.cssText = ''; // as large as the shelf allows, not as it was asked for
            stand.append(picture);
            stands.append(stand);
            alive?.add({ id: `${id}/${friend.id}`, dragon: friend, picture, size: PX, options });
        }
    }).catch((error) => console.warn(error));
    return shelf;
}
