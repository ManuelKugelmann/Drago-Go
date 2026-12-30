// "Uhrenturm", pure rules. A time is minutes since midnight (0..1439); the dial shows it modulo twelve hours.
// Either the child sets the hands to a time given in words or digits, or reads the clock and picks one of
// three times. Chance comes from the injected `random`.
import { CLOCK_BY_GRADE } from '../../data/curriculum.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { chapterOf as inYear } from '../../tasks/chapters.js';
import { howMany } from '../how-many.js';
import { journeyToRead, journeyToSet } from './journeys.js';

export const CLOCKS = 8; // clocks in a round
export const NEEDED = 6; // right ones to win
const HALF_DAY = 720, DAY = 1440;

const levelOf = (grade) => CLOCK_BY_GRADE.findLast((level) => level.from <= (Math.round(Number(grade)) || 1)) ?? CLOCK_BY_GRADE[0];

/** Where the hands stand for a time: minutes on the dial, 0..719. */
export const dialOf = (time) => ((time % HALF_DAY) + HALF_DAY) % HALF_DAY;

/** The time in digits, as a station clock shows it: "7:05 Uhr", "15:30 Uhr". */
export function inDigits(time) {
    const minutes = ((time % DAY) + DAY) % DAY;
    return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')} Uhr`;
}

/** The same on a dial without day and night: the hour after midnight is written 12, never 0 ("12:30 Uhr"). */
export const inDialDigits = (time) => inDigits(time < 60 ? time + HALF_DAY : time);

/** The time as people say it, on the twelve-hour dial: "halb 4", "Viertel vor 8", "5 nach halb 3". Steps of five minutes. */
export function inWords(time) {
    const dial = dialOf(time), minute = dial % 60;
    const hour = Math.floor(dial / 60) || 12, next = (hour % 12) + 1;
    if (minute === 0) return `${hour} Uhr`;
    if (minute === 15) return `Viertel nach ${hour}`;
    if (minute === 30) return `halb ${next}`;
    if (minute === 45) return `Viertel vor ${next}`;
    if (minute < 25) return `${minute} nach ${hour}`;
    if (minute === 25) return `5 vor halb ${next}`;
    if (minute === 35) return `5 nach halb ${next}`;
    return `${60 - minute} vor ${next}`;
}

/** Degrees of both hands, clockwise from twelve. The hour hand creeps on with the minutes. */
export const handAngles = (dial) => ({ minute: (dial % 60) * 6, hour: (dial / HALF_DAY) * 360 });

const turn = (angle) => ((angle % 360) + 360) % 360;
const gap = (a, b) => Math.abs(((a - b + 540) % 360) - 180); // degrees between two directions
const SAME = 20; // hands closer together than this are told apart by where they were touched
const HOUR_REACH = 0.55; // ... nearer to the middle than this share of the radius it is the short hour hand

/** Which hand a touch takes: the one it points at; where both point the same way, the short one near the middle. */
export function handAt(dial, angle, reach) {
    const hands = handAngles(dial);
    const toHour = gap(angle, hands.hour), toMinute = gap(angle, hands.minute);
    if (Math.abs(toHour - toMinute) < SAME) return reach < HOUR_REACH ? 'hour' : 'minute';
    return toHour < toMinute ? 'hour' : 'minute';
}

/** The dial after the minute hand was put at `angle` with one touch, snapped to `step` minutes. The hour stays. */
export function withMinuteAt(dial, angle, step) {
    return dialOf(Math.floor(dial / 60) * 60 + (Math.round(turn(angle) / 6 / step) * step) % 60);
}

/**
 * Pulling the minute hand round: `minutes` is the unsnapped time on the dial, `from` and `to` are where the
 * finger was and is (degrees). The hand follows the shorter way, so going round over the twelve takes the hour
 * along, forwards and backwards. -> the new unsnapped minutes, 0..720.
 */
export function pulled(minutes, from, to) {
    const moved = ((turn(to) - turn(from) + 540) % 360) - 180;
    return (((minutes + moved / 6) % HALF_DAY) + HALF_DAY) % HALF_DAY;
}

/** The dial for unsnapped minutes, in steps of `step`. */
export const snapped = (minutes, step) => dialOf(Math.round(minutes / step) * step);

/** The dial after the hour hand was pulled to `angle`: the hour changes, the minutes stay. */
export function withHourAt(dial, angle) {
    const minute = dial % 60;
    const hour = Math.round((((angle % 360) + 360) % 360) / 30 - minute / 60);
    return dialOf(hour * 60 + minute);
}

/** The angle to turn a hand to so that it takes the shorter way from `from` to the direction `to` (it may pass 360 or 0). */
export function shortTurn(from, to) {
    const way = turn(to - from);
    return from + (way > 180 ? way - 360 : way); // half a turn goes clockwise, as a clock does
}

/** The dial moved by some minutes (the buttons beside the clock). */
export const moved = (dial, minutes) => dialOf(dial + minutes);

// One to four wrong times next to the right one: the typical mistakes (hands mixed up, an hour off, a step off),
// kept to times the grade knows, so none stands out as odd.
function choicesFor(random, time, step, write, many) {
    const dial = dialOf(time), afternoon = time >= HALF_DAY ? HALF_DAY : 0;
    const swapped = (Math.round((dial % 60) / 5) % 12) * 60 + (Math.floor(dial / 60) * 5) % 60;
    const fits = (each) => each % step === 0 && each + afternoon !== time;
    const others = [...new Set([swapped, ...shuffled(random, [dial + 60, dial - 60, dial + step, dial - step, dial + 30, dial - 30, dial + 120])].map(dialOf).filter(fits))];
    return shuffled(random, [time, ...others.slice(0, many - 1).map((each) => each + afternoon)]).map(write);
}

/** Where the hands stand before a time is set: some hours away from it. */
const elsewhere = (random, time) => dialOf(dialOf(time) + pick(random, [3, 4, 5, 7, 8, 9]) * 60 + pick(random, [0, 30]));

function reckoned(random, level, mode, write, many) {
    if (mode === 'read') {
        const { ask, start, end, how, choices } = journeyToRead(random, level, write, many);
        return { mode, time: start, step: level.step, shown: ask, ask, how, end, answer: write(end), choices: choices.map(write) };
    }
    const { ask, start, end, how } = journeyToSet(random, level, write);
    return { mode, time: end, step: level.step, shown: ask, ask, how, answer: write(end), start: level.back ? elsewhere(random, end) : dialOf(start) }; // the clock stands at the time that is told, later it is no help
}

const CLOCK = 'math:clock', SPANS = 'math:timeSpans';
/** Of the exercise book: a clock set or read counts for the clock, one whose time is reckoned first (from when to when) for spans of time; in a class that has
 *  left the clock behind, its clocks count for the spans of time, too. -> the chapter, or null where the class has neither */
export const chapterOf = (item, grade) => [item.how ? SPANS : CLOCK, SPANS].find((id) => inYear(id, grade)) ?? null;

/**
 * One round. -> [{ mode: 'set' | 'read', time, step, shown, answer, choices?, start? }]
 * set: `shown` is the time to set (words or digits), `start` the dial the clock stands at before.
 * `answer` is the time in digits. "0:05" is only written in grades that meet the 24-hour day, and not for a time
 * asked for in words ("5 nach 12").
 * read: the clock shows `time`, `choices` are two to five times in digits, `answer` is the right one.
 * From grade 5 on some, later all, are reckoned (journeys.js): then `ask` is the whole question, `how` the way to the answer, and with `read` `end` is the time that is asked for.
 */
export function newRound({ grade, random }) {
    const level = levelOf(grade);
    const write = level.afternoon > 0 ? inDigits : inDialDigits;
    const times = new Set(), many = howMany(random, CLOCKS / 2);
    while (times.size < CLOCKS) {
        const dial = integer(random, 0, HALF_DAY / level.step - 1) * level.step;
        times.add(dial + (random() < level.afternoon ? HALF_DAY : 0));
    }
    return shuffled(random, [...times]).map((time, index) => {
        const mode = index % 2 === 0 ? 'set' : 'read';
        if (index % 4 < (level.reckoned ?? 0) * 4) return reckoned(random, level, mode, write, many[index >> 1]);
        const answer = write(time);
        if (mode === 'read') return { mode, time, step: level.step, shown: 'Wie spät ist es?', answer, choices: choicesFor(random, time, level.step, write, many[index >> 1]) };
        // times after noon are given in digits, the others in words or digits
        const digits = time >= HALF_DAY || random() < 0.4;
        return { mode, time, step: level.step, shown: digits ? answer : inWords(time), answer: digits ? answer : inDialDigits(time), start: elsewhere(random, time) };
    });
}

/** Whether the hands stand right: a time after noon is right at the same place on the dial. */
export const isSet = (item, dial) => dialOf(item.time) === dialOf(dial);
export const isRead = (item, choice) => choice === item.answer;
export const isWon = (right) => right >= NEEDED;

export const GOAL_LINE = `Schaffst du ${NEEDED} von ${CLOCKS}?`;
export const lostLine = (right, name) => `${right} von ${CLOCKS} Uhren richtig. ${name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`;

/** What an hour of the 24-hour day is called on the dial: "15 Uhr ist 3 Uhr am Nachmittag." Empty where it is the same number. */
export function dayHourLine(time) {
    const hour = Math.floor(time / 60);
    if (hour >= 1 && hour <= 12) return '';
    const part = hour === 0 || hour >= 22 ? 'in der Nacht' : hour >= 18 ? 'am Abend' : 'am Nachmittag';
    return `${hour} Uhr ist ${hour % 12 || 12} Uhr ${part}.`;
}

/** After a wrong setting: what the child's hands showed, written the way the time was asked for. */
export function setMissLine(item, dial) {
    if (item.how) return item.how;
    const digits = item.shown === item.answer;
    const write = item.answer.startsWith('0:') ? inDigits : inDialDigits;
    const had = digits ? write(dialOf(dial) + (item.time >= HALF_DAY ? HALF_DAY : 0)) : inWords(dial);
    const hour = digits && !item.answer.startsWith('12:') ? dayHourLine(item.time) : '';
    return `Das war ${had}. So sieht ${item.shown} aus.${hour && ` ${hour}`}`;
}

export const readMissLine = (item, choice) => item.how ?? `Du hast ${choice} getippt. Es ist ${item.answer}.`;

/** What the dragon says about a miss, the longest wording first (say() in the shell takes the first that is readable); the last leaves out what clock and slip show. */
export const wordingsOf = (line) => [...new Set([`Fast! ${line}`, line, line.replace(/ So sieht .+? aus\./, '')])];
