// How much this device can show, for everything that is painted or moves: 'full' or 'light'. The map finds it out while the child plays
// (map/quality.js); it is kept on the device for the next time, and tried anew after a while: a phone is slow when it is hot or nearly empty, too.
import { emit } from './events.js';

const KEY = 'drago-go-fidelity';
/** A device that was slow gets another chance after so many days. */
export const AGAIN_DAYS = 14;

/** Pure. kept: what is stored; now: ms -> 'full' | 'light' */
export function readFidelity(kept, now) {
    const since = Number(kept);
    return kept && Number.isFinite(since) && since <= now && now - since < AGAIN_DAYS * 86_400_000 ? 'light' : 'full';
}

let current = null;

/** 'full' or 'light', at once. */
export function fidelity() {
    if (current) return current;
    try { current = readFidelity(localStorage.getItem(KEY), Date.now()); } catch { current = 'full'; }
    return current;
}

/** This device cannot keep up: from now on it is 'light'. Who is on the screen hears it as the event 'fidelity:light'. */
export function lighten() {
    if (fidelity() === 'light') return;
    current = 'light';
    try { localStorage.setItem(KEY, String(Date.now())); } catch { /* it is found out again next time */ }
    emit('fidelity:light');
}
