// What lies in the basket and where: every single berry has its place, so one sees how many there are. Pure.
import { MAX_FOOD } from '../care/food.js';
import { FOODS } from '../data/foods.js';

const ROWS = [6, 6, 5, 3], APART = 9.4, LOWEST = 43, HIGHER = 7.6; // so many beside each other from below, how far apart and how much higher the next ones lie, in units of the basket's box

const PLACES = ROWS.flatMap((many, row) => Array.from({ length: many }, (_, i) => {
    const from = row % 2 ? many - 1 - i : i; // to and fro, or a basket that is half full would lean
    return [(from - (many - 1) / 2) * APART + (row % 2 ? 2 : -2), LOWEST + row * HIGHER + ((i * 7) % 3)];
}));

/** -> [[x, how high]] of so many berries, those behind first. */
export const berriesIn = (count) => PLACES.slice(0, Math.max(0, Math.min(MAX_FOOD, Math.round(Number(count) || 0)))).sort((a, b) => b[1] - a[1]);

const BY_RIM = [[2, 28], [-19, 30], [20, 30]], TREAT = 20; // where else something leans, before the berries; the first one lies in front
/** All that is seen between the painted back of the basket and its front (public/art/things/), from behind: [[picture, how wide, x, how high its foot]]. treats: ids of data/foods.js, the first one lies in front. */
export const lyingIn = (berries, treats = []) => [
    ...berriesIn(berries).map(([x, y]) => ['berry', 15, x, y - 12]),
    ...treats.slice(0, BY_RIM.length).map((id, i) => [`food-${id}`, FOODS[id]?.wide ?? TREAT, ...BY_RIM[i]]).reverse(),
];
