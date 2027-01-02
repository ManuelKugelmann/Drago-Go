// ?land: the Drachenland at once, with a dragon and enough in the purse to build, for who tries it without a saved game (for developing). &grade=2: the sums of that class. Nothing of it is stored.
import { MATERIALS } from '../care/materials.js';
import { SPECIES } from '../data/dragons.js';
import { openLand } from '../land/land.js';
import { load, pretend, save } from '../storage/storage.js';

const ENOUGH = 40;

export async function openLandNow() {
    pretend();
    await save('materials', Object.fromEntries(MATERIALS.map((kind) => [kind, ENOUGH])));
    const { id: species, name, category, subject } = SPECIES[0], grade = Number(new URLSearchParams(location.search).get('grade')) || await load('grade', 3);
    await openLand({ friend: { id: 'land', species, name, category, subject, seed: 20261222, growth: 0.5 }, grade });
    location.search = ''; // no garden lies behind it to come back to
}
