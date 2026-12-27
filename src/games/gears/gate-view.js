// The little gate that every machine opens: it hangs on a rope that runs over a pulley to the machine, and behind it stands something small.
import { artUrl } from '../../art.js';
import { GATE, PULLEY } from './places.js';

const element = (className) => Object.assign(document.createElement('i'), { className });

/** thing: [picture, how wide in shares of the opening]; from: where the rope begins, on the wall. -> { node, open(share): 0 shut, 1 all the way up } */
export function gateView([thing, wide], from) {
    const node = document.createElement('div'), behind = element('gears-behind'), gate = element('gears-gate'), down = element('gears-rope gears-down'), up = element('gears-rope gears-up'), pulley = element('gears-pulley');
    node.className = 'gears-door';
    node.setAttribute('aria-hidden', 'true');
    const [x, y] = PULLEY, long = Math.hypot(x - from[0], y - from[1]);
    node.style.cssText = `--gate-x:${GATE.x};--gate-y:${GATE.y};--gate-wide:${GATE.wide};--gate-high:${GATE.high};--pulley-x:${x};--pulley-y:${y};--from-x:${from[0].toFixed(2)};--from-y:${from[1].toFixed(2)};--long:${long.toFixed(2)};--slant:${(Math.atan2(y - from[1], x - from[0]) * 180 / Math.PI - 90).toFixed(2)}deg`;
    behind.style.cssText = `--thing:${wide};background-image:${artUrl(`things/${thing}`).replaceAll('"', "'")}`;
    down.append(document.createElement('i'));
    node.append(behind, gate, down, up, pulley);
    return { node, open(share) { node.style.setProperty('--open', Math.max(0, share).toFixed(3)); node.classList.toggle('open', share >= 1); } };
}
