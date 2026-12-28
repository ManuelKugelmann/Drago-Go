// The errand from beginning to end: the dragons are hungry, the child reckons what is missing and writes it on a list, they go to the market, and what was bought is eaten together.
// Stored under `errand`: { at: when it was written, rows } (list.js), until all of it is eaten. Nothing is lost by stopping halfway: the list waits.
import { careState, newRecord } from '../care/care.js';
import { START_FOOD } from '../care/food.js';
import { ERRAND } from '../data/errand.js';
import { emit } from '../events.js';
import { company } from '../farm/visit.js';
import { earnStars } from '../garden/earn.js';
import { createKeeper } from '../home/keeper.js';
import { goToMarket } from '../station/trip.js';
import { closed } from '../storage/learned.js';
import { load, save, update } from '../storage/storage.js';
import { pick } from '../tasks/chance.js';
import { missing, planOf, runsShort, validList } from './list.js';
import { eatTogether, writeList } from './pantry.js';

const stored = async () => validList(await load('errand', null), Date.now());
const stockNow = async () => { const [food, treats] = await Promise.all([load('food', START_FOOD), load('treats', {})]); return { food, treats }; };
/** Those who are at home and awake, and how full each of them is. */
async function eatersNow() {
    const [{ here, ...home }, records] = await Promise.all([company(), load('care', {})]), now = Date.now();
    return { ...home, here, eaters: here.map((friend) => ({ id: friend.id, category: friend.category, food: careState(records[friend.id] ?? newRecord(friend), now).food })) };
}

/** What a dragon says when it would like to go shopping; null when there is no need. turn: which words */
export async function errandCall(turn = 0) {
    const list = await stored();
    if (list) return ERRAND.waits[turn % ERRAND.waits.length];
    const [{ eaters }, stock] = await Promise.all([eatersNow(), stockNow()]);
    return runsShort(eaters, stock) ? ERRAND.asks[turn % ERRAND.asks.length] : null;
}

/** All that is on the list was bought: those it was for eat, as far as they are here. */
async function meal(list, { friend, grade, friends, here }) {
    const rows = list.rows.map((row) => ({ ...row, eaters: row.eaters.filter((id) => here.some((one) => one.id === id)) })).filter(({ eaters }) => eaters.length), keeper = await createKeeper({ load, update, earnStars, emit });
    await save('errand', null);
    if (rows.length) await eatTogether({ rows, closed: closed(), line: pick(Math.random, ERRAND.eaten), onServed: (row) => { keeper.serve(row, Date.now()).catch((error) => console.warn(error)); }, friends, friend, grade, stock: await stockNow() });
}

/** To the market, with the list if there is one, and home again to eat. As openMarket(): { dealt } */
export async function toMarket({ friend, grade, onFoot = false }) {
    const { dealt } = await goToMarket({ friend, grade, onFoot, list: await stored() }), list = await stored();
    if (list && !missing(list)) await meal(list, { friend, ...(await eatersNow()), grade });
    return { dealt };
}

/** friend: the dragon that asked for it. -> what is said about it when nothing had to be bought, else null */
export async function goShopping({ friend = null } = {}) {
    const { grade, friends, here, eaters } = await eatersNow(), goes = here.find(({ id }) => id === friend?.id) ?? here[0] ?? null;
    let list = await stored();
    if (!list) {
        const stock = await stockNow(), plan = planOf(Math.random, { eaters, stock, grade, closed: closed() });
        if (!plan.length) return ERRAND.enough;
        if (!await writeList({ plan, closed: closed(), friends, friend: goes, grade, stock })) return null;
        list = { at: Date.now(), rows: plan };
        await save('errand', list);
    }
    if (missing(list)) await toMarket({ friend: goes, grade }); else await meal(list, { friend: goes, grade, friends, here });
    return null;
}
