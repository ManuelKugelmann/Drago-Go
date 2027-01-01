// Picks a maths task for a grade from the table in src/data/curriculum.js.
import { HIGHEST_GRADE } from '../data/curriculum.js';
import { weighted } from './chance.js';
import { beside } from './beside.js';
import { entryOf } from './entry.js';
import { factIn } from './facts.js';
import { stepHelp } from './help.js';
import { MATHS, rowsOf } from './school.js';
import { levelOf } from './topics.js';
import * as primary from './maths-primary.js';
import * as quantities from './maths-quantities.js';
import * as secondary from './maths-secondary.js';
import * as algebra from './maths-algebra.js';
import * as middle from './maths-middle.js';
import * as bodies from './maths-bodies.js';
import * as money from './maths-money.js';
import * as powers from './maths-powers.js';
import * as wholes from './maths-whole.js';
import * as proportion from './maths-proportion.js';
import * as frequency from './maths-frequency.js';
import * as texts from './maths-texts.js';
import * as measured from './maths-measured.js';
import * as schools from './maths-schools.js';
import * as shares from './maths-shares.js';
import * as tenth from './maths-10-11.js';
import * as last from './maths-12-13.js';
import * as data from './maths-data.js';
import * as figures from './maths-figures.js';
import * as graphs from './maths-10-13.js';
import * as linked from './maths-linked.js';
import * as applied from './maths-applied.js';
import * as numbers from './maths-numbers.js';
import * as drawn from './maths-patterns.js';
import { boxPlot, lineTerm, parabolaTerm, poleLine, tangentSlope, waveTerm } from './maths-curves.js';
import * as plane from './maths-plane.js';
import { cubeNet, cubes, enlarged, unitSquares } from './maths-space.js';
import { SEEN, clock, coins, dots, numberLine, seenShapes, tensAndOnes } from './maths-seen.js';
import * as upper from './maths-upper.js';
import * as written from './maths-written.js';

export const MATHS_GENERATORS = { ...primary, ...numbers, ...quantities, ...secondary, ...middle, ...bodies, ...money, ...powers, ...wholes, ...proportion, ...frequency, ...texts, ...measured, ...schools, ...data, ...figures, ...shares, ...algebra, ...tenth, ...upper, ...last, ...graphs, ...linked, ...applied, ...drawn, ...plane, ...written, unitSquares, cubes, cubeNet, enlarged, boxPlot, lineTerm, poleLine, parabolaTerm, waveTerm, tangentSlope, dots, tensAndOnes, numberLine, clock, coins, seenShapes };

// Callers may pass a number, a string from an input field, or nothing yet (before the grade is entered).
const clamped = (grade) => Math.min(Math.max(Math.round(Number(grade)) || 1, 1), HIGHEST_GRADE);

export function mathsLevel(grade) {
    return rowsOf(MATHS).findLast((level) => level.from <= clamped(grade));
}

const CALM = new Set(Object.keys(written)); // what one writes down needs its time and its sheet: nothing for a gate or a stone
const RANGE = `${MATHS}:range`; // the larger numbers of the year: until they have come up, what is new is asked with the smaller ones

// `entry` says how the answer is typed (entry.js), null where it is picked.
// shown (optional): the caller shows what is drawn beside a question (task.seen, maths-seen.js); without it nothing is asked that needs it.
// `chapter`: the id of what it belongs to. closed (optional): topics of this grade the class has not had yet (src/tasks/topics.js). only (optional): { kind } that is asked, with `fact`: that sum (facts.js).
export function mathsTask(grade, random, closed, only = null, shown = null) {
    const { kinds, past, row, before } = levelOf(MATHS, clamped(grade), closed);
    const askable = shown ? kinds : Object.fromEntries(Object.entries(kinds).filter(([kind]) => !SEEN.has(kind) && !CALM.has(kind)));
    const kind = only && (shown || !(SEEN.has(only.kind) || CALM.has(only.kind))) ? only.kind : weighted(random, askable), level = past.has(kind) ? before : closed?.includes(RANGE) ? { ...row, max: before.max } : row, task = MATHS_GENERATORS[kind](random, only?.fact ? { ...level, fact: only.fact } : level);
    const { hint: _, ...rest } = task, hint = task.figure ? null : stepHelp(kind, task), fact = factIn(task.question); // what helps after the first miss: a drawing, or else a line
    const entry = entryOf(task), choices = entry && task.choices && beside(random, task, entry); // what stands on the gates of a game where the answer is not typed
    return { ...rest, ...(choices ? { choices } : {}), ...(hint ? { hint } : {}), ...(fact ? { fact } : {}), entry, chapter: `${MATHS}:${kind}` };
}
