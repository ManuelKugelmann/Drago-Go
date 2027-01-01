// The meadow of the first questions in the season it is outside: it lies between the hill of the start screen and the map, so it goes with both. In winter snow lies there, as on that hill.
// season: of seasonMix() (map/three/seasons.js). The rules are those of the meetings outside (data/meetings.js, encounter/room.js).
import { STRAW } from '../data/meetings.js';
import { FALLEN, INSTEAD } from '../data/schoolway.js';
import { inSnow, pastBloom as faded } from '../encounter/room.js';
import { driedOn, snowOn } from '../kit/snow.js';
import { inBands } from '../kit/snowy.js';
import { whitenPoint } from '../kit/winter.js';
import { turning } from '../scene3d/season.js';

export const snowLies = (season) => season[2] >= 0.5;
/** The season that is more than half there. */
const named = ([spring, autumn, winter]) => (winter >= 0.5 ? 'winter' : autumn >= 0.5 ? 'autumn' : spring >= 0.5 ? 'spring' : 'summer');
/** Nothing blooms any longer. */
export const pastBloom = (season) => ['autumn', 'winter'].includes(named(season));

/** things: [{ art, x, z, height }]. -> what stands there in their place in this season; what has withered is not there */
export function inItsTime(things, season) {
    const now = named(season), those = things.map((thing) => { const other = INSTEAD[now][thing.art]; return { ...thing, ...(typeof other === 'string' ? { art: other } : other) }; });
    if (now === 'winter') return those.map(inSnow).filter(Boolean);
    return now === 'autumn' ? those.map(faded) : those;
}

/** list: of MOVING in data/schoolway.js. -> what of it moves in the air in this season */
export function inTheAir(list, season) {
    const now = named(season);
    if (now === 'winter') return [];
    return now === 'autumn' ? list.map((one) => (one.kind === 'leaf' ? { ...one, tint: FALLEN } : one)) : list;
}

/** -> dress(name, picture) for the hill (scene3d/hillside.js), null in summer: all stays as it was painted. far, ground: names of what hangs behind the crest, down to this share of it, and of the grass at the feet */
export function dressFor(season, { far, part, ground }) {
    if (!season.some(Boolean)) return null;
    const isFar = (name) => far.includes(name), isGrass = (name) => name.includes('grass') || STRAW.includes(name);
    const turn = turning(season), dry = season[1] / 2 + season[2];
    if (snowLies(season)) return (name, picture) => {
        if (name.includes('snow')) return picture;
        if (isFar(name) || name === ground) return inBands(picture, whitenPoint, null, isFar(name) ? part : 1);
        return isGrass(name) ? snowOn(picture, true, true) : snowOn(picture, true, false, true, (points, i) => turn(points, i, 0));
    };
    return (name, picture) => (isGrass(name) && dry ? driedOn(picture, dry) : inBands(picture, (points, i) => turn(points, i, name === ground ? 1 : 0), null, isFar(name) ? part : 1));
}
