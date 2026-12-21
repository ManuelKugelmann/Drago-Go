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

test('every mark and frame of the kit gets its rule under kit-on, with the addresses it was given', () => {
    const css = kitCss({
        sheet,
        marks: { star: { x: 192, y: 0, width: 192, height: 192 }, 'star-empty': { x: 384, y: 0, width: 192, height: 192 } },
        frames: { panel: { file: 'kit/panel', top: 40, right: 60, bottom: 40, left: 60, shown: 16 } },
    }, (file) => `/art/${file}.webp`);
    assert.match(css, /\.kit-on \.kit-mark\[data-kit="star"\]\{[^}]*url\("\/art\/kit\/kit\.webp"\) 25\.00% 0\.00%\/500\.00% 300\.00%/);
    assert.match(css, /\.kit-on \.kit-mark\[data-kit="star-empty"\]>span\{visibility:hidden\}/);
    assert.match(css, /\.kit-on \.kit-panel\{[^}]*border-width:16px 24px 16px 24px;border-image:url\("\/art\/kit\/panel\.webp"\) 40 60 40 60 fill/);
});

test('a kit that is empty or has odd entries makes no rule for them', () => {
    assert.equal(kitCss(null, String), '');
    assert.equal(kitCss({ marks: { star: { x: 0, y: 0, width: 10, height: 10 } } }, String), '', 'marks need a sheet');
    const css = kitCss({ sheet, marks: { 'a"]{}': { x: 0, y: 0, width: 10, height: 10 }, flat: { x: 0, y: 0, width: 0, height: 10 } }, frames: { panel: { file: 'p', top: 0, right: 4, bottom: 4, left: 4 } } }, String);
    assert.equal(css, '');
});
