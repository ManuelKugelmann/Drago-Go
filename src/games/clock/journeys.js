// "Uhrenturm" from grade 5 on: times that are reckoned instead of read. A journey has a time to leave, a time to arrive and a length; two of them are told and the third is asked for.
// Pure; chance comes from the injected `random`.
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { fromBothSides } from '../both-sides.js';

const HOUR = 60, DAY = 1440, STEP = 5; // minutes; every time and length in steps of five
const EARLIEST = 5 * HOUR, LATEST = 21 * HOUR; // of the time that is told
const SPEEDS = [40, 60, 80, 100, 120, 200], QUARTER = 15; // km/h; by speed it takes quarters of an hour, so all of them go into whole kilometres

/** 105 -> "1 h 45 min" */
export const lengthOf = (minutes) => [minutes >= HOUR && `${Math.floor(minutes / HOUR)} h`, minutes % HOUR && `${minutes % HOUR} min`].filter(Boolean).join(' ');
const inHours = (minutes) => String(minutes / HOUR).replace('.', ',');
/** A length up to `longest`, never of whole hours: those need no reckoning. */
const lengthTo = (random, longest) => { const length = integer(random, 4, longest / STEP) * STEP; return length % HOUR ? length : length - integer(random, 1, 8) * STEP; };
const day = (time) => ((time % DAY) + DAY) % DAY;

/** From one time to another the way it is reckoned in the head: the hours first, then the minutes. sign: 1 on, -1 back. */
export function steps(from, length, sign, write) {
    const word = sign > 0 ? '+' : '−', hours = Math.floor(length / HOUR) * HOUR, rest = length % HOUR;
    const parts = [hours, rest].filter(Boolean);
    let at = from;
    return `${write(from)} ${parts.map((part) => { at += sign * part; return `${word} ${lengthOf(part)} = ${write(day(at))}`; }).join(', ')}.`;
}

/**
 * level: { longest: minutes, back: share of the ones asked backwards, drives: share told by way and speed } (data/curriculum.js).
 * -> { ask, start: the time that is told, end: the one that is asked for, how }
 */
export function journeyToSet(random, level, write) {
    const start = integer(random, EARLIEST / STEP, LATEST / STEP) * STEP;
    if (random() < (level.drives ?? 0)) {
        const speed = pick(random, SPEEDS), length = integer(random, 2, 14) * QUARTER, way = (speed * length) / HOUR, end = day(start + length);
        return { ask: `Abfahrt ${write(start)}, ${way} km mit ${speed} km/h: Stelle die Ankunft!`, start, end, how: `${way} : ${speed} = ${inHours(length)}, also ${lengthOf(length)}. ${write(start)} + ${lengthOf(length)} = ${write(end)}.` };
    }
    const length = lengthTo(random, level.longest), sign = random() < (level.back ?? 0) ? -1 : 1, end = day(start + sign * length);
    const [told, asked] = sign > 0 ? ['Abfahrt', 'Ankunft'] : ['Ankunft', 'Abfahrt'];
    return { ask: `${told} ${write(start)}, Fahrt ${lengthOf(length)}: Stelle die ${asked}!`, start, end, how: steps(start, length, sign, write) };
}

/** The same with the clock showing the time that is told, and `many` times to choose from. -> { ask, start, end, how, choices: [time] } */
export function journeyToRead(random, level, write, many) {
    const start = integer(random, EARLIEST / STEP, LATEST / STEP) * STEP, length = lengthTo(random, Math.min(level.longest, 3 * HOUR));
    const sign = random() < (level.back ?? 0) ? -1 : 1, end = day(start + sign * length);
    // what comes out when it is reckoned with a hundred minutes to the hour, the wrong way round, or an hour, half an hour or a little off
    const hundred = Math.floor(start / HOUR) * 100 + (start % HOUR) + sign * (Math.floor(length / HOUR) * 100 + (length % HOUR)), asDecimal = Math.floor(hundred / 100) * HOUR + Math.min(55, hundred % 100);
    const wrong = [...new Set([asDecimal, ...shuffled(random, [start - sign * length, ...[HOUR, HOUR / 2, 10, STEP].flatMap((off) => [end + off, end - off])])].map(day))].filter((time) => [end, start].every((told) => (time - told) % (DAY / 2) !== 0)); // never the time the clock itself shows
    // The two slips fall short of the right time, seen from the clock. With the first of them on offer every time, the time farthest on was the right one in four of five; so it is drawn how many fall short (both-sides.js).
    const short = (time) => sign * (((time - end + 1.5 * DAY) % DAY) - DAY / 2) < 0;
    const others = fromBothSides(wrong.filter(short), wrong.filter((time) => !short(time)), many - 1, integer(random, 0, many - 1));
    return {
        ask: sign > 0 ? `Wie spät ist es in ${lengthOf(length)}?` : `Wie spät war es vor ${lengthOf(length)}?`,
        start, end, how: steps(start, length, sign, write), choices: shuffled(random, [end, ...others]),
    };
}
