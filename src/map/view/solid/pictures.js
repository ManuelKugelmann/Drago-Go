// The sheet of plants for the 3D map: every plant in a cell of one picture, so all of them are drawn in one go.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { artPath } from '../../../art.js';
import { canvasOf, decorImage, treeImage } from '../../drawn.js';
import { AIR, CELLS, CELL_PX, FILES, SHEET_SIDE, padsOf } from '../../three/sheet-cells.js';
import { apple, blossoms, clumpOf, drawnPad, thicketOf } from './clumps.js';
import { boughsOf, drawnTier } from './tiers.js';

const TREE = { oak: 0, linden: 1, fir: 2, blossom: 3, spruce: 2, poplar: 1, apple: 0 };
const DECOR = { grass: 0, tall: 0, reeds: 0, fern: 0, signpost: 0, flowers: 1, clover: 1, poppies: 1, bells: 1 }; // everything else is a bush
/** What a cell with a pad of leaves shows: { of: which pad it is, add: what hangs on it }. */
const PAD = Object.fromEntries(Object.entries({ leaves: null, fruit: apple, petals: blossoms }).flatMap(([kind, add]) => padsOf(kind).map((name, of) => [name, { of, add }])));
/** What is drawn by code where the painted picture is missing. */
function drawn(name) {
    if (name === 'boughs' || name === 'tip') return drawnTier();
    if (name in PAD) return drawnPad(CELL_PX);
    const image = name in TREE ? treeImage(TREE[name]) : decorImage(DECOR[name] ?? 3), [canvas, ctx] = canvasOf(image.width, image.height);
    ctx.putImageData(image, 0, 0);
    return canvas;
}
/** What a cell shows is made from its pictures. */
const MADE = {
    ...Object.fromEntries(Object.entries(PAD).map(([name, { of, add }]) => [name, ([pad]) => clumpOf(pad, CELL_PX, of, add)])),
    ...Object.fromEntries(['bush', 'shrub', 'roses', 'berries'].map((name) => [name, ([bush]) => thicketOf(bush, CELL_PX)])),
    boughs: (tiers) => boughsOf(tiers, CELLS.boughs, CELL_PX), tip: (tiers) => boughsOf(tiers, CELLS.tip, CELL_PX)
};
/** -> the painted picture, or the one drawn by code */
const load = (file, name) => new Promise((done) => {
    const painted = new Image();
    painted.onload = () => done(painted);
    painted.onerror = () => done(drawn(name));
    painted.src = artPath(`sprites/${file}`);
});

/** onChange(): another plant is there. -> { texture, renew(): the graphics card has forgotten it } */
export function plantSheet(onChange) {
    const side = CELL_PX * SHEET_SIDE, [canvas, ctx] = canvasOf(side, side);
    const texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    let last = Promise.resolve(); // what is made here is made one after the other, with a pause for the map in between
    const inTurn = (make) => {
        const made = last.then(() => new Promise((next) => setTimeout(next))).then(make);
        last = made.catch(() => {});
        return made;
    };
    let missing = 0; // so many plants are still to come; with the last of them on the graphics card the page need not keep the sheet, too
    texture.onUpdate = () => { if (!missing) canvas.width = canvas.height = 1; };
    const paint = () => Object.entries(CELLS).forEach(([name, cell]) => {
        missing += 1;
        const x = (cell % SHEET_SIDE) * CELL_PX, y = Math.floor(cell / SHEET_SIDE) * CELL_PX;
        const pictures = Promise.all([FILES[name]].flat().map((file) => load(file, name)));
        pictures.then((sources) => (MADE[name] ? inTurn(() => MADE[name](sources)) : sources[0])).then((picture) => {
            const w = picture.width, h = picture.height;
            // a little air around every picture, or its neighbour shows at the rim from afar
            const scale = (CELL_PX - AIR.side * 2) / Math.max(w, h);
            ctx.drawImage(picture, x + (CELL_PX - w * scale) / 2, y + CELL_PX - AIR.foot - h * scale, w * scale, h * scale);
        }).catch((error) => console.warn(error)).then(() => {
            missing -= 1;
            texture.needsUpdate = true;
            onChange();
        });
    });
    paint();
    return {
        texture,
        renew() {
            texture.dispose();
            canvas.width = canvas.height = side;
            paint();
        }
    };
}
