// Reads aloud with a voice that is built into the device. Only voices that speak on the device itself are taken, so nothing of what is said leaves it; where there is none for a language, `voicesFor` is empty.

const engine = () => window.speechSynthesis ?? null;
const WAITS_MS = 4000; // the list of voices comes a moment after the page, on some devices in several goes

/** All voices the browser knows, those that speak somewhere else, too. */
export const everyVoice = () => engine()?.getVoices() ?? [];
/** The voices of this device for a language ('de', 'en', 'it'), the one it takes by itself first. */
export const voicesFor = (tag) => everyVoice().filter((voice) => voice.localService && voice.lang.slice(0, 2).toLowerCase() === tag).sort((a, b) => Number(b.default) - Number(a.default));
/** run(): called whenever the device has found more voices. */
export const whenVoicesCome = (run) => engine()?.addEventListener('voiceschanged', run);

/** Resolves when the voices are known, or when none come. */
function voicesReady() {
    if (!engine() || everyVoice().length) return Promise.resolve();
    return new Promise((ready) => {
        engine().addEventListener('voiceschanged', function come() { if (everyVoice().length) { engine().removeEventListener('voiceschanged', come); ready(); } });
        setTimeout(ready, WAITS_MS);
    });
}

let turn = 0, saying = []; // what the engine has been given: held here, or the browser may throw it away before it has told that it is over
export function hush() { turn++; saying = []; engine()?.cancel(); }

/**
 * parts: of spoken.js. voices: { de, en, it }: which voice says what (none: the device's own). pitch, rate: 1 as the voice is.
 * A part for which the device has no voice is left out, what comes after it is said.
 * -> when all is said, or something else has begun: '' if all of it was said, else what was in the way: 'no voice: it', or the browser's own word for it
 */
export async function readAloud(parts, { voices = {}, pitch = 1, rate = 1 } = {}) {
    hush();
    const mine = turn;
    await voicesReady();
    if (mine !== turn) return 'canceled';
    const chosen = parts.map(({ words, tag }) => ({ words, tag, voice: voices[tag] ?? voicesFor(tag)[0] })), mute = chosen.find(({ voice }) => !voice);
    saying = chosen.filter(({ voice }) => voice).map(({ words, voice }) => Object.assign(new window.SpeechSynthesisUtterance(words), { voice, lang: voice.lang, pitch, rate }));
    const said = saying.map((one) => new Promise((done) => { one.onend = () => done(''); one.onerror = ({ error }) => done(error); })); // the engine says them one after the other
    for (const one of saying) engine().speak(one);
    const wrong = (await Promise.all(said)).find(Boolean);
    if (mine === turn) saying = [];
    return wrong ?? (mute ? `no voice: ${mute.tag}` : '');
}
