// The ember crystal of learning as it is seen: it stands in its ring of stones, larger and with more points as the days go by, pale until the right answers of the day
// have charged it from its foot up, and in a block of ice while days were missed (crystal.js). Painted, and drawn here until the pictures have arrived.
import './crystal.css';
import { artPath } from '../art.js';
import { covered } from '../dragons/painted/canvas.js';
import { PLAIN_FROM, detail } from '../fidelity.js';
import { inHour } from '../games/hour.js';
import { DRAWN } from '../hatch/drawn.js';
import { createLoop } from '../loop.js';
import { unpacked } from '../unpacked.js';
import { MOST_ICE } from './crystal.js';

const WIDE = 100, HIGH = 130, RATIO = 2; // of the picture, points, and pixels for each when it is shown that large
const TALL = [0, 0.44, 0.55, 0.67, 0.79, 0.9, 1], CRYSTAL = { foot: 101, high: 94, wide: 130 / 170 }; // how tall it is at each size (SIZES in crystal.js); where it stands, points
const BESIDE = [{ from: 3, x: -13, share: 0.62, tilt: -0.26 }, { from: 5, x: 15, share: 0.52, tilt: 0.3 }]; // from these sizes on others stand behind it: how far aside at full height, how tall beside it, radians
const HEART = [0.5, 0.36]; // of its height, seen from its foot: where the ember lies in it, and how far its light reaches
const COLD = '#8d8f99', WARM = '#c8743a';
const BEAT = 83, SOFT = 0.09, FILLS = 420; // ms from picture to picture; the edge of the charge, a share of its height; ms in which most of a new charge has come up
const MOTES = 6;
const ICE = { over: 7, aside: 0.86, foot: 103 };
const CRACKS = ['M50 14 L46 31 L55 44 L47 58', 'M55 44 L70 52 L74 68 M47 58 L33 66 L30 84'];

let sheets = null;
const painted = () => (sheets ??= Promise.all(['things/fire-bowl', 'hatch/ember-crystal', 'things/ice'].map((name) => unpacked(artPath(name)).catch(() => null))));
const paper = (width, height) => { const made = Object.assign(document.createElement('canvas'), { width, height }); return [made, made.getContext('2d')]; };

/** wide: px on the page. light: the light its stones stand in, as of games/hour.js; the charge shines by itself. -> { node, show(state of crystalNow()), start(), stop() } */
export function createCrystal(wide, { light = null } = {}) {
    const node = Object.assign(document.createElement('span'), { className: 'learn-crystal' }), number = document.createElement('b'), scale = (wide / WIDE) * Math.min(RATIO, window.devicePixelRatio || 1);
    const [canvas, ctx] = paper(Math.round(WIDE * scale), Math.round(HIGH * scale)), [charged, pen] = paper(canvas.width, canvas.height);
    node.setAttribute('aria-hidden', 'true');
    node.style.setProperty('--crystal-wide', `${wide}px`);
    node.append(canvas, number);
    let state = { days: 0, size: 0, charge: 0, ice: 0 }, [stone, body, frozen] = [null, null, null], pale = null, lit = null, level = 0, last = 0;
    const high = () => CRYSTAL.high * TALL[state.size];

    /** All of its points at this size, in one colour of the ember. */
    function cluster(tint) {
        const [made, on] = paper(canvas.width, canvas.height), tall = high(), picture = body ?? DRAWN['ember-crystal']();
        const put = (x, share, tilt) => {
            on.setTransform(scale, 0, 0, scale, (50 + x) * scale, CRYSTAL.foot * scale);
            on.rotate(tilt);
            on.scale(tilt < 0 ? -1 : 1, 1);
            on.drawImage(picture, (-tall * share * CRYSTAL.wide) / 2, -tall * share, tall * share * CRYSTAL.wide, tall * share);
        };
        for (const { from, x, share, tilt } of BESIDE) if (state.size >= from) put(x * TALL[state.size], share, tilt);
        put(0, 1, 0);
        const [shape, keep] = paper(canvas.width, canvas.height);
        keep.drawImage(made, 0, 0);
        on.setTransform(scale, 0, 0, scale, 0, 0);
        tint(on, tall);
        on.setTransform(1, 0, 0, 1, 0, 0);
        on.globalCompositeOperation = 'destination-in';
        on.globalAlpha = 1;
        on.drawImage(shape, 0, 0);
        return made;
    }
    function glowOf(on, tall, reach, much) {
        const middle = CRYSTAL.foot - tall * HEART[1], far = Math.min(reach, 50, middle, HIGH - middle), glow = on.createRadialGradient(50, middle, 1, 50, middle, far); // never cut off by the edge of the picture
        glow.addColorStop(0, `rgba(255,190,104,${much})`);
        glow.addColorStop(1, 'rgba(255,160,70,0)');
        on.fillStyle = glow;
        on.fillRect(0, 0, WIDE, HIGH);
    }
    function dye() {
        pale = lit = null;
        if (!state.size) return;
        const cold = cluster((on) => { on.globalCompositeOperation = 'color'; on.globalAlpha = 0.6; on.fillStyle = COLD; on.fillRect(0, 0, WIDE, HIGH); });
        pale = inHour(cold, light);
        lit = cluster((on, tall) => {
            for (const [how, much, tone] of [['overlay', 0.6, WARM], ['color', 0.55, WARM]]) { on.globalCompositeOperation = how; on.globalAlpha = much; on.fillStyle = tone; on.fillRect(0, 0, WIDE, HIGH); }
            on.globalAlpha = 1;
            on.globalCompositeOperation = 'lighter';
            glowOf(on, tall, tall * HEART[0], 0.42);
        });
        fill();
    }
    /** The charged part, up to the level: its edge is soft. */
    function fill() {
        if (!lit) return;
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.globalCompositeOperation = 'source-over';
        pen.clearRect(0, 0, charged.width, charged.height);
        pen.drawImage(lit, 0, 0);
        const foot = CRYSTAL.foot * scale, tall = high() * scale, edge = foot - tall * level * (1 + SOFT), mask = pen.createLinearGradient(0, edge, 0, edge + tall * SOFT);
        mask.addColorStop(0, 'rgba(0,0,0,0)');
        mask.addColorStop(1, '#000');
        pen.globalCompositeOperation = 'destination-in';
        pen.fillStyle = mask;
        pen.fillRect(0, 0, charged.width, charged.height);
    }
    function glow(time) {
        const tall = high(), beat = calm ? 0 : Math.sin(time * 2.1) + 0.4 * Math.sin(time * 5.3);
        if (level > 0) glowOf(ctx, tall, tall * 0.8, (0.16 + 0.2 * level) * (1 + 0.1 * beat));
        ctx.drawImage(pale, 0, 0, WIDE, HIGH);
        if (level > 0) { ctx.drawImage(charged, 0, 0, WIDE, HIGH); ctx.globalCompositeOperation = 'lighter'; glowOf(ctx, tall, tall * 0.42, 0.14 * level * (1 + 0.35 * beat)); } else { ctx.globalCompositeOperation = 'lighter'; glowOf(ctx, tall, tall * 0.2, 0.3); }
        for (let n = 0; n < MOTES * level && !calm; n++) {
            const way = (time * (0.16 + 0.03 * (n % 3)) + n * 0.37) % 1, x = 50 + tall * 0.34 * Math.sin(n * 2.4 + time * 0.5), y = CRYSTAL.foot - tall * (0.25 + 0.85 * way);
            ctx.fillStyle = `rgba(255,214,140,${(0.85 * Math.sin(way * Math.PI)).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, Math.max(2, y), 0.9 + 0.5 * (n % 2), 0, 2 * Math.PI);
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
    }
    function freeze() {
        const tall = high(), top = Math.max(2, CRYSTAL.foot - tall - ICE.over), half = Math.max(17, tall * CRYSTAL.wide * 0.5 * ICE.aside + 4), deep = ICE.foot - top;
        ctx.save();
        ctx.globalAlpha = 0.62 + 0.12 * state.ice;
        if (frozen) ctx.drawImage(frozen, 50 - half, top, 2 * half, deep);
        else {
            ctx.fillStyle = 'rgba(178,220,236,0.55)';
            ctx.strokeStyle = 'rgba(240,250,255,0.9)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(50 - half, top, 2 * half, deep, [22, 16, 6, 8]);
            ctx.fill();
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(250,254,255,0.95)';
        ctx.lineJoin = 'round';
        ctx.translate(50, ICE.foot); // the cracks are drawn for the largest block
        ctx.scale(half / 32, deep / 97);
        ctx.translate(-50, -ICE.foot);
        ctx.lineWidth = 1.7;
        for (const way of CRACKS.slice(0, MOST_ICE - state.ice)) ctx.stroke(new Path2D(way));
        ctx.restore();
    }
    function ring() {
        if (stone) return ctx.drawImage(stone, 6, HIGH - 58, 88, 58);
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
    function paint(now) {
        const gone = Math.min(200, now - last), target = state.ice ? 0 : state.charge;
        last = now;
        if (level !== target) {
            level = on && !calm && Math.abs(target - level) > 0.01 ? level + (target - level) * (1 - Math.exp(-gone / FILLS)) : target;
            fill();
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ring();
        if (state.size) glow(now / 1000);
        if (state.ice) freeze();
    }
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || detail('scene') >= PLAIN_FROM;
    const loop = createLoop((now) => { paint(now); return BEAT; }, () => covered(canvas)), shines = () => !calm && !state.ice && state.charge > 0;
    let on = false;
    painted().then((all) => { [stone, body, frozen] = [all[0] && inHour(all[0], light), all[1], all[2]]; dye(); paint(performance.now()); });
    return {
        node,
        show(next) {
            const other = next.size !== state.size;
            state = next;
            number.textContent = state.days || '';
            if (other) dye();
            paint(performance.now());
            if (on && shines()) loop.start(); else loop.stop();
        },
        start() { on = true; if (shines()) loop.start(); },
        stop() { on = false; loop.stop(); },
    };
}
