// Shows how the scenery of a painted place answers (stir.js): small pictures of src/ambient/ that stand in the place itself, a little before what
// is painted there, so they stay on it while the eye moves.
import { picturesOf } from '../../ambient/deep.js';
import { STIR, lastsFor, stirAt } from './stir.js';

// a picture of stir.js that is one of src/ambient/kinds.js under another name: sand, a leaf that is seen before dark wood, a sparkle with four rays
const LOOKS = { sand: { kind: 'dust', tint: '#e9cf9c' }, leaf: { kind: 'leaf', tint: '#a9bf5e' }, glint: { kind: 'star' } };

/** stage: scene3d/stage.js. -> { begin(name, way, at, square), draw(now) -> is something still moving?, clear() } */
export function createStirs(stage) {
    const pictures = new Map(), running = new Map(); // name -> { way, at, square, began, seed }
    const pictureOf = (picture) => {
        if (!pictures.has(picture)) pictures.set(picture, picturesOf(LOOKS[picture] ?? { kind: picture }));
        return pictures.get(picture);
    };
    const keyOf = (name, n) => `stir ${name} ${n}`;
    const take = (name, from = 0) => { for (let n = from; n < STIR.most; n++) stage.remove(keyOf(name, n)); };
    return {
        /** name: one of each name moves at a time; at: the point of the place where it happens; square: how large a square is there, in the place's units. */
        begin(name, way, at, square) { running.set(name, { way, at, square, began: null, seed: Math.floor(Math.random() * 1000) }); },
        draw(now) {
            for (const [name, one] of running) {
                one.began ??= now;
                const seconds = (now - one.began) / 1000, small = seconds < lastsFor(one.way) ? stirAt(one.way, seconds, one.seed) : null;
                if (!small) { running.delete(name); take(name); continue; }
                small.forEach(({ picture, cell, right, up, size, show }, n) => {
                    const { shines, cells } = pictureOf(picture), wide = size * one.square * (shines ? 1 : Math.min(1, show * 1.2)); // what does not shine comes and goes by its size
                    stage.sheet(keyOf(name, n), { at: [one.at[0] + right * one.square, one.at[1] + up * one.square - wide / 2, one.at[2]], width: wide, height: wide, picture: cells[cell], shared: true, glow: shines ? 1 : 0, haze: [0, 0, 0, shines ? 1 - show : 0] });
                });
                take(name, small.length);
            }
            return running.size > 0;
        },
        clear() { for (const name of running.keys()) take(name); running.clear(); },
    };
}
