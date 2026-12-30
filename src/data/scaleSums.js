// What the classes from 7 on reckon at the market's scales, where weighing itself is too little for them (data/market.js, SCALES). Rows as in data/olderSums.js; good: a row of WEIGHED.
// needs: what the good must be for it: shape (one piece, larger or smaller), dries (it gets lighter with the days). stands: the grams that are written in the sum and stand on the scales, else a kilogram.
import { range } from './workRanges.js';

const NB = '\u00a0', GRAMS = ['', `${NB}g`], KILO = 1000;
const near = (number) => Math.round(number * 1000) / 1000; // 0,1 + 0,2 is 0,3
const left = ({ kilos, sold }) => near((kilos * KILO * (100 - sold)) / 100), after = ({ start, less, weeks }) => near(start * (1 - less / 100) ** weeks), mean = ({ low, share }) => near((low * share + 500 * (100 - share)) / 100);
const jarWith = (pot, one, many) => pot + many * one;

export const SCALE_SUMS = [
    { from: 7, chapter: 'math:percent', between: GRAMS, draw: { kilos: range(2, 6), sold: range(15, 85, 5) }, text: ({ good, kilos, sold }) => `${kilos}${NB}kg ${good.loose}, ${sold}${NB}% davon sind verkauft. Wie viel Gramm sind noch da?`,
        right: left, how: ({ kilos, sold }, say) => [`${100 - sold}${NB}% sind noch da`, `${say(kilos * KILO)} · ${say(near(1 - sold / 100))} = ${say(left({ kilos, sold }))}`] },
    { from: 7, chapter: 'math:equation', between: GRAMS, draw: { many: range(2, 5), one: range(100, 450, 50), more: [50, 100, 200, 500] }, text: ({ many, one, more }, say) => `Links stehen ${many} gleiche Beutel und ${more}${NB}g, rechts ${say(many * one + more)}${NB}g. Wie viel Gramm wiegt ein Beutel?`,
        right: ({ one }) => one, stands: ({ many, one, more }) => many * one + more, how: ({ many, one, more }, say) => [`${many}x + ${more} = ${say(many * one + more)}`, `${many}x = ${say(many * one)}`, `x = ${one}`] },
    { from: 7, chapter: 'math:ruleOfThree', money: true, draw: { has: range(3, 16), wants: range(3, 18), fifty: range(10, 100, 5) }, fits: ({ good: { kilo: [least, most] }, has, wants, fifty }) => has !== wants && fifty * 20 >= least && fifty * 20 <= most,
        text: ({ good, has, wants, fifty }, say, euros) => `${has * 50}${NB}g ${good.loose} kosten ${euros(has * fifty)}. Was kosten ${wants * 50}${NB}g?`,
        right: ({ wants, fifty }) => wants * fifty, how: ({ has, wants, fifty }, say, euros) => [`50${NB}g kosten ${euros(has * fifty)} : ${has} = ${euros(fifty)}`, `${wants} · ${euros(fifty)} = ${euros(wants * fifty)}`] },
    { from: 7, chapter: 'math:percentTurned', between: GRAMS, draw: { all: range(500, 4000, 100), part: [5, 10, 20, 25, 40, 75] }, text: ({ good, all, part }, say) => `${say((all * part) / 100)}${NB}g ${good.loose} sind ${part}${NB}% vom Vorrat. Wie viel Gramm sind es im Ganzen?`,
        right: ({ all }) => all, how: ({ all, part }, say) => [`${part}${NB}% sind ${say((all * part) / 100)}${NB}g`, `${say((all * part) / 100)} : ${say(part / 100)} = ${say(all)}`] },
    { from: 8, chapter: 'math:equationPair', between: GRAMS, draw: { few: [1, 2], more: [2, 3, 4], pot: range(100, 500, 50), one: range(100, 400, 50) }, fits: ({ pot, one }) => pot !== one,
        text: ({ few, more, pot, one }, say) => `1 Topf und ${few} Beutel: ${say(jarWith(pot, one, few))}${NB}g. 1 Topf und ${few + more} Beutel: ${say(jarWith(pot, one, few + more))}${NB}g. Wie viel wiegt ein Beutel?`,
        right: ({ one }) => one, stands: ({ few, more, pot, one }) => jarWith(pot, one, few + more),
        how: ({ few, more, pot, one }, say) => [`${more} Beutel mehr: ${say(jarWith(pot, one, few + more))} − ${say(jarWith(pot, one, few))} = ${say(more * one)}${NB}g`, `${say(more * one)} : ${more} = ${one}`] },
    { from: 9, chapter: 'math:similar', needs: 'shape', between: GRAMS, draw: { small: [100, 150, 200, 250, 300, 400, 500], times: [2, 3] }, text: ({ good, small, times }) => `Ein ${good.loose} wiegt ${small}${NB}g. Wie viel wiegt einer, der ${times === 2 ? 'doppelt' : 'dreimal'} so breit und so hoch ist?`,
        right: ({ small, times }) => small * times ** 3, how: ({ small, times }, say) => [`${times}³ = ${times ** 3}`, `${times ** 3} · ${small} = ${say(small * times ** 3)}`] },
    { from: 10, chapter: 'math:growth', needs: 'dries', between: GRAMS, draw: { start: [1000, 2000, 3000, 4000], less: [10, 20], weeks: [2, 3] }, text: ({ good, start, less, weeks }, say) => `${say(start)}${NB}g ${good.loose} werden jede Woche ${less}${NB}% leichter. Wie viel Gramm sind es nach ${weeks} Wochen?`,
        right: after, how: ({ start, less, weeks }, say) => [`${say(start)} · ${say(near(1 - less / 100))}${weeks === 2 ? '²' : '³'} = ${say(after({ start, less, weeks }))}`] },
    { from: 10, chapter: 'math:growth', money: true, draw: { price: range(200, 2000, 100), more: [5, 10, 20], years: [2, 3] }, fits: ({ good: { kilo: [least, most] }, price, more, years }) => price >= least && price <= most && Number.isInteger(near(price * (1 + more / 100) ** years)),
        text: ({ good, price, more, years }, say, euros) => `1${NB}kg ${good.loose} kostet ${euros(price)} und wird jedes Jahr ${more}${NB}% teurer. Was kostet es nach ${years} Jahren?`,
        right: ({ price, more, years }) => near(price * (1 + more / 100) ** years), how: ({ price, more, years }, say, euros) => [`${euros(price)} · ${say(near(1 + more / 100))}${years === 2 ? '²' : '³'} = ${euros(near(price * (1 + more / 100) ** years))}`] },
    { from: 11, chapter: 'math:derivative', needs: 'dries', between: GRAMS, draw: { fast: [20, 30, 40, 50, 60], start: [1500, 2000, 2500, 3000], day: [2, 4, 5, 8, 10, 12, 15, 20] }, fits: ({ fast, day }) => 2 * day < fast,
        text: ({ good, fast, start, day }, say) => `${good.loose}: m(t) = t² − ${fast}t + ${say(start)} in g, t in Tagen. Wie viel geht bei t = ${day} am Tag verloren?`,
        right: ({ fast, day }) => fast - 2 * day, how: ({ fast, day }) => [`m′(t) = 2t − ${fast}`, `${fast} − 2 · ${day} = ${fast - 2 * day}`] },
    { from: 11, chapter: 'math:derivative', between: ['', `${NB}kg`], draw: { best: range(5, 30) }, text: ({ good, best }) => `x kg ${good.loose} am Tag bringen −x² + ${2 * best}x Cent. Bei wie viel kg ist der Gewinn am größten?`,
        right: ({ best }) => best, how: ({ best }) => [`Die Ableitung −2x + ${2 * best} ist null`, `${2 * best} : 2 = ${best}`] },
    { from: 12, chapter: 'math:expectedValue', between: GRAMS, draw: { low: range(420, 490, 10), share: range(10, 90, 10) }, text: ({ low, share }) => `${share}${NB}% der Beutel wiegen ${low}${NB}g, die anderen 500${NB}g. Wie viel wiegt ein Beutel im Mittel?`,
        right: mean, how: ({ low, share }, say) => [`${say(share / 100)} · ${low} + ${say(near(1 - share / 100))} · 500 = ${mean({ low, share })}`] },
];
