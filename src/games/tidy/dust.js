// The dust on a shelf that is full: a finger wipes it away. Whoever does not want to waits a moment, then it goes by itself.
import { calm } from '../../calm.js';
import { pointOn } from '../zoom.js';

const CLEAN = 0.62, WAITS = 5000, FADE = 350; // share that is wiped when the rest goes by itself; ms without a finger, and until it is gone
const CLOTH = 30, GRID = 12; // px: half as wide as a stroke wipes; what is wiped is counted in so many squares each way

/** over: the shelf. -> resolves when it is clean */
export function wipeDust(over, width, height) {
    if (calm()) return Promise.resolve();
    return new Promise((done) => {
        const canvas = Object.assign(document.createElement('canvas'), { className: 'tidy-dust', width: Math.round(width), height: Math.round(height) }), ctx = canvas.getContext('2d');
        const wiped = new Set();
        let last = null, timer = 0, over_ = false;
        ctx.fillStyle = 'rgb(186 172 150 / 0.62)';
        ctx.fillRect(0, 0, width, height);
        for (let n = 0; n < 90; n++) { // flakes and threads, the same on every shelf
            const x = (n * 73.7) % width, y = (n * 47.3) % height, r = 5 + ((n * 31) % 22);
            ctx.fillStyle = `rgb(${n % 3 ? '214 202 182' : '150 136 116'} / 0.16)`;
            ctx.beginPath();
            ctx.ellipse(x, y, r * 1.6, r, n, 0, 2 * Math.PI);
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.lineWidth = 2 * CLOTH;
        function end() {
            if (over_) return;
            over_ = true;
            clearTimeout(timer);
            canvas.classList.add('gone');
            setTimeout(() => { canvas.remove(); done(); }, FADE);
        }
        const wait = () => { clearTimeout(timer); timer = setTimeout(end, WAITS); };
        const wipe = (event) => {
            if (event.pointerType === 'mouse' && !event.buttons) { last = null; return; }
            const { x, y } = pointOn(canvas, event), from = last ?? [x, y], steps = Math.ceil(Math.hypot(x - from[0], y - from[1]) / CLOTH) || 1;
            ctx.beginPath();
            ctx.moveTo(...from);
            ctx.lineTo(x + 0.1, y);
            ctx.stroke();
            for (let k = 1; k <= steps; k++) {
                const px = from[0] + ((x - from[0]) * k) / steps, py = from[1] + ((y - from[1]) * k) / steps;
                for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) if (Math.hypot(((i + 0.5) / GRID) * width - px, ((j + 0.5) / GRID) * height - py) < CLOTH) wiped.add(i * GRID + j);
            }
            last = [x, y];
            wait();
            if (wiped.size > CLEAN * GRID * GRID) end();
        };
        canvas.addEventListener('pointerdown', (event) => { last = null; canvas.setPointerCapture(event.pointerId); wipe(event); });
        canvas.addEventListener('pointermove', (event) => { if (last || event.pointerType !== 'mouse') wipe(event); });
        canvas.addEventListener('pointerup', () => { last = null; });
        over.append(canvas);
        wait();
    });
}
