// Where everything on the market stands, seen by one eye: the painted square, the stalls beside each other on its paving, the dragon that came along before it, nearest the table with the till. Pure.
// As in scripts/build-market-picture.py: what stands so far away that a metre is `unit` px long has its foot EYE metres under the horizon.
export const EYE = 1.45;
/** A stall's picture (scripts/join-marketplace.py), px: its ground, how long a metre is, the front edge of its counter, where the dragon behind it stands, how high its price board hangs and how large it is, its lantern. */
export const STALL = { wide: 660, high: 600, ground: 586, metre: 250, awning: 130, counter: 436, seller: { x: 330, foot: 498 }, price: { y: 448, wide: 150, high: 112 }, lantern: { x: 290, y: 158, high: 76 } };
/** What differs from stall to stall, px in its picture. at: metres along the row; places: what lies on the counter; price: where its board hangs, if it has one; arrows: the middle of each that leads to a neighbour, turn: whether it points to the right; friend: on which side the own dragon stands, a share of the width. */
const places = (from, step, more) => Array.from({ length: 5 }, (_, i) => ({ x: from + i * step, ...more }));
export const ROW = {
    supplies: { at: -2.95, places: [152, 330, 508].map((x) => ({ x, back: 396, front: 424, wide: 150 })), price: 284, arrows: { fruit: { x: 528, y: 487, turn: true } }, friend: 0.12 },
    fruit: { at: 0, places: places(92, 119, { back: 404, front: 427, wide: 92 }), price: 362, arrows: { supplies: { x: 280, y: 512, turn: false }, scales: { x: 584, y: 487, turn: true } }, friend: 0.1 },
    scales: { at: 2.95, places: places(104, 113, { back: 428, front: 428, wide: 92 }), arrows: { fruit: { x: 100, y: 484, turn: false } }, friend: 0.9 },
};
/** The paintings of the square: how large, and where in them the horizon lies, px. */
export const SQUARE = { upright: { arts: ['deep/town-behind', 'deep/town-near'], wide: 768, high: 1344, horizon: 675 }, across: { arts: ['deep/town-wide-behind'], wide: 2944, high: 1344, horizon: 675 } };
/** How far the eye moves aside at most, metres: what is nearer moves more. */
export const ASIDE = 0.07;
const SIGNS = 50, FRIEND = { metres: 1, nearer: 1.12 }, SPARE = 1.04; // px that hang at the upper edge; the own dragon; so much larger than the window the painting is

/** Beside a table the own dragon stands near one end of the stall, looking at what lies there (market.js): the window's edge may take the end of its tail, no more. */
const beside = (right, wide, tall) => { const x = Math.max(wide * 0.1, tall * 0.34); return right ? wide - x : x; };

/** stall: a name of ROW, where the child stands. -> { across: whether the table stands beside the stall, unit: px a metre at the stall, scale: of its picture, stall, friend: { x, foot, tall }, table: boxes in px, awning: how far down it reaches, px, square: { arts, x, y, width, height }, horizon } */
export function layoutOf(width, height, name = 'fruit') {
    const across = width > height * 1.1, room = { wide: across ? width * 0.52 : width, high: across ? height - SIGNS - 14 : height * 0.47 };
    const scale = Math.min((room.wide * 0.98) / STALL.wide, room.high / STALL.high), unit = STALL.metre * scale;
    const stall = { width: STALL.wide * scale, height: STALL.high * scale, x: (room.wide - STALL.wide * scale) / 2, y: across ? height - STALL.high * scale - (height - SIGNS - STALL.high * scale) * 0.4 : Math.max(SIGNS, height * 0.15) };
    const ground = stall.y + STALL.ground * scale, horizon = ground - EYE * unit;
    const view = across ? SQUARE.across : SQUARE.upright, size = Math.max((width * SPARE) / view.wide, horizon / view.horizon, (height - horizon) / (view.high - view.horizon));
    const near = unit * FRIEND.nearer, counter = stall.y + STALL.counter * scale;
    const table = across ? { x: room.wide, y: SIGNS, width: width - room.wide, height: height - SIGNS } : { x: 0, y: counter + (ground - counter) * 0.72, width, height: height - counter - (ground - counter) * 0.72 };
    const aside = ROW[name].friend, spare = view.wide * size - width;
    return {
        across, unit, scale, stall, table, horizon, awning: stall.y + STALL.awning * scale,
        friend: { x: across ? beside(aside > 0.5, room.wide, near) : width * aside, foot: horizon + EYE * near, tall: FRIEND.metres * near },
        square: { arts: view.arts, x: -spare / 2, spare, y: horizon - view.horizon * size, width: view.wide * size, height: view.high * size },
    };
}
