// One finger anywhere on the picture: a tap jumps and, in the air, beats the wings. A finger that stays is flown to: over the
// dragon it takes off and flies there, at or under it the dragon presses itself flat and gets fast. Swipe up/down = pick a route
// at a fork, a quick swipe right/left = faster/slower. Keys for the desk: Space (a finger without a place: it glides) and the arrows.
import { press, tap, release, aim, chooseLane, thrust } from './sim.js';

const SWIPE = 18; // px a finger must travel to count as a swipe
const KEY = 'space';
const TAP_MS = 100, DRIFT_MS = 220; // a touch stays undecided this long, so a swipe does not also jump

/** toWorld(u, v): shares of the picture's width and height -> { x, y } in the world. -> poll(): call it every frame. */
export function attachInput(canvas, run, toWorld) {
    const touches = new Map(); // by the pointer's id; the space bar is one more finger that never moves

    const jump = () => press(run);
    const syncHold = () => {
        if ([...touches.values()].some((touch) => touch.state === 'jump')) return;
        release(run);
    };
    // box: where the picture lies, read once a touch
    const down = (id, x, y, box = null) => touches.set(id, { x, y, cx: x, cy: y, box, at: performance.now(), state: 'pending', swiped: false });
    const point = (touch) => { if (touch.box) aim(run, toWorld((touch.cx - touch.box.left) / touch.box.width, (touch.cy - touch.box.top) / touch.box.height)); };
    const up = (id) => {
        const touch = touches.get(id);
        if (!touch) return;
        touches.delete(id);
        if (touch.state === 'pending') tap(run); // short tap: jump, or one beat of the wings, on release
        syncHold();
    };

    canvas.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        canvas.setPointerCapture?.(event.pointerId);
        down(event.pointerId, event.clientX, event.clientY, canvas.getBoundingClientRect());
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
        else if (touch.state === 'pending') thrust(run, dx > 0 ? 1 : -1); // a finger that leads the dragon is not a swipe ahead
        if (touch.state === 'pending') touch.state = 'swipe';
    });
    const lift = (event) => up(event.pointerId);
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);

    canvas.addEventListener('keydown', (event) => {
        const action = { Space: () => { if (!event.repeat) down(KEY, 0, 0); }, ArrowUp: () => chooseLane(run, 1), ArrowDown: () => chooseLane(run, 0), ArrowRight: () => thrust(run, 1), ArrowLeft: () => thrust(run, -1) }[event.code];
        if (!action) return;
        event.preventDefault();
        action();
    });
    canvas.addEventListener('keyup', (event) => {
        if (event.code === 'Space') up(KEY);
    });

    return function poll() {
        const now = performance.now();
        for (const touch of touches.values()) {
            if (touch.state === 'jump') point(touch); // the picture moves under a finger that rests
            if (touch.state !== 'pending') continue;
            const drifting = Math.max(Math.abs(touch.cx - touch.x), Math.abs(touch.cy - touch.y)) > 6;
            if (now - touch.at >= (drifting ? DRIFT_MS : TAP_MS)) { touch.state = 'jump'; point(touch); jump(); }
        }
    };
}
