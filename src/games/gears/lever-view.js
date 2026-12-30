// The beam of a machine: it lies on its post, sacks hang from its hooks and stay upright while it sinks to the heavier side. Everything moves by css (gears.css).
import { artUrl } from '../../art.js';
import { AXLE, DEEP, HANGS, HOOK, UNDER, sackWide } from './places.js';
import { HOOKS, tiltOf } from './rules.js';

const element = (tag, className, text) => { const node = document.createElement(tag); node.className = className; if (text != null) node.textContent = text; return node; };

/** A sack with its weight on it; empty: it still hangs slack. */
export function sackNode(weight, most, { empty = false, turned = false, unknown = '?' } = {}) {
    const node = element('span', `gears-sack${empty ? ' empty' : ''}${turned ? ' turned' : ''}`);
    node.style.cssText = `--wide:${sackWide(empty ? most / 2 : weight, most).toFixed(2)};--slack:${artUrl('things/scoop-sack-3').replaceAll('"', "'")};--full:${artUrl('things/scoop-sack-4').replaceAll('"', "'")}`;
    node.append(element('i', 'gears-bag'), element('b', '', empty ? unknown : weight));
    return node;
}

/** machine: { left, right }; numbers: the hooks show how far out they are. -> { node, beam, hang(at, sack, side): puts a sack there, on the right if no side is named, tilt(left, right) } */
export function leverView({ left, right }, { most, numbers }) {
    const node = element('div', 'gears-lever'), beam = element('div', 'gears-beam');
    node.style.cssText = `--axle-x:${AXLE[0]};--axle-y:${AXLE[1]}`;
    node.append(element('i', 'gears-stand'), beam);
    if (numbers) for (const side of [-1, 1]) for (let at = 1; at <= HOOKS; at++) { const number = element('b', 'gears-far', at); number.style.setProperty('--at', side * at * HOOK); beam.append(number); }
    const last = new Map(); // hook -> how many hang there already
    function hang(side, at, sack) {
        const place = side * at, under = last.get(place) ?? 0;
        last.set(place, under + 1);
        sack.style.setProperty('--at', place * HOOK);
        sack.style.setProperty('--under', HANGS + under * UNDER);
        beam.append(sack);
        return sack;
    }
    left.forEach(({ at, weight }, i) => hang(-1, at, sackNode(weight, most, { turned: i % 2 === 1 })));
    right.forEach(({ at, weight }, i) => hang(1, at, sackNode(weight, most, { turned: i % 2 === 0 })));
    return {
        node,
        beam,
        hang: (at, sack, side = 1) => hang(side, at, sack),
        take(at, sack) { last.set(at, (last.get(at) ?? 1) - 1); sack.remove(); },
        tilt(there, here) { node.style.setProperty('--tilt', `${(tiltOf(there, here) * DEEP).toFixed(2)}deg`); },
    };
}
