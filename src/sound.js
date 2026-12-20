// Small sounds for the things that happen in the game, made by code (no sound files).
// Soft mallet-like tones in one pentatonic scale, so everything that sounds fits together.
// The sounds follow the game events (src/events.js); nothing else has to call this file.
import { NOTES, TUNES } from './data/tunes.js';
import { on } from './events.js';
import { load, save } from './storage/storage.js';

let context = null;
let enabled = true;

/** The partials of one mallet note: [frequency factor, loudness, how fast it fades compared to the note]. */
export const PARTIALS = [[1, 1, 1], [2, 0.3, 0.55], [3, 0.08, 0.35]];
/** Two soft echoes give the dry tone a little room: [seconds later, loudness]. */
export const ECHOES = [[0, 1], [0.11, 0.22], [0.22, 0.08]];
export const MASTER = 0.5;

function tone(frequency, at, volume, pluck) {
    const length = pluck ? 0.2 : 0.55;
    for (const [later, level] of ECHOES) {
        for (const [factor, loudness, fade] of PARTIALS) {
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            oscillator.type = 'sine';
            oscillator.frequency.value = frequency * factor;
            const start = at + later, peak = volume * MASTER * level * loudness;
            // a quick soft attack and a long fade, like a wooden mallet on a bar
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(peak, start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0005, start + length * fade);
            oscillator.connect(gain).connect(context.destination);
            oscillator.start(start);
            oscillator.stop(start + length * fade + 0.05);
        }
    }
}

function play(name) {
    const tune = TUNES[name];
    if (!tune || !enabled || !context || context.state !== 'running') return;
    const start = context.currentTime + 0.02;
    tune.steps.forEach((step, i) => tone(NOTES[step], start + i * tune.gap, tune.volume, tune.pluck));
}

export function soundOn() {
    return enabled;
}

/** Switches the sounds on or off and remembers it. */
export async function setSound(value) {
    enabled = Boolean(value);
    await save('sound', enabled);
    if (enabled) play('task:solved');
}

/** Starts listening to the game. Browsers only allow sound after a first tap, so the sound wakes up then. */
export async function startSound() {
    enabled = await load('sound', true);
    const wake = () => {
        try {
            context ??= new (window.AudioContext ?? window.webkitAudioContext)();
            if (context.state === 'suspended') context.resume();
        } catch {
            // no sound on this device: the game is silent, nothing else changes
        }
    };
    window.addEventListener('pointerdown', wake, { passive: true });
    for (const name of Object.keys(TUNES)) on(name, () => play(name));
}
