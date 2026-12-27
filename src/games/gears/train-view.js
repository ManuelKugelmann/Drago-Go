// The wheels of a machine on the wall: each a painted wheel that turns, over its shade that stands still. All of them turn in one movement of the same length and pace,
// each as far as its teeth say, so they mesh at every moment; nothing runs while they stand.
import { calm } from '../../calm.js';
import { sharpnessOf } from '../zoom.js';
import { SPOKES_FROM, paintWheel, wheelWide } from './wheel.js';

const SHARPEST = 2.5, SMALLEST = 5; // pixels for each px of the page at most; pixels a unit has at least
const element = (tag, className, text) => { const node = document.createElement(tag); node.className = className; if (text != null) node.textContent = text; return node; };

/** An arrow of chalk that goes round: way 1 to the right, -1 to the left. On a dark rim, so that it is seen on any wood. */
const BOW = 'M-32 13.4A34.5 34.5 0 1 1 32 13.4', TIP = 'M24.6 29.6L17 6.6 45 17.2Z';
export const turnArrow = (way) => `<svg viewBox="-50 -50 100 100" aria-hidden="true"${way < 0 ? ' style="transform:scaleX(-1)"' : ''}>${['under', 'over'].map((layer) => `<g class="${layer}"><path d="${BOW}"/><path d="${TIP}"/></g>`).join('')}</svg>`;

/**
 * wheels: teeth of each; laid: of layTrain; tones: a number for each. More of a wheel: arrow[i]: 1 or -1, it wears that arrow; tag[i]: [number, word] under it;
 * marked[i]: it has a red tooth. crank: the first one has a crank. -> { node, wheels: [node], turn(spins, ms, easing), arrows(ways), place(px per unit of the wall) }
 */
export function trainView({ wheels, laid, tones, wood, arrow = [], tag = [], marked = [], crank = false }) {
    const node = element('div', 'gears-train'), tags = [], { unit, at, turned } = laid, stands = turned.map((angle) => (angle * 180) / Math.PI);
    /** The words under a wheel: at least a line lower than those of the wheels before it, for small wheels stand close together. */
    function tagged(i) {
        const words = element('b', 'gears-tag', tag[i][0]), under = (k) => `calc(${(at[k][1] - at[i][1] + (wheelWide(wheels[k]) / 2) * unit + 3).toFixed(2)} * var(--u) + ${(i - k) * 1.45}em)`;
        words.style.cssText = `--x:${at[i][0].toFixed(3)};--y:${at[i][1].toFixed(3)};margin-top:max(${wheels.slice(0, i + 1).map((_, k) => under(k)).join(', ')})`;
        words.append(element('span', '', ` ${tag[i][1]}`)); // a tiny window shows the number alone
        return words;
    }
    const parts = wheels.map((teeth, i) => {
        const wheel = element('div', 'gears-wheel'), canvas = element('canvas', 'gears-turns'), chalk = element('i', 'gears-chalk');
        wheel.style.cssText = `--x:${at[i][0].toFixed(3)};--y:${at[i][1].toFixed(3)};--wide:${(wheelWide(teeth) * unit).toFixed(3)};--round:${((teeth * unit) / 100).toFixed(4)}`;
        wheel.classList.toggle('spoked', teeth >= SPOKES_FROM);
        canvas.setAttribute('aria-hidden', 'true');
        wheel.append(element('i', 'gears-shade'), canvas);
        if (crank && !i) { const arm = element('i', 'gears-crank gears-turns'); wheel.append(arm); }
        wheel.append(chalk);
        node.append(wheel);
        if (tag[i]) tags.push(tagged(i));
        return { wheel, chalk, turning: [...wheel.querySelectorAll('.gears-turns')] };
    });
    node.append(...tags); // over all the wheels
    /** Every wheel stands at its angle; the arm of the crank begins upright. */
    const stand = () => parts.forEach(({ turning }, i) => turning.forEach((one) => { one.style.rotate = `${stands[i] - (one.matches('.gears-crank') ? (turned[0] * 180) / Math.PI : 0)}deg`; }));
    const arrows = (ways) => parts.forEach(({ chalk }, i) => { chalk.innerHTML = ways[i] ? turnArrow(ways[i]) : ''; chalk.style.setProperty('--n', i); });
    arrows(arrow);
    stand();
    let painted = 0;
    return {
        node,
        tags,
        wheels: parts.map(({ wheel }) => wheel),
        arrows,
        /** Every wheel goes on by its number of turns. -> a promise, through when they stand */
        turn(spins, ms, easing = 'ease-in-out') {
            const before = [...stands];
            spins.forEach((spin, i) => { stands[i] += spin * 360; });
            const from = parts.map(({ turning }) => turning.map((one) => one.style.rotate));
            stand();
            if (calm() || !ms) return Promise.resolve();
            const moves = parts.flatMap(({ turning }, i) => turning.map((one, k) => one.animate([{ rotate: from[i][k] }, { rotate: `${parseFloat(from[i][k]) + stands[i] - before[i]}deg` }], { duration: ms, easing })));
            return Promise.allSettled(moves.map((move) => move.finished));
        },
        /** Paints the wheels sharp for a wall of this size. */
        place(px) {
            const sharp = Math.max(SMALLEST, Math.round(unit * px * sharpnessOf(node, SHARPEST)));
            if (sharp === painted || !px) return;
            painted = sharp;
            parts.forEach(({ turning: [canvas] }, i) => paintWheel(canvas, { teeth: wheels[i], px: sharp, tone: tones[i], mark: marked[i], wood }));
        },
    };
}
