// "Drachenküche", pure rules: two meals of three things each. Every order is put together from scoops and then stirred in;
// it counts when the amount is right the first time it is stirred. Chance comes from the injected `random`.
import { KITCHEN_BY_GRADE, MEALS, ORDER_TOPICS } from '../../data/kitchen.js';
import { shuffled, weighted } from '../../tasks/chance.js';
import { inSmall, newOrder } from './orders.js';

export const PER_MEAL = 3;
export const ORDERS = 6; // in a round
export const NEEDED = 4; // of them right at the first stir to win
export const FULL = 8; // scoops the pot holds

/** The kinds of order a grade meets, with their weights. closed: topics the class has not had yet (src/storage/learned.js). */
export function ordersFor(grade, closed = []) {
    const number = Math.round(Number(grade)) || 1, at = Math.max(0, KITCHEN_BY_GRADE.findLastIndex(({ from }) => from <= number));
    const open = (row) => Object.fromEntries(Object.entries(row.orders).filter(([kind]) => !closed.includes(ORDER_TOPICS[kind])));
    for (let row = at; row > 0; row--) {
        const orders = open(KITCHEN_BY_GRADE[row]);
        if (Object.keys(orders).length) return orders;
    }
    return KITCHEN_BY_GRADE[0].orders;
}

/** One round. -> { meals: [name], orders: [order] }; no two orders ask for the same. */
export function newRound({ grade, random, closed = [] }) {
    const kinds = ordersFor(grade, closed), orders = [];
    while (orders.length < ORDERS) {
        const order = newOrder(random, weighted(random, kinds));
        const alike = orders.some((one) => one.ask === order.ask || (one.unit === order.unit && one.target === order.target) || (orders.indexOf(one) >= orders.length - PER_MEAL && one.food === order.food));
        if (!alike) orders.push(order);
    }
    return { meals: shuffled(random, MEALS).slice(0, ORDERS / PER_MEAL), orders };
}

export const sumOf = (scoops) => scoops.reduce((sum, scoop) => sum + scoop, 0);

/** What is in the pot, against the order. -> { right, off: how much too much (or, below zero, too little) } */
export function stir(order, pot) {
    const off = sumOf(pot) - order.target;
    return { right: off === 0, off };
}

/** What an order comes to, in one line: '¾ l = 750 ml'; null where there was nothing to work out. */
export function worked({ ask, unit, target, plain, kind }) {
    if (plain || kind === 'twelfths') return null;
    const inUnit = inSmall(unit, target);
    return kind === 'guests' || kind === 'mix' ? `Das sind ${inUnit}.` : `${ask} = ${inUnit}`;
}

export const isWon = (right) => right >= NEEDED;
