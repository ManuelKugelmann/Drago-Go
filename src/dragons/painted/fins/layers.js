// The fins of a dragon as a small picture for every way its head is seen, with the net that carries it, in the colours this dragon has.
import { COLOURS } from '../../../data/dragonColours.js';
import { createShelf } from '../../../shelf.js';
import { carriedBy, paintedIn, seenOn, tonesFrom, tonesOf } from '../heads/layers.js';
import { headOf, TURNED } from '../heads/place.js';
import { cheek } from './cheek.js';
import { cheeksAt, finsOf } from './place.js';

const pictures = createShelf(24), ROOM = 0.06, FINER = 1.6; // round the fin, chords; sharper than horns: its rays are thin

function layerOf(dragon, picture) {
    return pictures.get([dragon.species, dragon.look.element, dragon.look.style, picture].join(' '), () => {
        const head = headOf(dragon.species, picture), { behind, fins } = cheeksAt(head, picture), all = fins.flatMap(({ rays }) => rays.flatMap(({ root, tip }) => [root, tip])), room = ROOM * head.wide, { ink, sharp: plain } = paintedIn(picture), sharp = plain * FINER;
        const [left, top, right, bottom] = [...[0, 1].map((k) => Math.min(...all.map((at) => at[k])) - room), ...[0, 1].map((k) => Math.max(...all.map((at) => at[k])) + room)], canvas = document.createElement('canvas');
        canvas.width = Math.ceil((right - left) * sharp);
        canvas.height = Math.ceil((bottom - top) * sharp);
        const ctx = canvas.getContext('2d'), { skin, shade } = tonesOf(dragon, false, picture), { dark, horn: tip, light } = tonesFrom(COLOURS[dragon.species].wing, seenOn(dragon), true);
        ctx.scale(sharp, sharp);
        ctx.translate(-left, -top);
        for (const fin of fins) cheek(ctx, fin, behind, { skin, shade, dark, tip, light }, ink);
        return { image: canvas, box: [left, top, right, bottom], behind };
    });
}

/** -> what lies on this dragon's head like the things it wears (dressingOf in sheets.js), null: no fins */
export function finsOn(dragon) {
    if (!finsOf(dragon)) return null;
    return { grows: false, behind: false, on(picture) {
        const layer = layerOf(dragon, picture === 'quarter' || TURNED.includes(picture) ? picture : 'stand');
        return { image: layer.image, ...carriedBy(dragon.species, picture, layer.box), behind: layer.behind };
    } };
}
