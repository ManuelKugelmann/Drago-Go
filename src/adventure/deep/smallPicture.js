// The small things of a level (small.js) in one picture, side by side: painted where the picture has loaded, drawn in code otherwise.
import { ellipse } from '../look.js';
import { canvasOf } from './pictures.js';

const CELL = 128, CELLS = 4; // the sides are powers of two, so the picture gets smaller copies for far away (scene3d/stage.js)
const PAD = 6; // see-through around each: in the smaller copies neighbours do not run into each other
const FOOT = 0.16; // of its height: so far up its foot runs out into the ground

// What stands there without a painted picture, in a box w x h with its foot on the lower edge. -> wide / tall
const DRAWN = {
    tuft(ctx, w, h, look) {
        ctx.strokeStyle = look.tuft;
        ctx.lineCap = 'round';
        ctx.lineWidth = w * 0.07;
        for (const [foot, lean, tall] of [[0.3, -0.26, 0.7], [0.4, -0.1, 0.95], [0.5, 0.02, 0.8], [0.6, 0.14, 1], [0.7, 0.26, 0.65]]) {
            ctx.beginPath();
            ctx.moveTo(foot * w, h);
            ctx.quadraticCurveTo((foot + lean * 0.3) * w, h * (1 - tall * 0.6), (foot + lean) * w, h * (1 - tall * 0.92));
            ctx.stroke();
        }
        return 1.1;
    },
    flowers(ctx, w, h, look) {
        DRAWN.tuft(ctx, w, h, look);
        const colors = look.flowers?.length ? look.flowers : ['#ffffff'];
        [[0.22, 0.42], [0.5, 0.2], [0.78, 0.4], [0.62, 0.55]].forEach(([x, y], n) => ellipse(ctx, x * w, y * h, w * 0.07, w * 0.07, colors[n % colors.length]));
        return 1.3;
    },
    pebble(ctx, w, h, look) {
        ellipse(ctx, w / 2, h * 0.62, w * 0.46, h * 0.38, look.speck);
        ellipse(ctx, w * 0.44, h * 0.5, w * 0.28, h * 0.2, 'rgb(255 255 255 / 0.22)');
        return 1.25;
    },
};

/**
 * kinds: [{ name, drawn, toGround, dark, ground: the colour it stands on }] (data/adventureArt.js), at most four; art: Map name -> picture.
 * -> { picture, cells: for each kind [u0, v0, u1, v1], shapes: for each kind wide / tall }
 */
export function smallPicture(kinds, look, art) {
    const shapes = [], side = CELL - 2 * PAD, high = CELL - PAD;
    const picture = canvasOf(CELL * CELLS, CELL, (ctx) => {
        kinds.slice(0, CELLS).forEach((kind, n) => {
            const image = art.get(kind.name), left = n * CELL + PAD;
            ctx.save();
            ctx.beginPath();
            ctx.rect(n * CELL, 0, CELL, CELL);
            ctx.clip();
            if (image) {
                ctx.drawImage(image, left, PAD, side, high);
                shapes.push(image.width / image.height);
            } else {
                ctx.translate(left, PAD);
                shapes.push(DRAWN[kind.drawn](ctx, side, high, look));
                ctx.translate(-left, -PAD);
            }
            // a little of the ground's colour over it, and its foot runs out into the ground
            ctx.globalCompositeOperation = 'source-atop';
            ctx.globalAlpha = kind.toGround ?? 0;
            ctx.fillStyle = kind.ground;
            ctx.fillRect(n * CELL, 0, CELL, CELL);
            ctx.globalAlpha = kind.dark ?? 0;
            ctx.fillStyle = '#10180f';
            ctx.fillRect(n * CELL, 0, CELL, CELL);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'destination-out';
            const out = ctx.createLinearGradient(0, CELL * (1 - FOOT), 0, CELL);
            out.addColorStop(0, 'rgb(0 0 0 / 0)');
            out.addColorStop(1, 'rgb(0 0 0 / 1)');
            ctx.fillStyle = out;
            ctx.fillRect(n * CELL, CELL * (1 - FOOT), CELL, CELL * FOOT);
            ctx.restore();
        });
    });
    const cells = kinds.map((kind, n) => [(n * CELL + PAD) / (CELL * CELLS), PAD / CELL, ((n + 1) * CELL - PAD) / (CELL * CELLS), 1 - 0.5 / CELL]);
    return { picture, cells, shapes };
}
