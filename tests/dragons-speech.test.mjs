import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MEETING_LINES } from '../src/data/meetings.js';
import { speak, speechSeconds } from '../src/dragons/speech.js';

test('longer words take longer, within limits', () => {
    assert.ok(speechSeconds('Hm!') >= 0.5);
    assert.ok(speechSeconds(MEETING_LINES.fed) < speechSeconds(MEETING_LINES.found));
    assert.ok(speechSeconds('Bla '.repeat(200)) <= 4);
});

test('a dragon speaks its words; without words or without a dragon nothing happens', () => {
    const done = [], live = { action: (...what) => done.push(what) };
    speak(live, 'Hallo!');
    speak(live, '');
    speak(live, undefined);
    speak(null, 'Hallo!');
    assert.deepEqual(done, [['talk', { seconds: speechSeconds('Hallo!') }]]);
});
