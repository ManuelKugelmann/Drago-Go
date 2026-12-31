// The clock on its post and the board with the trains: painted parts (public/art/market/), the hands and the lines are laid on them.
import { artPath } from '../art.js';
import { element } from '../base/dom.js';
import { STATION } from '../data/station.js';
import { createFace } from '../games/clock/face.js';
import { dialOf, handAngles } from '../games/clock/rules.js';

const FACE = { wide: 680, hour: { wide: 64, high: 250, round: [32, 196] }, minute: { wide: 48, high: 340, round: [24, 280] } }; // px of the pictures, and about which point a hand turns

function hand(kind, angle) {
    const { wide, high, round: [x, y] } = FACE[kind], share = (px) => `${(px / FACE.wide) * 100}%`;
    const node = Object.assign(element('img', 'station-hand'), { src: artPath(`market/hand-${kind}-large`), alt: '' });
    node.style.cssText = `left:${share(FACE.wide / 2 - x)};top:${share(FACE.wide / 2 - y)};width:${share(wide)};height:${share(high)};transform-origin:${(x / wide) * 100}% ${(y / high) * 100}%;rotate:${angle}deg`;
    return node;
}

/** now: minutes since midnight */
export function createClock(now) {
    const node = element('div', 'station-thing station-clock'), face = element('div', 'station-face'), { hour, minute } = handAngles(dialOf(now));
    face.append(Object.assign(element('img', ''), { src: artPath('market/clock-face'), alt: '' }), hand('hour', hour), hand('minute', minute));
    face.addEventListener('error', () => { // without one of its pictures it is the clock of the tower, which is drawn: the time has to be read here
        const drawn = createFace();
        drawn.show(dialOf(now));
        face.replaceChildren(drawn.element);
    }, { capture: true, once: true });
    node.append(element('i', 'station-post'), face);
    return node;
}

/** trains: [{ leaves, arrives }]; says(time): how they are written; onPick(text): a line was tapped, with the time the train leaves */
export function createBoard({ trains, says }, onPick) {
    const node = element('div', 'station-thing station-board'), lines = element('div', 'station-lines'), both = trains[0].arrives !== null, short = (time) => says(time).replace(/:(\d\d) Uhr$/, ':$1');
    lines.append(element('b', '', STATION.board));
    if (both) { const head = element('span', 'station-head'); head.append(element('i', '', STATION.leaves), element('i', '', STATION.arrives)); lines.append(head); }
    for (const { leaves, arrives } of trains) {
        const line = Object.assign(element('button', 'station-line'), { type: 'button' });
        line.append(element('i', '', short(leaves)), ...(both ? [element('i', '', short(arrives))] : []));
        line.addEventListener('click', () => onPick(says(leaves)));
        lines.append(line);
    }
    lines.classList.toggle('both', both);
    lines.style.setProperty('--lines', trains.length + 1 + (both ? 1 : 0));
    node.append(Object.assign(element('img', ''), { src: artPath('market/board'), alt: '' }), lines);
    return node;
}
