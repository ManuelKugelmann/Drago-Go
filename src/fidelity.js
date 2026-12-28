// How much this device can show, in four steps of detail: 0 all of it, 1 fewer pixels, 2 without the light on every painted form, 3 the least
// that still looks right. Each part of the game finds its own step while the child plays – the map ('map'), the scenes in depth ('scene') and
// every mini-game by its name – and it is kept on the device for the next time. A phone is slow when it is hot or nearly empty, too: every second
// day it gets one step back, so nothing stays soft for longer than it has to.

const KEY = 'drago-go-detail'; // another name where the game has become so much faster that what was found out before says nothing any more
export const LAST_DETAIL = 3;
/** From this step on a painting is shown as it was painted: nothing is lit anew. */
export const PLAIN_FROM = 2;
export const BACK_MS = 2 * 86_400_000;

const sound = (row) => Number.isInteger(row?.level) && row.level > 0 && row.level <= LAST_DETAIL && Number.isFinite(row.since);

/** Pure. text: what is stored; now: ms -> { part: { level, since } }, only what makes sense and still holds */
export function readDetail(text, now) {
    let kept = null;
    try { kept = JSON.parse(text); } catch { return {}; }
    const rows = Object.entries(kept ?? {}).filter(([, row]) => sound(row) && row.since <= now);
    return Object.fromEntries(rows.map(([part, { level, since }]) => {
        const back = Math.floor((now - since) / BACK_MS);
        return [part, { level: level - back, since: since + back * BACK_MS }];
    }).filter(([, { level }]) => level > 0));
}

/** Pure: the step a part begins at. One that has found out nothing yet begins one step above the slowest of the others. */
export function stepOf(rows, part) {
    return rows[part]?.level ?? Math.max(0, ...Object.values(rows).map(({ level }) => level - 1));
}

let rows = null, asked = null;
const known = () => {
    if (rows) return rows;
    try { rows = readDetail(localStorage.getItem(KEY), Date.now()); } catch { rows = {}; }
    return rows;
};

/** The step of detail a part of the game is at: 0 (all of it) to LAST_DETAIL. */
export const detail = (part) => asked ?? stepOf(known(), part);

/** For developing (&detail=0..3): every part stays at this step. */
export function holdDetail(step) { asked = step; }

/** This part cannot keep up: one step down, kept for the next time. -> the step it is at now */
export function lower(part) {
    if (asked !== null) return asked;
    const level = Math.min(LAST_DETAIL, detail(part) + 1);
    if (level === detail(part)) return level;
    known()[part] = { level, since: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch { /* it is found out again next time */ }
    return level;
}

/** Whether the scenes light their paintings anew ('full') or show them as they are ('light'). */
export const fidelity = () => (detail('scene') < PLAIN_FROM ? 'full' : 'light');
