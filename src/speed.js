// Keeps, on this device only, how smoothly each screen runs, so that somebody who tries the game on a phone can read
// it under "Über das Spiel". The screens hand in the gaps they measure anyway; nothing is drawn or asked for here.
import { detail } from './fidelity.js';
import { WARM_MS, count, kept, newRow, speedLines } from './speed-value.js';

const KEY = `drago-go:${import.meta.env.BASE_URL}:speed`;

let rows = null;
function known() {
    if (rows) return rows;
    try { rows = kept(JSON.parse(localStorage.getItem(KEY)), __BUILD__); } catch { rows = {}; }
    const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ build: __BUILD__, rows })); } catch { /* only for this visit */ } };
    document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
    window.addEventListener('pagehide', keep);
    return rows;
}

/** A screen opens; name: one of SCREENS. -> (gap) => void, to be told the ms between two pictures */
export function watchSpeed(name) {
    const row = known()[name] ??= newRow();
    let warming = WARM_MS;
    return (gap) => {
        if (warming > 0) warming -= gap > 0 ? gap : 0;
        else count(row, gap);
    };
}

/** -> lines of text, one per screen that was played long enough */
export const speedNote = () => speedLines(known(), detail);
