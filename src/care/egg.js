// The egg in the nests: it is found after so many right answers, needs embers to hatch, and the void takes some of its warmth back while nobody looks after it. Pure.
// Nothing can go wrong with it: a step that is reached stays, without ember it only sleeps. Stored under the key `egg` as { nest: null or { seed, species, embers, at }, since, hatched }.
//     embers: as they were at the time `at` (ms); since: right answers since the last egg; hatched: how many did.
import { CATEGORIES, SPECIES } from '../data/dragons.js';
import { EGG } from '../data/egg.js';
import { hashText, seeded } from '../dragons/random.js';
import { nameOf } from './naming.js';
import { wildLook } from './wild.js';

const DAY = 864e5, whole = (value) => (Number.isInteger(value) && value > 0 ? value : 0);

/** What is stored, with everything unknown or broken put right. */
export function eggOf(stored) {
    const nest = stored?.nest;
    return { nest: Number.isInteger(nest?.seed) && SPECIES.some(({ id }) => id === nest.species) ? { seed: nest.seed >>> 0, species: nest.species, embers: Math.min(EGG.embers, whole(nest.embers)), at: Number(nest.at) || 0 } : null, since: whole(stored?.since), hatched: whole(stored?.hatched) };
}

/** One right answer more, wherever it was given. While an egg lies in the nest none is counted for the next. */
export function answered(stored) {
    const egg = eggOf(stored);
    return egg.nest ? egg : { ...egg, since: egg.since + 1 };
}

/** Whether the next egg is found now. friends: how many dragons live with the child; the first ones come by themselves. */
export function isDue(stored, friends) {
    const { nest, since, hatched } = eggOf(stored);
    return !nest && friends >= EGG.friends && since >= (hatched ? EGG.every : EGG.first);
}

/** The kind of the dragon in a new egg: first of all one the child does not have yet. own: ids of the kinds it has */
export function kindFor(seed, own) {
    const all = SPECIES.filter(({ category }) => !CATEGORIES[category].apart), fresh = all.filter(({ id }) => !own.includes(id)), from = fresh.length ? fresh : all;
    return from[Math.floor(seeded((seed ^ hashText('egg')) >>> 0)() * from.length)].id;
}

/** The egg is found and lies in the nest. seed: out of which the dragon in it comes, own: ids of the kinds the child has */
export const lay = (stored, seed, own, now) => ({ ...eggOf(stored), nest: { seed: seed >>> 0, species: kindFor(seed, own), embers: 0, at: now }, since: 0 });

const PER_STEP = EGG.embers / EGG.steps, stepAt = (embers) => Math.floor(embers / PER_STEP);

/** How it is now. -> { embers, step: 0 .. EGG.steps, glow: 0..1, missing: embers until it hatches, lost: embers the void has taken since }, or null without an egg */
export function warmthOf(stored, now) {
    const { nest } = eggOf(stored);
    if (!nest) return null;
    const days = Math.max(0, Math.floor((now - nest.at) / DAY)), floor = stepAt(nest.embers) * PER_STEP, embers = Math.max(floor, nest.embers - days * EGG.drain);
    return { embers, step: stepAt(embers), glow: embers / EGG.embers, missing: EGG.embers - embers, lost: nest.embers - embers };
}

/** So many embers more. */
export function warmed(stored, many, now) {
    const egg = eggOf(stored), warmth = warmthOf(egg, now);
    return warmth ? { ...egg, nest: { ...egg.nest, embers: Math.min(EGG.embers, warmth.embers + whole(many)), at: now } } : egg;
}

/** The dragon in an egg. -> { seed, species, name, category, subject, look } as those on the map */
export function inside({ seed, species }) {
    const { category, subject } = SPECIES.find(({ id }) => id === species), look = wildLook(seed, species);
    return { seed, species, name: nameOf(species, seed, look), category, subject, look };
}

/** It has hatched: the nest is free for the next one. */
export const hatched = (stored) => { const egg = eggOf(stored); return { nest: null, since: 0, hatched: egg.hatched + 1 }; };

/** For its first days the hatched one is seen with the tooth on its snout with which it has opened its shell; then it falls out. */
export const withEggTooth = (friend, now) => (friend.hatched && now - friend.since < EGG.tooth * DAY ? { ...friend, look: { ...friend.look, eggTooth: true } } : friend);
