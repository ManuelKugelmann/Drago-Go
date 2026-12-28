// The shopping list itself: a piece of parchment, one line for every good, as it is written and as it is ticked off at the market.
import './sheet.css';
import { element } from '../base/dom.js';
import { thingPicture } from '../clear/material.js';
import { ERRAND } from '../data/errand.js';
import { GOODS } from '../data/market.js';
import { arrive } from '../motion.js';

/** brief: only pictures and numbers, where it hangs small. -> { node, show(rows): of errand/list.js; what has been bought is ticked } */
export function createSheet({ brief = false } = {}) {
    const node = element('div', `errand-sheet${brief ? ' brief' : ''}`), lines = element('ul', '');
    let had = 0;
    node.setAttribute('role', 'status');
    node.setAttribute('aria-label', ERRAND.list);
    node.append(lines);
    return {
        node,
        show(rows) {
            lines.replaceChildren(...rows.map(({ good, buy, got = 0 }) => {
                const line = element('li', got >= buy ? 'had' : ''), left = got && got < buy ? buy - got : buy, { one, many } = GOODS[good];
                line.append(thingPicture(GOODS[good].art), element('b', '', String(left)), element('span', '', left === 1 ? one : many));
                return line;
            }));
            if (rows.length > had) arrive([lines.lastElementChild]);
            had = rows.length;
        },
    };
}
