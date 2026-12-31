// In a new browser it takes seconds until a dragon can be drawn from its 3D form (form/figure.js). Until then a still picture of that form
// stands in its place and breathes: one for each kind and way to rest, made by scripts/stand-ins.mjs. Its painting would look like another dragon,
// so the still pictures stay where a form cannot be made at all. Of a dragon that lives with the child there may be some of its own (own-stills.js).
import { artPath } from '../../art.js';
import { MANED_KINDS } from '../../data/dragonManes.js';
import { MOODS } from '../../data/dragonMoods.js';
import { unpacked } from '../../unpacked.js';
import { HOME } from '../form/neck.js';
import { shadeOn } from './berry.js';
import { tallOf } from './body.js';
import { stillFrame } from './motion.js';

/** How it is drawn in the picture: px (those of resting ones are smaller: `share`), shares of its height, how much it has grown. */
export const DRAWN = { wide: 960, high: 640, floor: 0.91, height: 0.85, growth: 0.35 };
const LIKE = 0.1; // so much older or younger it still looks the same
/** cell (motion.js) -> where its pictures are, how it looks there, where its head is, from its feet, and how wide its shadow: shares of its height */
const WAYS = { stand: { in: 'standing', look: { mood: 'happy' }, share: 1, head: [0.13, 0.74], wide: 0.3 }, sit: { in: 'sitting', look: { mood: 'happy', pose: 'sit' }, share: 0.75, head: [0.13, 0.6], wide: 0.32 }, sleep: { in: 'lying', look: { mood: 'sleepy' }, share: 0.75, head: [0.4, 0.12], wide: 0.5 } };
export const wayOf = (cell) => WAYS[{ blink: 'stand', hungry: 'sit' }[cell] ?? cell];
/** The moment that is drawn for such a picture: it rests, and looks at the child if it is awake. */
export function restingFrame(cell) {
    const { look } = wayOf(cell), awake = look.mood !== 'sleepy';
    return { ...stillFrame(look), mood: { ...MOODS[look.mood], blush: 0 }, ahead: awake, ...(awake && { gaze: { eye: [HOME, 0], head: [HOME, 0] } }), sign: null };
}
const HEAD = 0.3, BREATHES = 0.012, SHADE = { high: 0.05, much: 0.5 }, FILLS = { standing: 0.86, sitting: 1, lying: 0.93 }; // how much smaller it is in a picture it fills, whatever its age
const TRIPS = { high: 0.06, rocks: 0.05 }; // of its height; radians
const FLATTER = 0.18;
/** How much smaller one of this age sits and lies than the one that was drawn: a grown one has a smaller head and lies flatter. Measured on all kinds and manes: 0.88 for a grown one and any older, the young ones as drawn. */
const restsAt = (growth = DRAWN.growth) => 1 - FLATTER * Math.max(0, Math.min(1, growth) - DRAWN.growth);

const MANED = new Map(Object.values(MANED_KINDS).flat().map(({ look }) => [look.element, look]));
/** The still pictures of this dragon: { name, ways: those there are }. One with a mane has its own, which stand or lie: it looks like no other of the kind it is built on. */
export const stillsOf = ({ species, look }) => (MANED.has(look?.element) ? { name: `maned-${look.element}`, ways: ['standing', 'lying'] } : { name: species, ways: Object.values(WAYS).map((way) => way.in) });
/** cells: of motion.js -> a promise of these pictures for them, { standing, sitting, lying }, or null: there is none for the first */
export async function standInsOf(dragon, ...cells) {
    const { name, ways: all } = stillsOf(dragon), ways = [...new Set(cells.map((cell) => (all.includes(wayOf(cell).in) ? wayOf(cell).in : all[0])))], found = await Promise.all(ways.map((way) => unpacked(artPath(`dragons/${way}/${name}`)).catch(() => null)));
    return found[0] && Object.fromEntries(ways.map((way, i) => [way, found[i]]).filter(([, picture]) => picture));
}
/** Whether these pictures show the dragon itself, not only another one of its kind: it has nothing of its own and is about as old as the one that was drawn. */
export const isLikeItsKind = ({ look, ribbon }, growth) => !ribbon && Object.keys(look ?? {}).length === Object.keys(MANED.get(look?.element) ?? {}).length && Math.abs(growth - DRAWN.growth) <= LIKE;
/** The way it rests that is shown for this cell: one there is a picture of. */
const shownFor = (pictures, cell) => (pictures[wayOf(cell).in] ? wayOf(cell) : Object.values(WAYS).find((way) => pictures[way.in]));

const SMALL = [72, 48], tops = new WeakMap(); // px in which is looked for its upper edge
/** How high over its feet the drawn dragon ends in this picture, a share of that. */
function topOf(picture) {
    if (tops.has(picture)) return tops.get(picture);
    const [width, height] = SMALL, ctx = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
    ctx.drawImage(picture, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height), first = data.findIndex((value, i) => i % 4 === 3 && value > 40), top = DRAWN.floor - Math.floor(first / 4 / width) / height;
    tops.set(picture, top);
    return top;
}

/** A figure like that of createFigure (figure.js), which can only breathe, and bob where that hops: its legs do not bend, in the air it would float. Where that walks it hops along and rocks from one foot to the other. pictures: of standInsOf() or ownStill() */
export function createStandIn(pictures, { height, growth, fills = false }) {
    const tall = height * (fills ? 1 : tallOf(growth)), high = tall / (DRAWN.height * tallOf(pictures.growth ?? DRAWN.growth)), wide = (high * DRAWN.wide) / DRAWN.high;
    draw.reaches = [() => (!fills && pictures.standing ? high * topOf(pictures.standing) : 0)];
    draw.glows = [];
    draw.head = { x: 0, y: 0, size: HEAD * tall };
    return draw;

    function draw(ctx, { cell = 'stand', breath = 0, squash = 0, flip = 1, walk = 0, stride = 0 }, x, floor, { shadowed = true } = {}) {
        const side = flip < 0 ? -1 : 1, { in: way, head, wide: shade } = shownFor(pictures, cell), less = (fills ? FILLS[way] : 1) * (way === 'standing' ? 1 : restsAt(growth) / restsAt(pictures.growth)), own = tall * less, step = walk * Math.sin(Math.PI * stride);
        if (shadowed) shadeOn(ctx, x, floor, shade * own, SHADE.high * own, SHADE.much);
        ctx.save();
        ctx.translate(x, floor - Math.abs(step) * TRIPS.high * own);
        ctx.rotate(step * TRIPS.rocks);
        ctx.scale(side * less * (1 + squash / 2), less * (1 + BREATHES * breath - squash));
        ctx.drawImage(pictures[way], -wide / 2, -DRAWN.floor * high, wide, high);
        ctx.restore();
        Object.assign(draw.head, { x: x + side * head[0] * own, y: floor - head[1] * own });
    }
}
