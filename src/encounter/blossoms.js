// The flowers that are painted into a place fade when the leaves turn: grass and leaves out of the same painting come over them (scripts/after-bloom.py), and those that are cut out for themselves are taken out.
import { artPath } from '../art.js';
import { BARE, BOUGHS, PICKED } from '../data/meetings.js';
import { isWinter } from '../kit/winter.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';
import { paleAt } from './pale.js';

const PATCHES = [96, 64], PALE = [205, 197, 158]; // the patches, in points, and the colour of dry grass
const PATIENCE = 400; // ms after the painting is there: a place never waits longer for what lies over its flowers

/** How much of the blossoms is gone, 0 .. 1. now: { light: of weathered(), season: of seasonMix() } */
export const fadedIn = ({ light, season }) => (isWinter(light) ? 1 : Math.min(1, season[1] + season[2]));

/** How much of the leaves of painted trees is gone: in autumn they turn and stay, under snow there are none. */
export const leaflessIn = ({ light, season }) => (isWinter(light) ? 1 : season[2]);

/** Those that stand alone go one after the other, each of them whole: none is ever half clear. -> the ones that are gone */
export const goneOf = (spots, share) => spots.filter((_, i) => share > i / spots.length);

const fetched = (art) => unpacked(artPath(art)).catch(() => null);
const inTime = async (coming) => {
    const cover = coming && await Promise.race([coming, new Promise((late) => { setTimeout(late, PATIENCE, null); })]);
    if (!cover) coming?.then(letGo);
    return cover;
};

/** Fetches what lies over the blossoms of the picture `art`, and over its trees in winter, to be called as soon as that one is asked for. -> fade(painting): a promise of the painting as it looks now, let go here if another
 *  picture takes its place; as it was where nothing blooms in it, and where what lies over it is missing or late */
export function blossomsOf(art, now) {
    const share = fadedIn(now), leafless = BOUGHS[art] ? leaflessIn(now) : 0;
    const coming = share && BARE.includes(art) ? fetched(`${art}-bare`) : null, boughs = leafless ? fetched(`${art}-boughs`) : null;
    if (share && PICKED[art] && !coming) return async (painting) => redrawn(painting, (pen) => pick(pen, goneOf(PICKED[art], share)));
    return async (painting) => {
        const [grass, twigs] = await Promise.all([inTime(coming), inTime(boughs)]);
        if (!grass && !twigs) return painting;
        const canvas = redrawn(painting, (pen, width, height) => {
            if (PICKED[art]) { pick(pen, goneOf(PICKED[art], share)); pen.clip(); pen.globalCompositeOperation = 'lighter'; } else pen.globalAlpha = share; // in the circles, so that nothing shows at their rims
            if (grass) pen.drawImage(grass, 0, 0, width, height);
            if (twigs) { pen.globalAlpha = leafless; pen.drawImage(twigs, ...BOUGHS[art]); }
            if (!isWinter(now.light) && art.includes('meadow')) layPatches(pen, width, height, share);
        });
        [grass, twigs].filter(Boolean).forEach(letGo);
        return canvas;
    };
}

function redrawn(painting, change) {
    const [width, height] = sizeOf(painting), canvas = Object.assign(document.createElement('canvas'), { width, height }), pen = canvas.getContext('2d');
    pen.drawImage(painting, 0, 0);
    change(pen, width, height);
    letGo(painting);
    return canvas;
}

/** A meadow that is no longer green is paler in patches: a tiny picture of them, drawn large and so softly. */
function layPatches(pen, width, height, share) {
    const small = Object.assign(document.createElement('canvas'), { width: PATCHES[0], height: PATCHES[1] }), ctx = small.getContext('2d'), all = ctx.createImageData(...PATCHES);
    for (let i = 0; i < all.data.length / 4; i++) all.data.set([...PALE, 255 * paleAt((i % PATCHES[0]) / PATCHES[0], Math.floor(i / PATCHES[0]) / PATCHES[1])], i * 4);
    ctx.putImageData(all, 0, 0);
    pen.globalAlpha = share;
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(small, 0, 0, width, height);
}

/** Leaves the circles as the pen's path. */
function pick(pen, spots) {
    pen.globalCompositeOperation = 'destination-out';
    pen.beginPath();
    for (const [x, y, far] of spots) { pen.moveTo(x + far, y); pen.arc(x, y, far, 0, 2 * Math.PI); }
    pen.fill();
}
