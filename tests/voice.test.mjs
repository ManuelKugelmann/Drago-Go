import test from 'node:test';
import assert from 'node:assert/strict';
import { loudnessOf, pitchOf } from '../src/voice/pitch.js';
import { countWords, createFollower } from '../src/voice/follow.js';
import { GAP, bonusOf, listenTo, measureVoice, sentencesOf, syllablesOf } from '../src/voice/reading.js';

const RATE = 48000;
const tone = (hz, loud = 0.3, length = 2048) => Float32Array.from({ length }, (_, i) => loud * (Math.sin((2 * Math.PI * hz * i) / RATE) + 0.5 * Math.sin((4 * Math.PI * hz * i) / RATE + 1) + 0.25 * Math.sin((6 * Math.PI * hz * i) / RATE + 2)));
const noise = (loud, length = 2048) => { let seed = 1; return Float32Array.from({ length }, () => { seed = (seed * 16807) % 2147483647; return loud * (seed / 1073741823 - 1); }); };

test('the height of a voice is found, from a deep one to a child', () => {
    for (const hz of [90, 140, 220, 263, 330, 480]) assert.ok(Math.abs(pitchOf(tone(hz), RATE) / hz - 1) < 0.02, `${hz}: ${pitchOf(tone(hz), RATE)}`);
    assert.equal(pitchOf(noise(0.3), RATE), 0);
    assert.equal(pitchOf(new Float32Array(2048), RATE), 0);
    assert.ok(loudnessOf(tone(200, 0.4)) > loudnessOf(tone(200, 0.1)) + 10);
});

/** A made-up voice: so many syllables a second, a rest after every sentence, a melody of so many semitones. */
function voice({ sentences, each, pace, rest = 0.4, sway = 3, stuck = 0 }) {
    const measures = [], still = (s) => { for (let t = 0; t < s; t += GAP) measures.push({ loud: -70 + (measures.length % 3), pitch: 0 }); };
    still(0.5);
    for (let s = 0; s < sentences; s++) {
        for (let k = 0; k < each; k++) {
            const long = 1 / pace, tune = 240 * 2 ** ((sway * Math.SQRT2 * Math.sin((k / each) * Math.PI * 2)) / 12);
            for (let t = 0; t < long; t += GAP) { const swell = Math.sin((Math.PI * t) / long); measures.push({ loud: -40 + 18 * swell, pitch: swell > 0.3 ? tune : 0 }); }
            if (stuck && k % stuck === stuck - 1) still(1.2);
        }
        still(rest);
    }
    return measures;
}
const TEXT = 'Der kleine Drache wohnt am See. Er taucht am Abend in das Wasser. Dann schläft er in der Höhle ein.';

test('syllables and sentences of a text', () => {
    assert.equal(sentencesOf(TEXT), 3);
    assert.equal(sentencesOf('„Kommst du?“, fragt sie. „Ja!“'), 2);
    assert.ok(Math.abs(syllablesOf(TEXT) - 27) <= 2, String(syllablesOf(TEXT)));
    assert.ok(syllablesOf('The little dragon lives at the lake.', 'english') >= 9);
});

test('syllables, rests and melody are heard', () => {
    const heard = measureVoice(voice({ sentences: 3, each: 9, pace: 3 }));
    assert.ok(Math.abs(heard.syllables - 27) <= 3, String(heard.syllables));
    assert.equal(heard.pauses.length, 2);
    assert.ok(Math.abs(heard.melody - 3) < 0.7, String(heard.melody));
    assert.deepEqual(measureVoice([]), { seconds: 0, syllables: 0, pauses: [], melody: 0 });
});

test('fluent, lively reading earns everything', () => {
    const heard = listenTo(voice({ sentences: 3, each: 9, pace: 3.4 }), { text: TEXT, grade: 3 });
    assert.deepEqual(heard, { whole: true, fluent: true, lively: true, breath: true });
    assert.equal(bonusOf(heard), 4);
});

test('slow reading on one note is still worth something, and a first class may be slow', () => {
    const slow = voice({ sentences: 3, each: 9, pace: 1.6, sway: 0.4 });
    assert.deepEqual(listenTo(slow, { text: TEXT, grade: 6 }), { whole: true, fluent: false, lively: false, breath: true });
    assert.equal(listenTo(slow, { text: TEXT, grade: 1 }).fluent, true);
    assert.equal(listenTo(voice({ sentences: 3, each: 9, pace: 3.4, stuck: 2 }), { text: TEXT, grade: 3 }).fluent, false);
});

test('silence, a few words or a hum earn nothing and are not praised', () => {
    const still = Array.from({ length: 500 }, (_, i) => ({ loud: -72 + (i % 4), pitch: 0 }));
    const hum = Array.from({ length: 500 }, (_, i) => ({ loud: i < 30 ? -70 : -25, pitch: i < 30 ? 0 : 220 }));
    for (const measures of [still, hum, voice({ sentences: 1, each: 5, pace: 3 })]) assert.equal(bonusOf(listenTo(measures, { text: TEXT, grade: 3 })), 0);
});

test('the colour goes along with the voice: near where it is, at a rest on the full stop, at the end on the last word', () => {
    const counted = countWords(TEXT.split(' ')), ends = counted.filter((one) => one.stop).map((one) => one.from + one.many);
    assert.equal(ends.length, 3);
    for (const pace of [1.6, 2.6, 3.4]) {
        const follower = createFollower(counted), heard = voice({ sentences: 3, each: 9, pace, rest: 0.5 }).map((one) => follower.hear(one));
        assert.ok(heard.every((at, i) => !i || at >= heard[i - 1] - 2), 'it does not jump back far');
        assert.equal(heard.at(-1), follower.total, `pace ${pace}: ${heard.at(-1)} of ${follower.total}`);
        const long = 9 / pace + 0.5, middle = heard[Math.round((0.5 + long * 1.5) / GAP)];
        assert.ok(Math.abs(middle - (ends[0] + ends[1]) / 2) <= 3, `pace ${pace}: ${middle} in the middle of the second sentence, which goes from ${ends[0]} to ${ends[1]}`);
        assert.ok(ends.includes(heard[Math.round((0.5 + long - 0.05) / GAP)]), 'on the full stop');
    }
});

test('who says more than is written does not run away, silence does not move', () => {
    const counted = countWords(TEXT.split(' ')), much = createFollower(counted), stop = counted.find((one) => one.stop);
    for (const one of voice({ sentences: 1, each: 30, pace: 4, rest: 0 })) assert.ok(much.hear(one) <= stop.from + stop.many + 1);
    const quiet = createFollower(counted);
    for (let i = 0; i < 400; i++) assert.equal(quiet.hear({ loud: -66 + (i % 4), pitch: 0 }), 0);
    assert.deepEqual(countWords(['–', 'Na']).map((one) => one.many), [0, 1]);
});
