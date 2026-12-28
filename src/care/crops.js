// The beds of the farm: what stands in them, what they want, what the harvest gives. Pure; `now` in ms.
// Stored under the key `farm` as { beds: { [bed]: { crop, done: works done so far, since: when the last one was } }, dug: right answers so far at what lies
// on the beds that are not cleared yet, built: what stands beside them (builds.js), water: for so many beds water is there (pumped: farm/pump.js), seen: questions asked lately }.
// Nothing withers: a plant that is thirsty waits.
import { stateOf as pieceState, strike, validHits } from '../clear/heap.js';
import { BEDS, CROPS, FALLOW, WORKS } from '../data/crops.js';
import { extraOf, validBuilt } from './builds.js';
import { MAX_FOOD, addFood } from './food.js';
import { gather } from './materials.js';
import { MOST_TREATS, addTreat, treatsOf } from './treats.js';

const PIECES = Object.values(FALLOW).flat();
const MINUTE = 60_000, REMEMBERED = 40;
const RESTS = { 2: 0, 4: 1 }; // after so many works it grows by itself for a while: which one of CROPS[].rests
/** How it looks after so many works. */
const STAGES = ['bare', 'sown', 'sprout', 'leaves', 'tall'];

const validBed = (bed, now) => (Object.hasOwn(CROPS, bed?.crop) && Number.isInteger(bed.done) && bed.done > 0 && bed.done < WORKS.length
    ? { crop: bed.crop, done: bed.done, since: Number.isFinite(bed.since) ? Math.min(bed.since, now) : now } : null); // a clock that was put back: it starts to grow now

/** A stored farm with everything unknown or broken removed; a bed with nothing in it is not named. */
export function validFarm(value, now) {
    const beds = BEDS.map((id) => [id, validBed(value?.beds?.[id], now)]).filter(([, bed]) => bed);
    return { beds: Object.fromEntries(beds), dug: validHits(PIECES, value?.dug), built: validBuilt(value?.built), water: Number.isInteger(value?.water) ? Math.max(0, Math.min(BEDS.length, value.water)) : 0, seen: Array.isArray(value?.seen) ? value.seen.filter((one) => typeof one === 'string').slice(-REMEMBERED) : [] };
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

/** What lies on a bed that is not cleared yet. -> [{ id, kind, at, state: 'whole' | 'cracked' | 'gone' }], none where nothing ever lay */
export const piecesOn = (farm, id) => (FALLOW[id] ?? []).map((piece) => ({ ...piece, state: pieceState(piece, farm.dug) }));
const nextPiece = (farm, id) => piecesOn(farm, id).find(({ state }) => state !== 'gone');

/** A bed of the farm: as stateOf(), or { stage: 'stones', wants: 'clear' } as long as something lies on it. */
export function bedAt(farm, id, now) {
    return nextPiece(farm, id) ? { stage: 'stones', wants: 'clear', asks: 'walls', grown: 1, left: 0 } : stateOf(farm.beds[id], now);
}

/** What the next right answer at such a bed gives: { stone: 2 }, or null while the piece only cracks. */
export const comesAway = (farm, id) => strike(PIECES, farm.dug, nextPiece(farm, id)?.id).gives;

/** The farm after the work a bed wanted; crop: what is sown. The same farm if it wanted nothing, or if nobody said what to sow. */
export function work(farm, id, now, crop = null) {
    const bed = farm.beds[id], { wants } = bedAt(farm, id, now);
    if (wants === 'clear') return { ...farm, dug: strike(PIECES, farm.dug, nextPiece(farm, id).id).hits };
    if (!BEDS.includes(id) || !wants || (wants === 'sow' && !Object.hasOwn(CROPS, crop))) return farm;
    const beds = { ...farm.beds };
    if (wants === 'harvest') delete beds[id]; else beds[id] = { crop: bed?.crop ?? crop, done: (bed?.done ?? 0) + 1, since: now };
    return { ...farm, beds, water: wants === 'water' ? Math.max(0, farm.water - 1) : farm.water };
}

/** The beds that want water now. */
export const thirsty = (farm, now) => BEDS.filter((id) => bedAt(farm, id, now).wants === 'water');
/** The farm after water for so many beds has been pumped. */
export const fetched = (farm, beds) => ({ ...farm, water: Math.min(BEDS.length, farm.water + beds) });

/** The farm after rain: every bed that was thirsty has had its water. The same farm if none was. */
export function rained(farm, now) {
    const dry = thirsty(farm, now);
    return dry.length ? { ...dry.reduce((all, id) => work(all, id, now), farm), water: farm.water } : farm;
}

/** Whether what a crop gives still has room. basket: { food, treats } as stored */
export function hasRoom(crop, { food, treats }) {
    const { berries, treat } = CROPS[crop].gives;
    return berries ? food < MAX_FOOD : treat ? (treatsOf(treats)[treat] ?? 0) < MOST_TREATS : true;
}

/** Whether a bed is ripe whose harvest still has room. basket as in hasRoom() */
export const ripeNow = (farm, now, basket) => Object.values(farm.beds).some((bed) => stateOf(bed, now).wants === 'harvest' && hasRoom(bed.crop, basket));

/** What a harvest gives: as `gives` of the crop, one more for everything built that helps it. */
export function yieldOf(crop, built) {
    const { gives } = CROPS[crop], more = extraOf(crop, built);
    return gives.berries ? { berries: gives.berries + more } : { ...gives, many: gives.many + more };
}

/** What is stored after the harvest: { food, treats, materials } with what the crop gives in it. */
export function harvested(crop, { food, treats, materials }, built = []) {
    const { berries = 0, treat = null, many = 0, material = null } = yieldOf(crop, built);
    let more = treatsOf(treats);
    if (treat) for (let i = 0; i < many; i++) more = addTreat(more, treat);
    return { food: addFood(food, berries), treats: more, materials: gather(materials, material ? { [material]: many } : {}) };
}

/** The bed that wants something, the first one after `last`; what is not cleared yet can wait until there is nothing else. null when all of them grow. */
export function nextBed(farm, now, last = null) {
    const from = BEDS.indexOf(last) + 1, order = [...BEDS.slice(from), ...BEDS.slice(0, from)];
    const wants = new Map(order.map((id) => [id, bedAt(farm, id, now).wants]));
    return order.find((id) => wants.get(id) && wants.get(id) !== 'clear') ?? order.find((id) => wants.get(id)) ?? null;
}

/** ms until the first bed wants something; 0 if one does already. */
export const soonest = (farm, now) => Math.min(...BEDS.map((id) => bedAt(farm, id, now).left));

/** Whether water could be pumped today: a bed is thirsty, or can be sown and is thirsty then, and none is there yet. */
export const mayPump = (farm, now) => farm.water === 0 && BEDS.some((id) => ['sow', 'water'].includes(bedAt(farm, id, now).wants));
