// "Uhrenturm", pure rules. A time is minutes since midnight (0..1439); the dial shows it modulo twelve hours.
// Either the child sets the hands to a time given in words or digits, or reads the clock and picks one of
// three times. Chance comes from the injected `random`.
import { CLOCK_BY_GRADE } from '../../data/curriculum.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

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

/**
 * The dial after the minute hand was pulled to `angle` (degrees clockwise from twelve), snapped to `step`
 * minutes. Pulling it past the twelve takes the hour along, forwards or backwards.
 */
export function withMinuteAt(dial, angle, step) {
    const before = dial % 60;
    const minute = (Math.round((((angle % 360) + 360) % 360) / 6 / step) * step) % 60;
    let hours = Math.floor(dial / 60);
    if (minute - before > 30) hours -= 1; // backwards over the twelve
    else if (before - minute > 30) hours += 1; // forwards over the twelve
    return dialOf(hours * 60 + minute);
}

/** The dial after the hour hand was pulled to `angle`: the hour changes, the minutes stay. */
export function withHourAt(dial, angle) {
    const minute = dial % 60;
    const hour = Math.round((((angle % 360) + 360) % 360) / 30 - minute / 60);
    return dialOf(hour * 60 + minute);
}

/** The dial moved by some minutes (the buttons beside the clock). */
export const moved = (dial, minutes) => dialOf(dial + minutes);

function choicesFor(random, time, step) {
    const dial = dialOf(time), afternoon = time >= HALF_DAY ? HALF_DAY : 0;
    const swapped = (Math.round((dial % 60) / 5) % 12) * 60 + (Math.floor(dial / 60) * 5) % 60; // hands mixed up
    const wrong = shuffled(random, [swapped, dial + 60, dial - 60, dial + step, dial - step, dial + 30, dial - 30])
        .map((each) => dialOf(each) + afternoon)
        .filter((each, index, all) => each !== time && all.indexOf(each) === index);
    // the mixed-up hands are the most typical mistake: it is among the choices whenever it is a different time
    const first = dialOf(swapped) + afternoon;
    const others = first !== time ? [first, ...wrong.filter((each) => each !== first)] : wrong;
    return shuffled(random, [time, ...others.slice(0, 2)]).map(inDigits);
}

/**
 * One round. -> [{ mode: 'set' | 'read', time, step, shown, answer, choices?, start? }]
 * set: `shown` is the time to set (words or digits), `start` the dial the clock stands at before.
 * read: the clock shows `time`, `choices` are three times in digits, `answer` is the right one.
 */
export function newRound({ grade, random }) {
    const level = levelOf(grade);
    const times = new Set();
    while (times.size < CLOCKS) {
        const dial = integer(random, 0, HALF_DAY / level.step - 1) * level.step;
        times.add(dial + (random() < level.afternoon ? HALF_DAY : 0));
    }
    return shuffled(random, [...times]).map((time, index) => {
        const mode = index % 2 === 0 ? 'set' : 'read';
        const answer = inDigits(time);
        if (mode === 'read') return { mode, time, step: level.step, shown: 'Wie spät ist es?', answer, choices: choicesFor(random, time, level.step) };
        // times after noon are given in digits, the others in words or digits
        const shown = time >= HALF_DAY || random() < 0.4 ? answer : inWords(time);
        const start = dialOf(dialOf(time) + pick(random, [3, 4, 5, 7, 8, 9]) * 60 + pick(random, [0, 30]));
        return { mode, time, step: level.step, shown, answer, start };
    });
}

/** Whether the hands stand right: a time after noon is right at the same place on the dial. */
export const isSet = (item, dial) => dialOf(item.time) === dialOf(dial);
export const isRead = (item, choice) => choice === item.answer;
export const isWon = (right) => right >= NEEDED;
