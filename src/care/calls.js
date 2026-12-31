// Which dragons call out for something, and for what: one thing each, the most urgent one. Pure.
import { CALLS } from '../data/calls.js';
import { careState, LOW, newRecord } from './care.js';

const URGENT = ['food', 'learning', 'energy', 'play', 'explore'];

/** state: { food, learning, play, explore: 0..1 }, late: 'awake' | 'tired' | 'asleep' (bedtime.js) -> what it would like now, or null: it is content or asleep */
export function wantOf({ food, learning, play, explore }, late = 'awake') {
    if (late !== 'awake') return late === 'tired' ? 'energy' : null; // in the evening it wants nothing but a story
    if (Math.min(food, learning) < LOW) return food <= learning ? 'food' : 'learning';
    if (Math.min(play, explore) < LOW) return play <= explore ? 'play' : 'explore';
    return null;
}

/** wants: [{ id, want }] -> those who want something, the most urgent first */
export const inOrder = (wants) => wants.filter(({ want }) => want).sort((a, b) => URGENT.indexOf(a.want) - URGENT.indexOf(b.want));

/** friends, their care records, lateOf(friend) -> 'awake' | 'tired' | 'asleep' -> [{ id, name, want }] as inOrder() */
export const callsOf = (friends, records, now, lateOf = () => 'awake') => inOrder((friends ?? [])
    .map((friend) => ({ id: friend.id, name: friend.name, want: wantOf(careState(records?.[friend.id] ?? newRecord(friend), now), lateOf(friend)) })));

/** What it calls the turn-th time. */
export const callText = (want, turn) => CALLS[want][turn % CALLS[want].length];

/** The calls with one more after each of them, so that every second call is this one: what concerns them all. */
export const between = (calls, one) => (calls.length ? calls.flatMap((call) => [call, one]) : [one]);

/** What concerns them all is called by somebody who is there: out of the cavern it is about when one of them is up in it, else out of that of another one. homes: the caverns of all who are up */
export const spokenFrom = (cavern, homes) => [...(homes.includes(cavern) ? [cavern] : []), ...homes];
