// Who goes over with a dragon that walks: up to two others of the child's dragons. None that sleeps or is away exploring.
import { sleepinessNow } from '../../care/evening.js';
import { awayId } from '../../care/exploring.js';
import { growthOf } from '../../care/growth.js';
import { load } from '../../storage/storage.js';
import { walkersFor } from './rules.js';

export const SMALLER = 0.74; // how large they are drawn beside it: they are company, not the one the round is about

/** The dragons that walk behind `friend` in a round on foot, each with its `growth`; none where the child has no other that is up. */
export async function companyOf(friend, turn = 0) {
    const [friends, book, grade, away] = await Promise.all([load('friends', []), load('growth', {}), load('grade', 1), awayId().catch(() => null)]);
    const up = friends.map((each) => ({ ...each, growth: growthOf(book[each.id]).growth })).filter(({ id, growth }) => id !== away && sleepinessNow(grade, growth) !== 'asleep');
    return walkersFor(up, friend, turn);
}
