import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
const { leaves, rowsFor, runOn } = await import('../src/page-turn.js');

test('every thing is on exactly one page, no page holds more than fits, and groups do not share one', () => {
    const groups = [[1, 2, 3, 4, 5, 6, 7], [8], [9, 10, 11]], pages = leaves(groups, 3);
    assert.deepEqual(pages.map(({ items }) => items), [[1, 2, 3], [4, 5, 6], [7], [8], [9, 10, 11]]);
    assert.deepEqual(pages.map(({ group, part, of }) => [group, part, of]), [[0, 0, 3], [0, 1, 3], [0, 2, 3], [1, 0, 1], [2, 0, 1]]);
});

test('a page is ruled for as few lines as make as few pages as can be', () => {
    assert.equal(rowsFor([10, 6], 6, 5), 6, 'the sixth line saves a page of its own');
    assert.equal(rowsFor([10, 6], 5, 5), 5, 'no more fit');
    assert.equal(rowsFor([10, 5], 9, 5), 5, 'the pages are about equally full');
    assert.equal(rowsFor([2], 9, 5), 5, 'few lines are not spread over all of it');
    assert.equal(rowsFor([10, 6], 3, 5), 3);
    for (let fit = 1; fit < 14; fit++) for (const lengths of [[1], [8, 6], [11, 3, 7]]) {
        const rows = rowsFor(lengths, fit, 5), pages = (n) => leaves(lengths.map((length) => Array(length).fill(0)), n).length;
        assert.ok(rows >= 1 && rows <= fit && pages(rows) === pages(fit), `${lengths} on ${fit}`);
    }
});

test('running text: nothing is lost or cut, a heading never stands alone below, what is too high has a page of its own', () => {
    assert.deepEqual(runOn([40, 40, 40, 40], 100), [[0, 2], [2, 4]]);
    assert.deepEqual(runOn([40, 30, 40, 40], 100, [false, true]), [[0, 1], [1, 3], [3, 4]]); // the heading goes along with its text
    assert.deepEqual(runOn([40, 250, 40], 100), [[0, 1], [1, 2], [2, 3]]);
    assert.deepEqual(runOn([30, 30], 100), [[0, 2]]);
    assert.deepEqual(runOn([50, 40], 100, [false, true]), [[0, 2]]); // a heading with nothing after it
});
