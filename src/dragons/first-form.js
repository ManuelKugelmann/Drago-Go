// How long the first 3D dragon of a visit takes to get ready, for an adult who passes on how smoothly the game runs (src/about.js): until then a picture stands in for it.
// Kept on this device only, for this build.
const key = () => `drago-go:${import.meta.env.BASE_URL}:first-form`;
let told = 0; // ms, when the first one of this visit was ready

const seconds = (ms) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;
const whole = (value) => Number.isFinite(value) && value >= 0;

/** first: { files, body, programs }: ms its files, its body and its programs took -> a line of text, or null where nothing sound was kept */
export function firstFormLine(first) {
    const parts = first && [first.files, first.body, first.programs];
    if (!parts?.every(whole)) return null;
    return `Erster 3D-Drache: nach ${seconds(parts[0] + parts[1] + parts[2])} da (Dateien ${seconds(parts[0])}, Körper ${seconds(parts[1])}, Grafikprogramme ${seconds(parts[2])})`;
}

/** Notes down the first one of this visit; the others find most of it ready. */
export function noteForm(first) {
    if (told) return;
    told = performance.now();
    try { localStorage.setItem(key(), JSON.stringify({ build: __BUILD__, ...first })); } catch { /* nobody will read it, then */ }
}

/** When the first one of this visit was ready, ms of performance.now(), 0 before that */
export const firstFormAt = () => told;

/** -> [line], or [] before there was one */
export function firstFormNote() {
    try {
        const kept = JSON.parse(localStorage.getItem(key())), line = kept?.build === __BUILD__ && firstFormLine(kept);
        return line ? [line] : [];
    } catch { return []; }
}
