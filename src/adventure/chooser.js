// The adventure's map: every level is a place on a strip. The child sees where it has been, which glitter
// crystals it found, and where to go next. Places not reached yet stay hidden.
import './chooser.css';
import { ABILITIES } from '../data/abilities.js';
import { kitMark } from '../kit/kit.js';

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

function about(place) {
    if (!place.open) return 'Noch versteckt';
    if (place.begun) return 'Angefangen. Weiter geht es!';
    if (!place.finished) return place.next ? 'Hier geht es weiter!' : 'Neu für diesen Drachen!';
    return place.crystal ? 'Geschafft! Nochmal spielen?' : 'Geschafft! Hier glitzert noch etwas …';
}

// The star map: its pieces, and the crystals found. With all pieces it is a button that leads to the finale.
function starMap(map, crystals, places, leave) {
    const row = element(map?.open ? 'button' : 'div', `chooser-map${map?.open ? ' chooser-map-open' : ''}`);
    const stars = element('span', 'chooser-pieces');
    stars.setAttribute('aria-hidden', 'true');
    if (map) stars.innerHTML = kitMark('star', '★').repeat(map.pieces) + kitMark('star-empty', '☆').repeat(map.total - map.pieces);
    const words = element('span', 'chooser-words');
    const first = !map ? 'Wohin soll es gehen?' : !map.open ? `Sternenkarte: ${map.pieces} von ${map.total} Stücken`
        : map.begun ? `${map.name}: Weiter geht es!` : map.finished ? `${map.name}: Nochmal spielen?` : `Die Sternenkarte ist fertig! Auf zum Sternen\u00adgipfel!`;
    const found = element('small', '', ` ${crystals} von ${places} Glitzerkristallen`);
    found.insertAdjacentHTML('afterbegin', kitMark('crystal', '✨'));
    words.append(element('b', '', first), found);
    row.append(stars, words);
    if (map?.open) {
        row.type = 'button';
        row.addEventListener('click', () => leave(map.id));
    }
    return row;
}

/**
 * Shows the places (see levelChoices in rules.js), the star map (`map`, see finaleChoice in story.js) and what the
 * dragon that comes along is good at. The finished star map is the way to the finale.
 * Resolves with the id of the chosen one, or null for "Zurück".
 */
export function chooseLevel(places, friend, map) {
    return new Promise((done) => {
        const root = element('div', 'adventure chooser');
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'true');
        root.setAttribute('aria-labelledby', 'chooser-title');
        const header = element('header', 'adventure-header');
        const title = element('h2', '', 'Abenteuer');
        title.id = 'chooser-title';
        const back = element('button', 'adventure-close secondary', 'Zurück');
        back.type = 'button';
        header.append(title, back);
        const found = places.filter((place) => place.crystal).length;
        const strip = element('ol', 'chooser-strip');
        const leave = (id) => {
            root.remove();
            done(id);
        };
        places.forEach((place, index) => {
            const button = element('button', `chooser-place${place.next && !place.finished ? ' chooser-next' : ''}`);
            button.type = 'button';
            button.dataset.theme = place.open ? place.theme : 'hidden';
            button.disabled = !place.open;
            const spot = element('span', 'chooser-spot', place.open ? String(index + 1) : '?');
            spot.setAttribute('aria-hidden', 'true');
            const words = element('span', 'chooser-words');
            words.append(element('b', '', place.open ? (place.parts ?? place.name).replaceAll('|', '\u00ad') : '???'), element('small', '', about(place)));
            button.append(spot, words);
            if (place.crystal) {
                const crystal = element('span', 'chooser-crystal');
                crystal.innerHTML = kitMark('crystal', '✨');
                crystal.setAttribute('aria-label', 'Glitzerkristall gefunden');
                button.append(crystal);
            }
            button.addEventListener('click', () => leave(place.id));
            const item = element('li', '');
            item.append(button);
            strip.append(item);
        });
        back.addEventListener('click', () => leave(null));
        root.append(header, starMap(map, found, places.length, leave));
        const ability = ABILITIES[friend?.category];
        if (ability) root.append(element('p', 'chooser-can', `${friend.name} kommt mit. ${ability.can}`));
        root.append(strip);
        document.body.append(root);
        (root.querySelector('.chooser-next') ?? root.querySelector('.chooser-map-open') ?? back).focus();
    });
}
