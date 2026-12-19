// One finger anywhere on the picture: tap or hold = jump, swipe up/down = pick a route at a fork,
// swipe right/left = faster/slower. Keys for the desk: Space and the arrows.
import { press, tap, release, chooseLane, thrust } from './sim.js';

const SWIPE = 18; // px a finger must travel to count as a swipe
const TAP_MS = 100, DRIFT_MS = 220; // a touch stays undecided this long, so a swipe does not also jump

/** -> poll(): call it every frame. */
export function attachInput(canvas, run) {
    const touches = new Map();
    let keyHeld = false;

    const jump = () => press(run);
    const syncHold = () => {
        if (keyHeld || [...touches.values()].some((touch) => touch.state === 'jump')) return;
        release(run);
    };

    canvas.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        canvas.setPointerCapture?.(event.pointerId);
        touches.set(event.pointerId, { x: event.clientX, y: event.clientY, cx: event.clientX, cy: event.clientY, at: performance.now(), state: 'pending', swiped: false });
    });
    canvas.addEventListener('pointermove', (event) => {
        const touch = touches.get(event.pointerId);
        if (!touch) return;
        touch.cx = event.clientX;
        touch.cy = event.clientY;
        const dx = touch.cx - touch.x, dy = touch.cy - touch.y;
        if (touch.swiped || Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
        touch.swiped = true;
        if (Math.abs(dy) > Math.abs(dx)) chooseLane(run, dy < 0 ? 1 : 0);
        else thrust(run, dx > 0 ? 1 : -1);
        if (touch.state === 'pending') touch.state = 'swipe';
    });
    const lift = (event) => {
        const touch = touches.get(event.pointerId);
        if (!touch) return;
        touches.delete(event.pointerId);
        if (touch.state === 'pending') tap(run); // short tap: jump on release
        syncHold();
    };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);

    canvas.addEventListener('keydown', (event) => {
        const action = { Space: () => { if (!event.repeat) { keyHeld = true; jump(); } }, ArrowUp: () => chooseLane(run, 1), ArrowDown: () => chooseLane(run, 0), ArrowRight: () => thrust(run, 1), ArrowLeft: () => thrust(run, -1) }[event.code];
        if (!action) return;
        event.preventDefault();
        action();
    });
    canvas.addEventListener('keyup', (event) => {
        if (event.code !== 'Space') return;
        keyHeld = false;
        syncHold();
    });

    return function poll() {
        const now = performance.now();
        for (const touch of touches.values()) {
            if (touch.state !== 'pending') continue;
            const drifting = Math.max(Math.abs(touch.cx - touch.x), Math.abs(touch.cy - touch.y)) > 6;
            if (now - touch.at >= (drifting ? DRIFT_MS : TAP_MS)) { touch.state = 'jump'; jump(); }
        }
    };
}
