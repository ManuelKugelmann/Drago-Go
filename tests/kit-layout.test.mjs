import test from 'node:test';
import assert from 'node:assert/strict';
import { kitCss, pieceBackground } from '../src/kit/layout.js';

const sheet = { file: 'kit/kit', width: 960, height: 576 };

test('a piece fills its box: the sheet is scaled so the piece is as large as the box, and shifted to it', () => {
    assert.deepEqual(pieceBackground({ x: 0, y: 0, width: 192, height: 192 }, sheet), { size: '500.00% 300.00%', position: '0.00% 0.00%' });
    assert.deepEqual(pieceBackground({ x: 768, y: 384, width: 192, height: 192 }, sheet), { size: '500.00% 300.00%', position: '100.00% 100.00%' });
    assert.equal(pieceBackground({ x: 384, y: 192, width: 192, height: 192 }, sheet).position, '50.00% 50.00%');
    assert.equal(pieceBackground({ x: 0, y: 0, width: 960, height: 576 }, sheet).position, '0.00% 0.00%');
});

test('every mark of the kit gets its rule under kit-on, with the addresses it was given', () => {
    const css = kitCss({
        sheet,
        marks: { star: { x: 192, y: 0, width: 192, height: 192 }, 'star-empty': { x: 384, y: 0, width: 192, height: 192 } },
    }, (file) => `/art/${file}.webp`);
    assert.match(css, /\.kit-on \.kit-mark\[data-kit="star"\]\{[^}]*url\("\/art\/kit\/kit\.webp"\) 25\.00% 0\.00%\/500\.00% 300\.00%/);
    assert.match(css, /\.kit-on \.kit-mark\[data-kit="star-empty"\]>span\{visibility:hidden\}/);
});

test('a kit that is empty or has odd entries makes no rule for them', () => {
    assert.equal(kitCss(null, String), '');
    assert.equal(kitCss({ marks: { star: { x: 0, y: 0, width: 10, height: 10 } } }, String), '', 'marks need a sheet');
    const css = kitCss({ sheet, marks: { 'a"]{}': { x: 0, y: 0, width: 10, height: 10 }, flat: { x: 0, y: 0, width: 0, height: 10 } } }, String);
    assert.equal(css, '');
});

test('every mark the game asks for lies on the sheet, and the painted tick of the subjects is the tick', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const kit = JSON.parse(readFileSync(new URL('../public/art/kit/kit.json', import.meta.url), 'utf8'));
    const root = new URL('../src/', import.meta.url);
    for (const file of readdirSync(root, { recursive: true }).filter((name) => name.endsWith('.js') && !name.endsWith('kit.js'))) {
        const text = readFileSync(new URL(file.replaceAll('\\', '/'), root), 'utf8');
        for (const [, name] of text.matchAll(/kitMark\('([^']+)'/g)) assert.ok(kit.marks[name], `${name} in ${file}`);
    }
    const css = readFileSync(new URL('storage/subjects.css', root), 'utf8'), { size, position } = pieceBackground(kit.marks.tick, kit.sheet);
    const [, at, wide] = css.match(/marks\.webp\) (\S+)% 0 \/ (\S+)% 100%/);
    assert.equal(Number(at), parseFloat(position));
    assert.equal(Number(wide), parseFloat(size));
});
