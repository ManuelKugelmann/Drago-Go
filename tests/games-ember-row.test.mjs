// "Funkenfluss": where the gates of a row stand, and the opening they leave for the river.
import test from 'node:test';
import assert from 'node:assert/strict';
import { OPENING, gateAt, roomFor, rowPlan } from '../src/games/ember/row.js';
import { LANES, laneX } from '../src/games/ember/flow.js';

const ROWS = [{ left: 0.02, right: 0.98 }, { left: 0.1, right: 0.9 }, { left: 0, right: 1 }];

test('the gates never close the whole row: in the river\'s lane an opening stays, and they stand beside it, those of a side all of one width', () => {
    for (const row of ROWS) {
        for (let lane = 0; lane < LANES; lane++) {
            for (let many = 2; many <= 5; many++) {
                const { open, gap, gates, wide } = rowPlan(row, many, lane), label = `${many} gates, lane ${lane}, row from ${row.left}`;
                assert.equal(gates.length, many);
                assert.ok(open >= 0 && open <= many && wide > 0, label);
                assert.ok(gap.left <= laneX(lane) - OPENING / 2 + 1e-9 && gap.right >= laneX(lane) + OPENING / 2 - 1e-9, `${label}: the opening is ${gap.left} .. ${gap.right}`);
                for (const [index, gate] of gates.entries()) {
                    const beside = gates[index < open ? 0 : many - 1];
                    assert.ok(gate.right - gate.left >= wide - 1e-9 && Math.abs(gate.right - gate.left - (beside.right - beside.left)) < 1e-9, `${label}: gate ${index} has another width than its side`);
                    assert.ok(gate.left >= row.left - 1e-9 && gate.right <= row.right + 1e-9, `${label}: gate ${index} stands beside the row`);
                    assert.ok(gate.right <= gap.left + 1e-9 || gate.left >= gap.right - 1e-9, `${label}: gate ${index} stands in the opening`);
                    assert.equal(gate.right <= gap.left + 1e-9, index < open, `${label}: gate ${index} is on the wrong side`);
                    if (index) assert.ok(gate.left >= gates[index - 1].right - 1e-9, `${label}: gates ${index - 1} and ${index} overlap`);
                    assert.equal(gateAt({ open, gap, gates }, (gate.left + gate.right) / 2), index, label);
                }
                // in the opening no gate is chosen; beside the row it is the outermost gate, if one stands at that bank
                for (const x of [laneX(lane), gap.left + 1e-6, gap.right - 1e-6]) assert.equal(gateAt({ open, gap, gates }, x), -1, label);
                assert.equal(gateAt({ open, gap, gates }, -0.2), open ? 0 : -1, label);
                assert.equal(gateAt({ open, gap, gates }, 1.2), open < many ? many - 1 : -1, label);
            }
        }
    }
});

test('as many gates stand on each side that they are as wide as they can be', () => {
    const row = ROWS[0];
    // in the middle lane they are shared out, at a bank they all stand on the other side
    assert.deepEqual([2, 3, 4, 5].map((many) => rowPlan(row, many, 1).open), [1, 1, 2, 2]);
    assert.deepEqual([2, 3, 4, 5].map((many) => rowPlan(row, many, 0).open), [0, 0, 0, 0]);
    assert.deepEqual([2, 3, 4, 5].map((many) => rowPlan(row, many, 2).open), [2, 3, 4, 5]);
    // the gates of a side share its room: beside an opening in the middle the one alone is as wide as the two on the other side together
    const three = rowPlan(row, 3, 1).gates.map((gate) => gate.right - gate.left);
    assert.ok(Math.abs(three[0] - 2 * three[1]) < 1e-9 && Math.abs(three[1] - three[2]) < 1e-9 && Math.abs(three[1] - rowPlan(row, 3, 1).wide) < 1e-9, `${three}`);
    assert.ok(Math.abs(rowPlan(row, 3, 1).gap.right - rowPlan(row, 3, 1).gap.left - OPENING) < 1e-9, 'and the opening is no wider than the river needs');
    for (let lane = 0; lane < LANES; lane++) {
        for (let many = 2; many <= 5; many++) {
            const { wide } = rowPlan(row, many, lane);
            for (let open = 0; open <= many; open++) {
                const rooms = [laneX(lane) - OPENING / 2 - row.left, row.right - laneX(lane) - OPENING / 2];
                const other = Math.min(open ? rooms[0] / open : Infinity, many - open ? rooms[1] / (many - open) : Infinity);
                assert.ok(wide >= other - 1e-9, `${many} gates, lane ${lane}: ${open} on the left would be wider`);
            }
        }
    }
});

test('how many gates have room: fewer where they have to be wider, never fewer than one, never more than asked for', () => {
    const row = ROWS[0];
    assert.deepEqual(roomFor(row, 0.01, 5), [5, 5, 5]);
    assert.deepEqual(roomFor(row, 0.99, 5), [1, 1, 1]);
    let before = [5, 5, 5];
    for (let least = 0.05; least < 0.5; least += 0.01) {
        const room = roomFor(row, least, 5);
        for (let lane = 0; lane < LANES; lane++) {
            assert.ok(room[lane] <= before[lane] && room[lane] >= 1, `${least}: ${room}`);
            if (room[lane] > 1) assert.ok(rowPlan(row, room[lane], lane).wide >= least);
            if (room[lane] < 5) assert.ok(rowPlan(row, room[lane] + 1, lane).wide < least);
        }
        before = room;
    }
    assert.deepEqual(roomFor(row, 0.2, 3), [3, 3, 3]);
});
