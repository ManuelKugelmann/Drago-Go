// The light of the hour on a land of the book, the same as where its dragons are met: on the painting, the dragons, the things and the signs (book.css, near.css).
import { lightOf } from '../encounter/light.js';
import { signsFor } from '../kit/grounded.js';
import { blendLight } from '../map/three/sunlit.js';
import { hangLights } from '../parallax/light.js';

/** node: a land, or the screen while that land is in sight; category: whose land; dark: of darkNow(). */
export function inLandLight(node, category, dark) {
    const light = blendLight(dark, (name) => lightOf(category, name)), signs = signsFor(category, light);
    hangLights(node, dark === 0 ? { signs } : { signs, place: light.place, dragon: light.dragon, things: light.things });
}
