// Works out tasks with quantities on its own, without looking at how they are made (src/tasks/maths-quantities.js).
import assert from 'node:assert/strict';
import { KNOWN, STORIES } from '../src/data/tasks/maths-1-4.js';

const UNITS = { ct: ['money', 1], '€': ['money', 100], mm: ['length', 1], cm: ['length', 10], dm: ['length', 100], m: ['length', 1000], km: ['length', 1e6], mg: ['weight', 0.001], g: ['weight', 1], kg: ['weight', 1000], t: ['weight', 1e6], 'mm²': ['area', 1], 'cm²': ['area', 100], 'dm²': ['area', 1e4], 'm²': ['area', 1e6], ha: ['area', 1e10], 'km²': ['area', 1e12], 'cm³': ['volume', 1], 'dm³': ['volume', 1000], 'm³': ['volume', 1e6], ml: ['volume', 1], l: ['volume', 1000], s: ['time', 1], min: ['time', 60], h: ['time', 3600] };
const PARTS = { '½': 0.5, '¼': 0.25, '¾': 0.75 };
const plain = (text) => text.replace(/\u00a0/g, ' ').replace(/(\d) (?=\d{3}\b)/g, '$1');
const FACTS = new Map(Object.values(KNOWN).flat().map((item) => [item.text, item]));
const asPattern = (text) => new RegExp(`^${text.replace(/[.?]/g, '\\$&').replace(/\{(a|b|n)\}/g, '(?<$1>\\d+)')}$`);
const TOLD = STORIES.map((story) => ({ story, pattern: asPattern(story.text) }));

/** '2 m 15 cm' -> { kind: 'length', size: 2150 }; null when it is no quantity. */
export function measure(text) {
    const all = [...plain(text).matchAll(/(\d*[½¼¾]|\d+(?:,\d+)?) ([a-z€]+[²³]?)/g)];
    if (!all.length || all.map(([part]) => part).join(' ') !== plain(text)) return null;
    let kind = null, size = 0;
    for (const [, number, unit] of all) {
        assert.ok(UNITS[unit] && (!kind || kind === UNITS[unit][0]), text);
        kind = UNITS[unit][0];
        const part = PARTS[number.at(-1)];
        size += (part ? Number(number.slice(0, -1)) + part : Number(number.replace(',', '.'))) * UNITS[unit][1];
    }
    return { kind, size };
}

const minutes = (time) => { const [hours, rest] = time.split(':').map(Number); return hours * 60 + rest; };

/** The choices that are right. undefined: the question is not of this sort. */
function rightOnes({ question, choices }) {
    const text = plain(question), bare = choices.map(plain);
    if (FACTS.has(text)) return choices.filter((choice) => plain(choice) === plain(FACTS.get(text).forms[0]));
    const told = TOLD.find(({ pattern }) => pattern.test(text));
    if (told) {
        const { a, b, n } = Object.fromEntries(Object.entries(pattern(told, text)).map(([name, number]) => [name, Number(number)]));
        const result = { plus: a + b, minus: a - b, times: a * b, divide: n / b, group: n / b, price: n / a }[told.story.sum];
        return choices.filter((_, i) => bare[i] === `${result} ${told.story.unit}`);
    }
    let m;
    if (/^(Wo ist am meisten Geld|Was ist am längsten)\?$/.test(text)) { const sizes = bare.map((each) => measure(each).size); return choices.filter((_, i) => sizes[i] === Math.max(...sizes)); }
    if ((m = /^Es ist (\d+) Uhr\. Wie spät ist es in (\d+) Stunden\?$/.exec(text))) return choices.filter((_, i) => bare[i] === `${+m[1] + +m[2]} Uhr`);
    if ((m = /^Von (\d+) Uhr bis (\d+) Uhr: Wie viele Stunden sind das\?$/.exec(text))) return choices.filter((choice) => +choice === m[2] - m[1]);
    if ((m = /^Von (\d+:\d\d) Uhr bis (\d+:\d\d) Uhr: Wie viele Minuten sind das\?$/.exec(text))) return choices.filter((choice) => +choice === minutes(m[2]) - minutes(m[1]));
    if (!(m = /^([^%:.]+) = \?$/.exec(text)) || !/^[\d,½¼¾]+ (ct|€|[cdkm]?m[²³]?|ha|m?g|kg|t|ml|l|min|h)(?= |$)/.test(m[1])) return undefined;
    const [first, ...rest] = m[1].split(/ (?=[+−] )/), start = measure(first);
    const size = rest.reduce((sum, each) => { const next = measure(each.slice(2)); assert.equal(next.kind, start.kind, text); return sum + (each[0] === '+' ? next.size : -next.size); }, start.size);
    return choices.filter((_, i) => { const each = measure(bare[i]); return each.kind === start.kind && Math.abs(each.size - size) < 1e-6; });
}
const pattern = (told, text) => told.pattern.exec(text).groups;

export const isQuantity = (task) => task.input === 'choice' && rightOnes(task) !== undefined;
export function assertQuantity(task) {
    assert.deepEqual(rightOnes(task), [task.answer], `${task.question} -> ${task.answer} of ${task.choices}`);
}
