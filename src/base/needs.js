// What a dragon in the home shows over its head, so the child sees who needs what without tapping each one.
// Pure: a resident card (food and learning in percent, mood) in, what to show out.
import { LOW } from '../care/care.js';

/** -> { berry, slate, resting }: wants a berry, wants a task, rests until it got both. */
export function needSigns({ food, learning, mood }) {
    return {
        berry: mood === 'hungry' || food < LOW * 100,
        slate: mood === 'curious' || learning < LOW * 100,
        resting: mood === 'sick',
    };
}

/** A dragon that needed something a moment ago and is well now: time for a happy moment. */
export const isCured = (before, after) => before != null && (after === 'happy' ? before !== 'happy' : before === 'sick' && after !== 'sick');

/** Whether it says that something has to be bought: who needs something itself says that first, unless it is hungry and nothing it eats is in the basket. */
export const asksToShop = ({ mood }, eats) => mood === 'happy' || (mood === 'hungry' && !eats);

/** The first dragon that waits for a berry, or undefined. */
export const wantsBerry = (residents) => residents.find((resident) => needSigns(resident).berry);
