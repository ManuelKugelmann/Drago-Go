// What the dragons need to eat just now, from what is stored: whether something has to be bought, and what can be cooked out of the basket.
import { careState, newRecord } from '../care/care.js';
import { company } from '../care/company.js';
import { START_FOOD } from '../care/food.js';
import { ERRAND } from '../data/errand.js';
import { load } from '../storage/storage.js';
import { whatIsOpen } from '../unlock/unlock.js';
import { dinnerOf, runsShort, validList } from './list.js';

/** The list that waits, or null. */
export const stored = async () => validList(await load('errand', null), Date.now());
export const stockNow = async () => { const [food, treats] = await Promise.all([load('food', START_FOOD), load('treats', {})]); return { food, treats }; };
/** Those who are at home and awake, and how full each of them is. */
export async function eatersNow() {
    const [{ here, ...home }, records] = await Promise.all([company(), load('care', {})]), now = Date.now();
    return { ...home, here, eaters: here.map((friend) => ({ id: friend.id, category: friend.category, food: careState(records[friend.id] ?? newRecord(friend), now).food })) };
}

/** Whether something has to be bought, or a list waits: 'list', 'short' or null; null as well while the child does not know the market yet. */
export async function needsShopping() {
    if (!(await whatIsOpen())('market')) return null;
    if (await stored()) return 'list';
    const [{ eaters }, stock] = await Promise.all([eatersNow(), stockNow()]);
    return runsShort(eaters, stock) ? 'short' : null;
}
/** What a dragon says when it would like to go shopping; null when there is no need. turn: which words */
export async function errandCall(turn = 0) {
    const words = { list: ERRAND.waits, short: ERRAND.asks }[await needsShopping()];
    return words ? words[turn % words.length] : null;
}
/** What can be cooked just now out of the basket: rows, none if nobody would eat or nothing is there. */
export async function dinnerNow() {
    const [{ eaters }, stock] = await Promise.all([eatersNow(), stockNow()]);
    return dinnerOf({ eaters, stock });
}
