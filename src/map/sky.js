// Is this dragon one of the sky, and which? By day they come to towers and hills, in the evening and at night anywhere. The same dragon for the
// same number, place, hour and weather. Pure.
import { LIKED, SKY_LIKES, SKY_SHARE } from '../data/skyDragons.js';
import { hash } from './spawn.js';

/** A hill lies so far above the land around it (as steep as the map shows it). */
const HILL_M = 20;
/** With more clouds than this there is no sun beside the rain. */
const SUNNY = 0.9;

/** 0..1, another one for every question. */
const chance = (seed, question) => hash(seed, question) / 2 ** 32;

/** What the sky has to offer: 'rain', 'rainbow', 'night'. time: timeNow() (sunset.js) */
export function skyMoods(time, weather) {
    const rain = weather.rain > 0;
    return [rain && 'rain', rain && time === 'day' && weather.clouds < SUNNY && 'rainbow', time !== 'day' && 'night'].filter(Boolean);
}

/**
 * spawn: { seed, tower: a tower brought it }. free: this dragon does not follow the ground. rise: metres above the land around it.
 * -> the id of a sky dragon, or null: it is one of the others
 */
export function skyDragon({ seed, tower }, { time, weather, free, rise }) {
    const roll = chance(seed, 21) * 100;
    if (!tower && !(free && roll < SKY_SHARE[time]) && !(rise >= HILL_M && roll < SKY_SHARE.hill)) return null;
    const moods = skyMoods(time, weather), weights = Object.entries(SKY_LIKES).map(([id, likes]) => [id, moods.includes(likes) ? LIKED : 1]);
    let left = chance(seed, 22) * weights.reduce((sum, [, weight]) => sum + weight, 0);
    return weights.find(([, weight]) => (left -= weight) < 0)[0];
}
