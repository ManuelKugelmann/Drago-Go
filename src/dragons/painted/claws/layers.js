// Other claws as a small sheet of drawings, which their net (place.js) lays over the painted ones, in the colours this dragon has.
import { CLAW_COLOURS } from '../../../data/dragonClawPlaces.js';
import { CLAWS } from '../../../data/dragonClaws.js';
import { COLOURS } from '../../../data/dragonColours.js';
import { createShelf } from '../../../shelf.js';
import { INK, mix } from '../heads/brush.js';
import { seenOn, tonesFrom } from '../heads/layers.js';
import { DRAWN } from './draw.js';
import { clawsOf, EDGE, netOnFeet, TILES } from './place.js';

const SIDE = 96, INK_WIDE = { long: 0.1, webbed: 0.085, hooves: 0.085 }; // px of a drawing; its outline, share of the drawing
const FAR = 0.24; // so much darker the foot behind is
const pictures = createShelf(24);

/** -> what is laid over this dragon's claws, like the things on its head (dressingOf in sheets.js), null: it keeps the painted ones */
export function clawsOn(dragon) {
    const name = clawsOf(dragon), { species, look } = dragon;
    if (!name) return null;
    const image = pictures.get([species, name, look.element, look.style].join(' '), () => {
        const { of } = CLAWS[name], seen = seenOn(dragon), near = { ...tonesFrom(of ? COLOURS[species][of] : CLAW_COLOURS[species], seen, true), skin: seen(COLOURS[species].body) };
        const far = Object.fromEntries(Object.entries(near).map(([tone, colour]) => [tone, mix(colour, INK, FAR)])), canvas = document.createElement('canvas'), room = SIDE / (1 + 2 * EDGE);
        canvas.width = TILES.across * SIDE;
        canvas.height = TILES.down * SIDE;
        const ctx = canvas.getContext('2d');
        ctx.lineJoin = ctx.lineCap = 'round';
        for (let row = 0; row < TILES.down; row++) for (let tile = 0; tile < (name === 'long' ? 1 : TILES.across); tile++) {
            ctx.save();
            const across = name === 'long' ? EDGE * room : 0; // a band ends where its foot does
            ctx.translate(tile * SIDE + across, row * SIDE + EDGE * room);
            ctx.scale(name === 'long' ? room : SIDE, room);
            DRAWN[name](ctx, tile + 1, row ? far : near, INK_WIDE[name]);
            ctx.restore();
        }
        return canvas;
    });
    return { grows: false, tail: true, behind: false, on(picture) { const net = netOnFeet(species, name, picture); return net && { image, ...net }; } };
}
