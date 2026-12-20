// Keeps the map smooth on slow phones: watches how long frames take and, when they take too long for a
// while, asks the map to show a little less (fewer trees, no sky life). It only ever steps down.

/** Frames slower than this (ms) on average count as stutter: under about 28 pictures a second. */
export const SLOW_FRAME_MS = 36;
/** How many frames are judged at a time (about two to three seconds). */
export const WINDOW = 90;
export const MAX_LEVEL = 2;

/** Pure: is this run of frame times (ms) too slow? Long single gaps (tab was away) are ignored. */
export function isSlow(frameTimes) {
    const real = frameTimes.filter((ms) => ms > 0 && ms < 400);
    if (real.length < WINDOW / 2) return false;
    const sorted = [...real].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] > SLOW_FRAME_MS;
}

/**
 * Starts watching. onStepDown(level) is called with 1, then 2, each time the frames stay slow for two
 * windows in a row. -> stop()
 */
export function watchFrameRate(onStepDown) {
    let level = 0, last = 0, frame = 0, slowWindows = 0;
    let times = [];
    const tick = (now) => {
        if (last) times.push(now - last);
        last = now;
        if (times.length >= WINDOW) {
            slowWindows = isSlow(times) ? slowWindows + 1 : 0;
            times = [];
            if (slowWindows >= 2 && level < MAX_LEVEL) {
                level += 1;
                slowWindows = 0;
                onStepDown(level);
            }
        }
        frame = level < MAX_LEVEL ? requestAnimationFrame(tick) : 0;
    };
    const visible = () => {
        // a hidden tab gets no frames; start the count afresh when it comes back
        last = 0;
        times = [];
    };
    document.addEventListener('visibilitychange', visible);
    frame = requestAnimationFrame(tick);
    return () => {
        if (frame) cancelAnimationFrame(frame);
        document.removeEventListener('visibilitychange', visible);
    };
}
