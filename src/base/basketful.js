// Where the berries lie in the basket: every single one has its place, so one sees how many there are. Pure.
import { MAX_FOOD } from '../care/food.js';

const ROWS = [6, 6, 5, 3], APART = 9.4, LOWEST = 43, HIGHER = 7.6; // so many beside each other from below, how far apart and how much higher the next ones lie, in units of the basket's box

const PLACES = ROWS.flatMap((many, row) => Array.from({ length: many }, (_, i) => {
    const from = row % 2 ? many - 1 - i : i; // to and fro, or a basket that is half full would lean
    return [(from - (many - 1) / 2) * APART + (row % 2 ? 2 : -2), LOWEST + row * HIGHER + ((i * 7) % 3)];
}));

/** -> [[x, how high]] of so many berries, those behind first. */
export const berriesIn = (count) => PLACES.slice(0, Math.max(0, Math.min(MAX_FOOD, Math.round(Number(count) || 0)))).sort((a, b) => b[1] - a[1]);
