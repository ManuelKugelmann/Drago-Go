// The feathers of a dragon's wing stay at its arm, and what lies on its skin stays there, however it leaps, turns and flies: only what hangs on it comes after (src/dragons/form/trail.js, shade.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BufferGeometry, Vector3 } from 'three';
import { OTHER_WINGS } from '../src/data/dragonBuilds.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { createForm } from '../src/dragons/form/form.js';
import { headingOf, movesOf } from '../src/dragons/form/moves.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { BODY, CARD } from '../src/dragons/form/shade.js';
import { GRAIN } from '../src/dragons/form/wing-shade.js';
import { act, createMotion, frameOf, letLookAhead, letMorph, letPose, letPuff, letTurn, setLook, step } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url);
function sharedOf(name) {
    const raw = readFileSync(file(`${name}-coarse.bin`)), rig = JSON.parse(readFileSync(file(`${name}-coarse.json`)));
    return { name, rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), fins: Infinity, lines: null, geometry: new BufferGeometry(), map: null, skins: null, growths: null, head: null };
}
/** The rule of the shader that says what comes after, as it stands there: up to which place between its root, 0, and its tip, 1. */
const LAST = Number(BODY.winged.vertexShader.match(/if \(rough < -2\.5 && made\.z < ([\d.]+)\) transformed \+= \(hair\.x \* vec3\(position\.z, 0\., -position\.x\) \+ vec3\(0\., hair\.y, 0\.\)\) \* made\.z \* made\.z/)?.[1] ?? NaN);
const meshOf = (form) => form.group.getObjectsByProperty('isSkinnedMesh', true)[0], pointsOf = (form) => Array.from({ length: meshOf(form).geometry.attributes.position.count }, (_, i) => i);
/** -> (point) => where it is, as the graphics card works it out: first what comes after, then its bones. */
function seenOn(form, [round, high]) {
    const mesh = meshOf(form), { position, made, rough } = mesh.geometry.attributes;
    form.group.updateMatrixWorld(true);
    mesh.skeleton.update();
    return (point) => {
        const at = new Vector3().fromBufferAttribute(position, point), place = made.getZ(point);
        if (rough.getX(point) === CARD && !(place >= LAST)) at.add(new Vector3(round * at.z, high, -round * at.x).multiplyScalar(place ** 2));
        return mesh.applyBoneTransform(point, at);
    };
}
/** What a dragon does one after the other, each for so many pictures, and what is seen of it then. */
const DOES = [['happy'], ['spin'], ['pounce'], ['flutter'], ['startle'], [null, { facing: 'left' }], [null, { pose: 'fly' }], [null, { facing: 'right' }], [null, { pose: 'stand' }], [null, { pose: 'sit' }]], PICTURES = 75, EVERY = 3;
function afternoon(form, species, look) {
    const motion = createMotion({ mood: 'calm', facing: 'right' }, seeded(5));
    letTurn(motion); letPose(motion, true); letMorph(motion, true); letLookAhead(motion); letPuff(motion, species, new Set());
    for (const [name, changes] of DOES) {
        if (changes) setLook(motion, changes); else act(motion, name);
        for (let i = 0; i < PICTURES; i++) {
            step(motion, 1 / 30);
            if (i % EVERY) continue;
            const frame = frameOf(motion), moves = movesOf(form.rest, frame, Math.cos(headingOf(frame)), null);
            form.pose(moves);
            look(name ?? Object.values(changes)[0], moves.hair ?? [0, 0]);
        }
    }
}
const FEATHERED = OTHER_WINGS.feathers.filter((species) => KIND_FORMS[species]), OFF = 0.075, MOST = [0.34, 0.07]; // heights: so far from the skin of their arm the roots of its feathers are at the most, also at rest; the farthest anything swings (trail.js)

test('the feathers of a wing stay at their arm in every leap, turn and flight, on two legs and on four', () => {
    let swung = 0;
    for (const species of FEATHERED) for (const gait of [undefined, 'four']) {
        const form = createForm(sharedOf(KIND_FORMS[species]), { dragon: { species, seed: 7, look: { wingType: 'feathers', ...(gait && { gait }) } }, growth: 0.6, fed: 0.65 }), { rough, uv, skinIndex } = meshOf(form).geometry.attributes, order = Object.keys(form.rest.at);
        const roots = pointsOf(form).filter((p) => rough.getX(p) === CARD && uv.getY(p) >= GRAIN.plumes && (uv.getY(p) - GRAIN.plumes) % 2 < 1e-4), arm = pointsOf(form).filter((p) => rough.getX(p) !== CARD && order[skinIndex.getX(p)].startsWith('wing'));
        assert.ok(roots.length > 60 && arm.length > 100, `${species}: ${roots.length} ${arm.length}`);
        const held = (what, hair) => {
            const seen = seenOn(form, hair), skin = arm.map(seen), far = Math.max(...roots.map((p) => { const at = seen(p); return Math.min(...skin.map((one) => one.distanceTo(at))); }));
            assert.ok(far < OFF, `${species} ${gait ?? 'two'}, ${what}: its feathers are ${far.toFixed(3)} from their arm`);
        };
        afternoon(form, species, (what, hair) => { swung = Math.max(swung, Math.abs(hair[0])); held(what, hair); });
        for (const side of [1, -1]) held('the farthest swing', MOST.map((most) => side * most));
    }
    assert.ok(swung > 0.1, `it was thrown about: ${swung}`);
});

test('an ear that lies on the skin stays there, and a mane does come after', () => {
    const moved = (look, chosen) => {
        const form = createForm(sharedOf('frostling'), { dragon: { species: 'frostling', seed: 7, look }, growth: 0.6, fed: 0.65 }), { rough, made, uv } = meshOf(form).geometry.attributes, [still, thrown] = [[0, 0], MOST].map((hair) => seenOn(form, hair));
        const cards = pointsOf(form).filter((p) => rough.getX(p) === CARD && uv.getY(p) < GRAIN.skin && chosen(made.getZ(p)));
        assert.ok(cards.length > 0, JSON.stringify(look));
        return cards.map((p) => still(p).distanceTo(thrown(p)));
    };
    assert.equal(Math.max(...moved({ ears: 'disc' }, (place) => place > 1.01)), 0);
    const mane = moved({ crest: 'swept fur' }, (place) => place <= 1);
    assert.ok(Math.max(...mane) > 0.03 && Math.min(...mane) === 0, `${Math.min(...mane)} ${Math.max(...mane)}`);
});
