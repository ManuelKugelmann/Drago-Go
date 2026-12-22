// Asks for the weather every now and then while the map is open (weather.js says what is asked). Without an answer the weather
// is friendly, and nobody is told.
import { WEATHER_ADDRESS, readWeather, weatherAt } from './weather.js';

/** So old an answer is asked for anew (every point counts as a question, and a whole school may share one address); so old it says nothing any more. */
const FRESH_MS = 60 * 60_000, STALE_MS = 3 * 60 * 60_000;
const LOOK_AGAIN_MS = 5 * 60_000, PATIENCE_MS = 12_000;

/** place(): where the child is, or null. onWeather(weather): what it is there now (weather.js), null when nobody knows. -> look(): the child is somewhere else */
export function watchWeather(place, onWeather) {
    let all = null, at = -Infinity, asking = false;
    const tell = () => { const here = place(); if (here) onWeather(performance.now() - at < STALE_MS ? weatherAt(all, here) : null); };
    async function look() {
        tell();
        if (asking || document.hidden || performance.now() - at < FRESH_MS) return;
        asking = true;
        try {
            const answer = await fetch(WEATHER_ADDRESS, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(PATIENCE_MS) });
            const next = answer.ok ? readWeather(await answer.json()) : null;
            if (next) { all = next; at = performance.now(); }
        } catch { /* no network: later */ }
        asking = false;
        tell();
    }
    setInterval(look, LOOK_AGAIN_MS);
    look();
    return tell;
}
