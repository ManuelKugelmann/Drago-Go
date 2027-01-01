// Where the bubble hangs on the farm (src/farm/bubble.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loweredTo, bubbleAt } from '../src/farm/bubble.js';

const dragon = (x, tall = 66) => ({ x, y: 290, tall }), box = (x, width = 115) => ({ x, width });

test('in a phone held sideways the bubble lies beside the dragon and its bed, inside the window', () => {
    for (const [wide, high] of [[568, 320], [640, 360], [780, 360], [932, 430]]) for (let column = 0; column < 6; column++) {
        const one = wide / 6, bed = box(column * one + 6, one - 12), at = dragon(bed.x + bed.width * 0.3), { left, width, side, mouth } = bubbleAt({ wide, high, bubble: 480, dragon: at, box: bed });
        assert.ok(side && left >= 8 && left + width <= wide - 7.9, `${wide}x${high}, bed ${column}`);
        assert.ok(side === 'right' ? left >= bed.x + bed.width && left >= at.x + 33 : left + width <= bed.x && left + width <= at.x - 33, 'free of both');
        assert.ok(width >= 240 && mouth < at.y && mouth > at.y - at.tall);
    }
});

test('elsewhere it hangs over them, and its tip points at the dragon', () => {
    for (const [wide, high] of [[390, 780], [246, 437], [768, 1024], [1280, 800]]) for (const x of [40, wide / 2, wide - 40]) {
        const { left, width, tail, side } = bubbleAt({ wide, high, bubble: 330, dragon: dragon(x), box: box(x - 50) });
        assert.equal(side, null);
        assert.ok(left >= 8 && left + width <= wide - 8);
        assert.ok(Math.abs(left + tail + 7 - x) < 20, `${wide}: ${left + tail + 7} for ${x}`);
    }
});

test('what it only says comes down to its head, but never lies on it, and never hangs higher than the others', () => {
    assert.equal(loweredTo(68, 360, 50) + 50, 304);
    assert.equal(loweredTo(68, 160, 50), 68);
    assert.equal(loweredTo(68, 360, 50, [{ y: 290, height: 80 }]) + 50, 288, 'a little higher, where it hides no bed');
    assert.equal(loweredTo(68, 360, 50, [{ y: 100, height: 300 }]) + 50, 304, 'as low as ever where that helps nothing');
    assert.ok(loweredTo(240, 360, 50, [{ y: 280, height: 80 }]) >= 240, 'never above its place');
});

test('what the dragon only says hangs away from the middle, where the price signs are', () => {
    const near = bubbleAt({ wide: 900, high: 500, bubble: 292, aside: true, dragon: dragon(190), box: box(220) }), far = bubbleAt({ wide: 900, high: 500, bubble: 292, aside: true, dragon: dragon(700), box: box(600) });
    assert.ok(near.left === 8 && near.left + near.width < 318 && Math.abs(near.left + near.tail + 7 - 190) < 20);
    assert.ok(far.left > 530 && far.left + far.width <= 892 && Math.abs(far.left + far.tail + 7 - 700) < 20);
});
