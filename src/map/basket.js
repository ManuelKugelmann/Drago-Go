// The berry basket shown on the map: a basket that fills up, with the number on its sign.
import { thingSvg } from '../base/things.js';
import { MAX_FOOD } from '../care/food.js';

const MOST = 8; // berries that lie in the basket when it is full

/** Pure: how many berries are drawn for count berries – none when empty, all of them when the basket is full. */
export function berriesDrawn(count) {
    const have = Math.max(0, Math.min(MAX_FOOD, Math.round(Number(count) || 0)));
    return have === 0 ? 0 : Math.max(1, Math.round((have / MAX_FOOD) * MOST));
}

export const basketPicture = (count) => thingSvg('basket', { food: berriesDrawn(count) });
