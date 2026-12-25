// The worker that paints what lies on the ground, the walls and the roofs of the 3D map (skins/): brush dabs that follow the thing
// they show – blades in a meadow, leaves on a forest floor, stones, tiles, windows. Middle grey leaves the colour of the
// vertex as it is, lighter and darker, warmer and colder paint shifts it. Told { pictures: surface -> address }
// it takes those that load instead of painting them. It sends one after the other as { surface, pixels } to skins.js, and null at the end; the
// alpha tells where glass is, or of the strips what is cut out.
import { canvasOf } from '../../drawn.js';
import { SURFACE } from '../../three/surfaces.js';
import { bled, hems, nothing } from './skins/borders.js';
import { SIZE, board } from './skins/brush.js';
import { church } from './skins/church.js';
import { earth, field, grass, gravel, paving, rock, water, wood } from './skins/ground.js';
import { lodge } from './skins/lodge.js';
import { brick, masonry } from './skins/masonry.js';
import { wall } from './skins/plaster.js';
import { lid, tiles } from './skins/roofs.js';
import { shingles } from './skins/shingles.js';
import { sky } from './skins/sky.js';
import { swabs } from './skins/swabs.js';
import { timber } from './skins/timber.js';

/** What is seen first is painted first. */
const PAINTERS = { grass, swabs, sky, wall, tiles, paving, terrace: paving, border: hems, shingles, edging: nothing, timber, brick, lodge, masonry, church, wood, gravel, earth, water, field, lid, rock };
/** Of these the alpha is kept. */
const CUT_OUT = [hems, nothing];
const GLAZED = [wall, timber, brick, lodge, masonry, church];

let halves = false;
/** A painting of SIZE px half as wide and high: each point the mean of four. */
function halved(pixels) {
    const px = SIZE / 2, small = new Uint8Array(px * px * 4);
    for (let y = 0; y < px; y++) for (let x = 0; x < px * 4; x++) {
        const at = y * 2 * SIZE * 4 + (x >> 2) * 8 + (x & 3);
        small[y * px * 4 + x] = (pixels[at] + pixels[at + 4] + pixels[at + SIZE * 4] + pixels[at + SIZE * 4 + 4] + 2) >> 2;
    }
    return small;
}

/** ctx: a finished painting. glass: where panes are, white on black, or null; 'own': the alpha of the painting is kept. */
function send(name, ctx, glass) {
    const own = glass === 'own', painted = ctx.getImageData(0, 0, SIZE, SIZE).data, from = own ? bled(painted) : painted, panes = own ? null : glass?.getImageData(0, 0, SIZE, SIZE).data, pixels = new Uint8Array(from.length), row = SIZE * 4;
    // a picture starts at its top, a texture at its foot
    for (let y = 0; y < SIZE; y++) pixels.set(from.subarray(y * row, (y + 1) * row), (SIZE - 1 - y) * row);
    if (!own) for (let i = 3; i < pixels.length; i += 4) pixels[i] = panes ? panes[((SIZE - 1 - Math.floor(i / row)) * row) + (i % row) - 3] : 0;
    const sent = halves ? halved(pixels) : pixels;
    postMessage({ surface: SURFACE[name], pixels: sent }, [sent.buffer]);
}

/** -> the picture with this address, or null */
async function load(address) {
    try {
        const answer = await fetch(address);
        return answer.ok ? await createImageBitmap(await answer.blob()) : null;
    } catch {
        return null;
    }
}

onmessage = async ({ data: { pictures, half } }) => {
    halves = half;
    const loading = Object.fromEntries(Object.entries(pictures).map(([name, address]) => [name, load(address)]));
    for (const [name, paint] of Object.entries(PAINTERS)) {
        const picture = await loading[name], kept = CUT_OUT.includes(paint) ? 'own' : null;
        if (picture) {
            const [, ctx] = canvasOf(SIZE, SIZE);
            ctx.drawImage(picture, 0, 0, SIZE, SIZE);
            picture.close();
            send(name, ctx, kept);
            continue;
        }
        if (kept) { send(name, paint(), kept); continue; }
        const paper = board(97 + SURFACE[name] * 13), [, glass] = canvasOf(SIZE, SIZE);
        glass.fillRect(0, 0, SIZE, SIZE);
        paint(paper, glass);
        send(name, paper.ctx, GLAZED.includes(paint) ? glass : null);
    }
    postMessage(null);
};
