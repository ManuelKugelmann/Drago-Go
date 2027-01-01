// The basket in the field with what lies in it, as one picture for the stage: painted in the same places as in the home (base/basketful.js).
import { lyingIn } from '../base/basketful.js';
import { FOODS } from '../data/foods.js';
import { sizeOf } from '../unpacked.js';

const WIDE = 78; // of the basket, in the units of base/basketful.js
const [BACK, FRONT] = ['things/basket', 'things/basket-front'];
export const BASKET_ARTS = [BACK, FRONT, 'things/berry', ...Object.keys(FOODS).map((id) => `things/food-${id}`)];

/** picture(name): of BASKET_ARTS, painted. -> a canvas as large as the empty basket's picture */
export function fullBasket(picture, berries, treats) {
    const [width, height] = sizeOf(picture(BACK)), canvas = Object.assign(document.createElement('canvas'), { width, height }), ctx = canvas.getContext('2d'), unit = width / WIDE;
    ctx.imageSmoothingQuality = 'high';
    const put = (art, wide = WIDE, x = 0, up = 0) => {
        const [w, h] = sizeOf(picture(art)), tall = (wide * h) / w;
        ctx.drawImage(picture(art), width / 2 + (x - wide / 2) * unit, height - (up + tall) * unit, wide * unit, tall * unit);
    };
    put(BACK);
    for (const [name, ...where] of lyingIn(berries, treats)) put(`things/${name}`, ...where);
    put(FRONT);
    return canvas;
}
