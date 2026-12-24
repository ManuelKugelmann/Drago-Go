import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ROOMS, SIGNS } from '../src/data/base.js';
import { THINGS, thingSvg } from '../src/base/things.js';
import { TOY_GAMES } from '../src/base/toys.js';
import { GAMES } from '../src/games/games.js';

const clean = (svg, label) => {
    assert.ok(svg.startsWith('<svg') && svg.trimEnd().endsWith('</svg>'), label);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, label);
};

test('every thing in a cavern can be drawn, in every state, and has a name', () => {
    for (const room of ROOMS) for (const thing of [...room.things, 'tunnel']) assert.ok(THINGS[thing] && SIGNS[thing], `${thing} has no picture or no name`);
    for (const id of Object.keys(THINGS)) {
        clean(thingSvg(id), id);
        clean(thingSvg(id, { food: 0, learning: 0, level: 1, progress: 0 }), id);
        clean(thingSvg(id, { food: 30, learning: 1, level: 10, progress: 1 }), id);
        assert.ok(THINGS[id].width > 0 && THINGS[id].height > 0);
    }
});

test('every mini-game has a toy: its own picture, or a ball until it gets one', () => {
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

test('less rubble lies before a cavern the more is dug, and a last stone until the work is done', () => {
    assert.ok(thingSvg('rubble', { left: 1 }).length > thingSvg('rubble', { left: 0.3 }).length);
    assert.ok(thingSvg('rubble', { left: 0 }).includes('<path'));
});
