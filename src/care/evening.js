// The evening on this device: how late it is now for a dragon and for the child, and the hint that it is time for bed, once when it is soon and
// once when it is late (rules in bedtime.js). Nothing is ever locked.
import { EARLY, EVENING } from '../data/evening.js';
import { load, save } from '../storage/storage.js';
import { childsEvening, eveningOf, hintDue, isEarly, sleepiness } from './bedtime.js';

const hour = () => { const now = new Date(); return now.getHours() + now.getMinutes() / 60; };

/** -> 'awake' | 'tired' | 'asleep' */
export const sleepinessNow = (grade, growth) => sleepiness(hour(), grade, growth);

/** What the hour means for the child: 'day' | 'soon' (the last half hour before bed) | 'late' */
export const childsEveningNow = (grade) => childsEvening(hour(), grade);

/** What is said about it just now. */
export const eveningWords = () => (isEarly(hour()) ? EARLY : EVENING);

/** -> 'soon' | 'late' when the child is to be told now, else null; it counts as told. */
export async function bedtimeHint(grade) {
    const how = childsEveningNow(grade), evening = eveningOf(Date.now(), new Date().getTimezoneOffset());
    if (how === 'day' || !hintDue(await load('bedtime', null), evening, how)) return null;
    await save('bedtime', { evening, how });
    return how;
}
