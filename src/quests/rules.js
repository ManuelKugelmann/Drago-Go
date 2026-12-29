// Daily goals, pure: which goals a day gets, how events count towards them, and the count of full days.
// The caller passes `now` (ms timestamp) and what is possible today. Stored under the key `quests`:
//     { version, day, goals: [{ id, count, done }], full: all of today's goals done?, fullDays,
//       first: true only on the very first day, when the goals are the fixed first-day set }
// Nothing here ever takes anything away: a missed day only brings new goals.

export const VERSION = 1;
const DAY = 24 * 60 * 60 * 1000;
/** The day the goals are of. */
export const dayOf = (now) => Math.floor(now / DAY);

// A steady pseudo-random 0..1 sequence for one day.
function chanceOf(seed) {
    let a = (seed * 2654435761) >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function shuffled(list, chance) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(chance() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

/**
 * The goals for one day: only ones that can be reached (`possible`: { [need]: whether }, the needs of data/quests.js),
 * never two that count the same event, and one go-outside goal at most while others are left.
 * One that is `daily` is always among them, in first place, and then a `chore`.
 */
export function drawGoals(pool, day, possible, perDay) {
    const open = shuffled(pool.filter((goal) => !goal.first && goal.needs.every((need) => possible[need])), chanceOf(day));
    const drawn = ['daily', 'chore'].flatMap((kind) => open.filter((goal) => goal[kind]).slice(0, 1)).slice(0, perDay);
    const take = (allowOutside) => {
        for (const goal of open) {
            if (drawn.length >= perDay) return;
            if (drawn.includes(goal) || drawn.some((one) => one.event === goal.event)) continue;
            if (goal.outside && !allowOutside(drawn)) continue;
            drawn.push(goal);
        }
    };
    take((have) => !have.some((one) => one.outside));
    take(() => true); // not enough others: more than one outside goal is better than too few goals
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
export function today(stored, now, possible, pool, perDay, firstDay = null) {
    const day = dayOf(now);
    const known = new Set(pool.map((goal) => goal.id));
    const fullDays = isSound(stored, pool) ? wholeNumber(stored.fullDays) : 0;
    if (isDrawn(stored, now, pool)) {
        return { version: VERSION, day, goals: stored.goals.map((goal) => ({ id: goal.id, count: wholeNumber(goal.count), done: goal.done === true })), full: stored.full === true, fullDays, ...(stored.first === true ? { first: true } : {}) };
    }
    if (stored == null && !possible.friend && firstDay?.length > 0 && firstDay.every((id) => known.has(id))) {
        return { version: VERSION, day, goals: firstDay.map((id) => ({ id, count: 0, done: false })), full: false, fullDays: 0, first: true };
    }
    return { version: VERSION, day, goals: drawGoals(pool, day, possible, perDay).map((id) => ({ id, count: 0, done: false })), full: false, fullDays };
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

/** What hangs at the camp: [{ id, text, picture, page, at, count, target, done }]. */
export function board(state, pool) {
    return state.goals.map((goal) => {
        const { text, picture, page, at, target } = pool.find((one) => one.id === goal.id);
        return { id: goal.id, text, picture, page, at, count: goal.count, target, done: goal.done };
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
