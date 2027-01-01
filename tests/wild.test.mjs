// How old wild dragons are, and what they wear (src/care/wild.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grow, growthOf } from '../src/care/growth.js';
import { wildGrowth, wildLook, wildXp } from '../src/care/wild.js';
import { AGES } from '../src/data/condition.js';
import { COATS, STYLES, WILD_ELEMENTS } from '../src/data/dragonElements.js';
import { BORN, KIND_BUILDS } from '../src/data/dragonBuilds.js';
import { marksFor } from '../src/data/dragonMarks.js';
import { paintingOf } from '../src/dragons/kinds.js';
import { SHAPES } from '../src/data/dragonShapes.js';
import { baseFor, grownFor } from '../src/dragons/painted/heads/place.js';
import { GROWN } from '../src/data/dragonHeads.js';
import { backFinsFor } from '../src/dragons/painted/backs/place.js';
import { clawsFor } from '../src/dragons/painted/claws/place.js';
import { LASHES } from '../src/data/dragonLashes.js';
import { irisesFor } from '../src/dragons/painted/irises/place.js';
import { finsFor } from '../src/dragons/painted/fins/place.js';
import { snoutsFor } from '../src/dragons/painted/snout.js';
import { tipsFor } from '../src/dragons/painted/tails/place.js';
import { EYE_SHAPES } from '../src/data/dragonEyeShapes.js';
import { BUILDS, STATURES } from '../src/data/dragonStatures.js';
import { hornsFor, WINGS } from '../src/data/dragonWears.js';
import { skinsFor } from '../src/data/dragonSkins.js';
import { SPECIES } from '../src/data/dragons.js';
import { OFTEN } from '../src/data/dragonVaried.js';

/** Without what grows on it, its ears and its face, which have a test of their own (dragon-varied.test.mjs). */
const bare = (look) => Object.fromEntries(Object.entries(look ?? {}).filter(([key]) => !Object.hasOwn(OFTEN, key.replace(/Of$/, ''))));
/** Those with a mane have the look of their family (dragons-maned.test.mjs). */
const FREE = SPECIES.filter(({ maned }) => !maned);
const seeds = Array.from({ length: 4000 }, (_, i) => (i * 2654435761) >>> 0), ageOf = (growth) => AGES.find((one) => growth < one.below).name;

test('wild dragons come in all ages, two in five of them children, and the same dragon is always as old', () => {
    const many = {};
    for (const seed of seeds) many[ageOf(wildGrowth(seed))] = (many[ageOf(wildGrowth(seed))] ?? 0) + 1;
    const [child, young, grown, old] = AGES.map(({ name }) => many[name] / seeds.length);
    assert.ok(child > 0.37 && child < 0.47 && young > 0.27 && young < 0.37 && grown > 0.16 && grown < 0.24 && old > 0.04 && old < 0.08, `${child} ${young} ${grown} ${old}`);
    for (const seed of seeds.slice(0, 50)) assert.equal(wildXp(seed), wildXp(seed));
});

test('a child without a dragon meets none that is old, and all others are as old as ever', () => {
    for (const seed of seeds) assert.ok(wildGrowth(seed) > 1 ? wildGrowth(seed, true) < 0.34 : wildGrowth(seed, true) === wildGrowth(seed));
});

test('a wild dragon keeps its age when it joins, and can still grow unless it is old and wise', () => {
    for (const seed of seeds.slice(0, 300)) {
        const book = grow({}, 'friend', wildXp(seed)), { growth, level, tasksLeft } = growthOf(book.friend);
        assert.equal(growth, wildGrowth(seed));
        assert.ok(growth > 1.5 || (level < 10 && tasksLeft > 0));
    }
});

test('wild dragons of a kind differ in colours and shape, the same dragon always looks the same', () => {
    const styles = {}, shapes = {}, wings = {}, count = (many, name = 'painted') => { many[name] = (many[name] ?? 0) + 1; };
    for (const seed of seeds) { const look = wildLook(seed, 'frostling'); count(styles, look?.style); count(shapes, look?.shape); count(wings, look?.wings); assert.ok(!look?.wears, 'nothing on its head until the parts of a head grow together'); }
    for (const [many, all, painted] of [[styles, STYLES, 0.3525], [shapes, SHAPES, 0.5], [wings, WINGS, 0.7]]) {
        assert.deepEqual(Object.keys(many).sort(), ['painted', ...Object.keys(all)].sort());
        assert.ok(Math.abs(many.painted / seeds.length - painted) < 0.05);
        for (const name of Object.keys(all)) assert.ok(many[name] / seeds.length > 0.6 * (1 - painted) / Object.keys(all).length, name);
    }
    const plain = seeds.filter((seed) => { const { horns, ...rest } = wildLook(seed, 'frostling') ?? {}; return (!horns || horns === 'buds') && !Object.keys(rest).length; }).length / seeds.length;
    assert.ok(plain < 0.02, 'hardly one has nothing but the head of its kind');
    const horned = seeds.map((seed) => wildLook(seed, 'frostling')).filter((look) => look?.horns === 'big');
    assert.ok(Math.abs(horned.length / seeds.length - 0.25) < 0.05);
    assert.ok(horned.every((look) => look.shape !== 'longHorned'), 'large horns are not made longer still');
    for (const seed of seeds.slice(0, 50)) assert.deepEqual(wildLook(seed, 'frostling'), wildLook(seed, 'frostling'));
    const found = seeds.map((seed) => wildLook(seed, 'frostling')?.element).filter(Boolean);
    assert.ok(Math.abs(found.length / seeds.length - 0.125) < 0.02, 'one in eight is a rare find');
    assert.deepEqual([...new Set(found)].sort(), [...WILD_ELEMENTS].sort());
    assert.ok(!WILD_ELEMENTS.includes('rainbow'), 'it belongs to a kind of its own');
    assert.ok(seeds.every((seed) => wildLook(seed, 'pilzhuetchen')?.shape !== 'longHorned'), 'its cap keeps its form');
    for (const { id } of FREE) assert.ok(seeds.every((seed) => { const { horns } = wildLook(seed, id) ?? {}; return !horns || [...hornsFor(paintingOf(id)), ...grownFor(paintingOf(id)), baseFor(paintingOf(id))].includes(horns) || SPECIES.find((one) => one.id === id).look?.horns === horns; }), id);
    for (const species of ['pilzhuetchen', 'kaktuskralle']) assert.ok(SPECIES.some((one) => one.id === species), species);
});

const BEFORE = [
    [7919, 'frostling', { style: 'forward', horns: 'big' }],
    [15838, 'frostling', { style: 'backward', shape: 'longHorned' }],
    [23757, 'frostling', {}],
    [112648, 'blattwedel', { style: 'soft', shape: 'bigEyed' }],
    [120567, 'blattwedel', { shape: 'bigEyed' }],
    [128486, 'blattwedel', { style: 'soft', shape: 'slender' }],
    [217377, 'kohlebauch', {}],
    [225296, 'kohlebauch', { style: 'deep', shape: 'bigEyed', wings: 'large' }],
    [233215, 'kohlebauch', {}],
    [322106, 'pilzhuetchen', { element: 'earth', shape: 'slender' }],
    [330025, 'pilzhuetchen', { wings: 'small' }],
    [337944, 'pilzhuetchen', { shape: 'sturdy' }],
    [426835, 'sandschnauz', { style: 'soft', shape: 'sturdy' }],
    [434754, 'sandschnauz', {}],
    [442673, 'sandschnauz', { style: 'backward', shape: 'snouty', horns: 'big', wings: 'small' }],
    [531564, 'echohorn', { style: 'soft' }],
    [539483, 'echohorn', { wings: 'small' }],
    [547402, 'echohorn', { style: 'forward' }],
];

test('one wild dragon in five has a marking that suits its kind, by a choice of its own', () => {
    for (const { id } of FREE) {
        const looks = seeds.map((seed) => wildLook(seed, id)).filter((look) => look?.skin !== 'chameleon'), found = looks.map((look) => look?.marks).filter(Boolean); // that skin is a marking by itself
        assert.ok(Math.abs(found.length / looks.length - 0.2) < 0.03, id);
        assert.deepEqual([...new Set(found)].sort(), marksFor(paintingOf(id)).sort(), id);
    }
    const plainer = ({ style, ...rest }, seed, id) => (COATS.includes(wildLook(seed, id)?.style) || !style ? rest : { ...rest, style });
    // as they were before there were markings, other heads, statures, eyes, tails and fins, on the cheeks and on the back, claws, light eyes and muzzles, four legs, necks, mushrooms and sorts of leaves; a coat comes instead of its style
    assert.deepEqual(BEFORE.map(([seed, id]) => { const { marks, wingShape, wingType, wingClaws, gait, neck, horns, stature, eyes, lashes, tail, fins, back, claws, iris, snout, head, skin, mushroom, capTint, sort, sortTint, ...rest } = bare(wildLook(seed, id)); return plainer(horns === 'big' ? { ...rest, horns } : rest, seed, id); }), BEFORE.map(([seed, id, look]) => plainer(look, seed, id)));
});

test('most of those without a set of horns have the head their kind starts from, but long painted horns stay', () => {
    for (const { id } of FREE) {
        const looks = seeds.map((seed) => wildLook(seed, id)), rest = looks.filter((look) => look?.shape !== 'longHorned' && (!look?.horns || look.horns === 'buds')), budded = rest.filter((look) => look?.horns === 'buds');
        if (baseFor(paintingOf(id))) assert.ok(Math.abs(budded.length / rest.length - 0.75) < 0.06, `${id} ${budded.length / rest.length}`);
        else assert.equal(budded.length, 0, id);
        assert.ok(looks.every((look) => !(look?.horns === 'buds' && look.shape === 'longHorned')), id);
    }
    assert.ok(!grownFor('frostling').includes('buds'), 'it is no set, else every other choice would be dealt anew');
});

test('four in ten are long, stocky, tall or small, but none that is sturdy or slender already', () => {
    const looks = seeds.map((seed) => wildLook(seed, 'blattwedel', { ...BORN, typical: 0 })), many = Object.fromEntries(Object.keys(STATURES).map((name) => [name, looks.filter((look) => look?.stature === name).length / seeds.length]));
    for (const [name, share] of Object.entries(many)) assert.ok(share > 0.06 && share < 0.14, `${name} ${share}`);
    assert.ok(looks.every((look) => !(look?.stature && BUILDS.includes(look.shape))));
});

test('a good third have lashes, each kind as often', () => {
    for (const name of Object.keys(LASHES)) { const share = seeds.filter((seed) => wildLook(seed, 'glutnase')?.lashes === name).length / seeds.length; assert.ok(share > 0.045 && share < 0.095, `${name} ${share}`); }
});

test('four in ten have eyes of another shape, each as often', () => {
    for (const name of Object.keys(EYE_SHAPES)) { const share = seeds.filter((seed) => wildLook(seed, 'glutnase')?.eyes === name).length / seeds.length; assert.ok(share > 0.03 && share < 0.075, `${name} ${share}`); }
});

test('nearly every second one has another end of its tail, each as often, but not those painted with one of their own', () => {
    for (const { id } of FREE) {
        const names = tipsFor(paintingOf(id)), looks = seeds.map((seed) => wildLook(seed, id)?.tail).filter(Boolean);
        assert.ok(Math.abs(looks.length / seeds.length - (names.length ? 0.45 : 0)) < 0.04, id);
        for (const name of names) assert.ok(Math.abs(looks.filter((tail) => tail === name).length / seeds.length - 0.1125) < 0.03, `${id} ${name}`);
    }
});

test('three in ten have other claws, of the water dragons half and mostly webbed feet, which no other has', () => {
    for (const { id, category } of FREE) {
        const all = seeds.map((seed) => wildLook(seed, id)?.claws).filter(Boolean), swims = category === 'water', wanted = !clawsFor(paintingOf(id)).length ? 0 : swims ? 0.5 : 0.3;
        assert.ok(Math.abs(all.length / seeds.length - wanted) < 0.05, id);
        if (wanted) assert.ok(Math.abs(all.filter((name) => name === 'webbed').length / all.length - (swims ? 0.75 : 0)) < 0.1, id);
        assert.ok(!(swims && all.includes('hooves')), id);
    }
});

test('two in ten have light eyes, all colours as often', () => {
    for (const { id } of FREE) {
        const all = seeds.map((seed) => wildLook(seed, id)?.iris).filter(Boolean), names = irisesFor(paintingOf(id));
        assert.ok(Math.abs(all.length / seeds.length - 0.2) < 0.03, id);
        for (const name of names) assert.ok(Math.abs(all.filter((one) => one === name).length / all.length - 1 / names.length) < 0.1, `${id} ${name}`);
    }
});

test('nearly every second one has another muzzle, each as often, but none whose own is drawn longer', () => {
    for (const { id } of FREE) {
        const looks = seeds.map((seed) => wildLook(seed, id)).filter((look) => look?.shape !== 'snouty' && !look?.head), all = looks.map((look) => look?.snout).filter(Boolean);
        assert.ok(Math.abs(all.length / looks.length - 0.45) < 0.04, id);
        const names = snoutsFor(paintingOf(id));
        assert.deepEqual([...new Set(all)].sort(), [...names].sort(), id);
        for (const name of names) assert.ok(Math.abs(all.filter((one) => one === name).length / all.length - 1 / names.length) < 0.06, `${id} ${name}`);
        assert.ok(seeds.every((seed) => { const look = wildLook(seed, id); return !(look?.shape === 'snouty' && look.snout); }), id);
    }
});

test('no curled horns beside round cheeks', () => {
    for (const { id } of FREE) assert.ok(seeds.every((seed) => { const look = wildLook(seed, id); return !(look?.shape === 'roundCheeked' && look.horns === 'ram'); }), id);
});

test('three in ten have a fin along the back, of the water dragons more and mostly a sail', () => {
    for (const { id, category } of FREE) {
        const backs = seeds.map((seed) => wildLook(seed, id)?.back).filter(Boolean), swims = category === 'water', wanted = !backFinsFor(paintingOf(id)).length ? 0 : swims ? 0.45 : 0.3;
        assert.ok(Math.abs(backs.length / seeds.length - wanted) < 0.05, id);
        if (wanted) assert.ok(Math.abs(backs.filter((name) => name === 'sail').length / backs.length - (swims ? 0.75 : 0.5)) < 0.1, id);
    }
});

test('one in four has fins behind the cheeks, of the water dragons every second one', () => {
    for (const { id, category } of FREE) {
        const wanted = !finsFor(paintingOf(id)).length ? 0 : category === 'water' ? 0.5 : 0.25;
        assert.ok(Math.abs(seeds.filter((seed) => wildLook(seed, id)?.fins).length / seeds.length - wanted) < 0.04, id);
    }
});

test('one wild dragon in four has another head, one that its kind can carry whole (more, where there are no large horns to get)', () => {
    for (const { id } of FREE) {
        const painted = paintingOf(id), can = grownFor(painted).filter((name) => name !== 'big' && !GROWN[name].animal), looks = seeds.map((seed) => wildLook(seed, id)), found = looks.filter((look) => look?.horns && look.horns !== 'big' && look.horns !== 'buds' && !GROWN[look.horns].animal);
        assert.deepEqual([...new Set(found.map((look) => look.horns))].sort(), can.sort(), id);
        if (can.length) assert.ok(found.length / seeds.length > 0.19 && found.length / seeds.length < (hornsFor(painted).length ? 0.29 : 0.38), `${id} ${found.length / seeds.length}`);
        assert.ok(found.every((look) => look.shape !== 'longHorned'), id);
    }
    assert.ok(!grownFor('sandschnauz').includes('comb'), 'it has a ridge of its own');
});

/** A dragon with another head has its muzzle, and none beside it. */
const sameHead = ({ snout, ...look }, other) => (other?.head ? { ...look, head: other.head } : { ...look, ...(snout && { snout }) });

test('six in ten of a kind that may have other wings are born with them when built by chance, and nothing else about it changes', () => {
    const by = (shown) => seeds.map((seed) => wildLook(seed, 'plitschling', { ...BORN, shown, typical: 0, four: { others: 0 }, neck: 0 })), own = by(false), other = by(true);
    assert.ok(own.every((look) => !look?.wingType));
    assert.ok(Math.abs(other.filter((look) => look?.wingType).length / seeds.length - 0.6) < 0.03 && other.some((look) => look?.wingType === 'dragonfly') && other.some((look) => look?.wingType === 'fins'));
    assert.deepEqual(other.map((look) => { const { wingType, wingClaws, ...rest } = bare(look); return rest; }), own.map((look, i) => sameHead(look ?? {}, other[i])));
});

test('some are born on four legs, some with another neck, some with another skin, and nothing else about them changes', () => {
    for (const kind of ['frostling', 'felsenpurzel', 'skymoon']) {
        const [off, on] = [false, true].map((shown) => seeds.map((seed) => wildLook(seed, kind, { ...BORN, shown, typical: 0 }) ?? {}));
        assert.ok(off.every((look) => !look.gait && !look.neck) && on.some((look) => look.gait === 'four') && on.some((look) => look.neck));
        assert.deepEqual(on.map(bare).map(({ gait, neck, wingType, wingClaws, skin, marks, ...rest }) => rest), off.map(({ marks, ...rest }, i) => sameHead(rest, on[i])));
        assert.ok(on.every(({ skin, marks }) => !skin || (skinsFor(kind).includes(skin) && !(skin === 'chameleon' && marks))), kind);
    }
});

test('most are built like their kind, but each still has eyes, horns and colours of its own', () => {
    for (const kind of ['kohlebauch', 'glitzerfirn', 'skystorm']) {
        const own = KIND_BUILDS[kind], looks = seeds.map((seed) => wildLook(seed, kind, { ...BORN, shown: true, typical: 100 }) ?? {});
        assert.ok(looks.every(({ gait, neck, sort, wingType, shape, stature }) => gait === own.gait && neck === own.neck && (sort || wingType === own.wingType) && (stature === own.stature || ['sturdy', 'slender'].includes(shape))), kind);
        assert.ok(new Set(looks.map((look) => JSON.stringify(look))).size > seeds.length / 2, kind);
    }
});

test('one in four has narrow wings, whatever else it has, but none with small ones', () => {
    const looks = FREE.flatMap(({ id }) => seeds.map((seed) => wildLook(seed, id))), others = looks.filter((look) => look?.wings !== 'small'), narrow = looks.filter((look) => look?.wingShape === 'narrow');
    assert.ok(Math.abs(narrow.length / others.length - 0.25) < 0.04 && narrow.every((look) => look.wings !== 'small') && narrow.some((look) => look.wings === 'large'));
});

test('of those without another head 40 in 100 have horns like those of an animal, each kind of them, where they can grow', () => {
    assert.deepEqual(grownFor('frostling').filter((name) => GROWN[name].animal), ['ram', 'ibex', 'antelope', 'bull']);
    for (const { id } of FREE) {
        const can = grownFor(paintingOf(id)).filter((name) => GROWN[name].animal), isAnimal = (look) => Boolean(GROWN[look?.horns]?.animal);
        const left = seeds.map((seed) => wildLook(seed, id)).filter((look) => look?.shape !== 'longHorned' && (!look?.horns || look.horns === 'buds' || isAnimal(look))), found = left.filter(isAnimal);
        assert.ok(Math.abs(found.length / left.length - (can.length ? 0.4 : 0)) < 0.06, `${id} ${found.length / left.length}`);
        assert.deepEqual([...new Set(found.map(({ horns }) => horns))].sort(), can.sort(), id);
    }
});
