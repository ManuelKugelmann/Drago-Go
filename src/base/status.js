// How the dragon is doing that has come to the child, on a board that hangs under its name at the top: what the dragon says is all that stands in its bubble.
// Tapped anywhere, the dragon says what it still needs to grow.
import './status.css';
import { conditionRow } from './condition.js';
import { element } from './dom.js';
import { growthBar } from './growthBar.js';
import { createRibbon } from '../kit/ribbon.js';

/** host: the screen, top(): so far down its signs hang, px. kind: what sort of dragon, in words. tell(text): the dragon says it. friend, onTie: its ribbon, see kit/ribbon.js. -> { bottom() px, place(), show(resident), drop() } */
export function createStatus({ host, top, kind, tell, friend, onTie }) {
    const node = element('div', 'status-board'), growth = growthBar(tell), condition = conditionRow();
    node.append(condition.about, growth.node, condition.node, createRibbon(friend, onTie).node);
    host.append(node);
    const place = () => { node.style.top = `${top() + 6}px`; };
    place();
    return {
        place,
        bottom: () => node.offsetTop + node.offsetHeight,
        show(resident) {
            growth.show(resident, condition.show(resident, Date.now()));
            condition.about.prepend(`${kind} · `);
        },
        drop() { node.remove(); },
    };
}
