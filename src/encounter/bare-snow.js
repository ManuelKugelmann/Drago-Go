// A painting while snow lies there: first its blossoms go (blossoms.js), then the snow comes (kit/snowy.js). Worked out once, for the meeting places and for the games that show the same paintings.
import { artPath } from '../art.js';
import { BARE, PICKED } from '../data/meetings.js';
import { addressIn, madeOf, snowedOn, snowyAddress } from '../kit/snowy.js';
import { blossomsOf } from './blossoms.js';

const WINTER = { light: { white: 1 }, season: [0, 0, 1, 1] };

/** how: as in addressIn. -> as that, without the flowers that are painted into it */
export function inSnow(art, how) {
    if (!BARE.includes(art) && !PICKED[art]) return addressIn(art, how);
    return snowyAddress(`bare ${how} ${art}`, () => { const fade = blossomsOf(art, WINTER); return madeOf(art, async (picture) => snowedOn(await fade(picture), art, how)); }, artPath(art));
}
