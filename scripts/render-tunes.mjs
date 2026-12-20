// Renders the game's tunes to WAV files so they can be listened to and measured without a browser.
// Same recipe as src/sound.js (a few sine partials, quick attack, long fade, two soft echoes). Run by hand:
//   node scripts/render-tunes.mjs <output folder>
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NOTES, TUNES } from '../src/data/tunes.js';

const RATE = 44100;
const out = resolve(process.argv[2] ?? 'devlog/review/sound');
mkdirSync(out, { recursive: true });

// Kept in step with src/sound.js by hand (that file needs a browser, so it cannot be imported here).
const PARTIALS = [[1, 1, 1], [2, 0.3, 0.55], [3, 0.08, 0.35]];
const ECHOES = [[0, 1], [0.11, 0.22], [0.22, 0.08]];
const MASTER = 0.5;

function render(tune) {
    const length = tune.steps.length * tune.gap + (tune.pluck ? 0.55 : 0.95);
    const samples = new Float32Array(Math.ceil(length * RATE));
    const noteLength = tune.pluck ? 0.2 : 0.55;
    tune.steps.forEach((step, index) => {
        for (const [later, level] of ECHOES) {
            for (const [factor, loudness, fade] of PARTIALS) {
                const start = Math.round((0.02 + index * tune.gap + later) * RATE);
                const peak = tune.volume * MASTER * level * loudness;
                const end = noteLength * fade;
                for (let i = 0; i < (end + 0.05) * RATE && start + i < samples.length; i++) {
                    const t = i / RATE;
                    const gain = t < 0.01 ? (peak * t) / 0.01 : t < end ? peak * (0.0005 / peak) ** ((t - 0.01) / (end - 0.01)) : 0;
                    samples[start + i] += gain * Math.sin(2 * Math.PI * NOTES[step] * factor * t);
                }
            }
        }
    });
    return samples;
}

function wav(samples) {
    const data = Buffer.alloc(samples.length * 2);
    samples.forEach((sample, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sample)) * 32767), i * 2));
    const header = Buffer.alloc(44);
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + data.length, 4);
    header.write('WAVEfmt ', 8);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(RATE, 24);
    header.writeUInt32LE(RATE * 2, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write('data', 36);
    header.writeUInt32LE(data.length, 40);
    return Buffer.concat([header, data]);
}

for (const [name, tune] of Object.entries(TUNES)) {
    const file = resolve(out, `${name.replace(':', '-')}.wav`);
    writeFileSync(file, wav(render(tune)));
    console.log(file);
}
