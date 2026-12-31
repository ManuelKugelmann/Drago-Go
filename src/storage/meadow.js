// The meadow of the first questions (asking.js) as a place in depth: the hill (scene3d/hillside.js) with tufts on it.
// What it holds: src/data/schoolway.js.
import { FAR, GRASS, PLANTS, SNOWED, TUFTS } from '../data/schoolway.js';
import { ALIKE } from '../data/alike.js';
import { varied } from '../kit/varied.js';
import { createHillside } from '../scene3d/hillside.js';
import { dressFor, inItsTime, inTheAir, snowLies } from './meadow-season.js';

const GROWS = ['encounter/flowers', 'encounter/grass', 'encounter/grass'], LOOKS = [...new Set(GROWS)].flatMap((art) => ALIKE.get(art).map(([look]) => look)); // what the tufts are, by turns

/**
 * canvas, light, lost: as for the hill; season: of seasonMix() (map/three/seasons.js); column(): the part of the window with the answers { left, top, width, height } in px; turned(): all lies anew, the window has another size.
 * -> the hill, or null where it cannot be shown
 */
export function createMeadow(canvas, { light, season, column, lost, turned }) {
    function laid(land) {
        const part = column();
        const tufts = TUFTS.map(([across, down], i) => {
            const spot = land.placeAt(part.left + across * part.width, part.top + (down - 0.23) / 0.77 * part.height), art = GROWS[i % GROWS.length];
            return spot && { key: `tuft${i}`, art, x: spot[0], z: spot[2], height: art === 'encounter/grass' ? 0.42 : 0.5 };
        });
        for (const { key, ...tuft } of varied(inItsTime(tufts.filter(Boolean), season))) land.plant(key, tuft);
        turned();
    }
    const snow = snowLies(season), grass = snow ? SNOWED : GRASS, far = FAR.paintings.map(({ art }) => art);
    return createHillside(canvas, { light, plants: inItsTime(PLANTS, season), arts: snow ? LOOKS.filter((look) => look.includes('grass')) : LOOKS, dress: dressFor(season, { far, part: FAR.part, ground: grass.ground }), grass, moving: (list) => inTheAir(list, season), middle: () => { const part = column(); return part.left + part.width / 2; }, laid, lost });
}
