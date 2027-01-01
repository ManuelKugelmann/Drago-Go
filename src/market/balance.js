// The scales on the table before the child: what is weighed lies in the left bowl, the weights stand in the right one. Every weight is tapped itself; a tap on their bowl takes the last one back.
import { element } from '../base/dom.js';
import { thingPicture } from '../clear/material.js';
import { MARKET, WEIGHED } from '../data/market.js';
import { reply } from '../kit/reply.js';
import { createScales, fill } from '../kit/scales.js';
import { MOST_LAID, laidText, tiltOf, weightName } from './weights.js';

const NEAR = 0.36, SPREAD = 13; // cqw of the scales for a px of a weight on the counter; so far aside the outermost stand

/** level: weights.js. onLay(laid): after every change; onDone(laid): what lies there is to be weighed.
 *  -> { node, set({ goods, much, laid, open, asks }): goods: of WEIGHED, or null; much: what they weigh, or null while they do not lie there yet; laid; open: whether weights can be tapped; asks: whether it is said when it is done } */
export function createBalance({ level, onLay, onDone }) {
    const node = element('div', 'market-scales'), box = element('div', 'market-balance'), scales = createScales({ tag: 'button' }), said = element('p', 'market-laid-text'), row = element('div', 'market-weights');
    const done = Object.assign(element('button', 'market-pay', MARKET.weigh), { type: 'button' });
    let now = { goods: null, much: null, laid: [], open: false, asks: false };
    const { left, right } = scales.bowls;
    left.type = right.type = 'button';
    left.tabIndex = -1;
    right.setAttribute('aria-label', 'Gewicht zurücknehmen');
    right.addEventListener('click', () => { if (now.open && now.laid.length) change(now.laid.slice(0, -1)); });
    const weight = (one) => { const { art, wide } = level.weights[one], picture = thingPicture(art); picture.style.setProperty('--wide', wide); return picture; };
    row.append(...level.kindsOf.map((one) => {
        const button = Object.assign(element('button', 'market-weight'), { type: 'button' });
        button.append(weight(one), element('b', '', weightName(one, level)));
        button.addEventListener('click', () => { if (now.open && now.laid.length < MOST_LAID) change([...now.laid, one]); });
        return button;
    }));
    reply(done);
    done.addEventListener('click', () => { if (now.open && now.laid.length) onDone(now.laid); });
    box.append(scales.node);
    node.append(box, said, row, done);

    function change(laid) { set({ laid }); onLay(laid); }
    function set(next) {
        const had = now;
        now = { ...now, ...next };
        const { goods, much, laid, open, asks } = now;
        if (had.goods !== goods || (had.much === null) !== (much === null) || !left.firstChild) fill(left, ...(goods && much !== null ? [Object.assign(thingPicture(WEIGHED[goods].art), { className: 'market-weighed' })] : []));
        const heavy = [...laid].sort((a, b) => b - a), step = Math.min(6.5, (2 * SPREAD) / Math.max(1, laid.length - 1));
        fill(right, ...heavy.map((one, i) => { const picture = weight(one); picture.style.left = `${21 + (i - (laid.length - 1) / 2) * step}cqw`; picture.style.width = `${level.weights[one].wide * NEAR}cqw`; return picture; }));
        scales.tilt(tiltOf(much ?? 0, laid.reduce((all, one) => all + one, 0)));
        said.textContent = laidText(laid, level);
        node.classList.toggle('open', open);
        done.hidden = !asks;
        done.disabled = !open || !laid.length;
    }
    set({});
    return { node, set };
}
