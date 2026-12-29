// What the build makes of the stylesheets. It shortens them with Lightning CSS, which forgets a `translate`, `rotate` or `scale` that stands in the
// same rule before a `transform`: half of the kitchen's table was gone, in the finished page only (28 December 2026). One that stands after it is put
// behind it, into the transform: another order, and a `rotate: none` no longer takes back what another rule turned (the tip of a bubble, 29 December).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { transform } from 'lightningcss';

const SRC = new URL('../src/', import.meta.url), MOVES = ['translate', 'rotate', 'scale'];

/** The innermost rules of a stylesheet: [selector, what stands in it] */
const rulesOf = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]*)\{([^{}]*)\}/g)].map(([, selector, body]) => [selector.trim(), body]);
const built = (body) => transform({ filename: 'a.css', code: Buffer.from(`a{${body}}`), minify: true }).code.toString();
const has = (css, move) => new RegExp(`[;{]${move}:`).test(css);
const lost = (body) => MOVES.filter((move) => has(`{${body.replace(/\s*([;:])\s*/g, '$1').trim()}`, move) && !has(built(body), move));

test('a shift, a turn or a size beside a transform is still there after the build', () => {
    assert.deepEqual(lost('translate: -50%; transform: rotateX(90deg)'), ['translate'], 'the build has learned it: this test may go');
    assert.deepEqual(lost('transform: skewX(35deg); rotate: none'), ['rotate'], 'the build has learned it: this test may go');
    let seen = 0;
    for (const file of readdirSync(SRC, { recursive: true }).filter((name) => name.endsWith('.css'))) {
        for (const [selector, body] of rulesOf(readFileSync(new URL(file.replaceAll('\\', '/'), SRC), 'utf8'))) {
            if (!/transform\s*:/.test(body)) continue;
            seen++;
            assert.deepEqual(lost(body), [], `${file}: ${selector}`);
        }
    }
    assert.ok(seen > 20, `${seen} rules`);
});
