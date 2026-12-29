// The flame of learning as it is seen: in its bowl of stone, larger with the days, and in a block of ice while days were missed (flame.js). Painted, and drawn here
// until the pictures have arrived. It moves in slices, calmest at its foot, twelve pictures a second.
import './flame.css';
import { artPath } from '../art.js';
import { covered } from '../dragons/painted/canvas.js';
import { PLAIN_FROM, detail } from '../fidelity.js';
import { createLoop } from '../loop.js';
import { unpacked } from '../unpacked.js';
import { inHour } from '../games/hour.js';
import { MOST_ICE } from './flame.js';

const WIDE = 100, HIGH = 130, RATIO = 2; // of the picture, points, and pixels for each when it is shown that large
const TALL = [0, 0.4, 0.52, 0.66, 0.8, 0.9, 1], FLAME = { foot: 92, high: 88, wide: 0.56 }; // how tall it burns at each size (SIZES in flame.js); where it stands, points
const SLICES = 26, BEAT = 83, SWAY = 0.075; // it is moved in so many slices, ms from picture to picture, how far its tip goes aside
const ICE = { top: 6, foot: 102, half: 29 };
const CRACKS = ['M50 14 L46 31 L55 44 L47 58', 'M55 44 L70 52 L74 68 M47 58 L33 66 L30 84'];

let sheets = null;
const painted = () => (sheets ??= Promise.all(['fire-bowl', 'flame', 'ice'].map((name) => unpacked(artPath(`things/${name}`)).catch(() => null))));

function drawnFlame(ctx) {
    for (const [much, tone] of [[1, '#e8742c'], [0.72, '#f6ad45'], [0.42, '#fff0b4']]) {
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.moveTo(50, 128);
        ctx.bezierCurveTo(50 - 48 * much, 128, 50 - 44 * much, 128 - 62 * much, 50 - 6 * much, 128 - 124 * much);
        ctx.bezierCurveTo(50 + 4 * much, 128 - 88 * much, 50 + 50 * much, 128 - 58 * much, 50, 128);
        ctx.fill();
    }
}
const drawnSheet = () => { const sheet = Object.assign(document.createElement('canvas'), { width: 100, height: 130 }); drawnFlame(sheet.getContext('2d')); return sheet; };

/** wide: px on the page. light: the light its bowl stands in, as of games/hour.js; the flame shines by itself. -> { node, show(state of flameNow()), start(), stop() } */
export function createFlame(wide, { bowl = true, light = null } = {}) {
    const node = Object.assign(document.createElement('span'), { className: 'flame' }), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), number = document.createElement('b');
    const scale = (wide / WIDE) * Math.min(RATIO, window.devicePixelRatio || 1);
    canvas.width = Math.round(WIDE * scale);
    canvas.height = Math.round(HIGH * scale);
    node.setAttribute('aria-hidden', 'true');
    node.style.setProperty('--flame-wide', `${wide}px`);
    node.append(canvas, number);
    let state = { days: 0, size: 0, ice: 0 }, [stone, fire, frozen] = [null, null, null];

    function burn(time) {
        const sheet = fire ?? (fire = drawnSheet()), high = FLAME.high * TALL[state.size], across = high * FLAME.wide, still = state.ice > 0;
        const [sw, sh] = [sheet.width, sheet.height], step = 1 / SLICES;
        if (!still) {
            const middle = FLAME.foot - high * 0.4, glow = ctx.createRadialGradient(50, middle, 2, 50, middle, Math.min(high * 0.85, WIDE / 2, HIGH - middle)); // never cut off by the edge of the picture
            glow.addColorStop(0, `rgba(255,186,92,${0.42 + 0.05 * Math.sin(time * 5.1)})`);
            glow.addColorStop(1, 'rgba(255,170,80,0)');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, WIDE, HIGH);
        }
        const grown = still ? 1 : 1 + 0.035 * Math.sin(time * 3.3) + 0.02 * Math.sin(time * 7.9);
        for (let n = 0; n < SLICES; n++) {
            const up = 1 - (n + 0.5) * step, lean = still ? 0 : SWAY * high * up * up * (Math.sin(time * 4.2 - up * 4.4) + 0.5 * Math.sin(time * 7.1 - up * 8));
            const top = FLAME.foot - high * grown * (1 - n * step);
            ctx.drawImage(sheet, 0, n * step * sh, sw, step * sh, 50 - across / 2 + lean, top, across, high * grown * step + 0.6);
        }
    }
    function freeze() {
        const { top, foot, half } = ICE, high = foot - top;
        ctx.save();
        ctx.globalAlpha = 0.62 + 0.12 * state.ice;
        if (frozen) ctx.drawImage(frozen, 50 - half - 4, top - 4, 2 * half + 8, high + 8);
        else {
            ctx.fillStyle = 'rgba(178,220,236,0.55)';
            ctx.strokeStyle = 'rgba(240,250,255,0.9)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(50 - half, top, 2 * half, high, [22, 16, 6, 8]);
            ctx.fill();
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(250,254,255,0.95)';
        ctx.lineWidth = 1.7;
        ctx.lineJoin = 'round';
        for (const way of CRACKS.slice(0, MOST_ICE - state.ice)) ctx.stroke(new Path2D(way));
        ctx.restore();
    }
    function paint(now) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        if (bowl && stone) ctx.drawImage(stone, 6, HIGH - 58, 88, 58);
        else if (bowl) {
            ctx.fillStyle = '#7d756c';
            ctx.beginPath();
            ctx.ellipse(50, 90, 38, 9, 0, 0, Math.PI);
            ctx.bezierCurveTo(16, 118, 34, 122, 36, 128);
            ctx.lineTo(64, 128);
            ctx.bezierCurveTo(66, 122, 84, 118, 88, 90);
            ctx.fill();
            ctx.fillStyle = '#4b3a34';
            ctx.beginPath();
            ctx.ellipse(50, 90, 36, 8, 0, 0, 2 * Math.PI);
            ctx.fill();
        }
        if (state.size) burn(now / 1000);
        if (state.ice) freeze();
    }
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || detail('scene') >= PLAIN_FROM;
    const loop = createLoop((now) => { paint(now); return BEAT; }, () => covered(canvas)), burns = () => !calm && !state.ice && state.size > 0;
    let on = false;
    painted().then((all) => { [stone, fire, frozen] = [all[0] && inHour(all[0], light), all[1] ?? fire, all[2]]; paint(performance.now()); });
    return {
        node,
        show(next) {
            state = next;
            number.textContent = state.days || '';
            node.classList.toggle('flame-frozen', state.ice > 0);
            node.classList.toggle('flame-out', !state.size || state.ice > 0);
            paint(performance.now());
            if (on && burns()) loop.start(); else loop.stop();
        },
        start() { on = true; if (burns()) loop.start(); },
        stop() { on = false; loop.stop(); },
    };
}
