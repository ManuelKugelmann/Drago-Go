// The way to the farm from anywhere: who comes along, and whether something is ripe there.
import { ripeNow, validFarm } from '../care/crops.js';
import { company } from '../care/company.js';
import { START_FOOD } from '../care/food.js';
import { load } from '../storage/storage.js';
import { whatIsOpen } from '../unlock/unlock.js';
import { openFarm } from './farm.js';

/** Opens the farm; the first dragon that is up comes along. Resolves when the child goes back. */
export async function visitFarm() {
    const { grade, here: [friend = null] } = await company();
    return openFarm({ friend, grade });
}

/** Whether there is something to harvest that still fits into the basket, for a child that knows the way there. */
export async function somethingRipe() {
    const now = Date.now(), [farm, food, treats] = await Promise.all([load('farm', null), load('food', START_FOOD), load('treats', {})]), open = await whatIsOpen();
    return open('garden') && ripeNow(validFarm(farm, now), now, { food, treats });
}
