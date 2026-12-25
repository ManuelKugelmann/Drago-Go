// One finger anywhere on the picture: a tap jumps and, in the air, beats the wings. A finger that stays is flown to: over the
// dragon it takes off and flies there, at or under it the dragon presses itself flat and gets fast. A quick swipe up/down picks a
// route at a fork, right/left = faster/slower; a finger that leads the dragon never does either, however it moves. Keys for the
// desk: Space (a finger without a place: it glides) and the arrows; with Space held, arrow up and down lead the dragon up and down.
import { press, tap, release, aim, chooseLane, thrust } from './sim.js';

const SWIPE = 18; // px a finger must travel to count as a swipe
const KEY = 'space';
const TAP_MS = 100, DRIFT_MS = 220; // a touch stays undecided this long, so a swipe does not also jump
const LEAD_MS = 320; // a finger that swiped and is still down after this long leads the dragon from here on
const TILT = { ahead: 260, by: 130 }; // world units: where a held arrow key puts the place the dragon flies to, ahead of it and over or under it
const QUICK_MS = 320; // a touch as short as this is a tap, even where the finger pressed the dragon flat for that moment

/** toWorld(u, v): shares of the picture's width and height -> { x, y } in the world. -> poll(): call it every frame. */
export function attachInput(canvas, run, toWorld) {
    const touches = new Map(); // by the pointer's id; the space bar is one more finger that never moves
    let tilt = 0; // -1: arrow up is held, 1: arrow down

    const jump = () => press(run);
    const syncHold = () => {
        if ([...touches.values()].some((touch) => touch.state === 'jump')) return;
        release(run);
    };
    // box: where the picture lies, read once a touch
    const down = (id, x, y, box = null) => touches.set(id, { x, y, cx: x, cy: y, box, at: performance.now(), state: 'pending' });
    const point = (touch) => {
        if (touch.box) aim(run, toWorld((touch.cx - touch.box.left) / touch.box.width, (touch.cy - touch.box.top) / touch.box.height));
        else aim(run, tilt ? { x: run.rider.x + TILT.ahead, y: run.rider.y + tilt * TILT.by } : null); // the space bar
    };
    const up = (id) => {
        const touch = touches.get(id);
        if (!touch) return;
        touches.delete(id);
        const flat = touch.state === 'jump' && run.rider.flat && performance.now() - touch.at < QUICK_MS;
        syncHold();
        if (touch.state === 'pending' || flat) tap(run); // short tap: jump, or one beat of the wings, on release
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
        if (touch.state !== 'pending' || Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
        touch.state = 'swipe';
        if (Math.abs(dy) > Math.abs(dx)) chooseLane(run, dy < 0 ? 1 : 0);
        else thrust(run, dx > 0 ? 1 : -1);
    });
    const lift = (event) => up(event.pointerId);
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);

    canvas.addEventListener('keydown', (event) => {
        const action = { Space: () => { if (!event.repeat) down(KEY, 0, 0); }, ArrowUp: () => { tilt = -1; chooseLane(run, 1); }, ArrowDown: () => { tilt = 1; chooseLane(run, 0); }, ArrowRight: () => thrust(run, 1), ArrowLeft: () => thrust(run, -1) }[event.code];
        if (!action) return;
        event.preventDefault();
        action();
    });
    canvas.addEventListener('keyup', (event) => {
        if (event.code === 'Space') up(KEY);
        if (event.code === 'ArrowUp' || event.code === 'ArrowDown') tilt = 0;
    });

    return function poll() {
        const now = performance.now();
        for (const touch of touches.values()) {
            if (touch.state === 'jump') point(touch); // the picture moves under a finger that rests
            if (touch.state === 'jump') continue;
            const drifting = Math.max(Math.abs(touch.cx - touch.x), Math.abs(touch.cy - touch.y)) > 6;
            if (now - touch.at >= (touch.state === 'swipe' ? LEAD_MS : drifting ? DRIFT_MS : TAP_MS)) { touch.state = 'jump'; point(touch); jump(); }
        }
    };
}
