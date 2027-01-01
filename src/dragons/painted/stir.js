// Whether a dragon moves so fast that every picture of the screen should show it. Breathing, the slow swing of its tail and the glide of its mood look
// the same at half as many pictures; a blink, a word, a hop, a step or a glance do not. Pure.

import { IDLES } from '../../data/dragonIdles.js';

/** So much may change before it has to be painted anew. What is not named here (breath, wag, tail, lean, sign, mood) is slow. */
const LIMITS = { lid: 0.02, mouth: 0.02, joy: 0.02, wave: 0.02, waved: 0.02, bow: 0.01, nod: 0.01, squash: 0.005, hop: 0.002, flip: 0.002, fly: 0.01, level: 0.01, walk: 0.01, tilt: 0.01, aside: 0.05, lick: 0.02, turned: 0.01, heading: 0.01, over: 0.01, carry: 0.02 };
const GLANCE = 0.03;
const CALM = 1.45; // of 45 ms that is just under four pictures of a screen with sixty a second; a little more would wait for the fifth
const PICTURE = ['cell', 'view', 'ahead'];
const FACE = new Set(['lid', 'mouth', 'lick', 'ahead']); // nobody sees that of a 3D form that turns its back
const AWAY = new Set(['back', 'halfBack']), ROUND = 0.15; // so far round over its shoulder its face comes into sight

/** How long a dragon that stands alone and only breathes may wait for its next picture on a device that is short of breath itself. gap: ms it has otherwise */
export const calmGap = (gap) => Math.round(CALM * gap);

const far = (a = 0, b = 0, limit) => Math.abs(a - b) > limit;

const seen = (value, away) => (away && value === 'blink' ? 'stand' : value); // from behind it only stands there

/** shown, now: of frameOf (motion.js), the frame painted last and the one it is at now */
export function stirs(shown, now) {
    const away = AWAY.has(now.view) && now.over < ROUND && shown?.over < ROUND, hidden = (key) => away && FACE.has(key);
    if (!shown || now.morph || shown.morph || now.meal || shown.meal || PICTURE.some((key) => !hidden(key) && seen(shown[key], away) !== seen(now[key], away))) return true;
    if (now.small && ['shakes', 'reach', 'beats'].some((quick) => IDLES[now.small.name][quick])) return true;
    if (shown.posture?.name !== now.posture?.name || far(shown.posture?.much, now.posture?.much, 0.01) || far(shown.posture?.faces, now.posture?.faces, 0.02)) return true;
    if (now.pivot || shown.pivot || now.tread || shown.tread || now.trail || shown.trail) return true; // its feet step there, its tail comes after
    if (now.walk > 0 && far(shown.stride, now.stride, 0.002)) return true;
    if (Object.entries(LIMITS).some(([key, limit]) => !hidden(key) && far(shown[key], now[key], limit))) return true;
    return (away ? ['head'] : ['head', 'eye']).some((part) => [0, 1].some((k) => far(shown.gaze?.[part]?.[k], now.gaze?.[part]?.[k], GLANCE)));
}
