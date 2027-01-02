// The things a dragon wishes for: where their row lies on the page, and the room it takes in the place (src/encounter/wished.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLACES, STAGE } from '../src/data/meetings.js';
import { frameFor, isLow } from '../src/encounter/frame.js';
import { wayRound } from '../src/encounter/room.js';
import { goAlong, pieceOf } from '../src/encounter/way.js';
import { TURNED, facingOn } from '../src/scene3d/facing.js';
import { wishedRoom, wishedRow } from '../src/encounter/wished.js';
import { gapBetween } from '../src/space/gap.js';
import { box, posed } from '../src/space/solids.js';
import { GROWN, stand } from './meeting-rooms.mjs';

const HEADINGS = Object.fromEntries(Object.entries(TURNED).map(([facing, degrees]) => [facing, (degrees * Math.PI) / 180]));
const SIZES = [[246, 437], [320, 568], [360, 780], [412, 915], [568, 320], [844, 390], [768, 1024], [1100, 800], [1366, 768]];
const laid = ([width, height]) => { const frame = frameFor({ width, height }), row = wishedRow({ width, height, feet: frame.y }); return { frame, row, room: wishedRoom(frame, row, STAGE.eye) }; };

test('the row lies under the dragon\'s feet, in a low window beside it, and nowhere does it follow the words', () => {
    assert.deepEqual(wishedRow({ width: 360, height: 780, feet: 549 }), { left: 10, right: 350, top: 565, picture: 84, span: 340, words: 0 });
    const low = wishedRow({ width: 844, height: 390, feet: 377 });
    assert.ok(Math.abs(low.left - 506.4) < 1e-9 && low.right === 834 && low.picture === 60);
    assert.ok(Math.abs(low.top + low.words + low.picture * 0.949 - 377) < 1e-9 && low.words > 40, 'its things stand on the line of the dragon, their words over them');
    // as the page laid the row in a browser, on both pages of its things: [width, height, feet, top, the highest the row was]
    for (const [width, height, feet, top, high] of [[246, 437, 287, 303, 98], [320, 568, 411, 427, 112], [360, 780, 549, 565, 141], [568, 320, 306, 212, 97], [844, 390, 377, 267, 112], [1100, 800, 605, 620, 168]]) {
        const row = wishedRow({ width, height, feet });
        assert.ok(Math.abs(row.top - top) <= 2, `${width}x${height}: at ${row.top.toFixed(1)}, where it was at ${top} with its longest words`);
        assert.ok(row.top + (row.words ? row.words + row.picture : high) <= height - 6, `${width}x${height}: the words have room`);
    }
    // beside the dragon every thing stays wide enough for a finger, as encounter.css lays the row there
    const css = readFileSync(new URL('../src/encounter/encounter.css', import.meta.url), 'utf8'), tight = wishedRow({ width: 568, height: 320, feet: 306 });
    assert.match(css, /\.encounter\.encounter-low \.world-wishes \{ gap: 4px;/);
    assert.match(css, /\.encounter\.encounter-low \.world-wishes \.world-other \{ flex: 0 0 56px; \}/);
    assert.match(css, /grid-template-rows: var\(--wished-words\) var\(--wished-picture\);/);
    assert.ok((tight.right - tight.left - 56 - 3 * 4) / 3 >= 48 && tight.picture >= 48, 'a finger finds each of them');
    // on the smallest phone on its side two long words side by side read as two: measured at 14 px, "Geschichte" is 79.5 px wide and "Anderes" 60
    assert.match(css, /@media \(min-width: 740px\) \{\s*\.encounter\.encounter-low \.world-wishes \{ gap: 9px; \}\s*\.encounter\.encounter-low \.world-wishes \.world-other \{ flex: 0 0 60px; \}/);
    for (const [width, height] of [[740, 360], [780, 360], [800, 360], [915, 412]]) {
        const wide = wishedRow({ width, height, feet: height - 14 }), thing = (wide.right - wide.left - 60 - 3 * 9) / 3;
        assert.ok(thing >= 48 && (width < 780 || 9 - Math.max(0, (79.5 - thing) / 2) >= 5), `${width}x${height}: a thing is ${thing.toFixed(1)} px wide`);
    }
    assert.equal(wishedRow({ width: 780, height: 360, feet: 346 }).letters, 15);
    // and all their words are written at one size: the longest word of the task fills its line, three lines have room over the things
    assert.match(css, /font-size: var\(--wished-letters\);/);
    assert.match(css, /padding: 0 3px;/, 'two planks side by side never touch');
    assert.ok(Math.abs(tight.letters - 51.7 / 4.9) < 0.1 && tight.words >= 3 * tight.letters * 1.1, `letters of ${tight.letters.toFixed(1)} px`);
    assert.deepEqual([low.letters, wishedRow({ width: 360, height: 780, feet: 549 }).letters], [15, undefined]);
    assert.ok(wishedRow({ width: 480, height: 300, feet: 280 }).letters === 10, 'never smaller than this');
    // the narrowest window: a finger finds each of them there, too, and its word is not smaller than 12 px
    const narrow = wishedRow({ width: 246, height: 437, feet: 287 }), wide = (narrow.right - narrow.left - 56 - 3 * 2) / 3;
    assert.ok(wide >= 48 && (wide + 2) / 4.9 >= 11.9, `${wide.toFixed(1)} px`);
    const small = readFileSync(new URL('../src/base/world/bubbles.css', import.meta.url), 'utf8').match(/@media \(max-width: (\d+)px\) \{([\s\S]*?)\n\}/);
    assert.equal(small[1], '300');
    for (const rule of ['.world-wishes { left: 3px; right: 3px; gap: 2px; }', '.world-wishes .world-other { flex: 0 0 56px; }']) assert.ok(small[2].includes(rule), rule);
    const large = wishedRow({ width: 1100, height: 800, feet: 605 });
    assert.deepEqual([large.picture, large.span], [116, 666]);
    assert.ok(large.top > 605 && large.top <= 621);
    for (const [width, height] of SIZES) {
        const { frame, row } = laid([width, height]);
        assert.ok(row.top >= 8 && row.top + row.words + row.picture <= height && row.left >= 0 && row.span <= row.right - row.left, `${width}x${height}`);
        if (!isLow(width, height)) assert.ok(row.top >= frame.y - 12, `${width}x${height}: under its feet`); // on the smallest phones it stands a little over their feet
    }
});

test('its numbers are those of bubbles.css', () => {
    const css = readFileSync(new URL('../src/base/world/bubbles.css', import.meta.url), 'utf8');
    const short = css.match(/@media \(max-height: (\d+)px\) \{([\s\S]*?)\n\}/), roomy = css.match(/@media \(min-width: (\d+)px\) and \(min-height: (\d+)px\) \{([\s\S]*?)\n\}/);
    const plain = css.replace(short[0], '').replace(roomy[0], '');
    const has = (text, pattern, what) => assert.match(text, pattern, what);
    // { width, height } of a window of each kind, the feet so low that the row lies as low as it may
    const of = (width, height) => { const row = wishedRow({ width, height, feet: height }); return { ...row, words: height - 8 - row.top - row.picture }; };
    const upright = of(690, 1000), lying = of(700, Number(short[1])), wide = of(Number(roomy[1]), Number(roomy[2]));
    assert.equal(of(700, Number(short[1]) + 1).picture, upright.picture);
    assert.equal(of(Number(roomy[1]) - 1, Number(roomy[2])).picture, upright.picture);
    has(plain, new RegExp(`\\.world-wishes \\{[^}]*left: ${upright.left}px; right: ${690 - upright.right}px;[^}]*gap: 8px`), 'the row and its gaps');
    has(plain, new RegExp(`\\.world-wish svg \\{[^}]*height: ${upright.picture}px`), 'how high a thing is drawn');
    has(plain, /flex: 0 1 112px/, 'a thing');
    has(plain, /\.world-wishes \.world-other \{ flex: 0 0 72px; \}/, 'the chest');
    assert.equal(upright.span, 3 * 112 + 72 + 3 * 8);
    has(plain, /font-size: 16px;\s*font-weight: 700;\s*line-height: 1\.1;/, 'its word');
    assert.ok(Math.abs(upright.words - 3 * 16 * 1.1) < 1e-9);
    has(short[2], new RegExp(`\\.world-wish svg \\{ height: ${lying.picture}px; \\}`), 'in a low window');
    has(short[2], /font-size: 15px/);
    assert.ok(Math.abs(lying.words - 3 * 15 * 1.1) < 1e-9);
    has(roomy[3], new RegExp(`\\.world-wish svg \\{ height: ${wide.picture}px; \\}`), 'in a large window');
    has(roomy[3], /\.world-wishes \{ gap: 14px; \}/);
    has(roomy[3], /flex-basis: 156px;[^}]*font-size: 21px/);
    assert.equal(of(2000, 1200).span, 4 * 156 + 3 * 14);
    assert.ok(Math.abs(wide.words - 2 * 21 * 1.1) < 1e-9);
    has(readFileSync(new URL('../src/base/world/bubbles.js', import.meta.url), 'utf8'), /const OVER = 1;/, 'so far a plank stands out over its thing');
});

test('the room on the ground is where the eye sees the things\' feet: before the dragon, in a low window beside it', () => {
    const [ex, ey, ez] = STAGE.eye;
    for (const size of SIZES) {
        const { frame, row, room } = laid(size), name = size.join('x'), [x, , z] = room.at, [across, high, deep] = room.size;
        // a spot on the ground, as the window in the plane z = 0 shows it: px
        const seenAt = (gx, gz) => { const s = ez / (ez - gz); return [(ex + s * (gx - ex) - frame.window.left) * frame.unit, (frame.window.top - (ey - s * ey)) * frame.unit]; };
        const [, py] = seenAt(x, z), middle = (row.left + row.right) / 2;
        assert.ok(py > row.top + row.words + row.picture * 0.85 && py < row.top + row.words + row.picture + 12, `${name}: its middle is seen at the things' feet (${py.toFixed(0)})`);
        // as wide as all of them, where it is nearest to the eye and where it is farthest
        for (const edge of [z - deep / 2, z + deep / 2]) {
            const [left, low] = seenAt(x - across / 2, edge), [right] = seenAt(x + across / 2, edge);
            assert.ok(left <= middle - row.span / 2 && right >= middle + row.span / 2, `${name}: seen from ${left.toFixed(0)} to ${right.toFixed(0)}`);
            assert.ok(low > row.top + row.words && low < row.top + row.words + row.picture * 1.5 + 10, `${name}: seen at ${low.toFixed(0)}`);
        }
        assert.ok(high > 0.2 && high < 2 && deep > high * 0.5, `${name}: ${high.toFixed(2)} high, ${deep.toFixed(2)} deep`);
        if (isLow(...size)) assert.ok(x - across / 2 > 2 && Math.abs(z) < 0.2, `${name}: beside it, as near as it is`);
        else assert.ok(z - deep / 2 > 1 && Math.abs(x) < 1e-9, `${name}: before it`);
    }
    assert.equal(wishedRoom(frameFor({ width: 844, height: 390 }), { left: 506, right: 834, top: 20, picture: 60, span: 328 }, STAGE.eye), null, 'no room in the sky');
});

test('in every place and window nothing stands in that room, and the dragon stands and hides clear of it', () => {
    let fewer = 0;
    for (const size of SIZES) {
        const { frame, room } = laid(size), kept = box(room.at, room.size);
        for (const spot of [[0, 0, 0], STAGE.far]) for (const heading of Object.values(HEADINGS)) assert.ok(gapBetween(posed(GROWN, spot, heading), [kept]) > 0.3, `${size.join('x')}: the dragon at ${spot}, turned ${heading.toFixed(1)}`);
        for (const id of Object.keys(PLACES)) for (const deep of [true, false]) {
            const before = stand(id, frame.window, deep), now = stand(id, frame.window, deep, GROWN, [kept]), name = `${id}, ${size.join('x')}${deep ? ', painting with depth' : ''}`;
            assert.ok(gapBetween(now.bodies, [kept]) >= 0, `${name}: something stands in it`);
            for (const spot of now.hiding) assert.ok(gapBetween(posed(GROWN, spot, spot[0] < 0 ? 0 : Math.PI), [kept]) >= 0, `${name}: where it hides`);
            // and on none of its ways does it go through them
            for (const [from, goal] of [...now.hiding.flatMap((spot) => [[[0, 0, 0], spot], [spot, [0, 0, 0]], [STAGE.far, spot]]), [STAGE.far, [0, 0, 0]], [[0, 0, 0], STAGE.far]]) {
                const way = wayRound(from, goal, now.around, GROWN);
                for (let n = 0; n <= 40; n++) {
                    const at = goAlong(way, n / 40), piece = Math.min(way.length - 2, pieceOf(way, n / 40));
                    assert.ok(gapBetween(posed(GROWN, [at[0], 0, at[2]], HEADINGS[facingOn(way[piece], way[piece + 1])]), [kept]) >= 0, `${name}: on its way at ${at.map((value) => value.toFixed(1))}`);
                }
            }
            now.things.forEach((thing, n) => {
                if (thing.role === 'hide') assert.ok(now.spots[n], `${name}: a hide is gone`);
                // only what stands far behind on a place without depth may have to go, and only beside the dragon in a low window
                if (before.spots[n] && !now.spots[n]) { fewer++; assert.ok(thing.role === 'flat' && isLow(...size), `${name}: ${thing.art} (${thing.role}) finds no room any more`); }
            });
        }
    }
    assert.ok(fewer <= 4, `${fewer} things find no room`);
});