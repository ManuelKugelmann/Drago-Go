// When dragons go to bed. Pure: the hour of the day comes in (19.5 is half past seven in the evening). How late it gets depends on the child, by its
// grade, and on the dragon: the little ones are tired first, the old ones last, but all of them wake with the sun.
// The hours leave a child nine to eleven hours of sleep before a morning of school, eight for the oldest.

import { isAdult } from '../tasks/school.js';

/** Bedtime of a child in grade 1..13. */
const CHILD = [19.5, 19.5, 20, 20, 20.5, 20.5, 21, 21, 21.5, 21.5, 22, 22, 22.5];
const ADULTS = 23;
const WAKES = 6.5, EARLY = 4; // from then on it is no longer the night before but early in the morning
const LITTLE = 1.25; // so many hours before the child a hatchling falls asleep
const OLD = 0.5; // so long after the child the oldest one is still up
const YAWNS = 0.75; // so long before it falls asleep it yawns

const within = (value, from, to) => Math.min(to, Math.max(from, value));
export const childsBedtime = (grade) => isAdult() ? ADULTS : CHILD[within(Math.round(Number(grade)) || 1, 1, CHILD.length) - 1];

/** growth: 0 (hatchling) .. 1 (fully grown). */
export function bedtimeOf(grade, growth) {
    const old = within(Number(growth) || 0, 0, 1);
    return childsBedtime(grade) - LITTLE + (LITTLE + OLD) * old;
}

const howLate = (hour, bed, before) => (hour < WAKES || hour >= bed ? 'asleep' : hour >= bed - before ? 'tired' : 'awake');


/** What the hour means for the child: 'day', 'soon' (the last half hour before bed) or 'late'. */
export const childsEvening = (hour, grade) => ({ awake: 'day', tired: 'soon', asleep: 'late' })[howLate(hour, childsBedtime(grade), 0.5)];

/** 'awake' | 'tired' (up for a story and nothing else) | 'asleep'. When it is soon time for bed for the child nobody is wide awake any more, however old. */
export function sleepiness(hour, grade, growth) {
    const own = howLate(hour, bedtimeOf(grade, growth), YAWNS);
    return own === 'awake' && childsEvening(hour, grade) !== 'day' ? 'tired' : own;
}

/** Is the child up before its dragons? */
export const isEarly = (hour) => hour >= EARLY && hour < WAKES;

/** How awake it is: 1 when it wakes up, 0 when it falls asleep. */
export const energyAt = (hour, grade, growth) => (hour < WAKES ? 0 : within((bedtimeOf(grade, growth) - hour) / (bedtimeOf(grade, growth) - WAKES), 0, 1));

/** The evening an hour belongs to, counted in days: after midnight it is still the evening before. now: ms, offset: minutes as Date.getTimezoneOffset() gives them. */
export const eveningOf = (now, offset = 0) => Math.floor((now - offset * 60_000 - WAKES * 3_600_000) / 86_400_000);

/** Is it time to say it? told: { evening, how } of the last time, or nothing. It is said once when it is soon and once when it is late. */
export const hintDue = (told, evening, how) => how !== 'day' && !(told?.evening === evening && (told.how === how || told.how === 'late'));
