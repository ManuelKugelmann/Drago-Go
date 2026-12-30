// What the child knows of the game, on this device (order.js).
import { load, update } from '../storage/storage.js';
import { createOrder } from './order.js';

const asked = new URLSearchParams(location.search);
export const { beginOrder, knownNow, keepShown, whatIsOpen } = createOrder({ load, update }, {
    anew: asked.has('order'), // ?order, for a look at it with any save
    all: ['test', 'games', 'dragons', 'questions', 'kit', 'form', 'tempo'].some((name) => asked.has(name)), // the pages for developing
});
