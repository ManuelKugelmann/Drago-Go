// "Drachen-Paare": boards where a drawing and its number belong together, out of the maths tasks about something drawn (tasks/maths-seen.js). Pure.
// Only what is read at a glance on a stone: no field of a hundred dots, no plates of a hundred, no number line, no graph.
import { mathsTask } from '../../tasks/maths.js';
import { whyText } from '../../tasks/question.js';
import { MATHS, levelOf } from '../../tasks/topics.js';
import { inWords } from '../clock/rules.js';

const SHARE = 0.3; // of the maths boards are drawn ones: sums stay the main thing
const TRIES = 150; // tasks drawn for one board; a kind that does not give six different stones by then is left
const FIELD = 20; // dots up to here are seen without counting them one by one
const LINES_APART = 20; // degrees between the red lines of two angles of a board, so they are told apart without the small numbers
/** Where an angle's red line lies on the stone: the protractor counts from the right, or from the left (tasks/plane-drawing.js). */
export const lineOf = ({ degrees, left }) => (left ? 180 - degrees : degrees);

const NUMBERED = { ask: 'Das sind zwei Bilder. Such eine Zahl dazu!', answer: 'Das sind zwei Zahlen. Such ein Bild dazu!' };
// A kind of task (tasks/maths.js), what the slip says, and says(task): what stands on the stone beside the drawing, worked out from the drawing alone;
// null where the answer needs the question's words (how many are missing, seen from above, in the afternoon).
const DRAWN = {
    dots: { prompt: 'Punkte und Zahl', same: NUMBERED, says: ({ seen, answer }) => (seen.of <= FIELD && answer === String(seen.there) ? answer : null) },
    tensAndOnes: { prompt: 'Zehner, Einer und Zahl', same: NUMBERED, says: ({ seen, answer }) => (seen.hundreds ? null : answer) },
    clock: { prompt: 'Uhr und Uhrzeit', same: { ask: 'Das sind zwei Uhren. Such eine Uhrzeit dazu!', answer: 'Das sind zwei Uhrzeiten. Such eine Uhr dazu!' }, says: ({ seen }) => (seen.fine ? null : inWords(seen.hour * 60 + seen.minute)) },
    cubes: { prompt: 'Würfel und Anzahl', same: NUMBERED, says: ({ seen, answer }) => (seen.ask === 'all' || seen.ask === 'block' ? answer : null) },
    angleRead: { prompt: 'Winkel und Gradzahl', same: { ask: 'Das sind zwei Winkel. Such eine Gradzahl dazu!', answer: 'Das sind zwei Gradzahlen. Such einen Winkel dazu!' }, says: ({ answer }) => answer, apart: (a, b) => Math.abs(lineOf(a) - lineOf(b)) >= LINES_APART },
    shownFraction: { prompt: 'Anteil und Bruch', same: { ask: 'Das sind zwei Bilder. Such einen Bruch dazu!', answer: 'Das sind zwei Brüche. Such ein Bild dazu!' }, says: ({ answer }) => answer },
};

/** The drawn kinds a class is asked: closed topics stay out (tasks/topics.js). */
export const drawnKinds = (grade, closed) => Object.keys(DRAWN).filter((kind) => kind in (levelOf(MATHS, grade, closed)?.kinds ?? {}));

// So many pairs of one kind, or null. No number comes twice: its drawing would fit two stones.
function pairsOf(random, grade, kind, count, closed, fits) {
    const { says, apart = () => true } = DRAWN[kind], found = new Map();
    for (let tries = 0; tries < TRIES && found.size < count; tries++) {
        const task = mathsTask(grade, random, closed, { kind }, true), text = says(task);
        if (!text || found.has(text) || !fits(text) || ![...found.values()].every((other) => apart(other.seen, task.seen))) continue;
        found.set(text, { ask: '', answer: text, value: text, why: whyText(task), seen: task.seen, chapter: task.chapter });
    }
    return found.size === count ? [...found.values()] : null;
}

/**
 * Now and then a board of drawings. -> { prompt, same, pairs: [{ ask: '', answer, value, why, seen: what is drawn (kit/seen.js) }] } or null: a board of sums this time,
 * or nothing drawn fits this class (or the stones of this window).
 */
export function drawnBoard(random, fresh, grade, count, closed, fits) {
    if (random() >= SHARE) return null;
    for (const kind of fresh.order(random, drawnKinds(grade, closed))) {
        const pairs = pairsOf(random, grade, kind, count, closed, fits);
        if (!pairs) continue;
        fresh.saw([kind]);
        return { prompt: DRAWN[kind].prompt, same: DRAWN[kind].same, pairs };
    }
    return null;
}
