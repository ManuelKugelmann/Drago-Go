// Other muzzles on a dragon as a 3D form (src/dragons/form/muzzle.js): each a profile of its own, the eyes and the neck stay, the lips stay together, no skin is turned inside out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { BLUNT, isBeaked, SNOUTS } from '../src/data/dragonSnouts.js';
import { facing, muzzled, muzzleOf } from '../src/dragons/form/muzzle.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { beakOf, teethOf, tintOf } from '../src/dragons/form/tint.js';
import { isUnpainted } from '../src/dragons/form/which.js';

const formOf = (kind) => { const file = (end) => new URL(`../public/art/dragons/form/${KIND_FORMS[kind]}-coarse.${end}`, import.meta.url), raw = readFileSync(file('bin')), rig = JSON.parse(readFileSync(file('json'))); return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)) }; };
const forms = Object.fromEntries(Object.keys(KIND_FORMS).map((kind) => [kind, formOf(kind)]));
const moved = (put, at, jaw = 0) => { const out = [0, 0, 0]; put(...at, jaw, out); return at.map((value, i) => value + out[i]); };

test('muzzles: ahead of its eyes only, and nothing is turned over', () => {
    for (const [kind, { rig, surface }] of Object.entries(forms)) {
        const place = muzzleOf(rig, surface), { from, long, lip } = place, eye = rig.sockets.eyeL.at;
        assert.ok(long > 0.05 && long < 0.25 && lip < eye[1] && lip > eye[1] - 0.17, `${kind}: ${JSON.stringify(place)}`);
        for (const snout of Object.keys(SNOUTS)) {
            const put = muzzled({ snout }, place), told = `${kind} ${snout}`;
            assert.deepEqual(moved(put, eye), eye, told);
            assert.deepEqual(moved(put, [from + long, lip - 0.3, 0.02]), [from + long, lip - 0.3, 0.02], `${told}: its breast`);
            let before = -Infinity;
            for (let u = 0; u <= 1; u += 0.05) {
                const x = from + u * long, [ahead, bridge] = moved(put, [x, lip + 0.05, 0]), [, chin] = moved(put, [x, lip - 0.05, 0], 1), [, , side] = moved(put, [x, lip, 0.05]);
                assert.ok(ahead > before && bridge > chin + 0.02 && side > 0.01, `${told} at ${u}: ${[ahead, bridge, chin, side]}`);
                before = ahead;
            }
            const out = [0, 0, 0];
            facing(put, from + long / 2, lip + 0.05, 0.01, 0, [0, 1, 0], out);
            assert.ok(Math.abs(Math.hypot(...out) - 1) < 1e-6 && out[1] > 0.6, `${told}: ${out}`);
        }
    }
});

test('muzzles: no two of them have the same profile, and a small one has less of it', () => {
    const { rig, surface } = forms.frostling, place = muzzleOf(rig, surface), points = [0.3, 0.6, 1].flatMap((u) => [[u, 0.05, 0, 0], [u, 0, 0.05, 0], [u, -0.04, 0, 1]]);
    const profile = (snout, growth = 1) => { const put = muzzled({ snout }, place, growth); return points.flatMap(([u, y, z, jaw]) => { const out = [0, 0, 0]; put(place.from + u * place.long, place.lip + y, z, jaw, out); return out; }); };
    const size = (list) => Math.hypot(...list), names = Object.keys(SNOUTS);
    names.forEach((one, i) => names.slice(i + 1).forEach((two) => { const a = profile(one), b = profile(two); assert.ok(size(a.map((value, k) => value - b[k])) > 0.018, `${one} and ${two}: ${size(a.map((value, k) => value - b[k]))}`); }));
    for (const name of names) assert.ok(size(profile(name, 0)) < size(profile(name)), name);
    assert.equal(muzzled({}, place), null);
    assert.equal(muzzled({ snout: 'toString' }, place), null);
});

test('muzzles: a kind whose own snout runs out narrow has a blunter nose, a hatchling more of it; another snout takes its place', () => {
    for (const [kind, much] of Object.entries(BLUNT.kinds)) {
        assert.ok(forms[kind] && much > 0 && much <= 1, kind);
        const { rig, surface } = forms[kind], place = muzzleOf(rig, surface), nose = [place.from + place.long * 0.95, place.lip, 0.03], broader = (growth) => moved(muzzled({}, place, growth, kind), nose)[2] - nose[2];
        assert.ok(broader(0) > broader(1) && broader(1) > 0 && broader(0) < 0.02, `${kind}: ${broader(0)} ${broader(1)}`);
        const put = muzzled({}, place, 0, kind), ahead = (high, jaw) => moved(put, [place.from + place.long, place.lip + high, 0.02], jaw)[0];
        assert.ok(ahead(0.05, 0) > ahead(0, 0) && ahead(0, 1) > ahead(-0.05, 1) && Math.abs(ahead(0, 0) - ahead(0, 1)) < 1e-9, `${kind}: its nose lies ahead of its chin, its lips on each other`);
        assert.deepEqual(moved(muzzled({ snout: 'fox' }, place, 1, kind), nose), moved(muzzled({ snout: 'fox' }, place), nose), kind);
    }
    assert.equal(muzzled({}, muzzleOf(forms.felsenpurzel.rig, forms.felsenpurzel.surface), 1, 'felsenpurzel'), null);
});

test('muzzles: a beak is of horn, has no teeth and is shown on every device', () => {
    const beaked = Object.keys(SNOUTS).filter((snout) => isBeaked({ snout })), { rig, surface } = forms.gipfelgucker;
    assert.ok(beaked.length > 1);
    for (const snout of beaked) {
        const dragon = { species: 'gipfelgucker', look: { snout, teeth: 'gator' } }, { beakTone, beakAt } = beakOf(dragon, rig, surface, tintOf(dragon));
        assert.ok(beakTone.value.every((value) => value > 0 && value <= 1) && beakAt.value[0] < beakAt.value[1], snout);
        assert.equal(teethOf(dragon)[0][1], 0, snout);
        assert.ok(isUnpainted(dragon), snout);
    }
    assert.equal(beakOf({ species: 'gipfelgucker', look: { snout: 'fox' } }, rig, surface, tintOf({ species: 'gipfelgucker' })).beakTone.value[3], 0);
    assert.ok(!isUnpainted({ species: 'gipfelgucker', look: { snout: 'fox' } }));
});
