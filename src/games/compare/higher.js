// "Was ist mehr?" from class 6 on: pairs out of what these classes learn. Pure; a pair as in rules.js. Where a term is no fraction (a root, a logarithm), `value` is that of the
// step that settles it: of 7 and √50 the squares, 49 and 50; of 5 and log₂ 30 the numbers, 32 and 30.
import { integer, pick } from '../../tasks/chance.js';
import { MINUS, bracketed, decimal, whole } from '../../tasks/notation.js';

const NEAR = 8, TRIES = 60;
const GAP = '\u00a0'; // where no line ends
const LOW = { 2: '₂', 3: '₃', 5: '₅', 10: '₁₀' };
const worked = (text, number) => ({ text, value: [number, 1], shown: whole(number) });

/** Two terms out of draw() whose values differ, but not by much. worth(value): a plain term of that value, where chance finds none. */
function near(draw, worth) {
    const first = draw(), is = first.value[0];
    for (let turn = 0; turn < TRIES; turn++) {
        const second = draw(), apart = Math.abs(is - second.value[0]);
        if (apart && apart <= NEAR) return [first, second];
    }
    return [first, worked(worth(is + 1), is + 1)];
}

const PERCENT = [[10, 10], [20, 5], [25, 4], [50, 2], [5, 20], [75, 4]]; // percent, and by what the whole can be divided

const CHAINS = [
    (random) => { const [a, b, c] = [integer(random, 2, 20), integer(random, 2, 9), integer(random, 2, 9)]; return [`${a} + ${b} · ${c}`, a + b * c]; },
    (random) => { const [b, c] = [integer(random, 2, 6), integer(random, 2, 6)], a = b * c + integer(random, 2, 20); return [`${a} ${MINUS} ${b} · ${c}`, a - b * c]; },
    (random) => { const [by, is, more] = [integer(random, 2, 9), integer(random, 2, 9), integer(random, 2, 20)]; return [`${more} + ${by * is} : ${by}`, more + is]; },
];

const square = (text, number) => ({ text, value: [number, 1], shown: null, form: 'root' });
const logOf = (base, number) => `log${LOW[base]}${GAP}${whole(number)}`;
const power = (text, number, base) => ({ text, value: [number, 1], shown: null, form: 'log', base });

const ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 270, 330];
const hundredths = (name, angle) => Math.round(Math[name]((angle / 180) * Math.PI) * 100);
const sine = (name, angle) => ({ text: `${name}${GAP}${angle}°`, value: [hundredths(name, angle), 100], shown: null, form: 'angle' });

export const HIGHER = {
    percents: (random) => near(() => {
        const [percent, by] = pick(random, PERCENT), all = by * integer(random, 2, Math.floor(200 / by));
        return worked(`${percent}${GAP}% von${GAP}${all}`, (percent * all) / 100);
    }, (value) => `50${GAP}% von${GAP}${value * 2}`),
    chains: (random) => near(() => worked(...pick(random, CHAINS)(random)), (value) => `${value + 6} ${MINUS} 3 · 2`),
    signs: (random) => near(() => {
        const a = integer(random, 2, 9) * (random() < 0.5 ? 1 : -1), b = integer(random, 2, 9) * (a > 0 || random() < 0.4 ? -1 : 1);
        return worked(`${whole(a)} · ${bracketed(b)}`, a * b);
    }, (value) => `${MINUS}1 · ${bracketed(-value)}`),
    /** A whole number and a root (7 and √50), or a root with a factor and one without (2√3 and √10). */
    roots(random) {
        if (random() < 0.6) {
            const is = integer(random, 3, 12), apart = integer(random, 1, is - 1) * (random() < 0.5 ? 1 : -1);
            return [square(String(is), is * is), square(`√${is * is + apart}`, is * is + apart)];
        }
        const by = integer(random, 2, 5), under = pick(random, [2, 3, 5, 6, 7]), all = by * by * under, apart = integer(random, 1, Math.max(2, Math.floor(all / 5))) * (random() < 0.5 ? 1 : -1);
        return [square(`${by}√${under}`, all), square(`√${all + apart}`, all + apart)];
    },
    logs(random) {
        const base = pick(random, [2, 2, 3, 5, 10]), is = integer(random, 2, { 2: 7, 3: 4, 5: 3, 10: 3 }[base]), all = base ** is;
        const other = random() < 0.5 ? integer(random, Math.ceil((all / base) * 1.2), all - 1) : integer(random, all + 1, Math.floor(all * base * 0.8));
        return [power(String(is), all, base), power(logOf(base, other), other, base)];
    },
    angles(random) {
        const first = sine(pick(random, ['sin', 'cos']), pick(random, ANGLES)), name = pick(random, ['sin', 'cos']);
        return [first, pick(random, ANGLES.map((angle) => sine(name, angle)).filter(({ value }) => value[0] !== first.value[0]))];
    },
};

const under = (value) => (value < 0 ? MINUS : '') + decimal(Math.abs(value));
const isExact = (value) => [0, 50, 100].includes(Math.abs(value));
/** How both terms of such a pair are told in one form: { left, right: what is compared, told: [line of the left one, of the right one] }, or null for the other pairs. */
export function higherForm({ left, right }) {
    const say = { root: ({ value }) => `√${value[0]}`, log: ({ value, base }) => logOf(base, value[0]), angle: ({ value }) => under(value[0]) }[left.form];
    if (!say) return null;
    const told = (term) => (term.text === say(term) ? term.text : `${term.text}${GAP}${term.form === 'angle' && !isExact(term.value[0]) ? '≈' : '='}${GAP}${say(term)}`);
    return { left: say(left), right: say(right), told: [told(left), told(right)] };
}
