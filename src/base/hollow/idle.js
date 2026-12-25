// What a dragon does that stands before its opening and waits: now and then it hops and turns the other way. Pure.
const LASTS = 6.5, MORE = 1.7, HOP = 0.5, HIGH = 0.13; // seconds between two turns, so much more for each next one; seconds a hop takes; its height, in heights of the dragon

const turnedIn = (round, index) => (Math.imul(round * 31 + index * 17 + 7, 2654435761) >>> 28) % 2 === 1;

/** index: the how-manieth it is. -> { up: in its own heights, turned: it looks the other way } */
export function idling(seconds, index) {
    const lasts = LASTS + (index % 5) * MORE, at = (seconds + index * 3.3) / lasts, round = Math.floor(at), since = (at - round) * lasts, turned = turnedIn(round, index), hops = turned !== turnedIn(round - 1, index) && since < HOP;
    return { up: hops ? Math.sin((since / HOP) * Math.PI) * HIGH : 0, turned: hops && since < HOP / 2 ? !turned : turned };
}
