// The microphone while a child reads aloud. What it hears is turned into two numbers fifty times a second (how loud, how high) and forgotten at once:
// no sound and no word is kept, nothing leaves the device. The numbers are gone when the page has been read.
import { GAP } from './reading.js';
import { loudnessOf, pitchOf } from './pitch.js';

const WINDOW = 2048; // samples looked at for one measure
const MOST = 180; // s: nobody reads longer on one page; a microphone that was forgotten goes off
const HUSH = -58, SHOUT = -14; // dB shown as nothing and as all

export const canListen = () => Boolean(window.isSecureContext && navigator.mediaDevices?.getUserMedia && window.AudioContext);

/** onLoud(0..1, measure): how loud it is just now, for the eye, and every measure for follow.js. -> { stop(): the measures for reading.js }. Rejects where the child or the phone says no. */
export async function startListening(onLoud = () => {}) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false } });
    const context = new AudioContext(), ear = context.createAnalyser(), wave = new Float32Array(WINDOW), measures = [], began = performance.now();
    ear.fftSize = WINDOW;
    context.createMediaStreamSource(stream).connect(ear);
    context.resume?.();
    const timer = setInterval(() => {
        const due = Math.floor((performance.now() - began) / 1000 / GAP) - measures.length;
        if (due <= 0) return;
        ear.getFloatTimeDomainData(wave);
        const loud = loudnessOf(wave), one = { loud, pitch: loud > HUSH ? pitchOf(wave, context.sampleRate) : 0 };
        const level = Math.min(1, Math.max(0, (loud - HUSH) / (SHOUT - HUSH)));
        for (let i = 0; i < Math.min(due, 10); i++) { measures.push(one); onLoud(level, one); } // more than one: the phone was busy for a moment
        if (measures.length * GAP > MOST) off();
    }, GAP * 1000);
    let on = true;
    function off() {
        if (!on) return;
        on = false;
        clearInterval(timer);
        for (const track of stream.getTracks()) track.stop();
        context.close().catch(() => {});
        onLoud(0);
    }
    return { stop() { off(); return measures; } };
}
