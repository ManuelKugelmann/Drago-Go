// What the dragon asks when a beam is set: how much wood it takes, how long a slanted one is, what is left in the purse. Pure.
import { BEAMS, BEAM_WORDS } from '../data/land.js';
import { THING_SUMS, THING_WORDS } from '../data/landThings.js';
import { beamPrice } from './beams.js';
import { longOf } from './joints.js';

/**
 * The sums that can be asked of a child of this grade about a beam: [{ kind, wanted, text, line: the sum written out }]. have: the purse.
 * A beam that lies or stands: its length shared out by what one piece of wood is good for, in a higher class also where a rest begins another piece.
 * A slanted one whose length is a whole number: that length, from the two ways it goes (Pythagoras).
 */
export function beamSums({ beam, have, grade }) {
    const across = beam.b[0] - beam.a[0], up = Math.abs(beam.b[1] - beam.a[1]), long = longOf(beam), { each, asks } = BEAMS, wood = beamPrice(beam).wood, sums = [];
    const straight = !across || !up, rest = long % each, most = THING_SUMS.most[Math.min(grade, THING_SUMS.most.length) - 1];
    if (wood < BEAMS.from) return sums;
    if (straight && grade >= (rest ? asks.rest : asks.wood)) {
        const line = rest ? `${long} : ${each} = ${wood - 1} Rest ${rest}, also ${wood} Holz` : `${long} : ${each} = ${wood}`;
        sums.push({ kind: 'wood', wanted: wood, text: BEAM_WORDS.sums.wood({ long, each }), line });
    }
    if (!straight && Number.isInteger(long) && grade >= asks.slant) {
        sums.push({ kind: 'slant', wanted: long, text: BEAM_WORDS.sums.slant({ across, up }), line: `${across} · ${across} + ${up} · ${up} = ${long} · ${long}` });
    }
    if (have.wood >= wood && have.wood <= most) {
        sums.push({ kind: 'left', wanted: have.wood - wood, text: THING_WORDS.left({ have: have.wood, all: wood, material: 'wood' }), line: `${have.wood} − ${wood} = ${have.wood - wood}` });
    }
    return sums;
}

/**
 * The question for a beam that is about to be set, never of the kind that was asked last (if there is another); null: nothing fits this child, it is simply set.
 * -> { text, answers, right, key, typed, kind, line } as src/clear/ask.js takes it: the number is written, so the one answer is the right one; line: what the dragon says after a wrong answer.
 */
export function beamQuestion(set, last, random) {
    const all = beamSums(set), others = all.filter(({ kind }) => kind !== last), list = others.length ? others : all, sum = list[Math.floor(random() * list.length)];
    if (!sum) return null;
    return { text: sum.text, answers: [String(sum.wanted)], right: 0, key: `land beam ${sum.line}`, typed: true, kind: sum.kind, line: sum.line };
}
