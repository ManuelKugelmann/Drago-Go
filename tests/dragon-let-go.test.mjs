// A still picture of a dragon whose canvas is let go before anything is drawn on it: whoever wanted it has turned the page (src/dragons/painted/canvas.js).
import test from 'node:test';
import assert from 'node:assert/strict';

const SIZE = 100, WAITS = 5; // px; ms until its stand-in comes
const drawn = []; // what was drawn, and how wide the canvas was it was drawn on
function createCanvas() {
    const canvas = { width: 0, height: 0, style: {} }, doesNothing = () => ({ addColorStop() {} });
    const own = {
        drawImage(from) { if (!from.width) throw new Error('InvalidStateError: a canvas of no width'); drawn.push([from, canvas.width]); },
        getImageData: (x, y, width, height) => ({ data: new Uint8ClampedArray(width * height * 4).fill(255) }),
    };
    canvas.getContext = () => new Proxy(own, { get: (_, key) => own[key] ?? doesNothing, set: () => true });
    return canvas;
}
const PICTURE = { width: 960, height: 640 };
Object.assign(globalThis, {
    window: { devicePixelRatio: 1, addEventListener() {} },
    document: { createElement: createCanvas, addEventListener() {} },
    createImageBitmap: async () => PICTURE,
});
const { paintedImage, showsForm, stillPainted } = await import('../src/dragons/painted/canvas.js'), { keepMet } = await import('../src/dragons/painted/met-stills.js');

const DRAGON = { species: 'frostling', seed: 7, look: { horns: 'ram' } }, GROWTH = 0.5, pause = (ms) => new Promise((go) => { setTimeout(go, ms); });
await keepMet(DRAGON, GROWTH, 'standing', { toBlob: (done) => done({}) }); // what stands in for its form: a picture of itself, as it was seen on the map
/** Its form is there when come() is called. */
function ask() {
    const asked = { formed: 0, dropped: 0 }, form = () => { asked.formed += 1; }, figures = { make: () => Object.assign(form, { reaches: [], glows: [] }), drop: () => { asked.dropped += 1; } };
    const solid = () => new Promise((go) => { asked.come = () => go(figures); });
    drawn.length = 0;
    asked.canvas = paintedImage(DRAGON, SIZE, { growth: GROWTH, patient: WAITS }, () => assert.fail('something stands in for it'), solid);
    return asked;
}

test('its stand-in is drawn while its form is on the way, then that', async () => {
    const asked = ask();
    await pause(WAITS * 8);
    assert.deepEqual(drawn.map(([from]) => from).slice(-2), [PICTURE, asked.canvas]); // and a copy of it, for whoever prints it
    asked.come();
    await stillPainted(asked.canvas);
    assert.ok(asked.formed && asked.dropped === 1 && showsForm(asked.canvas));
});

test('nothing is drawn any more on a canvas that was let go, and its form is given back', async (t) => {
    const faults = [], note = (fault) => faults.push(fault);
    process.on('unhandledRejection', note);
    t.after(() => process.off('unhandledRejection', note));
    const asked = ask();
    asked.canvas.width = 0;
    await pause(WAITS * 8);
    asked.come();
    await stillPainted(asked.canvas);
    assert.deepEqual([faults, drawn.length, asked.formed, asked.dropped, showsForm(asked.canvas)], [[], 0, 0, 1, false]);
});
