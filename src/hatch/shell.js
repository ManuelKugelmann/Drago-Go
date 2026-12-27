// The egg on its embers as two pictures for a scene: one lies in the nest, behind its rim, the other, the void's mist, before it. The egg is a body (egg-body.js) with the painting of its shell round it
// (public/art/hatch/), coloured for the land it comes from; the embers under it are painted.
import { artPath } from '../art.js';
import { EGG_LIGHT, SHELLS } from '../data/egg.js';
import { letGo, unpacked } from '../unpacked.js';
import { DRAWN, SIZE } from './drawn.js';
import { fallsAt } from './motion.js';
import { createWithin, paintWithin } from './within.js';

const PARTS = Object.keys(DRAWN);
/** px of both pictures; where the egg stands in them, and how high it is there */
export const VIEW = { wide: 640, high: 640, foot: [320, 520], egg: 280 };
const SCALE = VIEW.egg / SIZE.egg[1];
// The embers are all of the bed's picture without its stones, px there: their middle, half their width and height; and so far they lie behind the egg's foot, px of VIEW
export const COALS = { at: [260, 96], half: [206, 58], behind: 92 };
/** The hatchling: so much higher than the egg, it fills so much of its picture, and as a share of the egg's height: how high it stands in the shell when it has come up. */
export const TALLER = 1.3, FIGURE = 0.85, INNER = 0.2;
const ROLLED = { tall: 0.8, stands: 0.07 }, RIM = 0.5, SHADY = 0.62; // the same while the shell is whole; where the rim is that stays; how dark it is in there
/** The painting goes on beyond its outline, so that the body's flanks have colour, too. */
function spread(painting) {
    const canvas = Object.assign(document.createElement('canvas'), { width: painting.width, height: painting.height }), pen = canvas.getContext('2d'), { width: w, height: h } = painting;
    pen.globalCompositeOperation = 'destination-over';
    for (let more = 1; more < 1.9; more *= 1.03) pen.drawImage(painting, (w * (1 - more)) / 2, (h * (1 - more)) / 2, w * more, h * more);
    return canvas;
}

const HALO = 1.25, EMBER = '#ff9a3c', MIST = [[-0.5, 0.12, 1.2], [0.52, 0.16, 1.1], [0.05, -0.02, 1.5]], LOW = 0.62, VOID = [52, 30, 74], DARK = 0.62; // a wisp each: x, y from the foot as shares of the egg's height, size; it lies on the ground, so it is that much flatter; the colour of the void, and how far it covers what it has taken embers from

/** The picture in one colour: light and dark stay. */
function dyed(picture, colour, mode) {
    const canvas = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height }), pen = canvas.getContext('2d');
    pen.drawImage(picture, 0, 0);
    pen.globalCompositeOperation = mode;
    pen.fillStyle = colour;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.globalCompositeOperation = 'destination-in';
    pen.drawImage(picture, 0, 0);
    return canvas;
}

/** land: a category of dragons. seed: the egg's own. light: as in EGG_LIGHT of data/egg.js. -> { back, front: canvases, crystal: { on, glow }, paint(state, seconds), drop() }
 *  state: { warmth: 0..1, step, turn, light: 0..1 more from within, mist: 0..1, dark: 0..1 how far the void has crept up, open: null or opening() of motion.js, seconds since it began to open, who: null or { picture, floor, up } of the hatchling, as long as it is in the shell } */
export async function createShell(land, { seed = 0, light: place = EGG_LIGHT } = {}) {
    const [{ createBody }, ...pictures] = await Promise.all([import('./egg-body.js'), ...[...PARTS, `shell-${land}`].map(async (name) => [name, await unpacked(artPath(`hatch/${name}`)).catch(() => DRAWN[name]?.() ?? null)])]);
    const loaded = Object.fromEntries(pictures), marks = loaded[`shell-${land}`], parts = { ...loaded, egg: dyed(loaded.egg, SHELLS[land], 'multiply') };
    if (marks) {
        const pen = parts.egg.getContext('2d');
        pen.globalCompositeOperation = 'source-atop';
        pen.drawImage(marks, 0, 0, parts.egg.width, parts.egg.height);
    }
    for (const name of ['bed-glow', 'ember-crystal-glow']) parts[name] = dyed(loaded[name], EMBER, 'multiply');
    for (const one of Object.values(loaded)) if (one && !Object.values(parts).includes(one)) letGo(one);
    const sheets = ['back', 'front'].map(() => Object.assign(document.createElement('canvas'), { width: VIEW.wide, height: VIEW.high })), [back, front] = sheets.map((one) => one.getContext('2d'));
    parts.egg = spread(parts.egg);
    const [footX, footY] = VIEW.foot, within = createWithin(), body = createBody({ seed, painting: parts.egg, within, view: VIEW, light: place });
    let grown = -1;

    function bed(pen, name, much = 1) {
        pen.save();
        pen.globalAlpha = much;
        if (name === 'bed-glow') pen.globalCompositeOperation = 'lighter';
        pen.drawImage(parts[name], footX - COALS.at[0] * SCALE, footY - COALS.behind - COALS.at[1] * SCALE, SIZE.bed[0] * SCALE, SIZE.bed[1] * SCALE);
        pen.restore();
    }

    /** The light of the embers in the air over them. */
    function shines(much) {
        const [wide, high] = COALS.half.map((px) => px * SCALE * HALO), air = back.createRadialGradient(0, 0, 0, 0, 0, wide);
        for (const [at, share] of [[0, 0.62], [0.45, 0.3], [1, 0]]) air.addColorStop(at, `rgba(255, 150, 62, ${share * much})`);
        back.save();
        back.translate(footX, footY - COALS.behind);
        back.scale(1, (high * 1.6) / wide);
        back.fillStyle = air;
        back.fillRect(-wide, -wide, wide * 2, wide * 2);
        back.restore();
    }

    /** Under the egg it is dark. */
    function shadow() {
        const wide = VIEW.egg * 0.36, dark = back.createRadialGradient(0, 0, 0, 0, 0, wide);
        for (const [at, much] of [[0, 0.75], [0.6, 0.5], [1, 0]]) dark.addColorStop(at, `rgba(34, 18, 14, ${much})`);
        back.save();
        back.translate(footX - Math.sign(place.sun[0]) * VIEW.egg * 0.05, footY - VIEW.egg * 0.03);
        back.scale(1, 0.36);
        back.fillStyle = dark;
        back.fillRect(-wide, -wide, wide * 2, wide * 2);
        back.restore();
    }

    /** The egg tooth, white on the tip of the snout, comes to the hole whenever it knocks. */
    function tooth(push) {
        const [x, y] = body.hole, far = (push - 1) * 5;
        back.save();
        back.translate(x + 1 - far * 0.4, y + 2 - far);
        back.scale(1.6, 1.6);
        back.fillStyle = '#8a7160';
        back.beginPath();
        back.ellipse(0, 3, 5.5, 4.5, 0, 0, Math.PI * 2);
        back.fill();
        back.fillStyle = '#fffaf0';
        back.beginPath();
        back.moveTo(-3, 1.5);
        back.quadraticCurveTo(-1.6, -3, 0.2, -5.5);
        back.quadraticCurveTo(1.8, -2.6, 3, 1.5);
        back.closePath();
        back.fill();
        back.restore();
    }

    /** Who sits in it, rolled up, and comes up when the shell has fallen: under the rim it is only seen inside. opened: 0..1 */
    function sits({ picture, floor, up, push }, opened) {
        const tall = ROLLED.tall + (TALLER - ROLLED.tall) * up, stands = ROLLED.stands + (INNER - ROLLED.stands) * up + push * 0.02, high = (VIEW.egg * tall) / FIGURE, wide = (high * picture.width) / picture.height, rim = footY - RIM * VIEW.egg;
        back.save();
        back.beginPath();
        if (up > 0) back.rect(0, 0, VIEW.wide, rim); else back.ellipse(footX, rim, VIEW.egg * 0.36, VIEW.egg * 0.47, 0, Math.PI, Math.PI * 2);
        back.ellipse(footX, rim, VIEW.egg * 0.36, VIEW.egg * 0.46, 0, 0, Math.PI);
        back.clip();
        back.drawImage(picture, footX - wide / 2, footY - stands * VIEW.egg - high * floor, wide, high);
        const shade = back.createLinearGradient(0, rim - VIEW.egg * 0.45 * (1 - up), 0, footY);
        shade.addColorStop(0, `rgba(48, 24, 18, ${SHADY * (1 - opened)})`);
        shade.addColorStop(1, `rgba(48, 24, 18, ${SHADY})`);
        back.globalCompositeOperation = 'source-atop';
        back.fillStyle = shade;
        back.fillRect(0, 0, VIEW.wide, VIEW.high);
        back.restore();
    }

    return {
        back: sheets[0],
        front: sheets[1],
        crystal: { on: parts['ember-crystal'], glow: parts['ember-crystal-glow'] },
        paint({ warmth, step, turn = 0, light = 0, mist = 0, dark = 0, open = null, since = 0, who = null }, seconds) {
            for (const pen of [back, front]) pen.clearRect(0, 0, VIEW.wide, VIEW.high);
            const breath = 0.88 + 0.12 * Math.sin(seconds * 1.7), warm = warmth * (1 - 0.7 * dark), glows = Math.min(1, (0.15 + 0.6 * warm + light) * breath), age = open ? 2 : Math.min(2, step);
            if (age !== grown) { grown = age; paintWithin(within, seed, age); body.renew(); }
            bed(back, 'bed');
            bed(back, 'bed-glow', glows);
            shines(glows);
            shadow();
            const look = { turn, warm: Math.min(1, (warm + light * 0.5) * breath), light: Math.min(1, light * breath), sway: Math.sin(seconds * 0.8) * 0.012, crack: open?.crack ?? 0, opened: open?.opened ?? 0, gone: (i) => { const fell = open ? since - fallsAt(i, body.loose) : -1; return fell > 0 ? fell : null; } };
            if (open?.holed) body.draw(back, { ...look, front: false });
            if (who) sits(who, look.opened);
            if (open?.push && open.crack > 0.1 && !open.opened) tooth(open.push);
            body.draw(back, { ...look, front: true });
            if (dark > 0) {
                const shade = back.createLinearGradient(0, footY - VIEW.egg * 1.05, 0, footY - VIEW.egg * 0.2);
                shade.addColorStop(0, `rgba(${VOID}, 0)`);
                shade.addColorStop(1, `rgba(${VOID}, ${DARK * dark})`);
                back.globalCompositeOperation = 'source-atop';
                back.fillStyle = shade;
                back.fillRect(0, 0, VIEW.wide, VIEW.high);
                back.globalCompositeOperation = 'source-over';
            }
            if (mist > 0) for (const [i, [x, y, size]] of MIST.entries()) {
                const wide = VIEW.egg * size, drift = Math.sin(seconds * 0.35 + i * 2.1), picture = parts[`mist-${i + 1}`], high = (LOW * wide * picture.height) / picture.width;
                front.globalAlpha = mist * (0.8 + 0.2 * drift);
                front.drawImage(picture, footX + (x + drift * 0.05) * VIEW.egg - wide / 2, footY - y * VIEW.egg - high * 0.55, wide, high);
                front.globalAlpha = 1;
            }
        },
        drop() { body.drop(); for (const one of Object.values(loaded)) if (one) letGo(one); },
    };
}
