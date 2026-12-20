// Small sounds for the things that happen in the game, made by code (no sound files).
// Soft mallet-like tones in one pentatonic scale, so everything that sounds fits together.
// The sounds follow the game events (src/events.js); nothing else has to call this file.
import { NOTES, TUNES } from './data/tunes.js';
import { on } from './events.js';
import { load, save } from './storage/storage.js';

let context = null;
let enabled = true;

function tone(frequency, at, volume, pluck) {
    const oscillator = context.createOscillator();
    const overtone = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    overtone.type = 'triangle';
    oscillator.frequency.value = frequency;
    overtone.frequency.value = frequency * (pluck ? 2 : 4);
    const length = pluck ? 0.18 : 0.5;
    // a quick soft attack and a long fade, like a wooden mallet
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume * 0.22, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + length);
    const overtoneGain = context.createGain();
    overtoneGain.gain.value = 0.18;
    oscillator.connect(gain);
    overtone.connect(overtoneGain).connect(gain);
    gain.connect(context.destination);
    oscillator.start(at);
    overtone.start(at);
    oscillator.stop(at + length + 0.05);
    overtone.stop(at + length + 0.05);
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
