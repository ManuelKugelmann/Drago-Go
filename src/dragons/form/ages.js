// What age does to the body of a 3D form, on top of what it does to a painting (painted/body.js): a hatchling is all head, one that is old and wise wears a beard. Pure.
// growth: 0 a hatchling .. 1 fully grown .. 2 as old as a dragon gets.
import { FIRST_SKULL } from '../../data/dragonAges.js';
import { AGE_BODY } from '../../data/dragonFormParts.js';
import { hatchlingOf, partly, statureOf } from '../painted/body.js';

const within = (value) => Math.min(1, Math.max(0, value));

/** How old it is beyond being grown up, 0..1. */
export const oldOf = (growth = 1) => within(growth - 1);

/** look: of the dragon, body: of bodyOf() -> the same as it is at that age, and tail, arms: how much shorter those are, horns: how many times as long */
export function agedBody(look, body, growth) {
    const young = hatchlingOf(growth), old = oldOf(growth), at = (key) => AGE_BODY[key][0] * young + AGE_BODY[key][1] * old;
    const { neck, legs } = statureOf(look); // it grows into its build: no hatchling has a swan's neck or a heron's legs
    const skull = partly(FIRST_SKULL.spots, (1 - FIRST_SKULL.painted) * hatchlingOf(growth, FIRST_SKULL.until)); // what no painting takes of it
    return { ...body, spots: body.spots.concat(skull), neck: body.neck - Math.max(0, neck) * young + at('neck'), short: body.short + Math.max(0, legs) * young * 0.5, head: body.head + at('head'), belly: body.belly + at('belly'), wings: body.wings * (1 + at('wings')), tail: at('tail'), arms: at('arms'), horns: 1 + at('horns') };
}
