// A painted frame lies over a box in nine pieces. Between two of them the ground of the box can be seen as a hairline, so it has the tone of that frame.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const SRC = new URL('../src/', import.meta.url), read = (name) => readFileSync(new URL(name.replaceAll('\\', '/'), SRC), 'utf8');

test('whoever wears a painted frame has its tone as the ground', () => {
    const style = read('style.css'), tones = [...style.matchAll(/--under-([a-z-]+): #/g)].map(([, name]) => name);
    assert.ok(tones.length > 5);
    for (const name of tones) assert.ok(style.includes(`--frame-${name}: url(`), name);
    let worn = 0;
    for (const file of readdirSync(SRC, { recursive: true }).filter((name) => name.endsWith('.css'))) {
        for (const [, selector, rule] of read(file).matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
            const frame = rule.match(/border-image: var\(--frame-([a-z-]+)\)/)?.[1], ground = rule.match(/background: ([^;]+) padding-box/)?.[1];
            if (!tones.includes(frame) || !ground) continue;
            assert.equal(ground, `var(--under-${frame})`, `${file}: ${selector.trim().split('\n').at(-1)}`);
            worn += 1;
        }
    }
    assert.ok(worn > 5, `${worn}`); // the rules above are still found
});

test('a picture of its own that fills a box in nine pieces has a ground under it, too', () => {
    let found = 0;
    for (const file of readdirSync(SRC, { recursive: true }).filter((name) => name.endsWith('.css'))) {
        for (const [, selector, rule] of read(file).replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
            if (!/border-image: url\([^)]*\)[^;]* fill/.test(rule)) continue;
            assert.match(rule, /background(-color)?: (?!none|transparent)/, `${file}: ${selector.trim()}`);
            found += 1;
        }
    }
    assert.ok(found > 8, `${found}`);
});
