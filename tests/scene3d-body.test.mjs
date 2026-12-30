import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { hangBody } from '../src/scene3d/body.js';
import { EYE, windowOn } from '../src/start/window.js';

const read = (place) => { const numbers = JSON.parse(readFileSync(new URL(`../public/art/deep/${place}.json`, import.meta.url), 'utf8')); return { ...numbers, aspect: numbers.columns / numbers.rows }; };

test('the far layer hangs there whether or not somebody says how far it goes on to the sides', () => {
    for (const place of ['start', 'start-dusk', 'start-night']) for (const more of [{}, { sides: 0.2 }]) {
        const numbers = { ...read(place), near: null }, hung = {}, stage = { mesh(key, { positions }) { hung[key] = positions; } };
        hangBody(stage, numbers, { near: null, behind: {} }, { hung: windowOn(numbers, 0.572, 411, 750).hung, eye: EYE, ...more });
        assert.ok(hung.behind.length >= numbers.columns * numbers.rows * 18, `${place} ${JSON.stringify(more)}`);
        assert.ok(hung.behind.every(Number.isFinite));
    }
});
