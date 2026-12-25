// How the hand that shows a child what to do moves: comes, presses, goes along its way, lifts, fades. Pure.

/** ms: it comes, presses, goes 100 px, waits between two taps, lifts, fades, and rests before it shows it again. */
const COMES = 380, PRESSES = 200, PER_100 = 230, LEAST = 260, LIFTS = 180, FADES = 260;
export const RESTS = 1100;
const FROM = [16, 22], PRESSED = 0.86; // px beside its first place it comes from; how small it is while it presses

const far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const travel = (a, b) => Math.max(LEAST, (far(a, b) / 100) * PER_100);

/**
 * points: where the finger goes, px. taps: it lifts between them (one thing, then the other), otherwise it stays down (drag, swipe).
 * -> { frames: for element.animate, duration }
 */
export function handWay(points, taps = false) {
    const steps = [];
    let at = 0;
    const put = ([x, y], scale, opacity, ms) => { at += ms; steps.push({ at, translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`, scale: String(scale), opacity }); };
    const [first] = points;
    put([first[0] + FROM[0], first[1] + FROM[1]], 1, 0, 0);
    put(first, 1, 1, COMES);
    put(first, PRESSED, 1, PRESSES);
    points.slice(1).forEach((point, i) => {
        if (taps) put(points[i], 1, 1, LIFTS);
        put(point, taps ? 1 : PRESSED, 1, travel(points[i], point));
        if (taps) put(point, PRESSED, 1, PRESSES);
    });
    const last = points.at(-1);
    put(last, 1, 1, LIFTS);
    put(last, 1, 0, FADES);
    return { frames: steps.map(({ at: ms, ...frame }) => ({ ...frame, offset: ms / at })), duration: at };
}
