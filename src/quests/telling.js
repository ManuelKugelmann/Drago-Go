// What the child's dragons say about the goals of the day, pure: they ask for one now and then, and tell when one has come nearer or is reached.
// goals: as the keeper stores them, [{ id, count, done }]; pool: QUESTS, words: GOAL_WORDS of data/quests.js.

const ruleOf = (pool, id) => pool.find((one) => one.id === id);

/** A dragon asks for a goal that is still open. turn: 0, 1, 2 … how often they have asked: every time another one, and now and then where the lanterns hang. -> words, or null when all are reached */
export function wishFor(goals, turn, pool, words) {
    const open = goals.filter((goal) => !goal.done && !ruleOf(pool, goal.id).first);
    if (!open.length) return null;
    const step = turn % (open.length + 1);
    if (step === open.length) return words.where;
    const { id, count } = open[step], { wish, part, target } = ruleOf(pool, id);
    return part && count > 0 ? part(count, target) : wish;
}

/** A goal that is still open as a short call, another one every turn. -> words, or null when all are reached */
export function callFor(goals, turn, pool, words) {
    const open = goals.filter((goal) => !goal.done);
    if (!open.length) return null;
    const { id, count } = open[turn % open.length], { aim, unit, target } = ruleOf(pool, id);
    return unit && count > 0 ? words.onWay(count, target, unit) : words.call(aim);
}

/** What there is to tell after something was counted. before, after: the goals; berries: what a goal of tasks gives. -> words, or null */
export function newsOf({ before, after, full }, pool, words, berries) {
    if (full) return words.full;
    const moved = after.filter((goal, i) => goal.count !== before[i]?.count), done = moved.find((goal) => goal.done);
    if (done) return words.done(ruleOf(pool, done.id).event === 'task:solved' ? berries : 0);
    for (const goal of moved) {
        const { part, tells = [], target } = ruleOf(pool, goal.id), was = before.find((one) => one.id === goal.id)?.count ?? 0;
        if (part && tells.some((at) => was < at && goal.count >= at)) return part(goal.count, target);
    }
    return null;
}
