// "Räderwerk", pure: the sentences about a machine. Every number in them is worked out from the machine, and once more in tests/games-gears.test.mjs.
import { GEARS_TEXT as TEXT } from '../../data/gears.js';
import { alike, filled, pullOf } from './rules.js';

export const question = (machine) => TEXT[machine.kind](machine);

/** „3 + 4 = 7“ for sacks at one distance, „4 · 2 + 3 · 1 = 11“ with distances: weight times hook. */
function pullText(sacks, far) {
    const parts = sacks.map(({ at, weight }) => (far ? `${weight} · ${at}` : weight)), sum = far ? pullOf(sacks) : sacks.reduce((all, { weight }) => all + weight, 0);
    return parts.length > 1 || far ? `${parts.join(' + ')} = ${sum}` : `${sum}`;
}

const sides = (machine, answer) => {
    const beam = filled(machine, answer), far = machine.kind !== 'sum';
    return { left: pullText(beam.left, far), right: pullText(beam.right, far), side: pullOf(beam.left) > pullOf(beam.right) ? 'left' : 'right', far };
};
/** „4 · x + 6“: the empty sacks of a side together and what else pulls there. */
const xs = (many) => (many === 1 ? 'x' : `${many} · x`), term = (many, rest) => [many && xs(many), rest && `${rest}`].filter(Boolean).join(' + ');
/** The equation of two empty sacks and the way to x: first the same number of x goes on both sides, then what is beside them. */
function equation({ empty, left, right, answer }) {
    const [a, b] = [empty.left, empty.right].map((hooks) => hooks.reduce((all, at) => all + at, 0)), [c, d] = [pullOf(left), pullOf(right)], few = Math.min(a, b), many = Math.abs(a - b);
    const than = few ? `${term(a - few, c)} = ${term(b - few, d)}` : `${c - d} = ${xs(b)}`;
    return { left: term(a, c), right: term(b, d), less: few ? xs(few) : d, than, many, rest: many * answer, answer };
}
const wheelsOf = ({ wheels, given, answer }) => ({ small: wheels[0], teeth: wheels.at(-1), given, answer });

/** What the machine has just shown with this wrong answer, and why. */
export function whyNot(machine, answer) {
    const { kind, wheels, given, left } = machine;
    if (kind === 'way') return TEXT.whyWay;
    if (kind === 'gap') return TEXT.whyGap;
    if (kind === 'turns') {
        const [small, teeth] = [wheels[0], wheels.at(-1)];
        return machine.ask === 'crank' ? TEXT.whyCrank({ given: answer, small, need: given, teeth, big: given * teeth }) : TEXT.whyBig({ given: answer, turned: given, small, teeth });
    }
    return alike(machine) ? TEXT.whyHook({ left: left[0].at, right: answer }) : TEXT.whyPull(sides(machine, answer));
}

/** The solution with its reason. */
export function solution(machine) {
    const { kind, wheels, sets, answer } = machine;
    if (kind === 'way') return TEXT.soWay({ many: wheels.length, way: answer });
    if (kind === 'gap') return TEXT.soGap({ many: sets[answer].length });
    if (kind === 'turns') return (machine.ask === 'crank' ? TEXT.soCrank : TEXT.soBig)(wheelsOf(machine));
    if (kind === 'twins') return TEXT.soTwins(equation(machine));
    return alike(machine) ? TEXT.soHook : TEXT.soPull(sides(machine, answer));
}
