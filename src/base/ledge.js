// Together with one dragon on the ledge in front of the home. Only where a cavern's world cannot be drawn
// (world/partner.js); it offers the same: the live dragon, what it says and what it would like.
import { mountDragon } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { dragonSvg } from '../dragons/sprite.js';
import { element } from './dom.js';
import { createStatus } from './status.js';
import { wishSvg } from './things.js';
import { wishLine } from '../data/wishes.js';

/** screen: the home, front: its ledge, head(): so far down its signs hang, px. -> as createPartner() (world/partner.js) */
export function meetOnLedge({ screen, front, head, friend, kind, look, onWish, onTie }) {
    const stand = element('div', 'base-stand'), bubble = element('div', 'base-bubble'), says = element('p', 'base-says'), shelf = element('div', 'base-shelf');
    says.setAttribute('role', 'status');
    bubble.append(says);
    const status = createStatus({ host: screen, top: head, kind, tell: (text) => { says.textContent = text; speak(live, text); }, friend, onTie });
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
    };
    const drop = () => { live?.destroy(); live = null; stand.replaceChildren(); };
    mount();
    return {
        node: front,
        stand,
        say(text) { says.textContent = text; spoken = null; },
        show({ resident, line, look: next, wishes }) {
            options = next;
            live?.set(next);
            status.show(resident);
            says.textContent = line;
            if (line !== spoken) speak(live, spoken = line);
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
        async leave() { this.drop(); },
        drop() { drop(); status.drop(); },
    };
}
