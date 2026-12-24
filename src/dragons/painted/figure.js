// Paints one moment of a painted dragon: takes its picture from the sheet, bends it (tail, breath, lean), and sets it
// on the ground squashed, lifted or turned.
import { BOXES, SHEET } from '../../data/dragonArt.js';
import { MOODS } from '../../data/dragonMoods.js';
import { hashText, seeded } from '../random.js';
import { POINTS } from '../../data/dragonPoints.js';
import { FRONT_HEADS } from '../../data/dragonFrontHeads.js';
import { createHeadAhead } from './rig/ahead.js';
import { lidsOf } from './eyes.js';
import { irisOf } from './irises/place.js';
import { FRONT_EYES } from '../../data/dragonEyes.js';
import { MOUTHS } from '../../data/dragonFaces.js';
import { MOUTH_LINES, SEATED } from '../../data/dragonMouths.js';
import { SEATED_EYES } from '../../data/dragonSeatedEyes.js';
import { HIPS } from '../../data/dragonShapes.js';
import { HATS, TAILS } from '../../data/dragonTails.js';
import { bodyOf } from './body.js';
import { coloursOf, markColour, recolour } from './colours.js';
import { createMorph } from './rig/cells.js';
import { stillFrame } from './motion.js';
import { drawRig } from './rig/draw.js';
import { tallOf } from './body.js';
import { drawnOf, placesAhead, spotsOf } from './shape.js';
import { muzzleInView, placesOnMuzzle, snoutSpots } from './snout.js';
import { ON_MAP } from '../../data/dragonSigns.js';
import { glowOf, signsAt } from './signs.js';
import { paintSpecks } from './specks.js';
import { narrowedOf, wingShapeOf, wingsAt } from './wings.js';
import { wornOn } from './worn.js';
import { VIEW } from './views.js';
import { createView } from './rig/views.js';
import { hasMarks, marksOf } from './rig/marks.js';
import { gather, mirrored, together } from './rig/light.js';
import { drawer, tintOf } from './rig/tool.js';
import { sizeOf } from '../../unpacked.js';

const STAND = 0.8; // height of the standing dragon in its cell of the sheet
const SKULL = 0.37; // height of its head, share of its height
const COLUMN = 3, ROW = 3; // px: the picture is bent in strips this wide
const TAIL_ENDS = 0.42; // the tail lies in this left share of the picture
const TAIL_SWING = 0.035, BULGE = 0.018, LEAN = 0.022, BREATH_UP = 0.012, BREATH_ASLEEP = 0.035; // shares of the figure's size
const NARROW = 0.5; // a dragon that turns round gets no narrower than this and ducks a little, so it never looks like paper
const DUCK = 0.1;
const HALO = 'rgba(255,252,240,0.9)';

/** What sets this one dragon apart from others of its species, and what its growth does. -> { filter, tint, tall, wide } */
export function individual(dragon, growth = 0.3) {
    const chance = seeded((dragon.seed ^ hashText(dragon.species)) >>> 0), spread = (by) => (chance() - 0.5) * 2 * by;
    const hue = spread(5), colour = 1 + spread(0.12), light = 1 + spread(0.08);
    return {
        filter: `hue-rotate(${hue.toFixed(1)}deg) saturate(${colour.toFixed(2)}) brightness(${light.toFixed(2)})`,
        tint: { hue, colour, light },
        tall: tallOf(growth),
        wide: 1 + spread(0.04),
    };
}

const OPEN_WINGS = 0.98; // no dragon is drawn wider than this from the front or from behind, and none wider than painted where it fills its picture: the wings and the tail end at the edge
// Nothing floats in front of a face. From the side it is clear by its place (data/dragonSigns.js), but not of a sleeping dragon and from the front. Shares of its height.
const overFace = ({ cell, view }, { x, y }) => (view === 'front' ? Math.abs(x) < 0.24 && y > 0.5 : cell === 'sleep' && x > 0.1);
const FROM_AHEAD = 0.62; // how wide its shadow is drawn when it is seen from the front or from behind, a share of its height

const blank = (canvas, width, height) => {
    if (canvas.width < width || canvas.height < height) { canvas.width = Math.max(canvas.width, width); canvas.height = Math.max(canvas.height, height); }
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return ctx;
};
let bentTail = null, bent = null; // shared scratch canvases

/** Whether the poses of this species turn into each other; it needs its parts for that. */
export const canMorph = (species, parts) => Boolean(parts && POINTS[species]);

// The bends of a whole picture, at a place in it (shares of its width and height). -> how far it goes, shares of the height
const reachOf = (u, frame) => Math.max(0, 1 - u / TAIL_ENDS) ** 2 * TAIL_SWING * frame.tail;
const leanOf = (v, frame) => LEAN * frame.lean * (1 - v) ** 2;
const bendAt = (u, v, frame, cell) => (cell === 'sleep' ? [0, 0] : [leanOf(v, frame), reachOf(u, frame)]);

const ON_BONES = new Set(['stand', 'blink']); // these are drawn from the parts where a species has them

// Where the spots of a species lie in the painting its parts were cut from. -> { spotAt, cell } for drawRig, placeAt: the same for any place in the cell
function spotsIn({ box: [left, top, , bottom] }, species) {
    const [l, t, , b] = BOXES[species].stand, cell = (bottom - top) / (b - t), known = POINTS[species]?.stand ?? {};
    const placeAt = ([x, y]) => [left + (x - l) * cell, bottom + (y - b) * cell];
    return { cell, placeAt, spotAt: (name) => known[name] && placeAt(known[name]) };
}

/**
 * image: the loaded sheet. parts: { image, rig } of the species, if it has them (rig/). turns: the strip of its other views (views.js), for frames with a view. dressing: of dressingOf (sheets.js), what grows and lies on its head. dragon: { species, seed }. ahead: its head that looks at the child, of aheadOf (sheets.js) (sheets.js). height: how tall it stands when it is grown, in px of the target canvas; fills: this one is so tall, however young. growth, fed: 0..1, how grown up and how full it is.
 * -> draw(ctx, frame, x, floor, { halo }) paints a frame of motion.js with its feet at x, floor. draw.reach(): px from its feet to its uppermost point, standing or full of joy, horns and wings and all.
 */
export function createFigure(image, dragon, { height, growth, fed, fills = false, parts = null, turns = null, dressing = [], ahead = null }) {
    const one = individual(dragon, growth), body = bodyOf(dragon, { growth, fed }), self = { ...one, tall: (fills ? 1 : one.tall) * drawnOf(dragon.look) * body.drawn }, spots = [...body.spots, ...spotsOf(dragon.look)], own = { body: { ...body, ahead: placesAhead(spots), wings: wingsAt(body.wings, dragon.look), wingShape: wingShapeOf(dragon.look), narrowed: narrowedOf(dragon.species), tail: TAILS[dragon.species], hat: HATS[dragon.species] }, mouth: MOUTHS[dragon.species], line: MOUTH_LINES[dragon.species], seated: SEATED[dragon.species], eyes: SEATED_EYES[dragon.species], lids: lidsOf(dragon.look, Boolean(irisOf(dragon))), iris: irisOf(dragon), spots: [HIPS, ...spots], snout: snoutSpots(dragon.look), ...(parts && spotsIn(parts.rig, dragon.species)) };
    own.dressed = POINTS[dragon.species] ? dressing : [];
    if (parts) own.worn = wornOn(own.dressed, 'stand').map((one) => ({ ...one, points: one.points.map(own.placeAt), roots: one.roots?.map(own.placeAt) }));
    if (parts && own.iris?.eyes.stand) own.iris = { ...own.iris, far: own.iris.eyes.stand.map(([x, y, w, h, ...how]) => [...own.placeAt([x, y]), w * own.cell, h * own.cell, ...how]) };
    if (parts && ahead) own.ahead = createHeadAhead(ahead, parts.rig.joints.neck.at(-1), own.dressed, own.lids, own.iris, placesOnMuzzle(dragon.look, ahead.head));
    const side = sizeOf(image)[0] / SHEET.columns, scale = (height * self.tall) / (STAND * side);
    const colours = coloursOf(dragon), worn = hasMarks(dragon.look) && colours && markColour(dragon.species, colours), marks = worn ? marksOf(dragon.look, worn.colour, worn.bright) : null, { hue, colour, light } = self.tint, tintIn = (mood) => tintOf({ colours, marks, element: dragon.look?.element, hue, colour: colour * (1 + mood.colour), light: light * (1 + mood.light), warm: mood.warm }), rigScale = parts && (height * self.tall) / (parts.rig.box[3] - parts.rig.box[1]);
    const morphed = canMorph(dragon.species, parts) ? createMorph(parts, image, BOXES[dragon.species], POINTS[dragon.species], bendAt, own) : null;
    const views = new Map(); // view -> how it is drawn
    const viewed = (frame, tint) => {
        if (!views.has(frame.view)) views.set(frame.view, createView(turns, frame.view, { ...own.body, ahead: frame.view === 'front' ? [...own.body.ahead, ...muzzleInView(dragon)] : own.body.ahead, wings: wingsAt(body.wings, dragon.look, true) }, FRONT_EYES[dragon.species], own.dressed, own.lids, own.iris));
        return views.get(frame.view)(frame, height * self.tall, tint);
    };
    const { element } = dragon.look ?? {};
    // How high it reaches in this pose, lying or sitting less than standing.
    const highIn = (cell) => (ON_BONES.has(cell) ? height * self.tall : (BOXES[dragon.species][cell][3] - BOXES[dragon.species][cell][1]) * side * scale);
    const highOf = ({ cell, morph }) => (morph ? highIn(morph.from) + (highIn(morph.to) - highIn(morph.from)) * morph.t : highIn(cell));
    const cut = new Map(); // cell -> its picture at the size and in the colours of this dragon

    function inColours(picture) {
        const { width, height: tall } = picture, ctx = picture.getContext('2d'), pixels = ctx.getImageData(0, 0, width, tall);
        recolour(pixels.data, colours.table);
        ctx.putImageData(pixels, 0, 0);
        const tinted = document.createElement('canvas');
        Object.assign(tinted, { width, height: tall });
        const over = tinted.getContext('2d');
        over.filter = self.filter;
        over.drawImage(picture, 0, 0);
        return tinted;
    }

    function pictureOf(cell) {
        let picture = cut.get(cell);
        if (!picture) {
            const index = SHEET.cells.indexOf(cell), [left, top, right, bottom] = BOXES[dragon.species][cell].map((share) => share * side);
            picture = document.createElement('canvas');
            picture.width = Math.max(1, Math.round((right - left) * scale * self.wide));
            picture.height = Math.max(1, Math.round((bottom - top) * scale));
            const ctx = picture.getContext('2d', { willReadFrequently: Boolean(colours) });
            ctx.imageSmoothingQuality = 'high';
            if (!colours) ctx.filter = self.filter;
            ctx.drawImage(image, (index % SHEET.columns) * side + left, Math.floor(index / SHEET.columns) * side + top, right - left, bottom - top, 0, 0, picture.width, picture.height);
            if (colours) picture = inColours(picture);
            cut.set(cell, picture);
        }
        return picture;
    }

    // Bends the picture: first its columns up and down (tail), then its rows sideways (breath, lean).
    // -> the canvas and the empty margin around the figure in it
    function bend(picture, frame) {
        const { width, height: tall } = picture, margin = Math.ceil(0.12 * tall);
        const asleep = frame.cell === 'sleep';
        bentTail ??= document.createElement('canvas');
        bent ??= document.createElement('canvas');
        const first = blank(bentTail, width + 2 * margin, tall + 2 * margin);
        for (let x = 0; x < width; x += COLUMN) {
            const u = (x + COLUMN / 2) / width, w = Math.min(COLUMN, width - x);
            first.drawImage(picture, x, 0, w, tall, margin + x, margin + (asleep ? 0 : reachOf(u, frame) * tall), w, tall);
        }
        const second = blank(bent, width + 2 * margin, tall + 2 * margin), whole = width + 2 * margin;
        for (let y = 0; y < tall + 2 * margin; y += ROW) {
            const v = Math.min(1, Math.max(0, (y - margin) / tall)); // 0 at the horns, 1 at the feet
            const wider = 1 + BULGE * frame.breath * Math.sin(Math.PI * Math.min(1, v * 1.05)) ** 2;
            const shift = asleep ? 0 : leanOf(v, frame) * tall;
            second.drawImage(bentTail, 0, y, whole, ROW, (whole * (1 - wider)) / 2 + shift, y, whole * wider, ROW);
        }
        return { canvas: bent, width: whole, height: tall + 2 * margin, margin };
    }

    function shadow(ctx, picture, frame, x, floor, strong) {
        const near = 1 - Math.min(0.6, frame.hop * 4), rx = picture.width * 0.42 * near, ry = rx * 0.2;
        const tone = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        tone.addColorStop(0, `rgba(6,8,28,${(strong ? 0.5 : 0.3) * near})`);
        tone.addColorStop(0.55, `rgba(6,8,28,${(strong ? 0.3 : 0.17) * near})`);
        tone.addColorStop(1, 'rgba(6,8,28,0)');
        ctx.save();
        ctx.translate(x, floor - ry * 0.25);
        ctx.scale(rx, ry);
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function berry(ctx, { way, size }, picture, x, floor, side) {
        const r = height * 0.055 * Math.sqrt(size), out = 1 - way, mouthX = picture.width * 0.4, mouthY = picture.height * 0.66;
        const bx = x + side * (mouthX + height * 0.35 * out), by = floor - mouthY * way - height * 0.3 * Math.sin(Math.PI * way) - r * out;
        const dot = (dx, dy, radius, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(bx + dx * r, by + dy * r, radius * r, 0, Math.PI * 2); ctx.fill(); };
        dot(0, 0, 1.18, '#3b1030');
        dot(0, 0, 1, '#ff5d8f');
        dot(-0.3, -0.3, 0.28, '#ffc2d6');
        ctx.fillStyle = '#7be08a';
        ctx.beginPath();
        ctx.ellipse(bx + 0.4 * r, by - r, 0.6 * r, 0.28 * r, -0.6, 0, Math.PI * 2);
        ctx.fill();
    }

    // Where its head is, x to its front, y up from its feet, in its heights. Standing the bones say it better (rig/draw.js).
    const headIn = (cell) => { const [l, , r, b] = BOXES[dragon.species][cell], [x, y] = POINTS[dragon.species]?.[cell]?.eye ?? [r - 0.15, b - 0.6]; return [(x - (l + r) / 2) / STAND, (b - y) / STAND]; };
    const headOf = ({ cell, morph, view }) => {
        if (turns && view !== 'side') { const { skull: [, crown, chin] } = FRONT_HEADS[dragon.species] ?? { skull: [0, 0.17, 0.4] }; return [0, (VIEW.floor - (crown + chin) / 2) / VIEW.tall]; }
        if (!morph) return headIn(cell);
        const from = headIn(morph.from), to = headIn(morph.to);
        return from.map((at, i) => at + (to[i] - at) * morph.t);
    };

    // The one canvas is shared by all dragons: before anything is drawn on it, it is told how large this one is, where its head is and what light falls on it.
    const takeTool = (frame, lit = null) => {
        const tool = drawer();
        return tool && Object.assign(tool, { tall: height * self.tall, head: headOf(frame), headSeen: null, lit });
    };

    const reachIn = (moment) => { const frame = { ...stillFrame(), ...moment }; takeTool(frame); return drawRig(parts, frame, rigScale, tintIn(MOODS.calm), own)?.high ?? 0; };
    draw.reach = () => (parts && Math.max(...[{}, { joy: 1 }, ...(own.ahead ? [{ ahead: true }] : [])].map(reachIn))) || height * self.tall;
    return draw;

    function draw(ctx, frame, x, floor, { halo = false, ground = false, shadowed = true, lit = null } = {}) {
        const around = element ? signsAt(element, frame.sign) : null, tall = height * self.tall;
        draw.glows = lit && element ? glowOf(element, around, highOf(frame) / tall) : [];
        const tool = takeTool(frame, lit && gather({ sun: lit.sun, lights: [...together(draw.glows), ...mirrored(lit.lights, frame.flip)], flip: frame.flip }));
        const standing = ON_BONES.has(frame.cell), tint = (parts || turns) && tintIn(frame.mood), turned = turns && frame.view !== 'side' ? viewed(frame, tint) : null;
        const inPose = !turned && morphed && (frame.morph || !standing) ? morphed(frame, scale * side, tint) : null;
        const rigged = turned ?? inPose ?? (parts && standing ? drawRig(parts, frame, rigScale, tint, own) : null);
        if ((frame.walk || frame.fly) && !rigged) frame = { ...frame, hop: 0.03 * Math.abs(Math.sin(Math.PI * 2 * frame.stride)) }; // no legs to move: it trips along
        const at = tool?.headSeen ?? headOf(frame).map((v) => v * tall);
        draw.head = { x: x + (frame.flip < 0 ? -1 : 1) * at[0], y: floor - at[1] - frame.hop * height, size: SKULL * tall * (1 + 0.4 * body.head) };
        const [left, , right] = standing ? parts?.rig.box ?? [] : BOXES[dragon.species][frame.cell];
        const picture = turned ? { width: FROM_AHEAD * height * self.tall, height: height * self.tall } : rigged ? { width: (right - left) * (standing ? rigScale : scale * side) * self.wide, height: height * self.tall } : pictureOf(frame.cell), shape = rigged ? null : bend(picture, frame);
        const up = 1 - frame.squash - DUCK * (1 - Math.abs(frame.flip)) + (standing ? 0 : frame.cell === 'sleep' ? BREATH_ASLEEP : BREATH_UP) * frame.breath;
        const flip = (frame.flip < 0 ? -1 : 1) * (NARROW + (1 - NARROW) * Math.abs(frame.flip));
        if (shadowed && !frame.fly) shadow(ctx, picture, frame, x, floor, ground);
        const signs = around, specks = (behind) => signs && paintSpecks(ctx, signs.filter((one) => (one.behind || overFace(frame, one)) === behind), x, floor - frame.hop * height, height * self.tall, highOf(frame), flip < 0 ? -1 : 1, fills ? ON_MAP : 1);
        specks(true);
        ctx.save();
        ctx.translate(x, floor - frame.hop * height);
        ctx.scale(flip * (1 + 0.6 * frame.squash), up);
        const wide = Math.min(turned ? OPEN_WINGS : fills ? 1 : self.wide, self.wide);
        const put = () => (rigged ? ctx.drawImage(rigged.canvas, 0, 0, rigged.side, rigged.side, (-rigged.side / 2) * wide, -rigged.floor, rigged.side * wide, rigged.side) : ctx.drawImage(shape.canvas, 0, 0, shape.width, shape.height, -shape.width / 2, -(shape.height - shape.margin), shape.width, shape.height));
        if (halo) {
            ctx.shadowColor = HALO;
            ctx.shadowBlur = height * 0.05;
            put();
            put();
            ctx.shadowColor = 'transparent';
        }
        put();
        ctx.restore();
        specks(false);
        if (frame.berry) berry(ctx, frame.berry, picture, x, floor, Math.sign(flip));
    }
}
