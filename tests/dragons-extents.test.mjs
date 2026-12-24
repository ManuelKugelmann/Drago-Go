import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extentsOf } from '../src/dragons/extents.js';
import { tallOf } from '../src/dragons/painted/body.js';

test('the room a standing dragon takes grows with it and is about as high as it is drawn', () => {
    for (let growth = 0; growth <= 1; growth += 0.05) {
        const { ahead, behind, long, wide, rump, tall } = extentsOf(growth);
        assert.ok(Math.abs(tall - tallOf(growth)) < 0.06, `${growth}: ${tall}`);
        assert.ok(Math.abs(long - ahead - behind) < 1e-9 && rump < wide && long > 0.6 && long < 1);
    }
    assert.ok(extentsOf(0).tall < extentsOf(1).tall);
});

test('lying it is longer and lower than standing, in the air it is widest', () => {
    for (const growth of [0, 0.5, 1]) {
        const [stand, lie, fly] = ['stand', 'lie', 'fly'].map((pose) => extentsOf(growth, pose));
        assert.ok(lie.long > 1.1 * stand.long && lie.tall < 0.7 * stand.tall && fly.wide > stand.wide && fly.long > stand.long);
    }
    assert.deepEqual(extentsOf(7), extentsOf(1));
});
