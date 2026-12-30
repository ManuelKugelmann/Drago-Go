// Terms and equations out of texts (LehrplanPLUS, classes 7 and 8): what is said becomes x, then a term, then an equation, then a number.
import { PART, TERMS, TIMES } from '../data/tasks/wordEquations.js';
import { amount, number } from './amount.js';
import { tapped } from './answers.js';
import { integer, pick } from './chance.js';

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, name) => values[name]);

/** "das Doppelte der Summe aus x und 3" is 2(x + 3). */
function term(random) {
    const { said, term: right, wrong, why } = pick(random, TERMS), a = integer(random, 2, said.includes('{part}') ? 5 : 6), values = { a, b: pick(random, [3, 4, 5, 6, 7, 8, 9, 10, 12].filter((one) => one !== a)), times: TIMES[a], timesOf: `${TIMES[a]}n`, part: PART[a] };
    return tapped(random, `Welcher Term passt?  ${fill(said, values)}`, fill(right, values), wrong.map((one) => fill(one, values)), fill(why, values));
}

/** A number is looked for: what is said of it, how that becomes the equation, two that do not fit, and the steps to x. */
function riddle(random) {
    const x = integer(random, 2, 12), a = integer(random, 2, 5), b = integer(random, 2, 15), way = integer(random, 0, 4);
    if (way === 0) return { x, said: `Das ${TIMES[a]} einer Zahl, vermehrt um ${b}, ist ${a * x + b}.`, equation: `${a}x + ${b} = ${a * x + b}`, wrong: [`${a}(x + ${b}) = ${a * x + b}`, `x + ${b} = ${a * x + b}`], told: `Das ${TIMES[a]} ist ${a}x. Dazu kommen ${b}`, steps: `Minus ${b}: ${a}x = ${a * x}. Durch ${a}: x = ${x}.` };
    if (way === 1) { const less = Math.min(b, a * x - 1); return { x, said: `Das ${TIMES[a]} einer Zahl, vermindert um ${less}, ist ${a * x - less}.`, equation: `${a}x − ${less} = ${a * x - less}`, wrong: [`${a}(x − ${less}) = ${a * x - less}`, `${less} − ${a}x = ${a * x - less}`], told: `Das ${TIMES[a]} ist ${a}x. Davon gehen ${less} weg`, steps: `Plus ${less}: ${a}x = ${a * x}. Durch ${a}: x = ${x}.` }; }
    if (way === 2) return { x, said: `Eine Zahl plus ${b}, das Ganze mal ${a}, ist ${a * (x + b)}.`, equation: `${a}(x + ${b}) = ${a * (x + b)}`, wrong: [`${a}x + ${b} = ${a * (x + b)}`, `x + ${a * b} = ${a * (x + b)}`], told: `Erst x + ${b}, dann alles mal ${a}: Das braucht eine Klammer`, steps: `Durch ${a}: x + ${b} = ${x + b}. Minus ${b}: x = ${x}.` };
    if (way === 3) return { x, said: `Das ${TIMES[a + 1]} einer Zahl ist um ${a * x} größer als sie.`, equation: `${a + 1}x = x + ${a * x}`, wrong: [`${a + 1}x + ${a * x} = x`, `${a + 1}x = ${a * x}`], told: `Das ${TIMES[a + 1]} ist ${a + 1}x. Das ist so viel wie x und noch ${a * x}`, steps: `Minus x: ${a}x = ${a * x}. Durch ${a}: x = ${x}.` };
    return { x, ask: 'Die kleinste = ?', said: `Drei Zahlen hintereinander sind zusammen ${3 * x + 3}.`, equation: `3x + 3 = ${3 * x + 3}`, wrong: [`3x = ${3 * x + 3}`, `x + 3 = ${3 * x + 3}`], told: 'x, x + 1 und x + 2 sind zusammen 3x + 3', steps: `Minus 3: 3x = ${3 * x}. Durch 3: x = ${x}.` };
}

/** Something out of life: two that differ, a rectangle, a triangle, a fare. */
function story(random) {
    const x = integer(random, 2, 12), more = integer(random, 2, 9), way = integer(random, 0, 4), both = 2 * x + more;
    const two = { x, equation: `2x + ${more} = ${both}`, wrong: [`x + ${more} = ${both}`, `2x = ${both}`], steps: `Minus ${more}: 2x = ${2 * x}. Halbiert: x = ${x}.` };
    if (way === 0) return { ...two, said: `Zwei Drachen sind zusammen ${both}, einer ${more} Jahre älter.`, told: `Der jüngere ist x, der ältere x + ${more}, zusammen 2x + ${more}`, ask: 'Der jüngere = ?', unit: 'Jahre' };
    if (way === 1) return { ...two, told: `Der Stift kostet x, das Buch x + ${more}, zusammen 2x + ${more}`, said: `Buch und Stift kosten ${both} €, das Buch ${more} € mehr.`, ask: 'Der Stift = ?', unit: '€' };
    if (way === 2) return { x, said: `Rechteck: ${more} cm länger als breit, Umfang ${2 * both} cm.`, ask: 'Breite = ?', unit: 'cm', equation: `4x + ${2 * more} = ${2 * both}`, wrong: [`2x + ${more} = ${2 * both}`, `4x + ${more} = ${2 * both}`], told: `Zweimal x und zweimal x + ${more} sind 4x + ${2 * more}`, steps: `Minus ${2 * more}: 4x = ${4 * x}. Durch 4: x = ${x}.` };
    if (way === 3) { const base = Math.min(more, 2 * x - 1); return { x, said: `Gleichschenkliges Dreieck: Basis ${base} cm, Umfang ${2 * x + base} cm.`, ask: 'Schenkel = ?', unit: 'cm', equation: `2x + ${base} = ${2 * x + base}`, wrong: [`x + ${base} = ${2 * x + base}`, `2(x + ${base}) = ${2 * x + base}`], told: 'Beide Schenkel sind x, dazu kommt die Basis', steps: `Minus ${base}: 2x = ${2 * x}. Halbiert: x = ${x}.` }; }
    const each = integer(random, 2, 4), once = each + integer(random, 1, 5); // not the same: then the two could be changed over
    return { x, told: `Jeder der x km kostet ${each} €, dazu kommen einmal ${once} €`, said: `Eine Fahrt: ${once} € und dazu ${each} € je km, zusammen ${once + each * x} €.`, ask: 'Weg = ?', unit: 'km', equation: `${once} + ${each}x = ${once + each * x}`, wrong: [`${once}x + ${each} = ${once + each * x}`, `${once + each}x = ${once + each * x}`], steps: `Minus ${once}: ${each}x = ${each * x}. Durch ${each}: x = ${x}.` };
}

export function wordEquation(random) {
    const way = integer(random, 0, 9);
    if (way < 3) return term(random);
    const { x, said, ask = 'Die Zahl = ?', unit, equation, wrong, told, steps } = way < 6 ? riddle(random) : way < 9 ? story(random) : pick(random, [riddle, story])(random);
    if (way % 3 === 0) return tapped(random, `Welche Gleichung?  ${said.replace(/\.$/, '')}`, equation, wrong, `${told}: ${equation}.`);
    const near = [x + 1, x + 2, 2 * x, Math.max(1, x - 1)].filter((one) => one !== x), why = `${told}: ${equation}. ${steps}`;
    return unit ? amount(random, `${said}  ${ask}`, unit, x, near, why) : number(random, `${said}  ${ask}`, x, near, why);
}
