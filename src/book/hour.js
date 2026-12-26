// The light of the hour on a land of the book, the same as where its dragons are met: on the painting, the dragons, the things and the signs (book.css, near.css).
import { lightOf } from '../encounter/light.js';
import { signsFor } from '../kit/grounded.js';
import { daytime } from '../map/life.js';
import { hangLights } from '../parallax/light.js';

/** node: a land, or the screen while that land is in sight; category: whose land. */
export function inLandLight(node, category) {
    const time = daytime(new Date().getHours()), light = lightOf(category, time), signs = signsFor(category, light);
    hangLights(node, time === 'day' ? { signs } : { signs, place: light.place, dragon: light.dragon, things: light.things });
}
