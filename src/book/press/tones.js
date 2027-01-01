// Ink and paper of the dragon book's prints, and how dark and bright a picture is. Pure.
/** How far what lies behind a dragon sinks into the paper, and how much of its shade is cut into strokes: the dragon has the stronger lines and colours on every page. */
export const BEHIND = { far: 0.34, engraved: 0.4 };
/** How broad the edge is in which a picture so many px wide runs out into the bare paper. */
export const runsOut = (wide) => Math.max(9, Math.min(36, wide * 0.06));
export const PAPER = [0.93, 0.86, 0.71], INK = [0.17, 0.1, 0.07];
const LEAST = 0.25; // so far apart its darkest and its brightest are taken at least: mist stays mist

/** points: four bytes each. -> [dark, bright], 0 .. 1: a few of a hundred lie beyond them */
export function rangeOf(points) {
    const all = [];
    for (let n = 0; n < points.length; n += 4) if (points[n + 3] > 128) all.push((points[n] * 0.3 + points[n + 1] * 0.59 + points[n + 2] * 0.11) / 255);
    if (!all.length) return [0, 1];
    all.sort((a, b) => a - b);
    const at = (share) => all[Math.round(share * (all.length - 1))], [dark, bright] = [at(0.04), at(0.96)], lacks = Math.max(0, LEAST - (bright - dark)) / 2;
    return [Math.max(0, dark - lacks), Math.min(1, bright + lacks)];
}
