// A painting that is larger than the window is moved and brought nearer by hand: one finger or the mouse drags it, two fingers or the wheel bring it nearer, the arrow keys pan it.
// A drag that began on something is no tap on it.
import { topScreen } from '../back.js';

const DRAG_START = 8; // px a finger moves before a tap becomes a drag
const WHEEL = 0.0016, KEY_SHARE = 0.4, KEYS = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], '+': 1.25, '-': 0.8 };
const GLIDE = 0.94, STOPS = 0.02; // it glides on when it is let go: what is left of the speed after a 60th of a second; px a millisecond
const STILL_MS = 60, PAIR_MS = 150; // whose finger has rested so long lets go without a push, and so has who held it with two fingers just now: that was no throw

/** node: what is gripped. move(from, to, times): points of the window (px), see gripped() of pan.js. may(): false while the camera flies.
 *  released(speed), if it is wanted: [x, y] px a millisecond when it is let go, or moved by a key; then nothing glides. -> leave() */
export function gripPicture(node, { move, may, released = null }) {
    const down = new Map(); // pointer id -> [x, y]
    let dragging = false, speed = [0, 0], last = 0, paired = -Infinity, gliding = 0; // paired: when two fingers held it last
    const middle = () => { const all = [...down.values()]; return [0, 1].map((i) => all.reduce((sum, at) => sum + at[i], 0) / all.length); };
    const spread = () => { const [a, b] = [...down.values()]; return b ? Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) : 1; };
    const at = (event) => { const box = node.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
    const halt = () => { cancelAnimationFrame(gliding); gliding = 0; };

    function pressed(event) {
        if (event.pointerType === 'mouse' && event.button) return;
        halt();
        if (event.isPrimary) down.clear(); // no other finger is there: one whose lifting nobody has told would count as the second of two
        down.set(event.pointerId, at(event));
        if (down.size === 1) { dragging = false; speed = [0, 0]; last = event.timeStamp; }
    }
    function moved(event) {
        const before = down.get(event.pointerId);
        if (!before || !may()) return;
        const now = at(event);
        if (!dragging) {
            if (down.size < 2 && Math.hypot(now[0] - before[0], now[1] - before[1]) < DRAG_START) return;
            dragging = true;
            for (const id of down.keys()) { try { node.setPointerCapture(id); } catch { /* it has just been lifted */ } }
        }
        const from = middle(), wide = spread();
        down.set(event.pointerId, now);
        const to = middle(), took = Math.max(1, event.timeStamp - last);
        // two fingers tell their moves one after the other at the same moment: no speed can be had from that
        if (down.size > 1) { speed = [0, 0]; paired = event.timeStamp; } else speed = speed.map((old, i) => old * 0.6 + ((to[i] - from[i]) / took) * 0.4);
        last = event.timeStamp;
        move(from, to, spread() / wide);
    }
    function lifted(event) {
        if (down.size > 1 && down.has(event.pointerId)) paired = event.timeStamp;
        if (!down.delete(event.pointerId) || down.size || !dragging) return;
        if (event.timeStamp - last > STILL_MS || event.timeStamp - paired < PAIR_MS) speed = [0, 0];
        setTimeout(() => { dragging = false; }, 0); // after the click that ends the drag
        if (released) return released(speed);
        let before = performance.now();
        const glide = (now) => {
            const took = Math.min(50, now - before);
            before = now;
            speed = speed.map((value) => value * GLIDE ** (took / 16.7));
            if (!may() || Math.hypot(...speed) < STOPS) { gliding = 0; return; }
            move([0, 0], speed.map((value) => value * took), 1);
            gliding = requestAnimationFrame(glide);
        };
        gliding = requestAnimationFrame(glide);
    }
    const clicked = (event) => { if (dragging) { event.stopPropagation(); event.preventDefault(); } };
    function turned(event) {
        if (!may()) return;
        event.preventDefault();
        halt();
        const here = at(event);
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) { move([0, 0], [-event.deltaX, 0], 1); released?.([0, 0]); } else move(here, here, Math.exp(-event.deltaY * WHEEL * [1, 30, 300][event.deltaMode]));
    }
    function typed(event) {
        const way = KEYS[event.key];
        if (!way || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || !may() || !topScreen()?.contains(node)) return;
        event.preventDefault();
        const here = [node.clientWidth / 2, node.clientHeight / 2];
        if (Array.isArray(way)) { move([0, 0], [way[0] * node.clientWidth * KEY_SHARE, way[1] * node.clientHeight * KEY_SHARE], 1); released?.([0, 0]); } else move(here, here, way);
    }
    node.addEventListener('pointerdown', pressed);
    node.addEventListener('pointermove', moved);
    for (const end of ['pointerup', 'pointercancel']) node.addEventListener(end, lifted);
    node.addEventListener('click', clicked, true);
    node.addEventListener('wheel', turned, { passive: false });
    window.addEventListener('keydown', typed);
    return () => { halt(); window.removeEventListener('keydown', typed); };
}
