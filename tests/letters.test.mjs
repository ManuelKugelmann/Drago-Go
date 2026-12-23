import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fittingSize } from '../src/letters.js';

/** A canvas whose letters are all half as wide as they are high. */
function paper() {
    const sizes = new Set();
    return { sizes, set font(font) { this.px = parseFloat(font); sizes.add(this.px); }, measureText(text) { return { width: text.length * this.px * 0.5 }; } };
}
const font = (size) => `${size}px Any`;

/** One size after another, as it was done before. */
function tried(lines, { most, least, room, step }) {
    let size = most;
    while (size > least && lines.some((line) => line.length * size * 0.5 > room)) size -= step;
    return Math.max(least, size);
}

test('gives the size that trying one after another gives, and measures at one size only', () => {
    for (const step of [0.5, 1, 2]) for (const room of [20, 60, 83, 110, 157, 400]) for (const lines of [['7'], ['Schmetterling'], ['Der Hund', 'rennt schnell'], ['']]) {
        const ctx = paper(), how = { most: 30, least: 12, room, step };
        assert.equal(fittingSize(ctx, font, lines, how), tried(lines, how), `${lines} in ${room}, step ${step}`);
        assert.equal(ctx.sizes.size, 1);
    }
});
