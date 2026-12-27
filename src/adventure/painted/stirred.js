// Shows how the scenery of a painted place answers (stir.js): small pictures of src/ambient/ that stand in the place itself, a little before what
// is painted there, so they stay on it while the eye moves.
import { picturesOf } from '../../ambient/deep.js';
import { STIR, lastsFor, stirAt } from './stir.js';

// A picture of stir.js that is one of src/ambient/kinds.js under another name: a leaf that is seen before dark wood, a sparkle with four rays, a mote of
// light; as: all in one colour, a body and no light (a grain of sand: pale before rock, darker before pale sand).
const LOOKS = { leaf: { kind: 'leaf', tint: '#a9bf5e' }, glint: { kind: 'star' }, mote: { kind: 'spark', tint: '#fff2cf' }, grain: { kind: 'flake', as: '#f0d9a8', onBright: '#b58444' } };
const SHADE = '#7b9cc9'; // what shines adds nothing to snow or pale sand: there it is drawn in the blue of a shadow instead

// The same picture all in one colour.
function inColour(picture, colour) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = picture.width;
    canvas.height = picture.height;
    ctx.drawImage(picture, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return canvas;
}

/** stage: scene3d/stage.js. -> { begin(name, way, at, square, bright), draw(now) -> is something still moving? } */
export function createStirs(stage) {
    const pictures = new Map(), running = new Map(); // name -> { way, at, square, bright, began, seed }
    function pictureOf(picture, bright) {
        const key = `${picture}${bright ? ' on bright' : ''}`;
        if (!pictures.has(key)) {
            const look = LOOKS[picture] ?? { kind: picture }, { shines, cells } = picturesOf(look), colour = (bright && look.onBright) || look.as || (bright && shines ? SHADE : null);
            pictures.set(key, colour ? { shines: false, cells: cells.map((cell) => inColour(cell, colour)) } : { shines, cells });
        }
        return pictures.get(key);
    }
    const keyOf = (name, n) => `stir ${name} ${n}`;
    const take = (name, from = 0) => { for (let n = from; n < STIR.most; n++) stage.remove(keyOf(name, n)); };
    return {
        /**
         * name: one of each name moves at a time; way: of stir.js; at: the point of the place where it happens; square: how large a square is there, in
         * the place's units; bright: the painting is bright there.
         */
        begin(name, way, at, square, bright = false) { running.set(name, { way, at, square, bright, began: null, seed: Math.floor(Math.random() * 1000) }); },
        draw(now) {
            for (const [name, one] of running) {
                one.began ??= now;
                const seconds = (now - one.began) / 1000, small = seconds < lastsFor(one.way) ? stirAt(one.way, seconds, one.seed) : null;
                if (!small) { running.delete(name); take(name); continue; }
                small.forEach(({ picture, cell, right, up, size, show }, n) => {
                    const { shines, cells } = pictureOf(picture, one.bright), wide = size * one.square * (shines ? 1 : Math.min(1, show * 1.2)); // what does not shine comes and goes by its size
                    stage.sheet(keyOf(name, n), { at: [one.at[0] + right * one.square, one.at[1] + up * one.square - wide / 2, one.at[2]], width: wide, height: wide, picture: cells[cell], shared: true, glow: shines ? 1 : 0, haze: [0, 0, 0, shines ? 1 - show : 0] });
                });
                take(name, small.length);
            }
            return running.size > 0;
        },
    };
}
