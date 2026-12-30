// The sheet of plants for the 3D map: every plant in a cell of one picture, so all of them are drawn in one go.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { artPath } from '../../../art.js';
import { canvasOf, decorImage, treeImage } from '../../drawn.js';
import { TIERS } from '../../three/conifers.js';
import { AIR, CELLS, CELL_PX, FILES, SHEET_SIDE } from '../../three/sheet-cells.js';
import { apples, cardOf, drawnBlossoms, drawnPad, drawnTips, drawnTrunk } from './clumps.js';
import { drawnTier } from './tiers.js';
import { drawnBare, drawnTwigs } from './twigs.js';

const TREE = { oak: 0, linden: 1, fir: 2, blossom: 3, spruce: 2, poplar: 1, apple: 0 };
const DECOR = { grass: 0, tall: 0, reeds: 0, fern: 0, signpost: 0, flowers: 1, clover: 1, poppies: 1, bells: 1 }; // everything else is a bush
const kindOf = (name) => name.split('-')[0], numberOf = (name) => Number(name.split('-')[1] ?? 1) - 1;
/** What is drawn by code where the painted picture is missing. */
function drawn(file, name) {
    const tier = TIERS.find((one) => one.cell === CELLS[name]);
    if (tier) return drawnTier(tier.cut);
    if (file === 'tree-petals') return drawnBlossoms(CELL_PX);
    if (name === 'trunk') return drawnTrunk(CELL_PX);
    if (name === 'needles') return drawnTips(CELL_PX);
    if (['leaves', 'sprigs', 'fruit', 'petals'].includes(kindOf(name))) return drawnPad(CELL_PX);
    const image = name in TREE ? treeImage(TREE[name]) : decorImage(DECOR[name] ?? 3), [canvas, ctx] = canvasOf(image.width, image.height);
    ctx.putImageData(image, 0, 0);
    return canvas;
}
/** While the trees are bare: a broad tree and the masses of its crown show twigs instead of leaves (twigs.js); the rest of the sheet stays. */
const BARE = ['oak', 'linden', 'blossom', 'poplar', 'apple'], dropsLeaves = (name) => BARE.includes(name) || ['leaves', 'sprigs'].includes(kindOf(name));
const withoutLeaves = (name) => (BARE.includes(name) ? drawnBare(CELL_PX, BARE.indexOf(name), name === 'poplar') : drawnTwigs(CELL_PX, CELLS[name] - CELLS.leaves));
/** pictures: what belongs into the cell -> what it shows */
function made(name, pictures) {
    if (kindOf(name) === 'fruit') return cardOf(pictures, CELL_PX, numberOf(name), apples);
    if (kindOf(name) === 'petals') return cardOf(pictures, CELL_PX);
    return pictures[0];
}
/** -> the painted picture, or the one drawn by code */
const load = (file, name) => new Promise((done) => {
    const painted = new Image();
    painted.onload = () => done(painted);
    painted.onerror = () => done(drawn(file, name));
    painted.src = artPath(`sprites/${file}`);
});

/** onChange(): another plant is there. bare: the trees have no leaves now. -> { texture, renew(): the graphics card has forgotten it, undress(bare): from now on they have none, or have them again } */
export function plantSheet(onChange, bare = false) {
    const side = CELL_PX * SHEET_SIDE, [canvas, ctx] = canvasOf(side, side);
    const texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    let last = Promise.resolve(); // what is made here is made one after the other, with a pause for the map in between
    const inTurn = (make) => {
        const done = last.then(() => new Promise((next) => setTimeout(next))).then(make);
        last = done.catch(() => {});
        return done;
    };
    let missing = 0; // so many plants are still to come; with the last of them on the graphics card the page need not keep the sheet, too
    texture.onUpdate = () => { if (!missing) canvas.width = canvas.height = 1; };
    let turn = 0; // what was begun before the sheet was made anew is not laid into it any more
    const paint = (mine = ++turn) => Object.entries(CELLS).forEach(([name, cell]) => {
        missing += 1;
        const x = (cell % SHEET_SIDE) * CELL_PX, y = Math.floor(cell / SHEET_SIDE) * CELL_PX;
        const pictures = bare && dropsLeaves(name) ? inTurn(() => withoutLeaves(name)) : Promise.all([FILES[name]].flat().map((file) => load(file, name))).then((sources) => inTurn(() => made(name, sources)));
        pictures.then((picture) => {
            if (mine !== turn) return;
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
    const renew = () => {
        texture.dispose();
        canvas.width = canvas.height = side;
        paint();
    };
    return { texture, renew, undress(now) { if (now !== bare) { bare = now; renew(); } } };
}
