// The flat picture of a place outside as it looks just now: with snow on it while snow lies there, else in its season. The changed picture is worked out beside the game, once for every
// place, and comes softly over the one that is there; the same rules as for the place in depth (kit/snowy.js, scene3d/season.js).
import { artPath } from '../art.js';
import { SCENES } from '../data/scenes.js';
import { addressIn, inBands, madeOf, snowyAddress } from '../kit/snowy.js';
import { isWinter } from '../kit/winter.js';
import { turning } from '../scene3d/season.js';

const PAVED = ['town'], BLOSSOMS = ['river']; // where snow lies on stone and roofs, not on green; where nothing but flowers stands before the painting
const MEADOW = [0.2, 0.1]; // so far above the line one stands on, as shares of the picture, the meadow begins, and all is meadow

const inItsSeason = (art, season, floor) => snowyAddress(`${season.map((share) => share.toFixed(2))} ${art}`, () => madeOf(art, (picture) => {
    const turn = turning(season);
    return inBands(picture, (points, i, _, down) => turn(points, i, Math.max(0, Math.min(1, (down - floor + MEADOW[0]) / (MEADOW[0] - MEADOW[1])))));
}), artPath(art));

/** What hangs there now, the nearest first: promises of addresses. id: of data/scenes.js; broad: in a wide window; none: it stays as it was painted. */
function hangings(id, broad, { light, season }) {
    const { art, floor, wide } = SCENES[id];
    if (isWinter(light)) {
        const how = PAVED.includes(id) ? 'place' : 'land';
        return (broad ? [`${id}-wide-behind`] : [...(BLOSSOMS.includes(id) ? [] : [`${id}-near`]), `${id}-behind`]).map((name) => addressIn(`deep/${name}`, how));
    }
    if (!(season[0] + season[1] + season[2])) return [];
    return [broad ? inItsSeason(`deep/${id}-wide-behind`, season, wide.floor) : inItsSeason(BLOSSOMS.includes(id) && season[0] < 0.5 ? `deep/${id}-behind` : art, season, floor)];
}

/** sheets: the element for what lies over the painting. now: { light: of weathered(), season: of seasonMix() }. */
export function dressPlace(sheets, id, broad, now) {
    const all = hangings(id, broad, now);
    if (!all.length) return;
    const sheet = Object.assign(document.createElement('div'), { className: 'encounter-dressed' }), since = performance.now();
    sheets.prepend(sheet);
    Promise.all(all).then(async (addresses) => {
        await Promise.all(addresses.map((src) => Object.assign(new Image(), { src }).decode())); // it is unpacked before it comes into sight
        sheet.classList.toggle('at-once', performance.now() - since < 60);
        sheet.style.backgroundImage = addresses.map((src) => `url("${src}")`).join(', ');
        sheet.classList.add('is-there');
    }).catch((error) => console.warn(error)); // then it stays as it was painted
}
