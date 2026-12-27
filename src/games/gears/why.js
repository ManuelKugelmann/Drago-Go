// "Räderwerk", pure: the sentences about a machine. Every number in them is worked out from the machine, and once more in tests/games-gears.test.mjs.
import { GEARS_TEXT as TEXT } from '../../data/gears.js';
import { filled, pullOf } from './rules.js';

export const question = (machine) => TEXT[machine.kind](machine);

/** „3 + 4 = 7“ for sacks at one distance, „4 · 2 + 3 · 1 = 11“ with distances: weight times hook. */
export function pullText(sacks, far) {
    const parts = sacks.map(({ at, weight }) => (far ? `${weight} · ${at}` : weight)), sum = far ? pullOf(sacks) : sacks.reduce((all, { weight }) => all + weight, 0);
    return parts.length > 1 || far ? `${parts.join(' + ')} = ${sum}` : `${sum}`;
}

const alike = ({ kind, left, right, sack }) => kind === 'hang' && !right.length && left.length === 1 && left[0].weight === sack;
const sides = (machine, answer) => {
    const beam = filled(machine, answer), far = machine.kind !== 'sum';
    return { left: pullText(beam.left, far), right: pullText(beam.right, far), side: pullOf(beam.left) > pullOf(beam.right) ? 'left' : 'right', far };
};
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
    return alike(machine) ? TEXT.soHook : TEXT.soPull(sides(machine, answer));
}
