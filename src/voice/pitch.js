// How high a voice is at a moment, out of a short piece of sound. Pure.
const LOW = 75, HIGH = 600; // Hz: from a deep voice to a child that squeaks
const RATE = 16000; // more samples than that say nothing about a voice's height
const SURE = 0.6; // how like itself the sound has to be one wave later, 0..1: hissing and rustling are not

/** samples: -1..1, rate: samples a second. -> Hz, or 0 where nothing is sung or spoken with voice. */
export function pitchOf(samples, rate) {
    const step = Math.max(1, Math.round(rate / RATE)), each = rate / step, count = Math.floor(samples.length / step), wave = new Float32Array(count);
    let middle = 0;
    for (let i = 0; i < count; i++) { let sum = 0; for (let k = 0; k < step; k++) sum += samples[i * step + k]; wave[i] = sum / step; middle += wave[i] / count; }
    for (let i = 0; i < count; i++) wave[i] -= middle;
    const from = Math.max(2, Math.floor(each / HIGH)), to = Math.min(count >> 1, Math.ceil(each / LOW)), alike = new Float32Array(to + 2);
    let best = 0;
    for (let lag = from - 1; lag <= to + 1 && lag < count; lag++) {
        let both = 0, power = 0;
        for (let i = 0; i + lag < count; i++) { both += wave[i] * wave[i + lag]; power += wave[i] * wave[i] + wave[i + lag] * wave[i + lag]; }
        alike[lag] = power > 1e-7 ? (2 * both) / power : 0;
        if (lag >= from && lag <= to) best = Math.max(best, alike[lag]);
    }
    if (best < SURE) return 0;
    // the first top that is nearly the highest: later ones are the same wave counted twice
    for (let lag = from; lag <= to; lag++) {
        if (alike[lag] < best * 0.9 || alike[lag] < alike[lag - 1] || alike[lag] < alike[lag + 1]) continue;
        const [a, b, c] = [alike[lag - 1], alike[lag], alike[lag + 1]], bend = a - 2 * b + c;
        return each / (lag + (bend ? (0.5 * (a - c)) / bend : 0));
    }
    return 0;
}

/** How loud a piece of sound is, dB below the loudest there is. */
export function loudnessOf(samples) {
    let sum = 0;
    for (const one of samples) sum += one * one;
    return 10 * Math.log10(sum / samples.length + 1e-10);
}
