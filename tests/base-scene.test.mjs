import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ROOMS, SCENE } from '../src/data/base.js';
import { baseLayout } from '../src/base/layout.js';
import { CLOUD_SVG, ISLET_SVG, cloudSpots, cornerPiece, dripSpots, faceSvg, hollowBox, hollowPath, isletSpots, laddersSvg, ledgePlants, MOUTH_PLANTS, rockOutline, topPlants, vineSpots, vineSvg, wallSvg } from '../src/base/scene.js';
import { THINGS, thingSvg } from '../src/base/things.js';
import { TOY_GAMES } from '../src/base/toys.js';
import { GAMES } from '../src/games/games.js';

const clean = (svg, label) => {
    assert.ok(svg.startsWith('<svg') && svg.trimEnd().endsWith('</svg>'), label);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, label);
};

test('every thing in a room can be drawn, in every state', () => {
    for (const room of ROOMS) for (const thing of room.things) assert.ok(THINGS[thing.id], `${thing.id} has no picture`);
    for (const id of Object.keys(THINGS)) {
        clean(thingSvg(id), id);
        clean(thingSvg(id, { food: 0, learning: 0, level: 1, progress: 0 }), id);
        clean(thingSvg(id, { food: 30, learning: 1, level: 10, progress: 1 }), id);
        assert.ok(THINGS[id].width > 0 && THINGS[id].height > 0);
    }
});

test('every mini-game has a toy on the ledge: its own picture, or a ball until it gets one', () => {
    const games = GAMES.map((game) => game.id);
    for (const id of TOY_GAMES) assert.ok(games.includes(id), `a toy for "${id}", which is no game`);
    const pictures = GAMES.map((game) => thingSvg('toy', { game: game.id }));
    for (const picture of pictures) clean(picture, 'toy');
    assert.equal(new Set(TOY_GAMES.map((id) => thingSvg('toy', { game: id }))).size, TOY_GAMES.length);
    clean(thingSvg('toy', { game: 'a game without a toy yet' }), 'ball');
    for (const id of games) assert.ok(existsSync(new URL(`../public/art/things/toy-${id}.webp`, import.meta.url)) || TOY_GAMES.includes(id), `${id} has neither a painted nor a drawn toy`);
});

test('the basket and the bowl show how much is in them', () => {
    const berries = (svg) => svg.split('#ffd0de').length - 1;
    assert.equal(berries(thingSvg('basket', { food: 0 })), 0);
    assert.equal(berries(thingSvg('basket', { food: 3 })), 3);
    assert.ok(berries(thingSvg('basket', { food: 20 })) >= 6);
    assert.ok(berries(thingSvg('bowl', { food: 1 })) > berries(thingSvg('bowl', { food: 0.3 })));
    assert.equal(berries(thingSvg('bowl', { food: 0 })), 0);
});

test('closed caverns have no lantern, and a chosen light shows in its room only', () => {
    const layout = baseLayout([], new Set(['play', 'nook']));
    const svg = faceSvg(layout, { gate: '#8fe3ff' });
    clean(svg, 'closed');
    assert.equal(svg.split('data-lantern').length - 1, layout.rooms.length - 2);
    assert.equal(svg.split('fill="#8fe3ff"').length - 1, 1);
    assert.ok(thingSvg('rubble', { left: 1 }).length > thingSvg('rubble', { left: 0.3 }).length);
    assert.ok(thingSvg('rubble', { left: 0 }).includes('<path'), 'a last stone lies there until the work is done');
});

test('the painted rock lies over the drawn one only when its address is given', () => {
    const layout = baseLayout([], new Set(['play']));
    assert.ok(!faceSvg(layout).includes('<image'));
    const svg = faceSvg(layout, {}, 'art/rock.webp');
    clean(svg, 'painted');
    assert.equal(svg.split('href="art/rock.webp"').length - 1, 1);
    assert.ok(svg.includes('fill="#8d6f58"'), 'the drawn rock stays underneath');
});

test('the opening of a cavern stays inside its box, flat at the foot, and is the same every time', () => {
    for (const room of baseLayout([]).rooms) {
        const box = hollowBox(room), path = hollowPath(room), numbers = path.match(/-?\d+(\.\d+)?/g).map(Number);
        assert.equal(path, hollowPath(room));
        for (let i = 0; i < numbers.length; i += 2) {
            assert.ok(numbers[i] >= box.x - 3 && numbers[i] <= box.x + box.width + 3, `${room.id}: x ${numbers[i]}`);
            assert.ok(numbers[i + 1] >= box.y - 3 && numbers[i + 1] <= box.y + box.height + 1, `${room.id}: y ${numbers[i + 1]}`);
        }
        assert.equal(numbers[1], numbers.at(-1), 'the floor is level');
        for (const place of [...room.slots, ...room.things.map((thing) => thing.x)]) assert.ok(place > box.x + 10 && place < box.x + box.width - 10, room.id);
    }
});

test('the drawn stand-ins are clean pictures', () => {
    for (const svg of [CLOUD_SVG, ISLET_SVG, wallSvg()]) clean(svg, svg.slice(0, 60));
});

test('every layer of the home is drawn for an empty and for a crowded home, with a lantern in every cavern', () => {
    for (const count of [0, 3, 30]) {
        const layout = baseLayout(Array.from({ length: count }, (_, index) => ({ friend: { id: index }, mood: 'sick' })));
        const svg = faceSvg(layout);
        clean(svg, `${count} dragons`);
        assert.equal(svg.split('data-lantern').length - 1, layout.rooms.length);
        clean(laddersSvg(layout), 'ladders');
        for (const vine of vineSpots(layout.width)) clean(vineSvg(vine.long), 'vine');
        const spots = [...cloudSpots(layout.width), ...isletSpots(layout.width), ...vineSpots(layout.width), ...ledgePlants(layout.width), ...topPlants(layout.width), ...MOUTH_PLANTS, ...layout.rooms.map(cornerPiece)];
        for (const spot of spots) assert.ok(existsSync(new URL(`../public/art/${spot.art}.webp`, import.meta.url)), spot.art);
    }
});

test('water drips in every open cavern, inside its walls, from ceiling to floor', () => {
    for (const closed of [new Set(), new Set(['play', 'nook', 'gate', 'sea'])]) {
        const layout = baseLayout(Array.from({ length: 9 }, (_, i) => ({ friend: { id: `d${i}` }, mood: 'happy' })), closed);
        const open = layout.rooms.filter((room) => !room.closed);
        const drips = dripSpots(layout);
        assert.equal(drips.length, open.length);
        drips.forEach((drip, index) => {
            const room = open[index];
            assert.ok(drip.x >= room.x + 50 && drip.x <= room.x + room.width - 50, `${room.id}: the drop is in the wall`);
            assert.ok(drip.top > room.floor - SCENE.roomHeight && drip.top + drip.fall < room.floor, room.id);
            assert.ok(drip.seconds >= 5 && drip.seconds <= 8 && drip.wait >= 0 && drip.wait < 5);
        });
        assert.ok(new Set(drips.map((drip) => `${drip.seconds}/${drip.wait}`)).size > 1, 'all drops fall together');
    }
});

test('the rock stands on the ground, and vines hang from it, never from the sky beside it', () => {
    const { width } = baseLayout([]), points = [...rockOutline(width).matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
    const foot = points.filter(([, y]) => y > SCENE.height).map(([x]) => x);
    assert.ok(Math.min(...foot) < 20 && Math.max(...foot) > width - 20);
    const vines = vineSpots(width + 800, 400);
    assert.ok(vines.length > 0);
    for (const { x } of vines) assert.ok(x > 400 && x < width + 400, `a vine at ${x}`);
});
