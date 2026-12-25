// "Funkenfluss": the painted hill behind the game, laid so that its river bed passes under the sluice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EMBER_HILL } from '../src/data/emberHill.js';
import { BANKS, bedAt, fitHill } from '../src/games/ember/hill.js';
import { gatesAcross, layoutOf } from '../src/games/ember/layout.js';
import { MOST } from '../src/games/how-many.js';

// lanes, height, where the free part begins, the window's width: phones upright and held sideways, tablets, a desk
// (ember.css: the lanes are 480 px wide at most, or 52 % of a very wide window)
const WINDOWS = [[246, 437, 96], [277, 492, 100], [320, 568, 110], [360, 640, 120], [360, 780, 120], [390, 780, 120], [412, 915, 120], [480, 900, 120],
    [480, 300, 62, 640], [480, 320, 62, 568], [480, 360, 62, 780], [480, 412, 62, 915], [480, 480, 62, 660], [480, 480, 62, 913], [624, 480, 62, 1200], [728, 480, 62, 1400]];

test('the bed of the painted hill is read between the heights the artist measured', () => {
    const { bed, row, sun, crest } = EMBER_HILL;
    for (const [height, middle, half] of bed) assert.deepEqual(bedAt(height), [middle, half]);
    assert.deepEqual(bedAt(0), bed[0].slice(1), 'over the crest: as at the crest');
    assert.deepEqual(bedAt(2), bed.at(-1).slice(1));
    const [middle, half] = bedAt((bed[3][0] + bed[4][0]) / 2);
    assert.ok(Math.abs(middle - (bed[3][1] + bed[4][1]) / 2) < 1e-9 && Math.abs(half - (bed[3][2] + bed[4][2]) / 2) < 1e-9);
    assert.ok(crest < row && row < sun && bedAt(row)[1] > 0.3, 'the sluice stands where the bed is wide, between crest and sun');
});

test('the hill fills every window, unstretched, with its bed under the sluice and the magic sun on the bed', () => {
    for (const [width, height, top, across = width] of WINDOWS) {
        const layout = layoutOf(width, height, top, across), { hill, row } = layout, label = `${across}x${height}`;
        const rowY = row.top + row.height / 2;
        assert.deepEqual(hill, fitHill(across, height, rowY));
        assert.ok(Math.abs(hill.width / hill.height - EMBER_HILL.wide / EMBER_HILL.high) < 1e-9, `${label}: stretched`);
        assert.ok(hill.left <= 1e-6 && hill.left + hill.width >= across - 1e-6, `${label}: bare at a side (${hill.left}, ${hill.left + hill.width})`);
        assert.ok(hill.top <= 1e-6 && hill.top + hill.height >= height - 1e-6, `${label}: bare over or under it (${hill.top}, ${hill.top + hill.height})`);
        assert.ok(hill.width <= Math.max(across, height) * 2.3, `${label}: the picture is blown up to ${Math.round(hill.width)} px`);
        // the height the artist marked for the sluice lies where the gates stand, the bed's middle in the window's middle
        assert.ok(Math.abs(hill.top + EMBER_HILL.row * hill.height - rowY) < 1e-6, label);
        assert.ok(Math.abs(hill.left + bedAt(EMBER_HILL.row)[0] * hill.width - across / 2) < 1e-6, label);
        // the gates reach from bank to bank: never much narrower than the bed, never far over its banks
        assert.ok(row.width <= hill.bed * BANKS + 1e-6 && row.width >= hill.bed * 0.6, `${label}: gates ${row.width} px, bed ${Math.round(hill.bed)} px`);
        assert.ok(Math.abs(row.left + row.width / 2 - width / 2) < 1e-6 && row.left >= 6 - 1e-6, `${label}: the row stands in the middle of the lanes`);
        assert.ok((row.width + 6) / (48 + 6) >= Math.min(MOST, gatesAcross(width)), `${label}: every gate keeps a finger's width`);
        // the magic sun and the way of the sparks up to the gates lie on the bed
        for (const y of [layout.sunY, (layout.sunY + rowY) / 2]) {
            const [middle, half] = bedAt((y - hill.top) / hill.height), bedLeft = hill.left + (middle - half) * hill.width, bedRight = hill.left + (middle + half) * hill.width;
            assert.ok(bedLeft <= across / 2 - 24 && bedRight >= across / 2 + 24, `${label}: at ${y} px the bed is ${Math.round(bedRight - bedLeft)} px wide`);
        }
    }
});

test('a colour of the scenery takes the light of the hour, and stays as it is by day', async () => {
    const { hexInHour } = await import('../src/games/hour-colour.js');
    assert.equal(hexInHour('#80c0ff', null), '#80c0ff');
    assert.equal(hexInHour('#808080', [1, 0.5, 0.25, 0]), '#804020');
    assert.equal(hexInHour('#ff0000', [1, 1, 1, 1]), '#555555', 'all its colour gone');
    assert.equal(hexInHour('#ffffff', [1.25, 1, 1]), '#ffffff', 'never over white');
});
