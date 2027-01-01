// Reads aloud with a voice that is built into the device. Only voices that speak on the device itself are taken, so nothing of what is said leaves it; where there is none for a language, `voicesFor` is empty.

const engine = () => window.speechSynthesis ?? null;
const WAITS_MS = 4000; // the list of voices comes a moment after the page, on some devices in several goes

/** The voices of this device for a language ('de', 'en', 'it'), the one it takes by itself first. */
export const voicesFor = (tag) => (engine()?.getVoices() ?? []).filter((voice) => voice.localService && voice.lang.slice(0, 2).toLowerCase() === tag).sort((a, b) => Number(b.default) - Number(a.default));

/** Resolves when the voices are known, or when none come. */
export function voicesReady() {
    if (!engine() || engine().getVoices().length) return Promise.resolve();
    return new Promise((ready) => {
        engine().addEventListener('voiceschanged', function come() { if (engine().getVoices().length) { engine().removeEventListener('voiceschanged', come); ready(); } });
        setTimeout(ready, WAITS_MS);
    });
}
/** run(): called whenever the device has found more voices. */
export const whenVoicesCome = (run) => engine()?.addEventListener('voiceschanged', run);

let turn = 0;
export function hush() { turn++; engine()?.cancel(); }

/**
 * parts: of spoken.js. voices: { de, en, it }: which voice says what (none: the device's own). pitch, rate: 1 as the voice is.
 * -> when all is said, or something else has begun: true if it was said to its end, false if not or where the device has no voice for it
 */
export async function readAloud(parts, { voices = {}, pitch = 1, rate = 1 } = {}) {
    hush();
    const mine = turn;
    await voicesReady();
    let whole = true;
    for (const { words, tag } of parts) {
        const voice = voices[tag] ?? voicesFor(tag)[0];
        if (mine !== turn) return false;
        whole &&= Boolean(voice) && await new Promise((done) => {
            const one = Object.assign(new window.SpeechSynthesisUtterance(words), { voice, lang: voice.lang, pitch, rate, onend: () => done(true), onerror: () => done(false) });
            engine().speak(one);
        });
    }
    return whole && mine === turn;
}
