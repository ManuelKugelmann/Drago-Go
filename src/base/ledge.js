// Together with one dragon on the ledge in front of the home. Only where a cavern's world cannot be drawn
// (world/closeup.js); it offers the same: the live dragon, what it says and what it would like.
import { mountDragon } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { dragonSvg } from '../dragons/sprite.js';
import { element } from './dom.js';
import { conditionRow } from './condition.js';
import { growthBar } from './growthBar.js';
import { thingSvg, wishSvg } from './things.js';
import { wishLine } from '../data/wishes.js';

/** front: the ledge. -> as openCloseup() (world/closeup.js) */
export function meetOnLedge({ front, friend, kind, look, onWish }) {
    const stand = element('div', 'base-stand'), bubble = element('div', 'base-bubble'), says = element('p', 'base-says'), shelf = element('div', 'base-shelf');
    says.setAttribute('role', 'status');
    const name = element('h3', '', friend.name), growth = growthBar((text) => { says.textContent = text; speak(live, text); }), condition = conditionRow();
    name.append(' ', element('small', '', kind));
    bubble.append(name, condition.about, growth.node, condition.node, says);
    const top = element('div', 'base-top');
    top.append(stand, bubble);
    front.replaceChildren(top, shelf);

    let live = null, options = look, spoken = null; // spoken: the line it said last
    const mount = () => {
        try {
            live = mountDragon(stand, friend, options);
        } catch (error) {
            console.warn(error);
            stand.innerHTML = dragonSvg(friend, 96);
        }
        const cover = element('span', 'base-blanket');
        cover.innerHTML = thingSvg('blanket');
        stand.append(cover);
    };
    const drop = () => { live?.destroy(); live = null; stand.replaceChildren(); };
    mount();
    return {
        node: front,
        stand,
        say(text) { says.textContent = text; spoken = null; },
        show({ resident, line, look: next, wishes, resting }) {
            options = next;
            live?.set(next);
            growth.show(resident, condition.show(resident, Date.now()));
            says.textContent = line;
            if (line !== spoken) speak(live, spoken = line);
            stand.classList.toggle('base-resting-dragon', resting);
            shelf.replaceChildren(...wishes.map((wish) => {
                const button = element('button', 'base-thing');
                button.type = 'button';
                button.innerHTML = wishSvg(wish);
                button.append(element('span', 'base-tag', wishLine(wish)));
                button.addEventListener('click', () => onWish(wish, button));
                return button;
            }));
        },
        action(what) { live?.action(what); },
        pause(on) { if (on) drop(); else mount(); },
        async leave() { drop(); },
        drop,
    };
}
