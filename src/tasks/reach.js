// How far class 1 reckons just now, for sums that are not drawn by the task engine: on the market, at the scales, at what is built in a valley. Pure.
const RANGE = 'math:range', OVER_TEN = 'math:overTen'; // of topics.js

/** closed: topics the class has not had yet (storage/learned.js). -> { most: the largest number, apart: whether nothing goes over the ten yet }; every later class has had both */
export function reachOf(grade, closed = []) {
    const first = !(Number(grade) > 1);
    return { most: first ? (closed.includes(RANGE) ? 10 : 20) : Infinity, apart: first && closed.includes(OVER_TEN) };
}

/** Whether class 1 goes from one number to the other already, there or back: 13 + 4 stays on its side of the ten, 8 + 5 does not. */
export function within({ most, apart }, one, other) {
    const [low, high] = one < other ? [one, other] : [other, one];
    return high <= most && !(apart && low < 10 && high > 10);
}
