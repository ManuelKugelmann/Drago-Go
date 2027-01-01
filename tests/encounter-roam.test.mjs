// What a dragon does in the meeting place, and how the place lies on the screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TALL, betweenFrames, frameFor, hang, isWide } from '../src/encounter/frame.js';
import { hangBubble } from '../src/encounter/lay.js';
import { lightOf, weathered } from '../src/encounter/light.js';
import { FAIR, WEATHERS } from '../src/map/weather.js';
import { begin, next } from '../src/encounter/roam.js';
import { goAlong, secondsAlong } from '../src/encounter/way.js';
import { facingOn } from '../src/scene3d/facing.js';
import { existsSync, readFileSync } from 'node:fs';
import { LIGHTS } from '../src/data/light.js';
import { MEETING_LINES, PLACES } from '../src/data/meetings.js';
import { SCENES } from '../src/data/scenes.js';

const chances = (...values) => () => values.shift() ?? 0.5;
const SOME = [0, 0.1, 0.29, 0.31, 0.5, 0.59, 0.61, 0.8, 0.99];

test('a meeting begins with hiding, playing or coming; the first friend always comes', () => {
    assert.equal(begin({ calm: false, random: chances(0.1, 0.2) }).state.peeps, true);
    assert.deepEqual(begin({ calm: false, random: chances(0.6, 0.2) }).way, ['hide1', 'front']);
    assert.deepEqual(begin({ calm: false, random: chances(0.9, 0.2) }).way, ['front']);
    for (const value of SOME) {
        const { state, way } = begin({ calm: true, random: () => value });
        assert.equal(state.spot, 'front');
        assert.deepEqual(way, ['front']);
    }
});

test('a wrong answer never makes it run off or hide, whatever chance says', () => {
    const here = { spot: 'front', peeps: false };
    for (const event of ['missed', 'fed', 'played']) assert.deepEqual(next(here, event), { state: here, way: [], line: null });
});

test('between the tasks of a run it stays with the child; one that hid at first comes when it is found', () => {
    const here = { spot: 'front', peeps: false };
    assert.deepEqual(next(here, 'solved'), { state: here, way: [], line: null });
    const hidden = begin({ calm: false, random: chances(0.1, 0.2) }).state, found = next(hidden, 'found');
    assert.deepEqual([found.state.spot, found.state.peeps, found.way.at(-1), found.line], ['front', false, 'front', 'found']);
    assert.deepEqual(next(found.state, 'solved').state, found.state);
});

test('whatever happens it ends at the front or waits where it can be tapped, and where the place is flat it is at the front', () => {
    for (const a of SOME) for (const b of SOME) {
        const first = begin({ calm: false, random: chances(a, b) });
        const second = next(first.state, 'solved');
        for (const { state, way } of [first, second]) {
            assert.ok(state.spot === 'front' || state.peeps);
            if (way.length) assert.equal(way.at(-1), state.spot);
        }
        const still = next(second.state, 'still');
        assert.equal(still.state.spot, 'front');
        assert.equal(still.line, second.state.peeps ? 'found' : null);
    }
});

test('every line it may say is written', () => {
    for (const key of ['hello', 'back', 'hides', 'found', 'ask']) assert.ok(MEETING_LINES[key]?.length > 0, key);
});

test('its ways start and end on the ground, and it looks where it goes', () => {
    const from = [0, 0, 0], to = [2, 0, -3];
    for (const leaps of [false, true]) {
        assert.deepEqual(goAlong([from, to], 0, leaps), from);
        assert.ok(goAlong([from, to], 1, leaps).every((value, i) => Math.abs(value - to[i]) < 1e-9));
        assert.equal(goAlong([from, to], 0.5, leaps)[1] > 0.5, leaps);
    }
    assert.ok(secondsAlong([from, to]) > secondsAlong([from, [0.1, 0, 0]]));
    const ways = { right: [3, 0, 0], left: [-2, 0, 1], front: [0.5, 0, 5], back: [0.7, 0, -7.5], backRight: to, backLeft: [-2, 0, -2] };
    for (const [facing, spot] of Object.entries(ways)) assert.equal(facingOn(from, spot), facing);
    assert.equal(facingOn(from, [0.1, 0, -0.1], 'left'), 'left');
});

test('with a question or with a line that helps under it, the dragon keeps its size and its place', () => {
    for (const [width, height] of [[360, 640], [360, 720], [360, 800], [412, 915], [768, 1024]]) for (const high of [210, 270]) {
        const [short, long] = [70, Math.min(160, height * 0.2)].map((speech) => frameFor({ width, height, panel: { width, height: high }, speech }));
        assert.deepEqual([long.unit, long.y], [short.unit, short.y], `${width}x${height}`);
    }
});

test('the dragon has room on every screen, also with a task beside or below it', () => {
    for (const [width, height] of [[320, 568], [360, 640], [360, 780], [412, 915], [768, 1024], [1024, 768], [1440, 900], [780, 360]]) {
        for (const panel of [null, { width: Math.min(420, width), height: 330 }]) {
            const { unit, x, y, window } = frameFor({ width, height, panel }), name = `${width}x${height}${panel ? ' with a task' : ''}`;
            assert.ok(y - unit * TALL >= 62, `${name}: its head is under the name`);
            assert.ok(y <= height - (panel && width <= height ? panel.height : 0), `${name}: its feet are covered`);
            assert.ok(x + unit * 1.2 <= width - (panel && width > height ? panel.width : 0), `${name}: the task covers it`);
            assert.ok(unit * TALL >= 90, `${name}: the dragon is too small, ${unit * TALL}`);
            assert.ok(Math.abs((window.right - window.left) * unit - width) < 1e-6 && Math.abs((window.top - window.bottom) * unit - height) < 1e-6, `${name}: the picture is stretched`);
        }
    }
    // the dragon makes room for a question that takes more lines, and its head stays under the bubble
    for (const speech of [70, 110, 150]) {
        const { unit, y } = frameFor({ width: 360, height: 640, panel: { width: 360, height: 230 }, speech });
        assert.ok(y - unit * TALL >= 62 + speech, `the bubble of ${speech} px lies on its head`);
    }
    // no room for all of it: the face stays free, the feet are behind the answers
    for (const [height, card, speech] of [[437, 200, 120], [437, 206, 150], [568, 290, 170]]) {
        const { unit, y } = frameFor({ width: 246, height, panel: { width: 246, height: card }, speech }), head = y - unit * TALL;
        assert.ok(unit * TALL >= 88, 'it is too small');
        assert.ok(head >= Math.min(62 + speech, height - card - unit), `${height}, ${speech}: the bubble lies on its head`);
        assert.ok(height - card - head >= unit, `${height}, ${speech}: less than half of it is to be seen`);
    }
    // nothing lies under its feet that could hide them: they stay on the screen and above the wishes
    for (const [width, height, panel, under] of [[568, 250, { width: 300, height: 250 }, 14], [320, 380, null, 150]]) {
        assert.ok(frameFor({ width, height, panel, speech: 120 }).y <= height - under, `${width}x${height}: its feet are gone`);
    }
    const a = frameFor({ width: 360, height: 780 }), b = frameFor({ width: 360, height: 780, panel: { width: 360, height: 400 } });
    assert.deepEqual(betweenFrames(a, b, 0), a);
    assert.ok(Math.abs(betweenFrames(a, b, 1).y - b.y) < 1e-9);
});

test('the bubble hangs over the head, stays on the screen and beside the answers', () => {
    const hung = (at, wide = 300) => {
        const style = { setProperty(name, value) { this[name] = value; } };
        hangBubble({ offsetWidth: wide, offsetHeight: 90, style }, { y: 500, height: 200, top: 60, right: 360, ...at });
        return { middle: parseFloat(style.left), top: parseFloat(style.top), tail: parseFloat(style['--tail']) };
    };
    assert.deepEqual(hung({ x: 180 }), { middle: 180, top: 200, tail: 174 });
    assert.equal(hung({ x: 20 }).middle, 158, 'off the left edge');
    assert.equal(hung({ x: 350 }).middle, 202, 'under the answers');
    assert.equal(hung({ x: 180, height: 420 }).top, 60, 'on the name');
    for (const x of [0, 90, 360]) assert.ok(hung({ x }).tail >= 24 && hung({ x }).tail <= 264, 'the tail left the bubble');
});

test('the flat painting moves sideways to level ground, a little larger at most, or stays where it hung', () => {
    const plain = ({ off, ...at }) => at;
    for (const [width, height] of [[246, 437], [390, 780], [568, 320], [780, 360], [1024, 600], [1180, 800], [1920, 1080]]) {
        for (const panel of [null, isWide(width, height) ? { width: width * 0.45, height } : { width, height: height * 0.35 }]) {
            const { x, y: feet } = frameFor({ width, height, panel }), usual = hang({ width, height, feet, floor: 0.6 });
            assert.deepEqual(plain(hang({ width, height, feet, floor: 0.6, x })), plain(usual), 'without level ground named it hangs in the middle');
            for (const level of [[[0.34, 0.6]], [[0.48, 0.68]], [[0.05, 0.1], [0.9, 0.95]], [[0, 1]]]) {
                const { off, ...at } = hang({ width, height, feet, floor: 0.6, x, level }), under = (x - at.left) / at.width, where = `${width}x${height} ${JSON.stringify(level)}`;
                assert.ok(at.left <= 0 && at.left + at.width >= width && at.top <= 0 && at.top + at.height >= height, `${where}: a gap`);
                assert.ok(Math.abs((feet - at.top) / at.height - 0.64) < 1e-9, `${where}: the feet left the ground`);
                assert.ok(at.width <= usual.width * 1.15 + 1e-9, `${where}: too large`);
                if (off) assert.deepEqual(at, plain(usual), `${where}: moved though nothing is gained`);
                else assert.ok(level.some(([from, to]) => under >= from - 1e-9 && under <= to + 1e-9), `${where}: ${under} is not level`);
            }
        }
    }
    const wide = frameFor({ width: 1180, height: 800, panel: { width: 560, height: 800 } }), at = (level) => hang({ width: 1180, height: 800, feet: wide.y, floor: 0.7, x: wide.x, level });
    assert.equal(at(SCENES.water.level).off, false, 'beside the answers the pond can be moved');
    assert.equal(at(SCENES.forest.level).off, true, 'the way through the forest is too far off: a stone lies there');
});

test('a wide window shows the wide painting of a place, and the dragon stands on level ground in it or on a stone', () => {
    for (const [id, { wide }] of Object.entries(SCENES)) {
        assert.equal(Boolean(wide && !wide.art), Boolean(PLACES[id].wide), `${id}: a wide painting that the flat place does not know, or the other way round`);
        if (!wide) continue;
        const { floor, level, shape, stone } = wide, bytes = readFileSync(new URL(`../public/art/${wide.art ?? `deep/${id}-wide-behind`}.webp`, import.meta.url)), side = (at) => (bytes.toString('latin1', 12, 16) === 'VP8X' ? 1 + bytes.readUIntLE(at + 24, 3) : bytes.readUInt16LE(26 + (at * 2) / 3) & 0x3fff);
        assert.ok(Math.abs(shape - side(0) / side(3)) < 0.01, `${id}: ${shape} is not its shape, ${side(0)} x ${side(3)}`);
        assert.equal(Boolean(wide.near), existsSync(new URL(`../public/art/deep/${id}-wide-near.webp`, import.meta.url)), `${id}: near`);
        for (const [width, height] of [[844, 390], [1024, 768], [1180, 800], [1280, 720], [1920, 1000], [2560, 1080]]) for (const panel of [null, { width: Math.min(420, width * 0.46) + (height < 560 ? 0 : Math.max(24, width * 0.3 - 220)), height }]) {
            const { x, y: feet } = frameFor({ width, height, panel }), { off, ...at } = hang({ width, height, feet, x, floor, level, painting: shape }), where = `${id}, ${width}x${height}`;
            assert.ok(at.left <= 0 && at.left + at.width >= width && at.top <= 0 && at.top + at.height >= height, `${where}: a gap`);
            assert.ok(!off || stone, `${where}: no level ground under the feet`);
        }
    }
});

test('the scenes name level ground and a stone in a way the scene understands', () => {
    for (const [id, { floor, before, level, stone, washed }] of Object.entries(SCENES)) {
        if (before !== undefined) assert.ok(before > floor && before < 0.9, `${id}: before`);
        for (const [from, to] of level ?? []) assert.ok(from >= 0 && from < to && to <= 1, `${id}: level`);
        assert.ok([undefined, 'always', 'unlevel'].includes(stone), `${id}: stone`);
        if (stone === 'unlevel') assert.ok(level, `${id}: a stone for unlevel ground, but no level ground named`);
        if (washed) assert.ok(stone, `${id}: water without a stone`);
    }
});

test('the flat painting covers every screen, with its ground under the feet', () => {
    for (const [width, height] of [[320, 568], [360, 780], [768, 1024], [1440, 900], [780, 360]]) {
        for (const share of [0.3, 0.6, 0.85]) for (const floor of [0.42, 0.55, 0.7]) {
            const feet = height * share, at = hang({ width, height, feet, floor });
            assert.ok(at.left <= 0 && at.left + at.width >= width && at.top <= 0 && at.top + at.height >= height, `${width}x${height}: a gap`);
            assert.ok((feet - at.top) / at.height > floor, 'it stands in the air');
        }
    }
});

test('whatever stands in a meeting place has a picture and exactly one way to say where it stands', () => {
    for (const [place, { hides, cards, flat, stones = [] }] of Object.entries(PLACES)) {
        for (const card of [...hides, ...cards, ...flat, ...stones]) {
            assert.ok(existsSync(new URL(`../public/art/${card.art}.webp`, import.meta.url)), `${place}: ${card.art}`);
            assert.equal(['x', 'side', 'seam'].filter((key) => key in card).length, 1, `${place}: ${card.art}`);
            for (const key of ['side', 'seam']) if (key in card) assert.equal(Math.abs(card[key]), 1, `${place}: ${card.art}`);
        }
    }
});

test('by day a meeting looks as it is painted; later it is darker, and the dragon is always the brightest', () => {
    const sum = ([r, g, b]) => r + g + b;
    for (const id of Object.keys(PLACES)) {
        assert.equal(lightOf(id, 'day'), LIGHTS.day);
        assert.equal(lightOf(id, 'day', WEATHERS.snow), LIGHTS.day);
        const dusk = lightOf(id, 'dusk'), night = lightOf(id, 'night');
        assert.ok(sum(night.place) < sum(dusk.place) && sum(dusk.place) < 3, id);
        for (const { lamps } of [dusk, night]) if (lamps) assert.ok(existsSync(new URL(`../public/art/${lamps}.webp`, import.meta.url)), lamps);
        assert.ok(Math.abs(lightOf(id, 'dusk', WEATHERS.snow).place[0] - lightOf(id, 'dusk', WEATHERS.snow).place[2]) < 0.1 || PLACES[id].light?.dusk, `${id}: snow at dusk looks like sand`);
        for (const { place, dragon } of [dusk, night]) assert.ok(place.slice(0, 3).every((part) => part > 0.3 && part <= 1) && sum(dragon) > sum(place), id);
    }
});

test('the weather of the map lies on the meeting place, too', () => {
    const sum = ([r, g, b]) => r + g + b;
    for (const time of ['day', 'dusk', 'night']) {
        const fair = lightOf('meadow', time);
        assert.equal(weathered(fair, FAIR), fair);
        for (const name of ['grey', 'fog', 'rain', 'snow']) {
            const wet = weathered(fair, WEATHERS[name]);
            assert.ok(sum(wet.place) < sum(fair.place) && sum(wet.dragon) > sum(wet.place) && wet.direct < 0.5, name);
            assert.deepEqual(wet.sun, fair.sun);
        }
        const { air } = weathered(fair, WEATHERS.fog), { air: thin } = weathered(fair, WEATHERS.rain);
        assert.ok(air.near < air.far && air.far < thin.far && air.near > 8, 'the dragon stands before the fog');
        assert.deepEqual(air.color, weathered(lightOf('forest', time), WEATHERS.fog).air.color, 'the fog is the same everywhere, also where a place has a light of its own');
        if (time !== 'day') assert.ok(sum(air.color) < 2.7 * Math.max(...fair.place.slice(0, 3)), 'and no bright wall in the dark');
        assert.ok(weathered(fair, WEATHERS.grey).place[0] < weathered(fair, WEATHERS.grey).place[2] + 0.02, 'no golden light out of a grey sky');
        assert.ok(weathered(fair, WEATHERS.grey).sky.share === 1 && sum(weathered(fair, WEATHERS.rain).sky.color) < sum(weathered(fair, WEATHERS.grey).sky.color) && weathered(fair, WEATHERS.white).sky === null, 'rain falls out of grey clouds');
        assert.equal(weathered(fair, WEATHERS.grey).air, null);
        assert.equal(weathered(fair, WEATHERS.white).white, 1);
    }
});
