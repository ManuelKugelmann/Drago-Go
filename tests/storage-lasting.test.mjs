import test from 'node:test';
import assert from 'node:assert/strict';
import { isLasting, makeLasting } from '../src/storage/lasting.js';

const CHROME = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const FIREFOX = 'Mozilla/5.0 (Android 15; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0';
function browser(userAgent, { already = false, says = true } = {}) {
    const asked = [];
    return { asked, userAgent, storage: { persisted: async () => already, persist: async () => { asked.push(1); return says; } } };
}

test('where a dialog would come up nobody is asked, and without the means nothing breaks', async () => {
    const firefox = browser(FIREFOX);
    assert.equal(await makeLasting(firefox), null);
    assert.equal(firefox.asked.length, 0);
    assert.equal(await makeLasting({ userAgent: CHROME }), null);
    assert.equal(await makeLasting({ userAgent: CHROME, storage: { persisted: async () => { throw new Error('no'); }, persist: async () => true } }), null);
    assert.equal(isLasting(), null);
});

test('it asks until the browser agrees, and then no more', async () => {
    const refuses = browser(CHROME, { says: false }), agrees = browser(CHROME), done = browser(CHROME, { already: true });
    assert.equal(await makeLasting(refuses), false);
    assert.equal(await makeLasting(agrees), true);
    assert.equal(agrees.asked.length, 1);
    assert.equal(await makeLasting(done), true);
    assert.equal(done.asked.length, 0);
    assert.equal(isLasting(), true);
});
