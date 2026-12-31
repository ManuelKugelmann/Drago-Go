// The close-up of a dragon that comes along: its face large in the picture, with room for its words, and nowhere more of the place in sight than was painted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STAGE } from '../src/data/meetings.js';
import { closeFrame, frameFor, mostSeen, overFace } from '../src/encounter/frame.js';

const SIZES = [[360, 640], [360, 800], [390, 780], [412, 915], [600, 1024], [740, 360], [780, 360], [1024, 768], [1280, 760], [1920, 1080]], FACES = [{ x: 0.1, y: 0.75 }, { x: 0.22, y: 1.1 }, { x: 0.55, y: 0.95 }, { x: 0.2, y: 1.65 }]; // a small one, a young one, one on four legs, a grown one
const each = (look) => { for (const [width, height] of SIZES) for (const face of FACES) look({ width, height, face }, `${width}x${height}, a head at ${face.y}`); };

test('from near the dragon is clearly larger than at rest, and no blur', () => each((size, says) => {
    const times = closeFrame(size).unit / frameFor(size).unit;
    assert.ok(times >= 1.25 && times <= 3.01, `${says}: ${times}`);
}));

test('its head lies under its words, in a wide window beside them, with its chin and chest in sight', () => each(({ width, height, face }, says) => {
    const top = 62, { y, x, unit, beside, mouth } = closeFrame({ width, height, face, top }), middle = y - face.y * unit, over = y - overFace(face) * unit;
    assert.equal(beside, width > height, says);
    assert.ok(beside || over >= top + 100, `${says}: ${over} px for the words over it`);
    assert.ok(!beside || width - mouth[0] - 0.38 * unit >= 236, `${says}: ${width - mouth[0]} px for the words beside it`);
    assert.ok(middle + 0.45 * unit < height, `${says}: its chin goes out of the window`);
    assert.ok(Math.abs(x + face.x * unit - width * (beside ? 0.4 : 0.5)) < width * 0.13, `${says}: ${x + face.x * unit} px`);
}));

test('nothing of the place comes into sight that was not painted for the window at rest', () => each((size, says) => {
    const near = closeFrame(size), most = mostSeen(size), [, up, back] = STAGE.eye, eye = back * near.back;
    for (const far of [0, 4, -STAGE.wall]) { // how far behind the dragon
        const seen = (edge, from) => from + (edge - from) * ((eye + far) / eye), painted = (edge, from) => from + (edge - from) * ((back + far) / back);
        assert.ok(Math.max(-seen(near.window.left, 0), seen(near.window.right, 0)) <= painted(most.wide / 2, 0) + 1e-6, `${says}: beside, ${far} behind it`);
        assert.ok(seen(near.window.top, up) <= painted(most.top, up) + 1e-6, `${says}: above, ${far} behind it`);
        assert.ok(seen(near.window.bottom, up) >= painted(most.bottom, up) - 1e-6, `${says}: below, ${far} behind it`);
    }
}));
