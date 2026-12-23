// The other tip of a dragon's tail as a small picture that is laid over the painted end in every picture of it (place.js), in the colours this dragon has there.
import { COLOURS } from '../../../data/dragonColours.js';
import { TAIL_ENDS } from '../../../data/dragonTailEnds.js';
import { LIKE_HORN, TAIL_TIPS } from '../../../data/dragonTailTips.js';
import { createShelf } from '../../../shelf.js';

import { grownOn, seenOn, tonesFrom } from '../heads/layers.js';
import { EDGE, FOOT, netOnTail, tipOf } from './place.js';
import { TIPS } from './tips.js';

const SHARP = 2, INK_WIDE = 2.6; // px of its picture per px of a cell; px of its outline
const pictures = createShelf(24);

/** -> what is laid on this dragon's tail like the things on its head (dressingOf in sheets.js), null: it keeps the painted end */
export function tipOn(dragon) {
    const name = tipOf(dragon);
    if (!name) return null;
    const { species, look } = dragon, matt = Boolean(grownOn(dragon)) && TAIL_TIPS[name].of === 'horns', image = pictures.get([species, name, look.element, look.style, matt].join(' '), () => {
        const { long, wide, of } = TAIL_TIPS[name], ends = TAIL_ENDS[species], seen = seenOn(dragon), { dark, horn: tip, light } = tonesFrom((of === 'horns' && LIKE_HORN[species]) || COLOURS[species][of], seen, !matt), canvas = document.createElement('canvas');
        canvas.width = Math.ceil((long + FOOT + EDGE) * SHARP);
        canvas.height = Math.ceil((wide + 2 * EDGE) * SHARP);
        const ctx = canvas.getContext('2d');
        ctx.scale(SHARP, SHARP);
        ctx.translate(FOOT, wide / 2 + EDGE);
        TIPS[name](ctx, ends.wide / 2 - 1, { skin: seen(ends.skin), shade: seen(ends.shade), dark, tip, light }, { long, wide, ink: INK_WIDE });
        return canvas;
    });
    return { grows: false, tail: true, behind: false, on: (picture) => { const net = netOnTail(species, name, picture); return net && { image, ...net }; } };
}
