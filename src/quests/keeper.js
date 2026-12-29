// Keeps the daily goals up to date: listens to what the child does, counts it, and hands out the rewards.
// No DOM. Everything from outside is handed in, so it can be tested:
//     { load, update } as in storage/store.js, { on, emit } as in events.js, earnStars, now(),
//     possible() -> Promise<{ [need of data/quests.js]: whether }>, pool, perDay, chores: how many of them are work about the house, addFood,
//     firstDay (goal ids of the very first day, see rules.js today)
import { board, count, isDrawn, today } from './rules.js';

export const QUEST_EVENTS = ['friend:new', 'run:done', 'lesson:done', 'game:won', 'dragon:fed', 'berries:picked', 'island:done', 'walk:stretch', 'secret:found', 'market:dealt', 'meal:cooked', 'farm:water', 'farm:harvest', 'clear:away'];

export function createQuestKeeper({ load, update, on, emit, earnStars, now, possible, pool, perDay, chores, startFood, addFood, firstDay = null }) {
    /** What is possible is only asked when goals are drawn: that looks at everything that is stored. */
    const drawing = async () => (isDrawn(await load('quests', null), now(), pool) ? {} : possible());
    const roll = async () => {
        const can = await drawing();
        return update('quests', null, (stored) => today(stored, now(), can, pool, perDay, firstDay, chores));
    };

    async function counted(event, data) {
        const can = await drawing();
        let result = null, changed = false, before = null;
        await update('quests', null, (stored) => {
            before = today(stored, now(), can, pool, perDay, firstDay, chores);
            result = count(before, event, data, pool);
            changed = result.state !== before;
            return result.state;
        });
        // the goals are stored as done before anything is paid: nothing can be paid twice
        for (const id of result.finished) {
            const stars = await earnStars('quest');
            const paid = pool.find((goal) => goal.id === id).berries ?? 0;
            if (paid) await update('food', startFood, (have) => addFood(have, paid));
            emit('quest:done', { id, stars, berries: paid });
        }
        if (changed) emit('quests:changed', { before: before.goals, after: result.state.goals, full: result.full });
    }

    return {
        /** Starts listening. Call once when the app starts. -> a function that stops it. */
        start() {
            roll().catch((error) => console.warn(error));
            const stops = QUEST_EVENTS.map((event) => on(event, (data) => counted(event, data).catch((error) => console.warn(error))));
            return () => stops.forEach((stop) => stop());
        },
        /** Today's goals for the board: { goals: [{ id, text, count, target, done }], full, fullDays, first (the very first day?) }. */
        async view() {
            const state = await roll();
            return { goals: board(state, pool), full: state.full, fullDays: state.fullDays, first: state.first === true };
        },
    };
}
