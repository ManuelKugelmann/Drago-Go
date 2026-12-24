// Fins along the back and the tail of the painted dragons.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LINES } from '../src/data/dragonBackLines.js';
import { NO_BACK_FINS } from '../src/data/dragonBackFins.js';
import { TAIL_ENDS } from '../src/data/dragonTailEnds.js';
import { backFinOf, backFinsFor, netOnBack, netOnTailRidge, riseAt } from '../src/dragons/painted/backs/place.js';
import { followOf } from '../src/dragons/painted/rig/skin.js';

const PICTURES = ['stand', 'sit', 'sleep', 'hungry', 'halfBack'];

test('every line of a back lies in its picture and begins at the tail', () => {
    for (const [species, lines] of Object.entries(LINES)) {
        for (const [picture, line] of Object.entries(lines)) {
            assert.ok(PICTURES.includes(picture) && line.length === 22, `${species} ${picture}`);
            for (const at of line) assert.ok(at > 0 && at < 1, `${species} ${picture} ${at}`);
        }
        const [, , x, y] = TAIL_ENDS[species].stand;
        assert.ok(Math.hypot(lines.stand[0] - x, lines.stand[1] - y) < 0.05, species);
    }
});

test('a fin only grows where there is a line and nothing is painted on the back', () => {
    assert.deepEqual(backFinsFor('wellenwusel'), ['sail', 'plates']);
    for (const species of [...NO_BACK_FINS, 'blattwedel']) assert.deepEqual(backFinsFor(species), [], species);
    assert.equal(backFinOf({ species: 'wellenwusel', look: { back: 'sail' } }), 'sail');
    for (const look of [undefined, {}, { back: 'none' }]) assert.equal(backFinOf({ species: 'wellenwusel', look }), null);
});

test('it rises from the tail, is highest over the rump and ends under the wing', () => {
    assert.equal(riseAt(0), 0);
    assert.equal(riseAt(1), 0);
    assert.ok(riseAt(0.3) > 0.3 && riseAt(0.6) === 1 && riseAt(0.8) < 1);
});

test('its tips never cross in a bend and never reach the other side of it', () => {
    for (const species of Object.keys(LINES).filter((name) => backFinsFor(name).length)) for (const picture of PICTURES.filter((name) => LINES[species][name])) {
        const { points, roots, uv, triangles, room, long } = netOnBack(species, 'sail', picture), columns = room.length;
        assert.ok(points.length * 2 === uv.length && points.length === roots.length && Math.max(...triangles) < points.length && long > 40, species);
        const tips = points.slice(0, columns);
        for (let c = 1; c < columns; c++) {
            const way = roots[c].map((v, k) => v - roots[c - 1][k]), goes = tips[c].map((v, k) => v - tips[c - 1][k]);
            assert.ok(way[0] * goes[0] + way[1] * goes[1] > 0, `${species} ${picture} ${c}`);
        }
        assert.ok(room.every((share) => share >= 0 && share <= 1), species);
    }
    for (const species of Object.keys(LINES)) for (const [x, y] of netOnTailRidge(species).points) assert.ok(x > 0.4 && x < 0.6 && y > 0.5 && y < 1, species);
});

test('a place beside the body follows the bones of the nearest point of its net', () => {
    assert.deepEqual(followOf([[1, 1], [9, 8]], { points: [[0, 0], [10, 10]], follow: [[0, 1], [3, 1]] }), [[0, 1], [3, 1]]);
});
