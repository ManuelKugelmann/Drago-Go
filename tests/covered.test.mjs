import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coveredOf } from '../src/covered.js';

const part = (id, role = null) => ({ id, getAttribute: (name) => (name === 'role' ? role : null) });
const ids = (children) => coveredOf(children).map(({ id }) => id);

test('everything under the screen opened last is covered', () => {
    const app = part('app'), script = part('script'), home = part('home', 'dialog'), game = part('game', 'dialog'), toast = part('toast');
    assert.deepEqual(ids([app, script]), [], 'nothing is open');
    assert.deepEqual(ids([app, script, home, toast]), ['app']);
    assert.deepEqual(ids([app, script, home, toast, game]), ['app', 'home'], 'a game over the home');
});
