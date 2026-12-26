// The way to the farm from anywhere: who comes along, and whether something is ripe there.
import { ripeNow, validFarm } from '../care/crops.js';
import { sleepinessNow } from '../care/evening.js';
import { awayId } from '../care/exploring.js';
import { START_FOOD } from '../care/food.js';
import { growthOf } from '../care/growth.js';
import { load } from '../storage/storage.js';
import { openFarm } from './farm.js';

/** Who has gone to bed lies in its nest at home, and who is out exploring is not here either.
 *  -> { grade, friends, up: all that are not asleep, here: those of them that can come along }, each with its `growth` */
export async function company() {
    const [friends, book, grade, exploring] = await Promise.all([load('friends', []), load('growth', {}), load('grade', 1), awayId()]);
    const up = friends.map((friend) => ({ ...friend, growth: growthOf(book[friend.id]).growth })).filter(({ growth }) => sleepinessNow(grade, growth) !== 'asleep');
    return { grade, friends, up, here: up.filter(({ id }) => id !== exploring) };
}

/** Opens the farm; the first dragon that is up comes along. Resolves when the child goes back. */
export async function visitFarm() {
    const { grade, here: [friend = null] } = await company();
    return openFarm({ friend, grade });
}

/** Whether there is something to harvest that still fits into the basket. */
export async function somethingRipe() {
    const now = Date.now(), [farm, food, treats] = await Promise.all([load('farm', null), load('food', START_FOOD), load('treats', {})]);
    return ripeNow(validFarm(farm, now), now, { food, treats });
}
