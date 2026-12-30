// What the classes from 7 on reckon at the station's timetable and at the table where a meal is shared out. Rows as in data/olderSums.js.
// timetable: leaves: when one of the trains on the board goes; ride: how many minutes it takes, to be read there. plate: all: what lies on the table, in words; many: who shares it; each: pieces for one; grams: what a piece weighs; water, energy: of FOOD_FACTS.
import { range } from './workRanges.js';

const NB = '\u00a0', MINUTES = ['', `${NB}Minuten`], KILOMETRES = ['', `${NB}km`];
const near = (number) => Math.round(number * 1000) / 1000; // 0,1 + 0,2 is 0,3
const isWhole = (number) => Number.isInteger(near(number)) && number > 0;

export const TIMETABLE_SUMS = [
    { from: 7, chapter: 'math:equation', between: MINUTES, draw: { halts: [3, 4, 5, 6], one: [2, 3, 4] }, fits: ({ ride, halts, one }) => ride - halts * one >= 20, text: ({ leaves, ride, halts, one }) => `Abfahrt ${leaves}: Ohne die ${halts} gleich langen Halte wären es ${ride - halts * one} Minuten. Wie lang ist einer?`,
        right: ({ one }) => one, how: ({ ride, halts, one }) => [`${halts}x + ${ride - halts * one} = ${ride}`, `${halts}x = ${halts * one}`, `x = ${one}`] },
    { from: 7, chapter: 'math:percent', between: MINUTES, draw: { more: [10, 20, 40] }, fits: ({ ride, more }) => isWhole((ride * more) / 100), text: ({ leaves, more }) => `Abfahrt ${leaves}: Die Fahrt dauert heute ${more}${NB}% länger als auf der Tafel. Wie lange?`,
        right: ({ ride, more }) => near((ride * (100 + more)) / 100), how: ({ ride, more }, say) => [`Auf der Tafel sind es ${ride} Minuten`, `${ride} · ${say(1 + more / 100)} = ${near((ride * (100 + more)) / 100)}`] },
    { from: 7, chapter: 'math:ruleOfThree', between: KILOMETRES, draw: { fast: [72, 84, 96, 108, 120, 132, 144] }, fits: ({ ride, fast }) => isWhole((ride * fast) / 60), text: ({ leaves, ride, fast }) => `Abfahrt ${leaves}, die Strecke ist ${near((ride * fast) / 60)}${NB}km lang. Wie viele Kilometer sind das in 1 Stunde?`,
        right: ({ fast }) => fast, how: ({ ride, fast }) => [`${ride} Minuten für ${near((ride * fast) / 60)}${NB}km`, `${near((ride * fast) / 60)} : ${ride} · 60 = ${fast}`] },
    { from: 8, chapter: 'math:functionValue', between: KILOMETRES, draw: { each: [1.2, 1.4, 1.6, 1.8, 2, 2.2], gone: range(10, 60, 5) }, fits: ({ ride, each, gone }) => gone < ride, text: ({ leaves, ride, each, gone }, say) => `Abfahrt ${leaves}. Nach x Minuten fehlen ${near(ride * each)} − ${say(each)}x km. Wie viele sind es nach ${gone} Minuten?`,
        right: ({ ride, each, gone }) => near(ride * each - gone * each), how: ({ ride, each, gone }, say) => [`${say(each)} · ${gone} = ${near(each * gone)}`, `${near(ride * each)} − ${near(each * gone)} = ${near(ride * each - gone * each)}`] },
    { from: 9, chapter: 'math:pythagoras', between: KILOMETRES, draw: { all: [[7, 24, 25], [9, 12, 15], [8, 15, 17], [20, 21, 29], [12, 35, 37], [15, 20, 25], [12, 16, 20], [10, 24, 26], [18, 24, 30], [24, 32, 40]] }, text: ({ all: [north, east] }) => `Der Zug fährt ${east}${NB}km nach Osten, dann ${north}${NB}km nach Norden. Wie weit ist es in der Luftlinie?`,
        right: ({ all }) => all[2], how: ({ all: [north, east, far] }, say) => [`${east}² + ${north}² = ${say(far ** 2)}`, `√${say(far ** 2)} = ${far}`] },
    { from: 10, chapter: 'math:stages', between: ['', `${NB}%`], draw: { one: [50, 60, 70, 80, 90], two: [50, 60, 70, 80, 90] }, text: ({ one, two }) => `Zwei Züge, unabhängig voneinander: zu ${one}${NB}% und zu ${two}${NB}% pünktlich. Wie oft sind es beide?`,
        right: ({ one, two }) => (one * two) / 100, how: ({ one, two }, say) => [`${say(one / 100)} · ${say(two / 100)} = ${say((one * two) / 10000)}`, `${say((one * two) / 10000)} · 100 = ${(one * two) / 100}`] },
    { from: 11, chapter: 'math:turning', between: MINUTES, draw: { bend: [0.1, 0.2] }, fits: ({ ride }) => ride % 2 === 0, text: ({ ride, bend }, say) => `Tempo des Zugs nach t Minuten: −${say(bend)}t² + ${say(near(bend * ride))}t km/h. Wann ist er am schnellsten?`,
        right: ({ ride }) => ride / 2, how: ({ ride, bend }, say) => [`Ableitung: −${say(near(2 * bend))}t + ${say(near(bend * ride))} = 0`, `${say(near(bend * ride))} : ${say(near(2 * bend))} = ${ride / 2}`] },
    { from: 12, chapter: 'math:expectedValue', between: MINUTES, draw: { days: [10, 20, 30, 40, 60], late: range(5, 40, 5) }, fits: ({ days, late }) => isWhole((days * late) / 100), text: ({ days, late }) => `An ${days}${NB}% der Tage kommt der Zug ${late} Minuten zu spät, sonst nie. Wie viele sind es im Mittel?`,
        right: ({ days, late }) => near((days * late) / 100), how: ({ days, late }, say) => [`${say(days / 100)} · ${late} + ${say(near(1 - days / 100))} · 0 = ${near((days * late) / 100)}`] },
    { from: 13, chapter: 'math:sigma', between: MINUTES, draw: { spread: [2, 3, 4, 5], times: [1, 2, 3] }, text: ({ leaves, ride, spread, times }) => `Abfahrt ${leaves}: Laut Tafel dauert es μ, dazu σ = ${spread} Minuten. Wie lange sind μ + ${times === 1 ? '' : times}σ?`,
        right: ({ ride, spread, times }) => ride + times * spread, how: ({ ride, spread, times }) => [`Auf der Tafel sind es ${ride} Minuten`, `${ride} + ${times} · ${spread} = ${ride + times * spread}`] },
];

/** What is in 100 grams, rounded: water, grams; energy, kilojoules. Out of the Norwegian food table (matvaretabellen.no), cress: USDA FoodData Central, energy of carrot, potato and pumpkin also by German tables;
 *  berry: raspberry, fig: prickly pear, bread: wheat and rye, home-made. grams: what a piece weighs of which that is said: the nut without its shell. */
export const FOOD_FACTS = {
    berry: { water: 90, energy: 120 }, nut: { water: 10, energy: 2750, grams: 2 }, fig: { water: 85, energy: 200 }, chili: { water: 90, energy: 150 }, cress: { water: 90, energy: 130 }, carrot: { water: 90, energy: 110 },
    potato: { water: 80, energy: 320 }, tomato: { water: 95, energy: 60 }, pumpkin: { water: 90, energy: 110 }, bread: { water: 35, energy: 1050 },
};
export const PLATE_SUMS = [
    { from: 7, chapter: 'math:percent', between: ['', `${NB}g`], draw: {}, fits: ({ each, grams, water }) => isWhole((each * grams * water) / 100), text: ({ all, many, grams, water }, say) => `${many} Drachen teilen ${all} zu je ${say(grams)}${NB}g. Rund ${water}${NB}% sind Wasser. Wie viel Wasser bekommt jeder?`,
        right: ({ each, grams, water }) => near((each * grams * water) / 100), how: ({ each, grams, water }, say) => [`Jeder bekommt ${each} · ${say(grams)} = ${say(each * grams)}${NB}g`, `${say(each * grams)} · ${say(water / 100)} = ${say(near((each * grams * water) / 100))}`] },
    { from: 7, chapter: 'math:ruleOfThree', between: ['', `${NB}kJ`], draw: {}, fits: ({ each, grams, energy }) => isWhole((each * grams * energy) / 100), text: ({ all, many, grams, energy }, say) => `${many} Drachen teilen ${all} zu je ${say(grams)}${NB}g. 100${NB}g haben rund ${say(energy)}${NB}kJ. Wie viele kJ bekommt jeder?`,
        right: ({ each, grams, energy }) => near((each * grams * energy) / 100), how: ({ each, grams, energy }, say) => [`Jeder bekommt ${each} · ${say(grams)} = ${say(each * grams)}${NB}g`, `${say((each * grams) / 100)} · ${say(energy)} = ${say(near((each * grams * energy) / 100))}`] },
    { from: 10, chapter: 'math:stages', between: ['', `${NB}%`], draw: { small: [1, 2, 3, 4, 6] }, fits: ({ many, each, small }) => { const all = many * each; return small < all - 1 && isWhole(((all - small) * (all - small - 1) * 100) / (all * (all - 1))); },
        text: ({ all, small }) => `Auf dem Tisch: ${all}, ${small} davon klein. Einer nimmt blind 2. Wie oft sind beide groß?`,
        right: ({ many, each, small }) => near(((many * each - small) * (many * each - small - 1) * 100) / (many * each * (many * each - 1))), how: ({ many, each, small }, say) => { const all = many * each, large = all - small, share = near((large * (large - 1)) / (all * (all - 1))); return [`${large}/${all} · ${large - 1}/${all - 1} = ${say(share)}`, `${say(share)} · 100 = ${near(share * 100)}`]; } },
    { from: 12, chapter: 'math:choose', between: ['', `${NB}Paare`], draw: {}, fits: ({ many, each }) => many * each >= 4 && many * each <= 20, text: ({ all }) => `Auf dem Tisch: ${all}, alle verschieden. Wie viele Paare kann einer sich aussuchen?`,
        right: ({ many, each }) => (many * each * (many * each - 1)) / 2, how: ({ many, each }) => [`${many * each} über 2`, `${many * each} · ${many * each - 1} : 2 = ${(many * each * (many * each - 1)) / 2}`] },
];
