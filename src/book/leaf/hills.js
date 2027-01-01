// The ground a dragon stands on in its picture: soft hills one before the other, no two alike, engraved like all else in the book. In blue they are waves, in white clouds.
import { seeded } from '../../dragons/random.js';
import { element } from '../element.js';
import { sharp } from '../press/picture.js';
import { printOn } from '../press/press.js';
import { BEHIND, runsOut } from '../press/tones.js';
import { shade } from './gilding.js';

/** The air behind a dragon on its own page: one thin wash, lighter where the dragon is. Around it the paper stays bare. box: so much room the wash may take */
export function drawAir(to, { left, top, right, bottom }, colour) {
    const ratio = sharp(), wide = right - left, high = bottom - top, [drawn, print] = ['', ''].map(() => Object.assign(element('canvas', ''), { width: Math.round(wide * ratio), height: Math.round(high * ratio) })), ctx = drawn.getContext('2d');
    const glow = ctx.createRadialGradient(0.5, 0.55, 0, 0.5, 0.55, 0.62);
    for (const [at, by] of [[0, 0.62], [0.5, 0.42], [1, 0.12]]) glow.addColorStop(at, shade(colour, by));
    ctx.scale(drawn.width, drawn.height);
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 1, 1);
    printOn(print, drawn, { px: ratio, whole: true, range: [0, 1], frame: [0, 0, wide, high], runs: runsOut(wide) * 1.8, ...BEHIND, engraved: 0 });
    to.drawImage(print, left, top, wide, high);
}

/** box: of the picture; floor: y where the dragon stands; colours: of the hills, the ones behind first */
export function drawHills(to, { left, right, bottom }, floor, colours, seed) {
    const chance = seeded(seed), wide = right - left, deep = bottom - floor;
    const ratio = sharp(), top = floor - deep, drawn = element('canvas', ''), print = element('canvas', ''), ctx = drawn.getContext('2d');
    [drawn.width, drawn.height] = [print.width, print.height] = [wide * ratio, (bottom - top) * ratio].map(Math.round);
    ctx.scale(ratio, ratio);
    ctx.translate(-left, -top);
    ctx.lineJoin = 'round';
    [...colours, shade(colours[1], -0.12)].forEach((colour, row) => {
        const crest = floor + deep * (-0.55 + row * 0.42), many = 3, step = wide / many, tone = row > 1 ? colours[1] : colour;
        for (const n of row % 2 ? [3, -1, 2, 0, 1] : [0, 3, 1, 2]) {
            const x = left + (n + (row % 2 ? 0.5 : 0) + chance() * 0.3 - 0.15) * step, half = step * (0.72 + chance() * 0.3), peak = crest + deep * chance() * 0.2, lean = (chance() - 0.5) * half * 0.5;
            const hill = (by) => {
                const y = bottom + 6 - (bottom + 6 - peak) * by, l = x - half * (0.3 + by * 0.7), r = x + half * (0.3 + by * 0.7);
                ctx.beginPath(); ctx.moveTo(l, bottom + 6); ctx.bezierCurveTo(l + half * 0.22, y + (bottom - y) * 0.3, x + lean - half * 0.4, y, x + lean, y); ctx.bezierCurveTo(x + lean + half * 0.4, y, r - half * 0.22, y + (bottom - y) * 0.3, r, bottom + 6);
            };
            const body = ctx.createLinearGradient(x + lean - half * 0.5, peak, x + half * 0.4, bottom), dim = row > 1 ? -0.1 : 0;
            body.addColorStop(0, shade(tone, 0.26 + dim)); body.addColorStop(0.5, shade(tone, dim)); body.addColorStop(1, shade(tone, -0.34 + dim));
            hill(1); ctx.fillStyle = body; ctx.fill(); ctx.strokeStyle = shade(tone, -0.62); ctx.lineWidth = 1; ctx.stroke();
        }
    });
    printOn(print, drawn, { px: ratio, frame: [0, -2 * wide, wide, bottom - top], runs: runsOut(wide), ...BEHIND });
    to.drawImage(print, left, top, wide, bottom - top);
}
