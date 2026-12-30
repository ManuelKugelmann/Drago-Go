// The end of the story as numbers, pure: the great fire that burns again on the last shrine, the way Funkel, the small
// ember spark, takes from there up into the sky, and the lantern it leaves beside it. All in tiles, up is positive, seconds count from the moment the last gem is laid.

const HOPS = 1, HIGH = 0.3; // seconds of hopping for joy, and how high
const WAY = 2.6; // seconds of the way up
const SKY = { right: 1.7, up: 0.72, size: 0.8 }; // where it stays, as seen from its seat; the shrine stands in the second row
const WAVE = 1.6; // seconds it waves from up there
/** After so many seconds it has arrived and waves. */
export const WAVES = HOPS + WAY;
/** After so many seconds nothing moves any more. */
export const FAREWELL = HOPS + WAY + WAVE;
/** Funkel's seat: so far below the upper edge of the shrine's tile. */
export const SEAT = 0.1;
const CURTAIN = 2; // so many trees to each side, and so far they go
export const GROWING = 0.7; // seconds the lantern takes to become large

const eased = (t) => t * t * (3 - 2 * t);
const share = (seconds, long) => Math.min(1, Math.max(0, seconds / long));

/** Where Funkel is: { right, up: from its seat, size: 1 = as on the shrine, turn: radians }. */
export function funkelAt(seconds) {
    const way = eased(share(seconds - HOPS, WAY)), waving = share(seconds - HOPS - WAY, WAVE);
    const hop = seconds < HOPS ? Math.abs(Math.sin((seconds / HOPS) * 2 * Math.PI)) * HIGH : 0;
    const round = way * 2 * Math.PI; // one circle on the way, for joy
    return {
        right: SKY.right * way - Math.sin(round) * 0.9,
        up: hop + SKY.up * way - Math.sin(round / 2) ** 2 * 0.5,
        size: 1 + (SKY.size - 1) * way,
        turn: Math.sin(round) * 0.5 + Math.sin(waving * 6 * Math.PI) * 0.35 * (1 - waving), // a flame leans into its circle, it never stands on its head
    };
}

/** The sparks it leaves behind: [{ right, up, light: 0..1 }], none when it has arrived. */
export function sparksAt(seconds) {
    return Array.from({ length: 9 }, (_, n) => (n + 1) * 0.09).filter((ago) => seconds - ago > HOPS && seconds - ago < HOPS + WAY)
        .map((ago) => { const { right, up } = funkelAt(seconds - ago); return { right, up, light: 1 - ago / 0.9 }; });
}

/** The great fire on the shrine, in tiles. high: its largest flame; wide: the embers it stands on; foot: so far below the upper edge of the shrine's tile; grows: seconds until it burns as high as it will. */
export const FIRE = { high: 1.4, wide: 0.8, foot: 0.32, grows: 1.4 };
// its flames, those behind first. at: to the right of the middle; high: share of the largest one; lean: radians; pace, from: how it sways
const TONGUES = [
    { at: -0.17, high: 0.62, lean: -0.2, pace: 2.3, from: 0.4 }, { at: 0.18, high: 0.54, lean: 0.24, pace: 2.7, from: 2.1 },
    { at: 0, high: 1, lean: 0, pace: 1.9, from: 0 }, { at: 0.09, high: 0.36, lean: 0.1, pace: 3.1, from: 1.2 },
];
/** Its flames after so many seconds: [{ at, high: in tiles, lean }]. It sways softly while it grows and comes to rest with everything else. */
export function fireAt(seconds) {
    const grown = eased(share(seconds, FIRE.grows)), lively = 1 - eased(share(seconds - FIRE.grows, FAREWELL - FIRE.grows));
    return TONGUES.map(({ at, high, lean, pace, from }) => {
        const sway = Math.sin(seconds * pace + from) * lively;
        return { at: at * grown, high: FIRE.high * high * grown * (1 + 0.05 * sway), lean: lean * grown + 0.05 * sway };
    });
}
/** The light it throws, as a glow of light.js, out of the one the shrine has anyway: it reaches farther and is warmer. */
export function firelight({ reach, color }, seconds) {
    const grown = eased(share(seconds, FIRE.grows)), warm = [1, 0.84, 0.58];
    return { reach: reach * (1 + 0.7 * grown), color: color.map((part, n) => part + (warm[n] - part) * grown) };
}

/** How far the eye has looked up to the sky and the evening has come, 0..1 (only where the level is seen at a slant). */
export const gazeAt = (seconds) => eased(share(seconds - HOPS + 0.4, WAY));

/** After so many seconds the eye rests on the sky and everybody stands where they stay: only then is it known which room they leave free. */
export const SETTLED = HOPS - 0.4 + WAY;

/** How far those who stand before the shrine have made room for Funkel's lantern, 0..1 (only where the level is seen at a slant). */
export const asideAt = (seconds) => share(seconds - 0.4, 0.8);

/** Where they go, in tiles: the trees in front part like a curtain, a little behind their neighbours ... */
export const treeAside = ({ x, y }, shrine) => (y === shrine.y + 2 && Math.abs(x - shrine.x) <= CURTAIN ? { x: Math.sign(x - shrine.x) * CURTAIN, y: -0.2 } : { x: 0, y: 0 });
/** ... and the dragon to the left when it stands before the shrine. */
export const dragonAside = (dragon, shrine) => ({ x: dragon.x === shrine.x ? -1 : 0, y: 0 });

/** Where the lantern stands before the child has read on, its middle in tiles from the upper left corner of the shrine's tile: on the ground beside the fire, on the side the dragon is not. */
export const lampBeside = (dragon, shrine) => ({ x: 0.5 + (dragon.x > shrine.x + 0.5 ? -0.8 : 0.8), y: 0.62 });

/** How far the lantern has come: 0 before it is there, 1 when it stands. Funkel puts it down as soon as it leaves. */
export const lampAt = (seconds) => eased(share(seconds - HOPS - 0.25, 0.6));

/** The lantern after the child has read on: from its place beside the shrine to large in the picture, 0..1. */
export const giftAt = (seconds) => eased(share(seconds, GROWING));

/** Width by height of the lantern's picture. */
export const LAMP_SHAPE = 114 / 150;
const AIR = 8; // px the large lantern keeps clear of what it hangs beside

/**
 * Where the lantern hangs large: the largest free room of a picture of width x height px, below `top` and clear of every
 * block { left, top, right, bottom } (the words, the dragon, the shrine). most: px it is high at most; shape: width by height, the map hangs there too; wish: { x, y }, where
 * it would hang best; of rooms about equally large the nearest one is taken. -> { x, y, high }: its middle; null where nothing is free.
 */
export function lampRoom({ width, height, top = 0 }, blocks, { most, wish, shape = LAMP_SHAPE }) {
    const within = (low, value, high) => Math.max(low, Math.min(high, value));
    const edges = (from, to, low, high) => [...new Set([from, to, ...blocks.flatMap((block) => [block[low], block[high]])].map((edge) => within(from, edge, to)))].sort((a, b) => a - b);
    const xs = edges(0, width, 'left', 'right'), ys = edges(top, height, 'top', 'bottom');
    let best = null;
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) for (let k = 0; k < ys.length; k++) for (let l = k + 1; l < ys.length; l++) {
        const [x0, x1, y0, y1] = [xs[i], xs[j], ys[k], ys[l]];
        if (blocks.some((block) => block.left < x1 && block.right > x0 && block.top < y1 && block.bottom > y0)) continue;
        const high = Math.min(most, y1 - y0 - 2 * AIR, (x1 - x0 - 2 * AIR) / shape);
        if (high <= 0) continue;
        const x = within(x0 + AIR + (high * shape) / 2, wish.x, x1 - AIR - (high * shape) / 2), y = within(y0 + AIR + high / 2, wish.y, y1 - AIR - high / 2);
        const far = Math.hypot(x - wish.x, y - wish.y);
        if (!best || high > best.high * 1.1 || (high >= best.high * 0.9 && far < best.far)) best = { x, y, high, far };
    }
    return best && { x: best.x, y: best.y, high: best.high };
}
