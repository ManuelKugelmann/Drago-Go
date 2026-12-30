// How a written sum is worked out, place by place from the right, in one line: what the child reads after it has missed one (maths-written.js). Pure.
import { MINUS } from './notation.js';
import { carried, divided, gives } from './written-sheets.js';

const placesOf = (number) => [...String(number)].reverse().map(Number);
const inTurn = (sums) => `Von rechts nach links: ${sums.join(', ')}.`;

export function writtenPlusWhy(a, b) {
    const [upper, lower] = [placesOf(a), placesOf(b)];
    return inTurn(Array.from({ length: Math.max(upper.length, lower.length) }, (_, place) => {
        const parts = [upper[place], lower[place], carried(a, b, place) || undefined].filter((one) => one !== undefined);
        return parts.length > 1 ? `${parts.join(' + ')} = ${parts.reduce((all, one) => all + one)}` : null;
    }).filter(Boolean));
}

/** What the upper number has in every place once all have given and got: 402 − 167 -> [12, 9, 3] */
export const unbundled = (a, b) => placesOf(a).map((digit, place) => digit - (place && gives(a, b, place) ? 1 : 0) + (gives(a, b, place + 1) ? 10 : 0));
export function writtenMinusWhy(a, b) {
    const lower = placesOf(b), upper = unbundled(a, b);
    return inTurn(lower.map((digit, place) => `${upper[place]} ${MINUS} ${digit} = ${upper[place] - digit}`));
}

/** The steps of a · b with b of one digit: [{ digit, keep: what comes along from the place before, all }] */
export function timesSteps(a, b) {
    let keep = 0;
    return placesOf(a).map((digit) => { const step = { digit, keep, all: digit * b + keep }; keep = Math.floor(step.all / 10); return step; });
}
export const writtenTimesWhy = (a, b) => inTurn(timesSteps(a, b).map(({ digit, keep, all }) => `${b} · ${digit}${keep ? ` + ${keep}` : ''} = ${all}`));

export const writtenDivideWhy = (all, by) => `Von links nach rechts: ${divided(all, by).map(({ part, times, left }) => `${part} : ${by} = ${times}${left ? ` Rest\u00a0${left}` : ''}`).join(', ')}.`;
