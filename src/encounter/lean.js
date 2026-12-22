// Which way the child leans to look at the place: the mouse, a finger that moves over it, or the tilt of the phone.
const TILT = { full: 20, rest: 0.12 }; // degrees for all the way; small movements of the hand (this share) do nothing
const PER_SECOND = 5; // how quickly the picture follows

/** Whether this phone asks for little movement. */
export const calm = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** -> { at(seconds): -1 .. 1, a little nearer to where the child looks after so many seconds, stop() } */
export function createLean() {
    let goal = 0, now = 0, held = null, heldAt = 0;
    const moved = (event) => { goal = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1)); };
    // It counts from how the phone is usually held: an average that follows over about eight seconds.
    const tilted = (event) => {
        if (event.gamma == null) return;
        const since = Math.min(1, (event.timeStamp - heldAt) / 1000);
        heldAt = event.timeStamp;
        held = held == null ? event.gamma : held + (event.gamma - held) * (since / 8);
        const turn = (event.gamma - held) / TILT.full, free = Math.max(0, Math.abs(turn) - TILT.rest);
        goal = Math.sign(turn) * Math.min(1, free / (1 - TILT.rest));
    };
    window.addEventListener('pointermove', moved, { passive: true });
    window.addEventListener('deviceorientation', tilted, { passive: true });
    return {
        at(seconds) {
            now += ((calm() ? 0 : goal) - now) * Math.min(1, seconds * PER_SECOND);
            return now;
        },
        stop() {
            window.removeEventListener('pointermove', moved);
            window.removeEventListener('deviceorientation', tilted);
        },
    };
}
