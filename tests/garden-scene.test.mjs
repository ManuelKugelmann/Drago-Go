import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { AREAS, SCENE, STEPS } from '../src/data/garden.js';
import { GARDEN_ART } from '../src/data/gardenArt.js';
import { FEET, WILD } from '../src/data/gardenWild.js';
import { BEHIND, FRONT_SPEED, PLANTS, drawnLayers } from '../src/garden/landscape.js';
import { blades, grassOver, linesOf } from '../src/garden/grass.js';
import { SHAPES, WILD_PLANTS, sceneSvg, shiningSvg, wildPath } from '../src/garden/scene.js';

const all = (look) => ({ done: Object.fromEntries(STEPS.map((step) => [step.id, step.looks[Math.min(look, step.looks.length - 1)].id])) });
const sound = (svg) => !/NaN|undefined|null/.test(svg) && svg.startsWith('<svg') && svg.endsWith('</svg>');

test('every step has a drawing, and no drawing is left without a step', () => {
    for (const step of STEPS) assert.equal(typeof SHAPES[step.shape], 'function', step.id);
    for (const shape of Object.keys(SHAPES)) assert.ok(STEPS.some((step) => step.shape === shape), `${shape} is not used`);
});

test('the scene is drawn soundly when wild, half restored and finished in every look', () => {
    const half = { done: Object.fromEntries(STEPS.slice(0, 10).map((step) => [step.id, step.looks[0].id])) };
    for (const garden of [{ done: {} }, half, all(0), all(1), all(2)]) assert.ok(sound(sceneSvg(garden)));
});

test('a finished step changes the picture, and so does another look', () => {
    const first = STEPS[0];
    const wild = sceneSvg({ done: {} });
    const one = sceneSvg({ done: { [first.id]: first.looks[0].id } });
    const other = sceneSvg({ done: { [first.id]: first.looks[1].id } });
    assert.notEqual(wild, one);
    assert.notEqual(one, other);
    assert.ok(one.includes(first.looks[0].colors[0]) && other.includes(first.looks[1].colors[0]));
});

test('the lantern shines in the dark, in its own colour, once it hangs there', () => {
    const lantern = STEPS.find((step) => step.id === 'lantern');
    lantern.looks.forEach((look, i) => assert.ok(sound(shiningSvg(all(i), true)) && shiningSvg(all(i), true).includes(look.colors[0])));
    for (const svg of [shiningSvg(all(0)), shiningSvg({ done: {} }, true)]) assert.ok(sound(svg) && !svg.includes('garden-glow'));
});

test('the windows of the tree house are lit in the dark, once it stands', () => {
    assert.ok(shiningSvg(all(0), true).includes('garden-window'));
    for (const svg of [shiningSvg(all(0)), shiningSvg({ done: {} }, true)]) assert.ok(!svg.includes('garden-window'));
});

test('wild places take painted plants when their pictures are there, and none are left in a finished garden', () => {
    const art = (name) => `art/${name}.webp`;
    assert.ok(!sceneSvg({ done: {} }).includes('<image'));
    assert.ok(sound(sceneSvg({ done: {} }, art)) && sceneSvg({ done: {} }, art).includes('href="art/bush.webp"'));
    assert.ok(!sceneSvg(all(0), art).includes('<image'));
});

test('every area has its own wild plants on the lawn, which go with the first thing that is built there', () => {
    assert.deepEqual(Object.keys(WILD), AREAS.map(({ id }) => id));
    for (const name of WILD_PLANTS) assert.ok(existsSync(new URL(`../public/art/${wildPath(name)}.webp`, import.meta.url)), name);
    for (const [area, plants] of Object.entries(WILD)) for (const [name, x, y, size] of plants) {
        assert.ok(x > 0 && x < SCENE.width && y > 380 && y < 570 && size > 40, `${area}: ${name} at ${x}, ${y}`);
        assert.ok(!name.includes('reeds') || area === 'pond', `${area}: reeds only grow where it is wet`);
    }
    const count = (garden) => sceneSvg(garden, (name) => name).match(/<image/g).length, nest = STEPS[0];
    assert.equal(count({ done: {} }) - count({ done: { [nest.id]: nest.looks[0].id } }), WILD.nest.length);
});

test('grass of the painted lawn grows over the feet of what was built, inside the thing and nowhere else', () => {
    const svg = sceneSvg(all(0), undefined, (step) => `${step}.webp`, 'lawn.webp');
    assert.ok(sound(svg));
    for (const [id, feet] of Object.entries(FEET)) {
        const [x, y, width, height] = GARDEN_ART[id];
        assert.ok(svg.includes(`<clipPath id="grass-${id}">`) && svg.includes(`url(#grass-${id})`), id);
        for (const [from, to, down] of feet) assert.ok(from >= x - 6 && to <= x + width + 6 && from < to && down > 0 && down <= y + height, `${id}: ${from}, ${to}, ${down}`);
    }
    assert.ok(sceneSvg({ done: {} }, (name) => name, undefined, 'lawn.webp').includes('grass-wild-'), 'and over the feet of wild bushes');
    assert.ok(!sceneSvg(all(0), undefined, (step) => `${step}.webp`).includes('clipPath'), 'without the painting there is none');
    assert.equal(grassOver('x', [], 'lawn.webp', SCENE), '');
});

test('blades stand on the line of the feet, no higher than they may, and always the same', () => {
    const level = linesOf([[100, 160, 500]])[0], line = blades(level, 12), ys = [...line.matchAll(/-?[\d.]+ (-?[\d.]+)/g)].map(([, y]) => +y);
    assert.equal(line, blades(level, 12));
    assert.ok(Math.min(...ys) < 495 && Math.min(...ys) >= 488 && Math.max(...ys) <= 509);
});

test('feet beside each other are one line without steps, those apart are not', () => {
    assert.deepEqual(linesOf([[40, 80, 20], [0, 50, 10], [90, 100, 5]]), [[[0, 10], [25, 10], [60, 20], [80, 20]], [[90, 5], [95, 5], [100, 5]]]);
    for (const [id, feet] of Object.entries(FEET)) for (const line of linesOf(feet)) assert.ok(line.every(([x], i) => !i || x > line[i - 1][0]), id);
});

test('every finished step takes its painted picture when it is there, keeps its shadow, and lies where it is drawn', () => {
    const thing = (step, look) => `things/${step}-${look}.webp`;
    for (const look of [0, 1, 2]) {
        const svg = sceneSvg(all(look), undefined, thing);
        assert.ok(sound(svg));
        for (const step of STEPS) assert.ok(svg.includes(`href="${thing(step.id, step.looks[look].id)}"`), step.id);
    }
    const svg = sceneSvg(all(0), undefined, thing);
    assert.ok(svg.includes('<ellipse'));
    for (const id of ['ladder', 'house', 'swing', 'flag']) assert.ok(svg.indexOf(`things/${id}-`) > svg.indexOf('things/tree-'), `${id} is not hidden by the crown`);
    assert.deepEqual(Object.keys(GARDEN_ART).sort(), STEPS.map((step) => step.id).sort());
    for (const [id, [x, y, width, height]] of Object.entries(GARDEN_ART)) assert.ok(width > 20 && height > 20 && x < 0 && x + width > 0 && y < 0, id);
});

test('there is a picture for every look, and no picture without one', () => {
    const files = readdirSync(new URL('../public/art/garden/things/', import.meta.url)).sort();
    assert.deepEqual(files, STEPS.flatMap((step) => step.looks.map((look) => `${step.id}-${look.id}.webp`)).sort());
});

test('every layer of the landscape has a drawing to fall back on, and far ones move less', () => {
    const drawn = drawnLayers();
    for (const id of [...BEHIND.filter((layer) => layer.art).map((layer) => layer.id), 'lawn']) assert.ok(sound(drawn[id]), id);
    BEHIND.forEach((layer, i) => assert.ok(layer.speed < 1 && (i === 0 || layer.speed > BEHIND[i - 1].speed), layer.id));
});

test('no plant in front hides what stands low in the scene once it is brought to the middle', () => {
    for (const view of [390, 480, 560]) for (const step of STEPS.filter((one) => one.at[1] >= 550)) {
        const pan = Math.max(0, Math.min(SCENE.width - view, step.at[0] - view / 2));
        for (const plant of PLANTS) {
            const away = Math.abs(plant.x - FRONT_SPEED * pan - (step.at[0] - pan));
            assert.ok(away > plant.height * 0.4 + 20, `${step.id} behind ${plant.art} at ${plant.x} (view ${view}): ${Math.round(away)}`);
        }
    }
});
