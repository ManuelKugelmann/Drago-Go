// The light of the hour on a land of the book, the same as where its dragons are met: on the painting, the dragons and the things (book.css, near.css). The way out lies on
// the paper, not in the land: it has the hour's own light and the same colour on every page.
import { LIGHTS } from '../data/light.js';
import { lightOf } from '../encounter/light.js';
import { signsFor } from '../kit/grounded.js';
import { blendLight } from '../map/three/sunlit.js';
import { hangLights } from '../parallax/light.js';

/** node: a land, or the screen while that land is in sight; category: whose land; dark: of darkNow(). */
export function inLandLight(node, category, dark) {
    const light = blendLight(dark, (name) => lightOf(category, name)), signs = signsFor(null, blendLight(dark, (name) => LIGHTS[name]));
    hangLights(node, dark === 0 ? { signs } : { signs, place: light.place, dragon: light.dragon, things: light.things });
}
