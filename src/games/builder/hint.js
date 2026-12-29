// The strut a child who is stuck could try next, and all of them for a bridge that is braced without the child. Pure. The `frame` of a level (src/data/builder.js) ties its knots to
// the banks; after that every joint of the deck wants a strut to something that holds, and then a second one.
import { STEEL, join, joints, laidPlanks, strutFault, strutsLeft } from './site.js';

/** -> { a, b } (keys of two joints), or null when no strut is left or nothing more would help. */
export function hintFor(site) {
    if (!strutsLeft(site)) return null;
    const { frame = [] } = site.level, all = joints(site);
    const missing = frame.find(([a, b]) => !strutFault(site, a, b));
    if (missing) return { a: missing[0], b: missing[1] };
    const holding = all.filter((joint) => joint.kind === 'firm' || (joint.kind === 'free' && frame.flat().includes(joint.key)));
    const tied = (joint) => site.struts.filter((strut) => strut.a === joint.key || strut.b === joint.key).length;
    const deck = all.filter((joint) => joint.kind === 'deck');
    for (const count of [0, 1]) {
        for (const joint of deck.filter((each) => tied(each) === count)) {
            const near = holding.filter((each) => !strutFault(site, each.key, joint.key)).sort((p, q) => Math.hypot(p.x - joint.x, p.y) - Math.hypot(q.x - joint.x, q.y));
            if (near.length) return { a: near[0].key, b: joint.key };
        }
    }
    return null;
}

/** Sets every strut the hints name, one after the other: a closed deck holds then (tests/games-builder.test.mjs). */
export function brace(site) {
    site.struts = [];
    for (let hint = hintFor(site); hint; hint = hintFor(site)) join(site, hint.a, hint.b);
}

/** The girder of steel among the struts the hints name for this deck, as long as it does not stand: { a, b }, from the rock to the joint – or null. */
export function girderFor(site) {
    const tried = { ...site, struts: [], used: 0 };
    brace(tried);
    const girder = tried.struts.find((strut) => strut.of === STEEL);
    return girder && !strutFault(site, girder.a, girder.b) ? { a: girder.a, b: girder.b } : null;
}

/** The place in the pile of a plank that leads to a full deck: shown the first time only, any other way to the sum is as good. */
export function nextPlank(site) {
    const loose = site.planks.filter((plank) => plank.at === null), rest = site.level.gap - laidPlanks(site).reduce((all, plank) => all + plank.cells, 0);
    const fills = (left, planks) => left === 0 || planks.some((plank) => plank.cells <= left && fills(left - plank.cells, planks.filter((each) => each !== plank)));
    const good = loose.find((plank) => plank.cells <= rest && fills(rest - plank.cells, loose.filter((each) => each !== plank)));
    return site.planks.indexOf(good ?? loose[0]);
}
