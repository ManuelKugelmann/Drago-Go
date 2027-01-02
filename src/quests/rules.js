// Daily goals, pure: which goals a day gets, how events count towards them, and the count of full days.
// The caller passes `now` (ms timestamp) and what is possible today. Stored under the key `quests`:
//     { version, day, goals: [{ id, count, done }], full: all of today's goals done?, fullDays,
//       first: true only on the very first day, when the goals are the fixed first-day set }
// Nothing here ever takes anything away: a missed day only brings new goals.

export const VERSION = 1;
const DAY = 24 * 60 * 60 * 1000;
/** The day the goals are of. */
export const dayOf = (now) => Math.floor(now / DAY);

/**
 * Who sits at the fire on the evening hill. home: [{ friend, ... }], lateOf(friend) -> 'awake' | 'tired' | 'asleep'. Who is up comes first and does the
 * talking; while all of them sleep that is one on a visit (`visit`), and a place less is left for the sleepers.
 */
export function atTheFire(home, lateOf, most) {
    const all = home.map((one) => ({ ...one, late: lateOf(one.friend) })), up = all.filter(({ late }) => late !== 'asleep'), visit = !up.length;
    return { visit, here: [...up, ...all.filter(({ late }) => late === 'asleep')].slice(0, visit ? most - 1 : most) };
}

/** A round of goals as it stands on a day: every day it goes on by `step`; what there was the day before comes last. */
function roundOf(goals, day, step, before) {
    const from = goals.length ? (day * step) % goals.length : 0, turned = [...goals.slice(from), ...goals.slice(0, from)];
    return [...turned.filter(({ id }) => !before.includes(id)), ...turned.filter(({ id }) => before.includes(id))];
}

/**
 * The goals for one day: only ones that can be reached (`possible`: { [need]: whether }, the needs of data/quests.js),
 * never two that count the same event, and one go-outside goal at most while others are left.
 * Two rounds: `chores` pieces of work about the house come first, then something else. before: ids of the day before, which are not asked for again while there is anything else.
 */
export function drawGoals(pool, day, possible, perDay, chores = 2, before = []) {
    const can = (goal) => !goal.first && goal.needs.every((need) => possible[need]);
    // the round goes on through all of them, also those that cannot be done today: then it does not jump when one of them can be done again
    const [work, others] = [true, false].map((chore) => roundOf(pool.filter((goal) => !goal.first && Boolean(goal.chore) === chore), day, chore ? chores : perDay - chores, before).filter(can));
    const drawn = [];
    const take = (list, upTo, mayOutside) => {
        for (const goal of list) {
            if (drawn.length >= upTo) return;
            if (drawn.some((one) => one.event === goal.event) || (goal.outside && !mayOutside && drawn.some((one) => one.outside))) continue;
            drawn.push(goal);
        }
    };
    take(work, chores, false);
    take(others, perDay, false);
    take(work, perDay, false);
    take(others, perDay, true); // not enough others: more than one outside goal is better than too few goals
    return drawn.map((goal) => goal.id);
}

const wholeNumber = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);

const isSound = (stored, pool) => stored?.version === VERSION && Array.isArray(stored.goals) && stored.goals.every((goal) => pool.some(({ id }) => id === goal?.id));
/** Whether the stored goals are those of this day: nothing has to be drawn then. */
export const isDrawn = (stored, now, pool) => isSound(stored, pool) && stored.day === dayOf(now);

/**
 * The stored state as it counts on the day of `now`: on a new day (or from a broken save) new goals are drawn.
 * `firstDay` (goal ids in order) is what a child with nothing stored and no dragon yet gets instead of a draw.
 */
export function today(stored, now, possible, pool, perDay, firstDay = null, chores = 2) {
    const day = dayOf(now);
    const known = new Set(pool.map((goal) => goal.id));
    const fullDays = stored?.version === VERSION ? wholeNumber(stored.fullDays) : 0; // also where a goal of that day is not in the game any more: the stars stay
    if (isDrawn(stored, now, pool)) {
        return { version: VERSION, day, goals: stored.goals.map((goal) => ({ id: goal.id, count: wholeNumber(goal.count), done: goal.done === true })), full: stored.full === true, fullDays, ...(stored.first === true ? { first: true } : {}) };
    }
    if (stored == null && !possible.friend && firstDay?.length > 0 && firstDay.every((id) => known.has(id))) {
        return { version: VERSION, day, goals: firstDay.map((id) => ({ id, count: 0, done: false })), full: false, fullDays: 0, first: true };
    }
    return { version: VERSION, day, goals: drawGoals(pool, day, possible, perDay, chores, stored?.version === VERSION && stored.day !== day && Array.isArray(stored.goals) ? stored.goals.map((goal) => goal?.id) : []).map((id) => ({ id, count: 0, done: false })), full: false, fullDays };
}

/**
 * Counts one event. -> { state, finished: ids of the goals this event completed, full: did it complete the day? }
 * A goal is marked done in the same step that finishes it, so it can be rewarded exactly once.
 */
export function count(state, event, data, pool) {
    const finished = [];
    const goals = state.goals.map((goal) => {
        const rule = pool.find((one) => one.id === goal.id);
        if (goal.done || rule.event !== event) return goal;
        if (rule.only && Object.entries(rule.only).some(([field, value]) => data?.[field] !== value)) return goal;
        const gain = rule.sum ? wholeNumber(data?.[rule.sum]) : 1;
        if (gain === 0) return goal;
        const total = Math.min(rule.target, goal.count + gain);
        if (total >= rule.target) finished.push(goal.id);
        return { ...goal, count: total, done: total >= rule.target };
    });
    if (goals.every((goal, index) => goal === state.goals[index])) return { state, finished, full: false };
    const full = !state.full && goals.length > 0 && goals.every((goal) => goal.done);
    return { state: { ...state, goals, full: state.full || full, fullDays: state.fullDays + (full ? 1 : 0) }, finished, full };
}

/** What hangs at the camp: [{ id, text, picture, page, at, go, count, target, done }]. */
export function board(state, pool) {
    return state.goals.map((goal) => {
        const { text, picture, page, at, go, target } = pool.find((one) => one.id === goal.id);
        return { id: goal.id, text, picture, page, at, go, count: goal.count, target, done: goal.done };
    });
}

/** More little lights than this cannot be told apart below a lantern. */
const MOST_LIGHTS = 10;
/** The way to a goal as little lights on a string: one for each step, for metres one for each hundred. A goal of one step has none. -> { many, lit } */
export function lightsOf({ count, target, done }) {
    if (target <= 1) return { many: 0, lit: 0 };
    const many = target <= MOST_LIGHTS ? target : Math.min(MOST_LIGHTS, Math.ceil(target / 100));
    return { many, lit: done ? many : Math.min(many - 1, Math.floor((count / target) * many)) };
}
/** How bright a lantern is, 0 (dark) to 1 (its goal is reached): a goal that is only begun glows, but clearly less. */
export const glowOf = ({ count, target, done }) => (done ? 1 : Math.min(0.55, 0.55 * (count / target)));

/** How much of a goal's picture has its colours: a goal that is not reached yet always leaves a piece to be coloured. */
export const colourOf = ({ count, target, done }) => (done ? 1 : Math.min(0.88, count / target));

/** Where the stars stand for the days with all goals, as shares of the sky: the same place every evening, spread evenly, never more than the sky holds. -> [{ x, y, size }] */
export function starsAt(days, most = 40) {
    const GOLDEN = 0.618034;
    return Array.from({ length: Math.min(most, days) }, (_, n) => ({ x: 0.04 + 0.92 * ((0.31 + n * GOLDEN) % 1), y: 0.06 + 0.88 * ((0.5 + n * GOLDEN * GOLDEN * 1.9) % 1), size: 0.6 + 0.4 * ((n * 7) % 5) / 4 }));
}
