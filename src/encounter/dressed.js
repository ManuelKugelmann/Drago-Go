// The flat picture of a place outside as it looks just now: with snow on it while snow lies there, else in its season. The changed picture is worked out beside the game, once for every
// place, and comes softly over the one that is there; the same rules as for the place in depth (kit/snowy.js, scene3d/season.js).
import { artPath } from '../art.js';
import { SCENES } from '../data/scenes.js';
import { inBands, madeOf, snowedOn, snowyAddress } from '../kit/snowy.js';
import { isWinter } from '../kit/winter.js';
import { turning } from '../scene3d/season.js';
import { blossomsOf } from './blossoms.js';

const PAVED = ['town']; // where snow lies on stone and roofs, not on green
const BLOOMING = ['meadow', 'river', 'mountain', 'town', 'field', 'water']; // where flowers grow in the flat painting: the layers of the place in depth hang there in its place, for theirs can fade (blossoms.js)
const MEADOW = [0.2, 0.1]; // so far above the line one stands on, as shares of the picture, the meadow begins, and all is meadow

/** make(picture): what is made out of it once its blossoms are gone. -> a promise of its address */
const dressed = (key, art, now, make) => snowyAddress(`${key} ${art}`, () => { const fade = blossomsOf(art, now); return madeOf(art, async (picture) => make(await fade(picture))); }, artPath(art));
const inItsSeason = (art, now, floor) => dressed(now.season.map((share) => share.toFixed(2)), art, now, (picture) => {
    const turn = turning(now.season);
    return inBands(picture, (points, i, _, down) => turn(points, i, Math.max(0, Math.min(1, (down - floor + MEADOW[0]) / (MEADOW[0] - MEADOW[1])))));
});

const inSnow = (id, art, now, how = PAVED.includes(id) ? 'place' : 'land') => dressed(`bare ${how}`, art, now, (picture) => snowedOn(picture, art, how));
const isPlain = (now) => !isWinter(now.light) && !now.season.some(Boolean); // it stays as it was painted

/** What hangs there now, the nearest first: promises of addresses. id: of data/scenes.js; broad: in a wide window, where what stands near hangs by itself. */
function hangings(id, broad, now) {
    const { art, floor, wide } = SCENES[id], layers = (broad ? ['wide-behind'] : ['near', 'behind']).map((name) => `deep/${id}-${name}`);
    if (isWinter(now.light)) return layers.map((name) => inSnow(id, name, now));
    return (broad || (BLOOMING.includes(id) && now.season[0] < 0.5) ? layers : [art]).map((name) => inItsSeason(name, now, broad ? wide.floor : floor));
}

/** sheets: the element for what lies over the painting. now: { light: of weathered(), season: of seasonMix() }. */
export function dressPlace(sheets, id, broad, now) {
    if (isPlain(now)) return;
    comeOver(hangings(id, broad, now), (sheet) => sheets.prepend(sheet));
    const near = broad && SCENES[id].wide.near && sheets.querySelector('.encounter-near'), art = `deep/${id}-wide-near`;
    if (!near) return;
    near.classList.add('encounter-dressed', 'is-there'); // it goes as the other one comes: what faded must not show through
    comeOver([isWinter(now.light) ? inSnow(id, art, now) : inItsSeason(art, now, SCENES[id].wide.floor)], (sheet) => near.after(sheet), near);
}

/** Pictures come softly into sight on a sheet of their own once they are ready; leaves: what they take the place of. */
function comeOver(all, hang, leaves = null) {
    const sheet = Object.assign(document.createElement('div'), { className: 'encounter-dressed' }), since = performance.now();
    hang(sheet);
    Promise.all(all).then(async (addresses) => {
        await Promise.all(addresses.map((src) => Object.assign(new Image(), { src }).decode())); // it is unpacked before it comes into sight
        for (const one of [sheet, leaves]) one?.classList.toggle('at-once', performance.now() - since < 60);
        sheet.style.backgroundImage = addresses.map((src) => `url("${src}")`).join(', ');
        sheet.classList.add('is-there');
        leaves?.classList.remove('is-there');
    }).catch((error) => console.warn(error)); // then it stays as it was painted
}
