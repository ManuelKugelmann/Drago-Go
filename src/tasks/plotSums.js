// The sums of the free field: how large a bed is, how many seeds go into it, how many cans of water it takes. Pure.
// -> { text, entry, how: worked out, said after a miss, key }, as src/clear/ask.js takes it.
import { roundOf } from '../care/plots.js';
import { rowsOf } from '../care/rows.js';
import { CROPS } from '../data/crops.js';
import { entryOf } from './entry.js';

const entry = (answer) => entryOf({ input: 'number', question: '', answer: String(answer) });
const bare = (name) => name.replaceAll('\u00ad', '');
const row = (many, each) => Array.from({ length: many }, () => each).join(' + ');

/** Before it is dug. The squares lie drawn in the bed: who cannot multiply yet counts them. grade: of the child; times: how many beds were dug before, so that it is not always the same that is asked. */
export function digSum({ wide, deep }, grade, times = 0) {
    const all = wide * deep, round = roundOf({ wide, deep });
    if (grade >= 4 && times % 2 === 1) return { text: `Rundherum kommen Steine. Wie viele Meter sind das bei ${wide} m und ${deep} m?`, entry: entry(round), how: `${wide} + ${deep} + ${wide} + ${deep} = ${round}`, key: `round ${wide} ${deep}` };
    if (grade >= 5) return { text: `Das Beet ist ${wide} m lang und ${deep} m breit. Wie viele Quadratmeter sind das?`, entry: entry(all), how: `${wide} · ${deep} = ${all}`, key: `area ${wide} ${deep}` };
    return { text: 'Jedes Feld ist einen Meter lang und breit. Wie viele Felder hat das Beet?', entry: entry(all), how: grade <= 1 ? `${row(deep, wide)} = ${all}` : `${deep} · ${wide} = ${all}`, key: `fields ${wide} ${deep}` };
}

/** Before it is sown. */
export function sowSum(plot, crop, grade) {
    const { rows, each } = rowsOf(plot, crop), all = rows * each, name = bare(CROPS[crop].name);
    return { text: `${name}: ${rows === 1 ? '1 Reihe' : `${rows} Reihen`} mit je ${each} Pflanzen. Wie viele sind das?`, entry: entry(all), how: grade <= 1 ? `${row(rows, each)} = ${all}` : `${rows} · ${each} = ${all}`, key: `sow ${rows} ${each}` };
}

/** Before it is watered: one can is enough for a row. */
export function waterSum(plot, crop, grade) {
    const { rows, each } = rowsOf(plot, crop), all = rows * each;
    return { text: `${all} Pflanzen haben Durst. Eine Kanne reicht für ${each}. Wie viele Kannen brauchen wir?`, entry: entry(rows), how: grade <= 1 ? `${row(rows, each)} = ${all}` : `${all} : ${each} = ${rows}`, key: `water ${all} ${each}` };
}
