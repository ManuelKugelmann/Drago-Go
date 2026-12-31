import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coveredOf } from '../src/covered.js';

const part = (id, role = null, ...classes) => ({ id, getAttribute: (name) => (name === 'role' ? role : null), classList: { contains: (name) => classes.includes(name) } });
const app = part('app'), script = part('script'), toast = part('toast'), home = part('home', 'dialog'), game = part('game', 'dialog'), sheet = part('sheet', 'dialog');
const ids = (children, ...full) => Object.values(coveredOf(children, (child) => full.includes(child))).map((some) => some.map(({ id }) => id).join(' '));

test('everything under the screen opened last is covered', () => {
    assert.deepEqual(ids([app, script]), ['', ''], 'nothing is open');
    assert.deepEqual(ids([app, script, home, toast]), ['', 'app']);
    assert.deepEqual(ids([app, script, home, toast, sheet]), ['', 'app home'], 'a sheet that lets the home be seen');
});

test('what lies under a screen that fills the window is not seen at all, but the page itself keeps its size', () => {
    assert.deepEqual(ids([app, home, toast, game], home, game), ['home', 'app']);
    assert.deepEqual(ids([app, home, game, sheet], home, game), ['home', 'app game'], 'a sheet over a game over the home');
    assert.deepEqual(ids([app, home], home, game), ['', 'app'], 'the game is closed');
});

test('while a screen comes into sight the one before it is still to be seen', () => {
    for (const step of ['arriving', 'arrived']) {
        const comes = part('game', 'dialog', step);
        assert.deepEqual(ids([app, home, comes], home), ['', 'app']);
        assert.deepEqual(ids([app, home, comes], home, comes), ['', 'app']);
        assert.deepEqual(ids([app, comes]), ['', '']);
    }
});
