// Finds the egg and warms it, whatever screen the child is on: right answers lead to it, a won Funkenfluss brings embers, a won Steinschatz brings crystals.
import { gather } from '../care/materials.js';
import { answered, isDue, lay, warmed } from '../care/egg.js';
import { EGG } from '../data/egg.js';
import { emit, on } from '../events.js';
import { load, update } from '../storage/storage.js';

let last = Promise.resolve();
/** Resolves when all that has happened is stored. */
export const caughtUp = () => last;
/** One after the other. */
const then = (step) => { last = last.then(step).catch((error) => console.warn(error)); };

on('task:solved', () => then(async () => {
    const egg = await update('egg', null, answered), friends = await load('friends', []);
    if (!isDue(egg, friends.length)) return;
    await update('egg', null, (stored) => lay(stored, Math.floor(Math.random() * 2 ** 32), friends.map(({ species }) => species), Date.now()));
    emit('egg:found');
}));
on('game:won', ({ game }) => then(async () => {
    if (game === 'ember') await update('egg', null, (stored) => warmed(stored, EGG.game, Date.now()));
    if (game === 'dig') await update('materials', null, (purse) => gather(purse, { crystal: EGG.dig }));
}));
