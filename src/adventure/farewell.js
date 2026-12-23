// The end of the story as numbers, pure: the way Funkel, the small star, takes from the last shrine back up into the
// sky, and the lantern it leaves there. All in tiles, up is positive, seconds count from the moment the last gem is laid.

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
        turn: way * 2 * Math.PI + Math.sin(waving * 6 * Math.PI) * 0.35 * (1 - waving),
    };
}

/** The sparks it leaves behind: [{ right, up, light: 0..1 }], none when it has arrived. */
export function sparksAt(seconds) {
    return Array.from({ length: 9 }, (_, n) => (n + 1) * 0.09).filter((ago) => seconds - ago > HOPS && seconds - ago < HOPS + WAY)
        .map((ago) => { const { right, up } = funkelAt(seconds - ago); return { right, up, light: 1 - ago / 0.9 }; });
}

/** How far the eye has looked up to the sky and the evening has come, 0..1 (only where the level is seen at a slant). */
export const gazeAt = (seconds) => eased(share(seconds - HOPS + 0.4, WAY));

/** How far those who stand before the shrine have made room for Funkel's lantern, 0..1 (only where the level is seen at a slant). */
export const asideAt = (seconds) => share(seconds - 0.4, 0.8);

/** Where they go, in tiles: the trees in front part like a curtain, a little behind their neighbours ... */
export const treeAside = ({ x, y }, shrine) => (y === shrine.y + 2 && Math.abs(x - shrine.x) <= CURTAIN ? { x: Math.sign(x - shrine.x) * CURTAIN, y: -0.2 } : { x: 0, y: 0 });
/** ... the dragon to the left when it stands before the shrine ... */
export const dragonAside = (dragon, shrine) => ({ x: dragon.x === shrine.x ? -1 : 0, y: 0 });
/** ... and an opened guardian from the way behind the dragon up to the side where the dragon is not. */
export const guardianAside = ({ x, y }, shrine, dragon) => (x !== shrine.x || y < shrine.y || y - shrine.y > 2 ? { x: 0, y: 0 } : { x: dragon.x > shrine.x ? -1 : 1, y: shrine.y + 1 - y });

/** How far the lantern has come: 0 before it is there, 1 when it stands. Funkel puts it down as soon as it leaves. */
export const lampAt = (seconds) => eased(share(seconds - HOPS - 0.25, 0.6));

/** The lantern after the child has read on: from its place on the shrine to large in the picture, 0..1. */
export const giftAt = (seconds) => eased(share(seconds, GROWING));
