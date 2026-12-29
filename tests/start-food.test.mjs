// A child that has never had a berry has the ones to begin with: whoever reads the basket must say so.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const SRC = new URL('../src/', import.meta.url);

test('the basket is never read as empty only because nothing is stored yet', () => {
    let reads = 0;
    for (const file of readdirSync(SRC, { recursive: true }).filter((name) => name.endsWith('.js'))) {
        for (const [whole, otherwise] of readFileSync(new URL(file.replaceAll('\\', '/'), SRC), 'utf8').matchAll(/(?:load|update)\('food', ([^,)]+)/g)) {
            reads += 1;
            assert.match(otherwise, /^(START_FOOD|startFood)$/, `${file}: ${whole}`);
        }
    }
    assert.ok(reads > 10, String(reads));
});
