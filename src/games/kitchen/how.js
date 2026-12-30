// "Drachenküche": how an order is worked out, in one or two short sentences, with the numbers of the order. Said when it does not fit the first time. Pure.
// What is an ordinary sum has its words in tasks/why.js; here is what the kitchen adds: parts, shares, prices, times.
import { euros } from '../../tasks/money.js';
import { MINUS, whole } from '../../tasks/notation.js';

const GAP = '\u00a0';
const HOUR = 60;
const quantity = (value, unit) => `${whole(value)}${GAP}${unit}`;

/** by · one, the hundreds and the rest of it one after the other. show: how an amount is written. */
export function splitHow(by, one, show = whole, at = 10) {
    const large = Math.floor(one / at) * at, small = one - large;
    return large && small ? `${by} · ${show(large)} = ${show(by * large)} und ${by} · ${show(small)} = ${show(by * small)}. Zusammen ${show(by * one)}.` : `${by} · ${show(one)} = ${show(by * one)}.`;
}

/** over/under of a whole that has `all` small units. named: "1 kg = 1 000 g. ", where it is asked in another unit. */
export function partHow(over, under, all, named = '') {
    const one = all / under;
    return `${named}${whole(all)} : ${under} = ${whole(one)}.${over > 1 ? ` ${over} · ${whole(one)} = ${whole(over * one)}.` : ''}`;
}
export const namedIn = (big, small, value) => (value >= 1000 && value % 1000 === 0 ? `${value / 1000}${GAP}${big} = ${whole(value)}${GAP}${small}. ` : '');
export const percentHow = (all, rate, named) => `${named}1${GAP}% sind ${whole(all / 100)}. ${rate} · ${whole(all / 100)} = ${whole((all * rate) / 100)}.`;
export const commaHow = (big, small, value) => `1${GAP}${big} = ${quantity(1000, small)}. Das Komma rückt drei Stellen nach rechts: ${quantity(value, small)}.`;
export const twelfthsHow = (ask, target) => `Rechne mit Zwölfteln: ⅓ = 4/12, ½ = 6/12, ¼ = 3/12. Für ${ask} brauchst du ${target}/12.`;
export const guestsHow = (before, now, one, unit) => `Für einen: ${whole(before * one)} : ${before} = ${quantity(one, unit)}. Für ${now}: ${now} · ${whole(one)} = ${quantity(now * one, unit)}.`;
export const mixHow = (first, second, one) => `Das sind ${first} + ${second} = ${first + second} Teile. ${whole((first + second) * one)} : ${first + second} = ${one}. Saft: ${second} · ${one} = ${quantity(second * one, 'ml')}.`;

export function commaPlusHow(a, b) {
    const large = Math.floor(a / 100) + Math.floor(b / 100), small = (a % 100) + (b % 100);
    if (!(a % 100) || !(b % 100)) return `Erst die ganzen Euro: ${Math.floor(a / 100)} + ${Math.floor(b / 100)} = ${large}. Dazu ${small}${GAP}ct: ${euros(a + b)}.`;
    return `Erst die Euro: ${Math.floor(a / 100)} + ${Math.floor(b / 100)} = ${large}. Dann die Cent: ${a % 100} + ${b % 100} = ${small}. Zusammen ${euros(a + b)}.`;
}
export function changeHow(price, paid) {
    const next = Math.ceil(price / 100) * 100;
    return `Von ${euros(price)} bis ${euros(next)} sind es ${euros(next - price)}, dann bis ${euros(paid)} noch ${euros(paid - next)}.`;
}
/** So many cost that much, and others are wanted: over the price of one. one: price of one, as `named` ("Eins", "100 g") */
export const overOneHow = (before, now, one) => `Eins kostet ${euros(before * one)} : ${before} = ${euros(one)}. ${now} · ${euros(one)} = ${euros(now * one)}.`;
export const hundredHow = (before, now, hundred) => `${before === 100 ? '' : `100${GAP}g kosten ${euros((hundred * before) / 100)} : ${before / 100} = ${euros(hundred)}. `}${now === 100 ? '' : `${String(now / 100).replace('.', ',')} · ${euros(hundred)} = ${euros((hundred * now) / 100)}.`}`.trim();
export const quarterKiloHow = (quarters, kilo) => (quarters === 2 ? `½ kg ist die Hälfte: ${euros(kilo)} : 2 = ${euros(kilo / 2)}.` : `¼ kg kostet ${euros(kilo)} : 4 = ${euros(kilo / 4)}.${quarters > 1 ? ` ${quarters} · ${euros(kilo / 4)} = ${euros((quarters * kilo) / 4)}.` : ''}`);
export const tenthsHow = (tenths, kilo) => `0,1${GAP}kg kostet ${euros(kilo)} : 10 = ${euros(kilo / 10)}. ${tenths} · ${euros(kilo / 10)} = ${euros((tenths * kilo) / 10)}.`;
export function cheaperHow(before, rate) {
    const [name, by, times] = { 25: ['25', 4, 1], 50: ['50', 2, 1] }[rate] ?? ['10', 10, rate / 10], one = before / by, off = one * times;
    return `${name}${GAP}% sind ${euros(before)} : ${by} = ${euros(one)}.${times > 1 ? ` ${rate}${GAP}% sind ${euros(off)}.` : ''} ${euros(before)} ${MINUS} ${euros(off)} = ${euros(before - off)}.`;
}

/** From one time of the day to another (minutes since midnight), over the full hours. */
export function spanHow(from, to) {
    const gap = (HOUR - (from % HOUR)) % HOUR, all = to - from;
    if (all <= gap || (!gap && all < HOUR)) return `In einer Stunde: ${to % HOUR || HOUR} ${MINUS} ${from % HOUR} = ${all}.`;
    const hours = Math.floor((all - gap) / HOUR) * HOUR, rest = all - gap - hours, parts = [gap, hours, rest].filter(Boolean);
    const words = [gap && `Bis zur vollen Stunde ${gap}${GAP}min`, hours && (hours === HOUR ? `eine ganze Stunde ${HOUR}${GAP}min` : `${hours / HOUR} ganze Stunden ${hours}${GAP}min`), rest && `der Rest ${rest}${GAP}min`].filter(Boolean).join(', ');
    return `${words[0].toUpperCase()}${words.slice(1)}.${parts.length > 1 ? ` ${parts.join(' + ')} = ${all}.` : ''}`;
}
/** twelfths of an hour, also more than one: 1⅔ h. */
export function hourPartHow(twelfths) {
    const full = Math.floor(twelfths / 12), rest = twelfths % 12, common = [6, 4, 3, 2, 1].find((by) => rest % by === 0 && 12 % by === 0), over = rest / common, under = 12 / common;
    return `${partHow(over, under, HOUR, `1${GAP}h = ${HOUR}${GAP}min. `)}${full ? ` Dazu ${full * HOUR}: ${full * HOUR} + ${rest * 5} = ${twelfths * 5}.` : ''}`;
}
export const firesHow = (before, now, all) => `Ein Feuer allein braucht ${before} · ${all / before} = ${quantity(all, 'min')}. ${all} : ${now} = ${all / now}.`;
export const halfHow = (half, doubled) => `${half} + ${half} = ${half * 2}${doubled ? '' : `, also ist ${half} die Hälfte von ${half * 2}`}.`;
/** power: 2 where only the area grows, 3 where the height does, too. */
export const tinHow = (one, times, power) => `${times}-mal so lang${power === 3 ? ', breit und hoch' : ' und breit'}: ${Array(power).fill(times).join(' · ')} = ${times ** power}-mal so viel. ${times ** power} · ${one} = ${whole(one * times ** power)}.`;
export const twiceHow = (one, hours) => `${hours}-mal verdoppelt: ${Array.from({ length: hours + 1 }, (_, n) => whole(one * 2 ** n)).join(', ')}. Das ist ${one} · 2${['', '', '²', '³', '⁴'][hours]}.`;
export function coolingHow(hot, rest, one) {
    const way = [hot];
    while (way.at(-1) > rest) way.push(way.at(-1) / 2);
    return `${way.join(', ')}: ${way.length - 1}-mal halbiert. ${way.length - 1} · ${one} = ${(way.length - 1) * one}.`;
}
/** In one and a half times the time of the slower one both have cooked whole pots, too: then twice of it is taken. */
export function togetherHow(slow, fast) {
    const time = Number.isInteger(slow / fast) ? slow : slow * 2, [a, b] = [time / slow, time / fast];
    return `In ${time}${GAP}min schaffen sie ${a} + ${b} = ${a + b} Töpfe. ${time} : ${a + b} = ${time / (a + b)}.`;
}
/** What is left of a price that went down by rate per cent is the rest of a hundred. */
export function fullPriceHow(now, rate) {
    const left = 100 - rate, step = rate === 25 ? 25 : rate === 50 ? 50 : 10, one = (now * step) / left;
    return `${euros(now)} sind ${left}${GAP}%.${left > step ? ` ${step}${GAP}% sind ${euros(now)} : ${left / step} = ${euros(one)}.` : ''} 100${GAP}% sind ${100 / step} · ${euros(one)} = ${euros((now * 100) / left)}.`;
}
export const twoBillsHow = (first, second, more, one, wanted, name) => `Der Unterschied: ${more} ${name} kosten ${euros(second)} ${MINUS} ${euros(first)} = ${euros(second - first)}, eins ${euros(one)}. ${wanted} · ${euros(one)} = ${euros(wanted * one)}.`;
