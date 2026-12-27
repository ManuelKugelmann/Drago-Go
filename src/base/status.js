// How the dragon is doing that has come to the child, on the sign under its name: one board for name, kind and needs. What the dragon says is all that stands in its bubble.
// Tapped anywhere, the dragon says what it still needs to grow.
import './status.css';
import { conditionRow } from './condition.js';
import { element } from './dom.js';
import { growthBar } from './growthBar.js';
import { createRibbon } from '../kit/ribbon.js';

/** sign: of titleSign() (signpost.js), it opens as soon as there is something to show. kind: what sort of dragon, in words. tell(text): the dragon says it. friend, onTie: its ribbon, see kit/ribbon.js. -> { show(resident), drop() } */
export function createStatus({ sign, kind, tell, friend, onTie }) {
    const node = element('div', 'sign-row status-rows'), ribbon = createRibbon(friend, onTie).node, growth = growthBar(tell), condition = conditionRow();
    node.append(condition.about, growth.node, condition.node, ribbon);
    return {
        show(resident) {
            if (!node.isConnected) sign.append(node);
            growth.show(resident, condition.show(resident, Date.now()));
            condition.about.prepend(`${kind} · `);
        },
        drop() { node.remove(); },
    };
}
