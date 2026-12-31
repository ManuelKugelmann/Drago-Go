// Where everything stands in the kitchen of the errand, seen by one eye: the painted room, the dragons on its floor, the basket before them, and the list that hangs in front. Pure.
/** The paintings of the kitchen: how large, and where the horizon lies in them, px. */
export const ROOM = { upright: { art: 'cave-pantry', wide: 768, high: 1344, horizon: 712 }, across: { art: 'deep/cave-pantry-wide-behind', wide: 2048, high: 1344, horizon: 712 } };
const EYE = 1.45, SIGNS = 54, NAME = [62, 88], ASKED = 308, ASKED_LARGE = 505, APART = [0, 0, 1.2, 0.98, 0.7], AWAY = 5; // metres: how high the eye is; px that hang at the upper edge; half the name that hangs in the middle there, in a small and in a large window; so many px of an upright window lie under the dragons' feet, for the basket and the question, and on a tablet, where that is written larger (clear.css); metres between two of so many dragons, and from the eye to the first of them
const EDGE = 6; // px from the edge of the window to the list
const DEEP = [0.1, 0.75, 0, 0.6]; // metres each of them stands farther back
const BASKET = { x: -1.38, z: -0.9 }, EATS = 1.66; // EATS: so high over the floor, in metres, ends what one of them eats, two rows of it over its head

/** many: dragons that stand there. -> { across, room: box in px, spots: [{ x, foot, tall, above: from how high it is seen, radians }], basket: { x, foot, unit: px a metre there }, sheet: { x, y, size } } */
export function layoutOf(width, height, many) {
    const large = Math.min(width, height) >= 700, across = width > height * 1.1, wide = across ? width * 0.52 : width, foot = across ? height * 0.88 : height - (width >= 700 && height >= 900 ? ASKED_LARGE : ASKED), space = foot - SIGNS;
    const unit = Math.min(wide / 3.2, space / 2.6), horizon = foot - EYE * unit, view = across ? ROOM.across : ROOM.upright;
    const size = Math.max((width * 1.02) / view.wide, horizon / view.horizon, (height - horizon) / (view.high - view.horizon)), left = (width - view.wide * size) / 2;
    const at = (x, z) => { const scale = (unit * AWAY) / (AWAY + z); return { x: wide / 2 + x * scale, foot: horizon + EYE * scale, unit: scale, above: Math.atan2(EYE, AWAY + z) }; };
    const spots = Array.from({ length: many }, (_, i) => { const { x, foot: down, unit: tall, above } = at((i - (many - 1) / 2) * APART[many] + (many < 4 ? 0.22 : 0.33), DEEP[(i + (many === 2 ? 1 : 0)) % DEEP.length]); return { x, foot: down, tall, above }; });
    // the list hangs beside the name, and ends over what they eat: that is counted
    const sheet = Math.max(96, Math.min(foot - EATS * unit - EDGE, wide / 2 - NAME[Number(large)] - EDGE, 330)), basket = at(BASKET.x, BASKET.z);
    return {
        across, room: { art: view.art, x: left, y: horizon - view.horizon * size, width: view.wide * size, height: view.high * size, size: [view.wide, view.high] },
        spots, basket, sheet: { x: wide - sheet - EDGE, y: EDGE, size: sheet },
    };
}

const LAID = { inARow: 5, rows: 3, share: 0.36, gap: 0.92 }; // logs or jugs: five are seen at once, without counting; metres; from row to row, in sizes
/** Where is cooked: before the dragons, in a wide window beside them. place: of layoutOf(). -> { pot: { x, foot, width }, wood, water: the same for what is taken from, spots: [{ x, foot }] of what is laid down, piece: how wide one of it is }, px */
export function cookIn(width, height, { across, spots, basket: { unit } }) {
    const middle = across ? width * 0.76 : width / 2, wide = across ? width * 0.46 : width, from = across ? height * 0.6 : Math.max(...spots.map(({ foot }) => foot)) + 6, to = height - (across ? 10 : 86);
    const piece = Math.min(unit * LAID.share, wide / 8.4, (to - from) / 5.8), gap = piece * LAID.gap, first = to - (LAID.rows - 1) * gap, foot = first - piece * 0.95, pot = Math.min(unit * 0.95, Math.max(piece * 2, (foot - from) / 0.86));
    const beside = (way, size) => ({ x: middle + way * wide * 0.36, foot: foot + piece * 0.2, width: size * piece });
    return {
        pot: { x: middle, foot, width: pot }, wood: { ...beside(across ? 1 : -1, 2.3), ...(across && { foot: to }) }, water: beside(across ? -1 : 1, 2.5), piece, // across: a barrel is painted at the right there, the wood lies on the floor before it
        spots: Array.from({ length: LAID.rows * LAID.inARow }, (_, i) => ({ x: middle + ((i % LAID.inARow) - (LAID.inARow - 1) / 2) * piece * 1.12, foot: first + Math.floor(i / LAID.inARow) * gap })),
    };
}
