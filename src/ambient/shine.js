// The light round a painted lamp (kind `lamp` in data/ambient.js): a wide soft halo and, under one that hangs, a cone downwards that fades at its edges. It is
// calm, only the lamp itself (timing.js) goes up and down. Small by day, clear at dusk, strongest at night; outdoors fog, rain and snow make it larger and softer.
// Pure: numbers in, numbers out; now.js knows the hour and the weather.
import { LAST_DETAIL, PLAIN_FROM } from '../fidelity.js';
import { blend } from '../map/three/sunlit.js';

/** Its picture is so many times as wide as the lamp's own `size`. */
export const ROOM = 3;
const NEAR = 1.7; // the same without its outermost haze, a third of the area: where every drawn point counts
const HOURS = { day: 0.4, dusk: 0.8, night: 0.95 }, FIRE = 0.6; // how much of it; a fire burns the same at every hour
const SPREAD = 0.62; // radians to each side, a cone
const TONES = [[255, 168, 78], [255, 222, 152]]; // far from the lamp and close to it

const step = (from, to, x) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };

/** How thick the air is, 0..1. weather: of map/weather.js, nothing indoors. */
export const thicknessOf = ({ fog = 0, rain = 0, snow = 0 } = {}) => Math.min(1, fog + 0.35 * rain + 0.35 * snow);

/** dark: of darkNow() in sunset.js, or 'day', 'dusk', 'night'. -> { much: 0..1, grows: times its size, thick } */
export function shineOf(dark, thick = 0, burns = false) {
    return { much: Math.min(1, (burns ? FIRE : blend(dark, (name) => HOURS[name])) * (1 + 0.25 * thick)), grows: 1 + 0.5 * thick, thick };
}

/** How bright a spot is, 0..1. x to the right, y down, from the lamp, in halves of its size (so its picture ends at room). */
export function brightAt(x, y, { hangs = false, thick = 0, room = ROOM } = {}) {
    const far = Math.hypot(x, y), halo = (0.42 + 0.2 * thick) * Math.exp(-((far / (0.62 + 0.5 * thick)) ** (1.15 - 0.1 * thick))) * (1 - step(0.55, 1, far / room));
    if (!hangs) return halo;
    const aside = Math.atan2(Math.abs(x), Math.max(y + 0.22, 1e-3)), wide = SPREAD * (1 + 0.12 * thick);
    const cone = (0.72 + 0.12 * thick) * (1 - step(wide * (0.55 - 0.2 * thick), wide, aside)) * step(0, 0.3, y) * Math.exp(-Math.max(0, far - 0.3) / 1.6) * (1 - step(0.6, 1, far / room));
    return 1 - (1 - halo) * (1 - cone);
}

const channels = (tint) => [1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16));

/** Its picture, px x px, four bytes a pixel. look: as in brightAt, and tint: the colour of its glass, if it has one. */
export function shinePixels(px, look) {
    const own = look.tint && channels(look.tint), room = look.room ?? ROOM, [far, close] = own ? [own, own.map((one) => (one + 255) / 2)] : TONES;
    const pixels = new Uint8ClampedArray(px * px * 4);
    for (let row = 0, i = 0; row < px; row++) for (let column = 0; column < px; column++, i += 4) {
        const bright = brightAt(((column + 0.5) / px * 2 - 1) * room, ((row + 0.5) / px * 2 - 1) * room, look), near = Math.min(1, bright * 1.6);
        for (let part = 0; part < 3; part++) pixels[i + part] = far[part] + (close[part] - far[part]) * near;
        pixels[i + 3] = bright * 255;
    }
    return pixels;
}

/** What a device shows of them. step: of detail (fidelity.js). From PLAIN_FROM on only fires keep the light round them, the near of it: a room is warm by its fire. At the last step nothing else is left, and the fires lie still (whereStill). */
export const atStep = (lines, step) => (step < PLAIN_FROM ? lines : lines.filter(({ kind, burns }) => burns || (step < LAST_DETAIL && kind !== 'shine')).map((line) => (line.kind === 'shine' ? { ...line, room: NEAR, size: (line.size * NEAR) / ROOM } : line)));

/** Every lamp of a line gets its light, which lies under it; other lines stay as they are. shine(line) -> of shineOf */
export function withShine(lines, shine) {
    return lines.flatMap((line) => {
        if (line.kind !== 'lamp') return [line];
        const { much, grows, thick } = shine(line);
        return line.at.flatMap((place, i) => {
            const one = { ...line, at: [place], seed: (line.seed ?? 0) + 3 * i };
            return [{ ...one, kind: 'shine', much, thick, size: line.size * ROOM * grows }, one];
        });
    });
}
