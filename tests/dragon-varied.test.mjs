// What a wild dragon has of its own besides its build (src/dragons/form/varied.js, src/data/dragonVaried.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { wildLook } from '../src/care/wild.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { EARS, earsOf, GROWTHS, growthsOf, INSTEAD_OF, KIND_GROWTHS, MATERIALS } from '../src/data/dragonGrowths.js';
import { EYE_CUTS } from '../src/data/dragonEyeCuts.js';
import { IRIS_SIZES, PUPIL_SIZES, PUPILS } from '../src/data/dragonPupils.js';
import { TEETH } from '../src/data/dragonTeeth.js';
import { TONGUES } from '../src/data/dragonTongues.js';
import { EARS_OF, FACES, GROWS, KEEPS, OFTEN } from '../src/data/dragonVaried.js';
import { SPECIES } from '../src/data/dragons.js';
import { formFor } from '../src/dragons/form/which.js';
import { asPainted, paintingOf } from '../src/dragons/kinds.js';
import { variedAtBirth } from '../src/dragons/form/varied.js';

const seeds = Array.from({ length: 800 }, (_, i) => (i * 2654435761 + 17) >>> 0), KINDS = SPECIES.filter(({ id }) => KIND_GROWTHS[id]);

test('varied: all there is to choose from can be drawn', () => {
    for (const [material, ways] of Object.entries(GROWS)) for (const [part, names] of Object.entries(ways)) assert.ok(MATERIALS[material] && names.length && names.every((name) => Object.hasOwn(GROWTHS[part], name)), `${material} ${part}`);
    for (const material of Object.keys(GROWS)) if (GROWS[material].ridge.includes('sail')) assert.ok(MATERIALS[material].ribbon, `a sail of ${material} is in one piece`);
    for (const names of Object.values(EARS_OF)) assert.ok(names.every((name) => EARS[name]));
    const known = { pupils: PUPILS, pupilSize: PUPIL_SIZES, irisSize: IRIS_SIZES, eyeCut: EYE_CUTS, teeth: TEETH, tongue: TONGUES };
    for (const [what, names] of Object.entries(FACES)) assert.ok(OFTEN[what] && names.every((name) => Object.hasOwn(known[what], name)), what);
});

test('varied: told by its own number, about as often as it should be', () => {
    for (const { id, category } of KINDS) {
        const all = seeds.map((seed) => variedAtBirth(seed, id, category));
        assert.deepEqual(variedAtBirth(seeds[3], id, category), all[3]);
        for (const [what, share] of Object.entries(OFTEN)) {
            const often = (all.filter((own) => own[what]).length / all.length) * 100, never = KEEPS[id]?.includes(what) || (Object.hasOwn(GROWTHS, what) && !GROWS[KIND_GROWTHS[id][what]?.split(' ')[1] ?? KIND_GROWTHS[id].ridge.split(' ')[1]][what]);
            assert.ok(never ? often === 0 : Math.abs(often - share) < 7, `${id} ${what}: ${often}`);
        }
    }
});

test('varied: a kind keeps what it is made of and what it is known by', () => {
    for (const { id, category } of KINDS) {
        const kind = growthsOf({ species: id }), made = kind.ridge[1], fins = JSON.parse(readFileSync(new URL(`../public/art/dragons/form/${KIND_FORMS[id]}-coarse.json`, import.meta.url))).grow.fins;
        for (const [part, places] of Object.entries(INSTEAD_OF)) if (part !== 'beard' && part !== 'ears' && !kind[part] && places.some((place) => fins.includes(place))) assert.ok(KEEPS[id]?.includes(part), `${id}: what is painted there would go away for another ${part}`);
        for (const seed of seeds.slice(0, 200)) for (const [part, grown] of Object.entries(growthsOf({ species: id, look: variedAtBirth(seed, id, category) }))) if (part !== 'ears') assert.equal(grown[1], kind[part]?.[1] ?? made, `${id} ${part}`);
    }
});

test('varied: nothing stands where an older part of its look is, and no large ears before a shield or a fan', () => {
    for (const { id, category } of KINDS) for (const seed of seeds.slice(0, 200)) {
        const own = variedAtBirth(seed, id, category, { back: 'sail', tail: 'fan', fins: 'cheek', iris: 'green' }), [shielded, fanned] = ['shield', 'rainbow'].map((horns) => variedAtBirth(seed, id, category, { horns }));
        assert.ok(!own.ridge && !own.plume && !own.ears && !own.pupils, id);
        assert.ok((shielded.ears ?? 'disc') === 'disc' && (fanned.ears ?? 'none') === 'none', id);
    }
});

test('varied: every one that is born has a form that shows all it has', () => {
    for (const { id } of SPECIES) for (const seed of seeds.slice(0, 300)) { const born = asPainted({ species: id, look: wildLook(seed, id) }); assert.ok(formFor(born) && formFor(born) === KIND_FORMS[born.species], JSON.stringify(born)); }
});

test('varied: what all of a kind have on their heads counts, too', () => {
    assert.ok(seeds.slice(0, 200).every((seed) => earsOf(asPainted({ species: 'skyrainbow', look: wildLook(seed, 'skyrainbow') })) === null));
});

test('varied: only for those that are born as they are shown now', () => {
    const now = seeds.map((seed) => wildLook(seed, 'moosruecken')), before = seeds.map((seed) => wildLook(seed, 'moosruecken', { shown: false, typical: 0, four: { others: 0 }, neck: 0 })), has = (look) => Object.keys(OFTEN).some((what) => look?.[what]);
    assert.ok(now.filter(has).length > seeds.length * 0.8 && !before.some(has));
});
