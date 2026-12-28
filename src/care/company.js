// Who could come along just now, from what is stored.
import { load } from '../storage/storage.js';
import { sleepinessNow } from './evening.js';
import { awayId } from './exploring.js';
import { growthOf } from './growth.js';

/** Who has gone to bed lies in its nest at home, and who is out exploring is not here either.
 *  -> { grade, friends, up: all that are not asleep, here: those of them that can come along }, each with its `growth` */
export async function company() {
    const [friends, book, grade, exploring] = await Promise.all([load('friends', []), load('growth', {}), load('grade', 1), awayId()]);
    const up = friends.map((friend) => ({ ...friend, growth: growthOf(book[friend.id]).growth })).filter(({ growth }) => sleepinessNow(grade, growth) !== 'asleep');
    return { grade, friends, up, here: up.filter(({ id }) => id !== exploring) };
}
