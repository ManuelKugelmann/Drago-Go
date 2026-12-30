// Relative frequency (LehrplanPLUS: Gymnasium 6 and 8, Realschule 8, Mittelschule 8): so many of so many in per cent, who does better, what to expect of many tries, and that chance remembers nothing.
import { ALIKE, CHANCE, COUNTED, TRIED } from '../data/tasks/frequency.js';
import { amount, GAP, number } from './amount.js';
import { known, tapped } from './answers.js';
import { integer, pick } from './chance.js';
import { whole } from './notation.js';

const ALL = [10, 20, 25, 40, 50, 80, 100, 200], TRIES = [10, 20, 25, 30, 40, 50], RED = 'Rot', BLUE = 'Blau', SAME = 'beide gleich';
const filled = (text, all, hits) => text.replace('{all}', all).replace('{hits}', hits), percent = (hits, all) => (100 * hits) / all;
/** So many of all that it is a whole number of per cent, neither few nor all of them. */
const hitsOf = (random, all) => { const step = all / Math.min(all, [100, 50, 25, 20, 10].find((one) => all % one === 0)); return step * integer(random, Math.ceil((0.15 * all) / step), Math.floor((0.9 * all) / step)); };

export function frequency(random, { from }) {
    const way = integer(random, 0, from < 7 ? 5 : 11);
    if (way < 3) {
        const all = pick(random, ALL), hits = hitsOf(random, all), right = percent(hits, all);
        return amount(random, `${filled(pick(random, COUNTED), all, hits)}  Relative Häufigkeit = ?`, '%', right, [hits, all - hits, 100 - right, right + 10, right + 5].filter((one) => one < 100), `${hits} von ${all} sind ${whole(right)} von 100, also ${whole(right)}${GAP}%.`);
    }
    if (way < 6) {
        const [first, second] = [0, 1].map(() => { const all = pick(random, TRIES); return { all, hits: Math.round(all * integer(random, 3, 8) / 10) }; });
        const even = integer(random, 0, 4) === 0, other = even ? { all: first.all * 2, hits: first.hits * 2 } : first.all === second.all ? { all: first.all * 2, hits: second.hits } : second; // the same number of throws would need no per cent
        const [a, b] = [first, other].map(({ hits, all }) => hits / all), right = a === b ? SAME : a > b ? RED : BLUE;
        const said = ({ hits, all }) => `${hits} von ${all} sind ${whole(Math.round(percent(hits, all) * 10) / 10).replace('.', ',')}${GAP}%`;
        return tapped(random, `Wer trifft besser?  ${RED}: ${first.hits} von ${first.all} Würfen  ${BLUE}: ${other.hits} von ${other.all} Würfen`, right, [RED, BLUE, SAME], `${RED}: ${said(first)}. ${BLUE}: ${said(other)}. Auf den Anteil kommt es an, nicht auf die Zahl der Treffer.`);
    }
    if (way < 8) {
        const { text, sides, why } = pick(random, ALIKE), one = 10 * integer(random, 2, 25), many = one * sides;
        return tapped(random, text.replace('{many}', whole(many)), whole(one), [sides === 2 ? one / 2 : one * 2, one / 10, sides * 10, one + 10].map(whole), `${why} ${whole(many)} : ${sides} = ${whole(one)}. Genau so oft muss es aber nicht sein.`);
    }
    if (way < 10) {
        const all = pick(random, [10, 20, 25, 50]), hits = integer(random, 2, Math.ceil(0.8 * all)), times = pick(random, [3, 4, 5, 10, 20]), right = hits * times;
        return number(random, `${filled(pick(random, TRIED), all, hits)}  Bei ${whole(all * times)} etwa ?`, right, [hits + all * (times - 1), right + times, right - hits, all * times - right], `Der Anteil bleibt etwa gleich. Es sind ${times}-mal so viele, also ${times} · ${hits} = ${whole(right)}.`);
    }
    return known(random, CHANCE);
}
