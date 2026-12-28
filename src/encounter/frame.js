// How the meeting place lies on the screen, so that the dragon always has room beside what lies over the place. Pure.
// The camera looks straight ahead and never turns: the screen is a window in the plane z = 0, where the dragon stands
// when it is with the child (windowCamera in scene3d/maths.js). What changes is which part of that plane the window shows.

export const TALL = 2; // how high the dragon is, world units
const LONG = 2.9; // how much width it needs
const TOP = 62; // px of the row with its name, where nobody has measured it
const SPEECH = 112, SPEECH_SHORT = 70; // px for the bubble over its head
const WISHES = 150, EDGE = 14; // px under its feet: for the wishes, or just a rim
const ROOMY = { width: 700, height: 700, speech: 150, short: 84, wishes: 206 }; // from this size on bubbles.css makes them larger
const LARGEST = 0.46; // of the screen's height
const SMALLEST = 44; // px per unit; where there is no room for that, it looks over the answers and its feet are behind them
const HIDDEN = 0.5; // so much of it at most, from the feet up
const NEAR = 440; // px from its middle to the answers beside it at most: on a wide desk they stay together

/** On a screen that is wider than high the task lies beside the dragon, else below it. */
export const isWide = (width, height) => width > height;

/** On a low wide screen (a phone on its side) the wishes stand beside the dragon: there is no height for them under it. */
export const isLow = (width, height) => width > height && height < 560;

/** panel: px of the answers that lie over the place, { width, height }, or null; speech: px of the bubble with the question; top: px of the row with its name. -> { unit: px per world unit, x, y: the dragon's feet, px, window } */
export function frameFor({ width, height, panel = null, speech = 0, top = TOP }) {
    const beside = panel && isWide(width, height);
    const low = !panel && isLow(width, height), right = beside ? width - panel.width : low ? width * 0.6 : width, bottom = panel && !beside ? height - panel.height : height;
    const roomy = width >= ROOMY.width && height >= ROOMY.height;
    const over = panel ? Math.max(roomy ? ROOMY.short : SPEECH_SHORT, speech) : roomy ? ROOMY.speech : SPEECH;
    const under = panel || low ? EDGE : roomy ? ROOMY.wishes : WISHES;
    const room = bottom - top - over - under;
    const unit = Math.max(SMALLEST, Math.min(room / TALL, right / LONG, (height * (low ? 1 : LARGEST)) / TALL));
    const spare = room - unit * TALL, sinks = panel && !beside ? HIDDEN * unit * TALL + under : 0; // only behind the answers
    const x = beside ? Math.max(right / 2, right - NEAR) : right / 2, y = bottom - under - (spare > 0 ? spare * 0.4 : Math.max(spare, -sinks));
    return { unit, x, y, window: { left: -x / unit, right: (width - x) / unit, top: y / unit, bottom: (y - height) / unit } };
}

/** How wide the place has to be painted for this frame: the painting hangs in the middle, where the dragon stands, the window may lie to one side. */
export const seenBy = ({ window }) => 2 * Math.max(-window.left, window.right);

// the stones with the numbers under the dragon in an upright window: px high at most, share of the window, px of the bubble with the question
const UNDER = { most: 260, share: 0.4, speech: 94 };
// how answers.css lays the answers beside the dragon in a wide window: px wide at most, share of the window, px to its edge by the window's width; roomy from this height on
const BESIDE = { from: 560, roomy: { width: 400, share: 0.4, edge: (wide) => Math.max(24, wide * 0.3 - 220) }, low: { width: 420, share: 0.46, edge: () => 0 } };

/**
 * The most a window of this size will see of the place, with the answers or without, so that the painting is hung once for both:
 * -> { wide: in the plane of the dragon, across: the window itself, top, bottom: its edges }, world units. Held upright the answers lie
 * below and the dragon's feet sink behind them: there the window sees farther down.
 */
export function mostSeen({ width, height, top = TOP }) {
    const frames = [frameFor({ width, height, top })], wide = isWide(width, height);
    if (wide) {
        const { width: most, share, edge } = height >= BESIDE.from ? BESIDE.roomy : BESIDE.low;
        frames.push(frameFor({ width, height, top, panel: { width: Math.min(most, width * share) + edge(width), height }, speech: SPEECH_SHORT }));
    }
    const most = (of, all = frames) => Math.max(...all.map(of));
    const both = wide ? frames : [...frames, frameFor({ width, height, top, panel: { width, height: Math.min(UNDER.most, height * UNDER.share) }, speech: UNDER.speech })];
    return { wide: most(seenBy), across: most(({ window }) => window.right - window.left), top: most(({ window }) => window.top, both), bottom: -most(({ window }) => -window.bottom, both) };
}

const PAINTING = 768 / 1344; // width by height of the painted places
const DEEP = 0.04; // so far into its ground the dragon stands, share of the painting
const SPARE = 1.05; // it breathes a little and must not show an edge

/** Where the flat painting hangs so that it covers the screen and its ground lies under the feet. floor: of data/scenes.js. -> px */
export function hang({ width, height, feet, floor }) {
    const stand = floor + DEEP;
    const high = Math.max(feet / stand, (height - feet) / (1 - stand), width / PAINTING) * SPARE, wide = high * PAINTING;
    return { left: (width - wide) / 2, top: feet - stand * high, width: wide, height: high };
}

/** Between two frames, t from 0 to 1. */
export function betweenFrames(a, b, t) {
    const k = t * t * (3 - 2 * t), mix = (from, to) => from + (to - from) * k;
    const window = Object.fromEntries(Object.keys(a.window).map((side) => [side, mix(a.window[side], b.window[side])]));
    return { unit: mix(a.unit, b.unit), x: mix(a.x, b.x), y: mix(a.y, b.y), window };
}
