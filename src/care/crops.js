// The beds of the farm: what stands in them, what they want, what the harvest gives. Pure; `now` in ms.
// Stored under the key `farm` as { beds: { [bed]: { crop, done: works done so far, since: when the last one was } }, seen: questions asked lately }.
// Nothing withers: a plant that is thirsty waits.
import { BEDS, CROPS, WORKS } from '../data/crops.js';
import { MAX_FOOD, addFood } from './food.js';
import { gather } from './materials.js';
import { MOST_TREATS, addTreat, treatsOf } from './treats.js';

const MINUTE = 60_000, REMEMBERED = 40;
const RESTS = { 2: 0, 4: 1 }; // after so many works it grows by itself for a while: which one of CROPS[].rests
/** How it looks after so many works. */
const STAGES = ['bare', 'sown', 'sprout', 'leaves', 'tall'];

const validBed = (bed, now) => (Object.hasOwn(CROPS, bed?.crop) && Number.isInteger(bed.done) && bed.done > 0 && bed.done < WORKS.length
    ? { crop: bed.crop, done: bed.done, since: Number.isFinite(bed.since) ? Math.min(bed.since, now) : now } : null); // a clock that was put back: it starts to grow now

/** A stored farm with everything unknown or broken removed; a bed with nothing in it is not named. */
export function validFarm(value, now) {
    const beds = BEDS.map((id) => [id, validBed(value?.beds?.[id], now)]).filter(([, bed]) => bed);
    return { beds: Object.fromEntries(beds), seen: Array.isArray(value?.seen) ? value.seen.filter((one) => typeof one === 'string').slice(-REMEMBERED) : [] };
}

/** bed: of the farm, or undefined where nothing grows. -> { stage: 'bare' | 'sown' | 'sprout' | 'leaves' | 'tall' | 'ripe', wants: the work of WORKS, or null while it grows,
 *  asks: of WORKS, grown: 0..1 how far it has come since the last work, left: ms until it wants something } */
export function stateOf(bed, now) {
    const done = bed?.done ?? 0, rest = bed ? (CROPS[bed.crop].rests[RESTS[done]] ?? 0) * MINUTE : 0;
    const left = Math.max(0, rest - Math.max(0, now - (bed?.since ?? now))), next = WORKS[done];
    return {
        stage: next.work === 'harvest' && !left ? 'ripe' : STAGES[done],
        wants: left ? null : next.work,
        asks: left ? null : next.asks,
        grown: rest ? 1 - left / rest : 1,
        left,
    };
}

/** The farm after the work a bed wanted; crop: what is sown. The same farm if it wanted nothing, or if nobody said what to sow. */
export function work(farm, id, now, crop = null) {
    const bed = farm.beds[id], { wants } = stateOf(bed, now);
    if (!BEDS.includes(id) || !wants || (wants === 'sow' && !Object.hasOwn(CROPS, crop))) return farm;
    const beds = { ...farm.beds };
    if (wants === 'harvest') delete beds[id]; else beds[id] = { crop: bed?.crop ?? crop, done: (bed?.done ?? 0) + 1, since: now };
    return { ...farm, beds };
}

/** The farm after rain: every bed that was thirsty has had its water. The same farm if none was. */
export const rained = (farm, now) => BEDS.filter((id) => farm.beds[id] && stateOf(farm.beds[id], now).wants === 'water').reduce((all, id) => work(all, id, now), farm);

/** Whether what a crop gives still has room. basket: { food, treats } as stored */
export function hasRoom(crop, { food, treats }) {
    const { berries, treat } = CROPS[crop].gives;
    return berries ? food < MAX_FOOD : treat ? (treatsOf(treats)[treat] ?? 0) < MOST_TREATS : true;
}

/** Whether a bed is ripe whose harvest still has room. basket as in hasRoom() */
export const ripeNow = (farm, now, basket) => Object.values(farm.beds).some((bed) => stateOf(bed, now).wants === 'harvest' && hasRoom(bed.crop, basket));

/** What is stored after the harvest: { food, treats, materials } with what the crop gives in it. */
export function harvested(crop, { food, treats, materials }) {
    const { berries = 0, treat = null, many = 0, material = null } = CROPS[crop].gives;
    let more = treatsOf(treats);
    if (treat) for (let i = 0; i < many; i++) more = addTreat(more, treat);
    return { food: addFood(food, berries), treats: more, materials: gather(materials, material ? { [material]: many } : {}) };
}

/** The bed that wants something, the first one after `last`; null when all of them grow. */
export function nextBed(farm, now, last = null) {
    const from = BEDS.indexOf(last) + 1, order = [...BEDS.slice(from), ...BEDS.slice(0, from)];
    return order.find((id) => stateOf(farm.beds[id], now).wants) ?? null;
}

/** ms until the first bed wants something; 0 if one does already. */
export const soonest = (farm, now) => Math.min(...BEDS.map((id) => stateOf(farm.beds[id], now).left));
