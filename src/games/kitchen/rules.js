// "Drachenküche", pure rules: two meals. For each the child buys, measures twice and sets the time to cook; every order is put together
// from coins, scoops or hourglasses and then settled: it counts when the amount is right the first time. Chance comes from the injected `random`.
import { KITCHEN_BY_GRADE, MEALS, ORDER_TOPICS } from '../../data/kitchen.js';
import { weighted } from '../../tasks/chance.js';
import { reachOf } from '../../tasks/reach.js';
import { inSmall, newOrder } from './orders.js';
import { createFresh } from '../fresh.js';

export const STEPS = ['buy', 'measure', 'measure', 'cook']; // of a meal
export const PER_MEAL = STEPS.length;
export const ORDERS = 2 * PER_MEAL; // in a round
export const NEEDED = 6; // of them right at the first try to win
export const FULL = 8; // scoops the pot holds

/** The kinds of order a grade meets at a step, with their weights. closed: topics the class has not had yet (src/storage/learned.js). */
export function ordersFor(step, grade, closed = []) {
    const number = Math.round(Number(grade)) || 1, at = Math.max(0, KITCHEN_BY_GRADE.findLastIndex(({ from }) => from <= number));
    const open = (row) => Object.fromEntries(Object.entries(row[step]).filter(([kind]) => !closed.includes(ORDER_TOPICS[kind])));
    for (let row = at; row > 0; row--) {
        const orders = open(KITCHEN_BY_GRADE[row]);
        if (Object.keys(orders).length) return orders;
    }
    return KITCHEN_BY_GRADE[0][step];
}

/** One round. -> { meals: [name], orders: [order] }, every order with its step; no two orders ask for the same. */
export function newRound({ grade, random, fresh = createFresh(), closed = [] }) {
    const orders = [];
    let tries = 0;
    while (orders.length < ORDERS) {
        const at = orders.length, step = STEPS[at % PER_MEAL], order = { ...newOrder(random, weighted(random, ordersFor(step, grade, closed)), reachOf(grade, closed)), step };
        const alike = orders.some((one, index) => one.ask === order.ask || (one.unit === order.unit && one.target === order.target) || (index >= at - PER_MEAL && one.food === order.food && step === 'measure'));
        if (!alike && !(tries++ < 60 && fresh.seen.includes(order.ask))) orders.push(order);
    }
    fresh.saw(orders.map((order) => order.ask));
    return { meals: fresh.take(random, MEALS, ORDERS / PER_MEAL), orders };
}

export const sumOf = (scoops) => scoops.reduce((sum, scoop) => sum + scoop, 0);

/** What is in the pot, against the order. -> { right, off: how much too much (or, below zero, too little) } */
export function stir(order, pot) {
    const off = sumOf(pot) - order.target;
    return { right: off === 0, off };
}

/** What an order comes to, '= 750 ml'; null where there was nothing to work out. */
export const worked = ({ unit, target, plain, kind }) => (plain || kind === 'twelfths' ? null : `= ${inSmall(unit, target)}`);

export const isWon = (right) => right >= NEEDED;
