// What is built in the valleys of the hollow world (data/works.js): where it stands, how far it has come, what is missing for the next step and where that is found. Pure.
// Stored under the key `works` as { [id of the valley]: { steps: how many stand, solved: right answers of the next one } }.
import { FOUND_IN } from '../data/finds.js';
import { HOLLOW } from '../data/hollowWorld.js';
import { WORKS, WORK_TASKS, WORK_WORDS } from '../data/works.js';
import { MATERIALS, validMaterials } from '../care/materials.js';
import { distanceMeters } from './geo.js';
import { placeAt } from './valleys.js';

const SOURCES = 2; // so many valleys are named
const valleyOf = (id) => HOLLOW.valleys.find((one) => one.id === id);

const PLACES = Object.entries(WORKS).map(([id, { at }]) => { const { x, y } = valleyOf(id); return { key: `work:${id}`, kind: 'work', id, ...placeAt([x + at[0], y + at[1]]) }; });
export const placeOf = (id) => PLACES.find((one) => one.id === id);
/** What is built around a place, as places of the map (places.js), the nearest first. */
export const worksAround = (me, radius) => PLACES.map((place) => ({ ...place, distance: distanceMeters(me, place) })).filter(({ distance }) => distance <= radius).sort((a, b) => a.distance - b.distance);

const count = (value, most) => (Number.isInteger(value) && value > 0 ? Math.min(value, most) : 0);
/** How far it has come: { steps, solved, next: the step that is built now, null when all of it stands } */
export function stateOf(book, id) {
    const all = WORKS[id].steps, steps = count(book?.[id]?.steps, all.length);
    return { steps, solved: steps < all.length ? count(book?.[id]?.solved, WORK_TASKS.all) : 0, next: all[steps] ?? null };
}
/** The book after one more right answer; with the last one of a step that step stands. */
export function answered(book, id) {
    const { steps, solved, next } = stateOf(book, id);
    if (!next) return book;
    return { ...book, [id]: solved + 1 < WORK_TASKS.all ? { steps, solved: solved + 1 } : { steps: steps + 1, solved: 0 } };
}

/** What is seen of a thing after so many steps: { stands: its parts, planned: what is seen faintly, under: that lies behind what stands, else on it } */
export function partsOf({ ground, steps }, many) {
    const there = steps.slice(0, many), last = there.at(-1), under = Boolean(steps[0].instead);
    return under ? { stands: last?.part ?? ground, planned: many < steps.length ? steps.at(-1).part : [], under }
        : { stands: [...ground, ...there.flatMap(({ part }) => part)], planned: steps[many]?.part ?? [], under };
}

/** What the purse lacks for a price: { wood: 4 }, or null when it holds all of it. */
export function missingOf(purse, price) {
    const have = validMaterials(purse), least = MATERIALS.filter((kind) => (price[kind] ?? 0) > have[kind]).map((kind) => [kind, price[kind] - have[kind]]);
    return least.length ? Object.fromEntries(least) : null;
}

/** The valleys where a material is found, the nearest to this one first. */
export function sourcesOf(material, id) {
    const from = valleyOf(id);
    return HOLLOW.valleys.filter((one) => FOUND_IN[one.id].includes(material)).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y)).slice(0, SOURCES);
}

const listed = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} und ${words.at(-1)}`);
/** What is said when something is missing for a step: how much of what, and where to look for the first of it. */
export function missingText(id, { whom }, missing) {
    const { materials, sourceNames, missing: said, sources } = WORK_WORDS, kinds = Object.entries(missing), [first] = kinds[0];
    const what = listed(kinds.map(([kind, many]) => (many === 1 ? materials[kind][0] : `${many}\u00a0${materials[kind][1]}`)));
    return `${said(whom, what, kinds.length === 1 && kinds[0][1] === 1)} ${sources(sourceNames[first], listed(sourcesOf(first, id).map(({ name }) => name.replace(/^das /, 'im '))))}`;
}
