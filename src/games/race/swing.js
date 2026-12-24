// How far a painting that is wider than the screen has slid aside. Pure.
const BACK = 5; // seconds in which most of the way back to the middle is done

/** aside: css px from the middle, before. by: how far it is pushed now. dt: seconds since. room: css px it can go to each side. -> css px from the middle.
 *  The nearer it comes to its edge, the less a push moves it, so it never stops with a jerk and never shows its edge. */
export function swing(aside, by, dt, room) {
    const now = aside * Math.exp(-dt / BACK), left = by * now > 0 ? 1 - Math.abs(now) / room : 1;
    return Math.max(-room, Math.min(room, now + by * Math.max(0, left)));
}
