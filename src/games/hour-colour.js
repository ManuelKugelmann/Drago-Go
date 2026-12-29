// The colour of a moving part of the scenery (water, a strip of sky) in the light of the hour; the still layers are multiplied as pictures (hour.js). Pure.
import { blend } from '../map/three/sunlit.js';

/** A colour (#rrggbb) of the scenery in that light. light: [r, g, b, faded] of hourOf, null by day. */
export function hexInHour(hex, light) {
    if (!light) return hex;
    const parts = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), grey = (parts[0] + parts[1] + parts[2]) / 3, faded = light[3] ?? 0;
    return `#${parts.map((part, i) => Math.round(Math.min(255, (part + (grey - part) * faded) * light[i])).toString(16).padStart(2, '0')).join('')}`;
}

const QUICK = 1.25, MOST = 0.85; // so much lighter is the night of a game that needs quick eyes, and no part of it lighter than this: a night that glows by itself stays as it is

/** The light of a game in which things come fast (a flight, a river of sparks): its night is a little lighter, so the way is still read at speed. light, time: of hour.js. */
export const forQuickEyes = (light, time) => light && blend(time, (name) => (name === 'night' ? [...[0, 1, 2].map((i) => Math.max(light[i], Math.min(MOST, light[i] * QUICK))), light[3] ?? 0] : light));
