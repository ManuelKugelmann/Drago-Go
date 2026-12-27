// The parts of a dragon's body, each painted by a program of its own (BODY in shade.js). Pure.
import { EYEBALL } from './eyeballs.js';

/** In the order they are drawn: what lies behind is there first, so soft edges lie on it. */
export const PORTIONS = ['inner', 'skin', 'worn', 'winged'];
const INSIDE = 1.5, CARD = -0.5, OWN = 0.5, DRAWN = 19; // as `rough`, `tone` and `uv` tell it: behind its lips or an eyeball; a card; a colour of its own; drawn by numbers (GRAIN in wing-shade.js)

/** index: corners of the net, rough, tones, uvs: of its points -> { index: the same triangles part by part, portions: { part: [from, how many corners] }, those it has } */
export function portioned(index, rough, tones, uvs) {
    const partOf = (i) => (rough[i] > INSIDE || rough[i] === EYEBALL ? 'inner' : rough[i] > CARD && tones[i * 4 + 3] <= OWN ? 'skin' : uvs[i * 2 + 1] > DRAWN ? 'winged' : 'worn');
    const all = Object.fromEntries(PORTIONS.map((part) => [part, []])), portions = {}, sorted = new index.constructor(index.length);
    for (let k = 0; k < index.length; k += 3) all[partOf(index[k])].push(index[k], index[k + 1], index[k + 2]);
    let from = 0;
    for (const part of PORTIONS) if (all[part].length) { sorted.set(all[part], from); portions[part] = [from, all[part].length]; from += all[part].length; }
    return { index: sorted, portions };
}
