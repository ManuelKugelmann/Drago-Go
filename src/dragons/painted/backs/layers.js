// The fin on a dragon's back as a small straight picture, which its net (place.js) lays along the tail and the back, in the colours this dragon has.
import { BACK_FINS } from '../../../data/dragonBackFins.js';
import { COLOURS } from '../../../data/dragonColours.js';
import { createShelf } from '../../../shelf.js';
import { seenOn, tonesFrom, tonesOf } from '../heads/layers.js';
import { FINS, ridge } from './fin.js';
import { backFinOf, EDGE, netOnBack, netOnTailRidge, RIDGE, ROOT } from './place.js';

const SHARP = 2, INK_WIDE = { sail: 3.3, plates: 2.6 }, RIDGE_LONG = 120; // px of its picture per px of a cell; px of its outline; how long the edge is drawn
const pictures = createShelf(24);

/** net: the one that will carry it (netOnBack); none: its edge from behind */
function pictureOf(dragon, name, picture, net) {
    const { species, look } = dragon, { high, of } = BACK_FINS[name];
    return pictures.get([species, name, look.element, look.style, picture].join(' '), () => {
        const canvas = document.createElement('canvas'), [wide, tall] = net ? [net.long, high + EDGE + ROOT] : [RIDGE.wide + 2 * EDGE, RIDGE_LONG];
        canvas.width = Math.ceil(wide * SHARP);
        canvas.height = Math.ceil(tall * SHARP);
        const ctx = canvas.getContext('2d'), tones = { ...tonesOf(dragon, false, 'side'), ...tonesFrom(COLOURS[species][of], seenOn(dragon), true) }, colours = { ...tones, tip: tones.horn };
        ctx.scale(SHARP, SHARP);
        ctx.lineCap = ctx.lineJoin = 'round';
        if (net) { ctx.translate(0, high + EDGE); FINS[name](ctx, net.long, { ...BACK_FINS[name], room: net.room }, colours, INK_WIDE[name]); } else { ctx.translate(wide / 2, 2); ridge(ctx, RIDGE.wide, RIDGE_LONG - 4, colours, INK_WIDE.plates); }
        return canvas;
    });
}

/** -> what grows on this dragon's back, like the things on its head (dressingOf in sheets.js), null: nothing */
export function backFinOn(dragon) {
    const name = backFinOf(dragon), { species } = dragon;
    if (!name) return null;
    return { grows: false, tail: true, on(picture) {
        if (picture === 'back') return { image: pictureOf(dragon, name, picture), ...netOnTailRidge(species), behind: false };
        const net = netOnBack(species, name, picture);
        return net && { image: pictureOf(dragon, name, picture, net), ...net, behind: true };
    } };
}
