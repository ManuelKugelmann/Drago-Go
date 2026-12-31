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
const SIGNS = 50, AWAY = 5, FRIEND = { metres: 1, nearer: 1.12 }, SPARE = 1.04; // px that hang at the upper edge; metres from the eye to the stall, as in the kitchen (errand/layout.js); the own dragon; so much larger than the window the painting is

/** Beside a table the own dragon stands near one end of the stall, looking at what lies there (market.js): the window's edge may take the end of its tail, no more, and the table nothing. */
const beside = (right, stall, wide, tall) => (right ? stall.x + stall.width - tall * 0.36 : Math.max(wide * 0.1, tall * 0.34));

/** The table before the stall (scripts/build-market-table.py), px in its picture: its size, the far and the front edge of its top, from where to where those reach.
 * deck: from where to where that top reaches in the box of what lies on it, shares of the box; the board under the front edge is what is left below. */
export const TABLES = {
    upright: { art: 'market/table-upright', wide: 1290, high: 853, back: 25, near: 393, far: [274, 1016], front: [25, 1265], deck: [0.1, 0.82] },
    across: { art: 'market/table-across', wide: 1345, high: 680, back: 26, near: 214, far: [120, 1420], front: [26, 2626], deck: [0.2, 0.77] },
};
const HIGH = 0.8, BESIDE = 1.02; // metres: the top of the table; so many times nearer than the stall its far edge is where it stands beside it
const LEGS = 0.07, BROAD = 0.8; // share of an upright window that is left under the box; of its width the far edge takes
const CLEAR = 0.375, HANGS = 0.12; // beside a stall, in depths of its top: so far from the stall its far edge begins, as its end leans towards the stall; so far before that what lies on it begins
const SHOWN = 0.34; // beside a stall what a question is about lies at the left end of the table and ends there, a share of what lies on it (market.css)
/** Where that question begins, px from the left (market.css, .clear-ask). */
export const askedFrom = (width) => width * 0.988 - Math.min(460, width * 0.47);
const COINS = 98; // px: so deep the table is seen by an eye that has come near, at least: two rows of coins for a finger
const NEARER = { upright: 1.4, least: 1.1, most: 1.5 }; // so many times nearer the eye comes to the table

/** The table: its picture, the box of what lies on it, and the eye that has come near to it. beside: where the stall ends, px, null: the table stands before it.
 * -> { picture: { art, x, y, width, height }, box: { x, y, width, height } as it lies on the table, zoom: so many times larger that box is laid out than it is seen from where the child arrives, near: the camera (kit/pan.js) that is over the table, asks: the same while a question covers part of the window: what it is about lies at the far edge of the table, or at its left end } */
function tableOn(beside, unit, horizon, width, height) {
    const across = beside !== null, how = across ? TABLES.across : TABLES.upright, runs = (how.front[1] - how.front[0]) / (how.far[1] - how.far[0]), [from, to] = how.deck, stands = (runs - 1) / (to - from); // how high the box is, in heights of the eye over the table's far edge
    const lowest = (height * (across ? 1 : 1 - LEGS) - horizon) / (1 + (1 - from) * stands), under = across ? Math.min(lowest, unit * BESIDE * (EYE - HIGH)) : lowest, deep = under * (runs - 1), tall = under * stands;
    const zoom = across ? Math.min(NEARER.most, Math.max(NEARER.least, COINS / deep)) : NEARER.upright, far = across ? beside + CLEAR * deep : (width * (1 - BROAD)) / 2; // where its far edge begins
    const left = across ? far - HANGS * deep : (width - width / zoom) / 2, box = { x: left, y: horizon + under - from * tall, width: across ? width - 8 - left : width / zoom, height: tall };
    const sy = deep / (how.near - how.back), sx = across ? Math.max(sy, (width * 1.02 - far) / (how.wide - how.far[0])) : (width * BROAD) / (how.far[1] - how.far[0]);
    const picture = { art: how.art, x: far - how.far[0] * sx, y: horizon + under - how.back * sy, width: how.wide * sx, height: how.high * sy };
    const inside = (x, y, zoom) => ({ x: Math.min(width - width / zoom / 2, Math.max(width / zoom / 2, x)), y: Math.min(height - height / zoom / 2, Math.max(height / zoom / 2, y)), zoom });
    const over = inside(across ? box.x + box.width + (4 - width / 2) / zoom : width / 2, box.y + box.height - height / zoom / 2, zoom); // its lower edge at that of the window, beside the stall its right end at the right one
    const end = box.x + SHOWN * box.width, free = askedFrom(width) - 8, closer = Math.min(NEARER.most, Math.max(zoom, (width - free) / (width - end))); // so near that all of it lies beside the question
    return { picture, box, zoom, near: over, asks: across ? inside(end - (free - width / 2) / closer, height, closer) : inside(over.x, height, zoom) };
}

/** stall: a name of ROW, where the child stands. -> { across: whether the table stands beside the stall, unit: px a metre at the stall, scale: of its picture, stall, friend: { x, foot, tall, above: from how high it is seen, radians }, table: tableOn(), awning: how far down it reaches, px, square: { arts, x, y, width, height }, horizon } */
export function layoutOf(width, height, name = 'fruit') {
    const across = width > height * 1.1, room = { wide: across ? width * 0.52 : width, high: across ? height - SIGNS - 14 : height * 0.47 };
    const scale = Math.min((room.wide * 0.98) / STALL.wide, room.high / STALL.high), unit = STALL.metre * scale;
    const stall = { width: STALL.wide * scale, height: STALL.high * scale, x: across ? Math.min(8, (room.wide - STALL.wide * scale) / 2) : (width - STALL.wide * scale) / 2, y: across ? height - STALL.high * scale - (height - SIGNS - STALL.high * scale) * 0.4 : Math.max(SIGNS, height * 0.15) };
    const ground = stall.y + STALL.ground * scale, horizon = ground - EYE * unit;
    const view = across ? SQUARE.across : SQUARE.upright, size = Math.max((width * SPARE) / view.wide, horizon / view.horizon, (height - horizon) / (view.high - view.horizon));
    const near = unit * FRIEND.nearer, table = tableOn(across ? stall.x + stall.width : null, unit, horizon, width, height);
    const aside = ROW[name].friend, spare = view.wide * size - width;
    return {
        across, unit, scale, stall, table, horizon, awning: stall.y + STALL.awning * scale,
        friend: { x: across ? beside(aside > 0.5, stall, room.wide, near) : width * aside, foot: horizon + EYE * near, tall: FRIEND.metres * near, above: Math.atan2(EYE * FRIEND.nearer, AWAY) },
        square: { arts: view.arts, x: -spare / 2, spare, y: horizon - view.horizon * size, width: view.wide * size, height: view.high * size },
    };
}
