import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROW } from '../src/market/layout.js';
import { besideOf, drawn, letGo, setOut, walked, wayTo } from '../src/market/stroll.js';

const over = (walk) => { let seconds = 0; while (walk.gone < 1 && seconds < 5) { walk = walked(walk, 0.05); seconds += 0.05; } return { walk, seconds }; };

test('the neighbours are those of the row, and it ends at both sides', () => {
    assert.equal(besideOf('fruit', 1), 'scales');
    assert.equal(besideOf('fruit', -1), 'supplies');
    assert.equal(besideOf('scales', 1), null);
    assert.equal(besideOf('supplies', -1), null);
    assert.equal(wayTo('fruit', 'scales'), ROW.scales.at - ROW.fruit.at);
});
test('an arrow leads all the way to the neighbour', () => {
    const { walk, seconds } = over(setOut());
    assert.equal(walk.share, 1);
    assert.ok(seconds > 1 && seconds < 1.6);
});
test('the row follows the finger, to both sides', () => {
    for (const to of ['scales', 'supplies']) {
        const way = wayTo('fruit', to), half = drawn(setOut(), -way / 2, way);
        assert.ok(Math.abs(half.share - 0.5) < 1e-9);
        assert.equal(walked(half, 1).share, half.share, 'nothing moves by itself while the finger is there');
        assert.ok(drawn(half, way, way).share < 0, 'back past where it began');
        assert.equal(drawn(half, -way * 2, way).share, 1);
    }
});
test('let go early one turns back, later or fast one goes on', () => {
    for (const to of ['scales', 'supplies']) {
        const way = wayTo('fruit', to), at = (share, speed = 0) => over(letGo(drawn(setOut(), -way * share, way), -Math.sign(way) * speed, way)).walk.share;
        assert.equal(at(0.15), 0);
        assert.equal(at(0.5), 1);
        assert.equal(at(0.1, 4), 1, 'a flick is enough');
        assert.equal(at(0.7, -4), 0, 'and one back, too');
    }
});
