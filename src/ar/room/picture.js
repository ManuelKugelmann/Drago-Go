// The two pictures of the room, held as canvases in memory only: never written, never sent, gone with the screen.
import { brushArrow } from '../../kit/brush-arrow.js';

const LONG_SIDE = 1280; // px: enough for the window of a phone

/** The camera picture as it is now. -> canvas, or null before the camera shows anything */
export function freeze(video) {
    const { videoWidth: wide, videoHeight: high } = video;
    if (!wide || !high) return null;
    const scale = Math.min(1, LONG_SIDE / Math.max(wide, high)), canvas = document.createElement('canvas');
    canvas.width = Math.round(wide * scale);
    canvas.height = Math.round(high * scale);
    canvas.className = 'room-picture';
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas;
}

/** Throws a picture away at once, not only when the browser gets round to it. */
export function forget(canvas) {
    if (!canvas) return;
    canvas.width = canvas.height = 0;
    canvas.remove();
}

/** The earlier picture over the later one, up to a rope that the finger pushes from side to side. words: { before, now, wipe } -> the node */
export function compare(before, now, words) {
    const node = document.createElement('div'), rope = document.createElement('button');
    let cut = 0.5;
    node.className = 'room-compare';
    before.classList.add('room-first');
    rope.type = 'button';
    rope.className = 'room-rope';
    rope.innerHTML = brushArrow('left') + brushArrow('right');
    rope.setAttribute('role', 'slider');
    rope.setAttribute('aria-label', words.wipe);
    rope.setAttribute('aria-valuemin', '0');
    rope.setAttribute('aria-valuemax', '100');
    const label = (className, text) => Object.assign(document.createElement('span'), { className: `room-label ${className}`, textContent: text });
    node.append(now, before, label('room-then', words.before), label('room-today', words.now), rope);
    function pull(to) {
        cut = Math.min(1, Math.max(0, to));
        node.style.setProperty('--cut', `${cut * 100}%`);
        rope.setAttribute('aria-valuenow', String(Math.round(cut * 100)));
    }
    const under = ({ clientX }) => { const box = node.getBoundingClientRect(); pull((clientX - box.left) / box.width); };
    node.addEventListener('pointerdown', (event) => { node.setPointerCapture(event.pointerId); under(event); });
    node.addEventListener('pointermove', (event) => { if (node.hasPointerCapture(event.pointerId)) under(event); });
    rope.addEventListener('keydown', ({ key }) => { const step = { ArrowLeft: -0.05, ArrowRight: 0.05 }[key]; if (step) pull(cut + step); });
    pull(cut);
    return node;
}
