// The errand from beginning to end: the dragons are hungry, the child reckons what is missing and writes it on a list, they go to the market, and what was bought is eaten together.
// Stored under `errand`: { at: when it was written, rows } (list.js), until all of it is eaten. Nothing is lost by stopping halfway: the list waits.
import { ERRAND } from '../data/errand.js';
import { emit } from '../events.js';
import { playGame } from '../games/games.js';
import { earnStars } from '../garden/earn.js';
import { createKeeper } from '../home/keeper.js';
import { goToMarket } from '../station/trip.js';
import { closed } from '../storage/learned.js';
import { load, save, update } from '../storage/storage.js';
import { pick } from '../tasks/chance.js';
import { isFruity, missing, planOf } from './list.js';
import { eatersNow, stockNow, stored } from './needs.js';
import { eatTogether, writeList } from './pantry.js';

/** Rows of { good, eaters, each } are cooked and eaten together; fruit is a salad every other time, cut in the game. */
async function serveAll(rows, { friend, grade, friends }) {
    const keeper = await createKeeper({ load, update, earnStars, emit });
    const cut = friend && isFruity(rows) && pick(Math.random, [true, false]) ? async () => { const { ended, missing: gone } = await playGame('slice', { friend, grade, fruits: rows.map(({ good }) => good) }); return ended || gone === true; } : null;
    await eatTogether({ rows, cut, closed: closed(), line: pick(Math.random, ERRAND.eaten), onServed: (row) => { keeper.serve(row, Date.now()).catch((error) => console.warn(error)); }, friends, friend, grade, stock: await stockNow() });
}
/** All that is on the list was bought: those it was for eat, as far as they are here. */
async function meal(list, { here, ...table }) {
    const rows = list.rows.map((row) => ({ ...row, eaters: row.eaters.filter((id) => here.some((one) => one.id === id)) })).filter(({ eaters }) => eaters.length);
    await save('errand', null);
    emit('errand:done');
    if (rows.length) await serveAll(rows, table);
}

/** The pot in the kitchen: what is in the basket is cooked and eaten. friend: who cooks along. rows: of dinnerNow() (needs.js) */
export async function cookDinner({ friend, rows }) {
    const { grade, friends, here } = await eatersNow();
    await serveAll(rows, { grade, friends, friend: here.find(({ id }) => id === friend?.id) ?? here[0] });
}
/** To the market, with the list if there is one, and home again to eat. by: the way (data/ways.js, or 'train'). As openMarket(): { dealt } */
export async function toMarket({ friend, grade, by }) {
    const { dealt } = await goToMarket({ friend, grade, by, list: await stored() }), list = await stored();
    if (list && !missing(list)) await meal(list, { friend, ...(await eatersNow()), grade });
    return { dealt };
}

/** The list is written, or what was bought is eaten. friend: the dragon that asked for it. anyway: it is market day, they go also when nothing has to be bought.
 * -> { goes: they are off to the market and look for a way, says: what is said about it when they stay at home, or null } */
export async function goShopping({ friend = null, anyway = false } = {}) {
    const { grade, friends, here, eaters } = await eatersNow(), goes = here.find(({ id }) => id === friend?.id) ?? here[0] ?? null;
    let list = await stored();
    if (!list) {
        const stock = await stockNow(), plan = planOf(Math.random, { eaters, stock, grade, closed: closed() });
        if (!plan.length) return { goes: anyway, says: anyway ? null : ERRAND.enough };
        if (!await writeList({ plan, closed: closed(), friends, friend: goes, grade, stock })) return { goes: false, says: null };
        list = { at: Date.now(), rows: plan };
        await save('errand', list);
    }
    if (missing(list)) return { goes: true, says: null };
    await meal(list, { friend: goes, grade, friends, here });
    return { goes: false, says: null };
}
