import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
const { leaves, runOn } = await import('../src/page-turn.js');

test('every thing is on exactly one page, no page holds more than fits, and groups do not share one', () => {
    const groups = [[1, 2, 3, 4, 5, 6, 7], [8], [9, 10, 11]], pages = leaves(groups, 3);
    assert.deepEqual(pages.map(({ items }) => items), [[1, 2, 3], [4, 5, 6], [7], [8], [9, 10, 11]]);
    assert.deepEqual(pages.map(({ group, part, of }) => [group, part, of]), [[0, 0, 3], [0, 1, 3], [0, 2, 3], [1, 0, 1], [2, 0, 1]]);
});

test('running text: nothing is lost or cut, a heading never stands alone below, what is too high has a page of its own', () => {
    assert.deepEqual(runOn([40, 40, 40, 40], 100), [[0, 2], [2, 4]]);
    assert.deepEqual(runOn([40, 30, 40, 40], 100, [false, true]), [[0, 1], [1, 3], [3, 4]]); // the heading goes along with its text
    assert.deepEqual(runOn([40, 250, 40], 100), [[0, 1], [1, 2], [2, 3]]);
    assert.deepEqual(runOn([30, 30], 100), [[0, 2]]);
    assert.deepEqual(runOn([50, 40], 100, [false, true]), [[0, 2]]); // a heading with nothing after it
});
