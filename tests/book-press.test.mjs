// The press of the dragon book (src/book/press/): what it is told about a picture before it prints it. What the prints look like is seen in the page only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BLUR, PRINT, SHEET } from '../src/book/press/shaders.js';
import { INK, PAPER, rangeOf, runsOut } from '../src/book/press/tones.js';

const grey = (...tones) => new Uint8ClampedArray(tones.flatMap((tone) => [tone, tone, tone, 255]));

test('dark and bright of a picture: a few points beyond them do not count', () => {
    const [dark, bright] = rangeOf(grey(0, ...Array(50).fill(51), ...Array(50).fill(204), 255));
    assert.ok(Math.abs(dark - 0.2) < 0.01 && Math.abs(bright - 0.8) < 0.01, `${dark} ${bright}`);
});

test('what is hardly there does not count, and nothing at all has every tone', () => {
    assert.deepEqual(rangeOf(new Uint8ClampedArray([255, 255, 255, 40, 0, 0, 0, 0])), [0, 1]);
    const [dark] = rangeOf(new Uint8ClampedArray([...grey(128, 128), 0, 0, 0, 60]));
    assert.ok(dark > 0.3);
});

test('a misty picture stays misty: its tones are not torn apart', () => {
    const [dark, bright] = rangeOf(grey(...Array(20).fill(200)));
    assert.ok(Math.abs(bright - dark - 0.25) < 0.01 && bright <= 1, `${dark} ${bright}`);
    const [low, high] = rangeOf(grey(...Array(20).fill(255)));
    assert.ok(high === 1 && low < 0.9);
});

test('round every picture some paper stays bare, in a small window less', () => {
    assert.ok(runsOut(200) >= 9 && runsOut(200) < runsOut(320) && runsOut(4000) <= 40);
});

test('ink is dark on the paper', () => {
    const light = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
    assert.ok(light(PAPER) - light(INK) > 0.7);
});

test('no name in the shaders is a word GLSL keeps for itself: the press would stand still and nobody would hear of it', () => {
    const kept = /\b(attribute|varying|coherent|volatile|restrict|readonly|writeonly|resource|noperspective|patch|sample|subroutine|common|partition|active|asm|class|union|enum|typedef|template|this|goto|inline|noinline|public|static|extern|external|interface|long|short|double|half|fixed|unsigned|superp|input|output|filter|sizeof|cast|namespace|using)\b/;
    for (const text of [SHEET, BLUR, PRINT]) assert.equal(text.replace(/\/\/.*/g, '').match(kept)?.[0], undefined);
});
