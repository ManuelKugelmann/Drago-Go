// The painted dragon on a canvas: a still picture, a strip of an idle loop, and a live animated view.
// The canvases have their size at once; the painting appears on them as soon as its sheet has loaded.
import { FIRST_SKULL } from '../../data/dragonAges.js';
import { MOODS } from '../../data/dragonMoods.js';
import { LURE } from '../../data/dragonTouches.js';
import { SIGNS } from '../../data/dragonSigns.js';
import { topScreenLately } from '../../back.js';
import { detail, fidelity, PLAIN_FROM } from '../../fidelity.js';
import { createPacer } from '../../games/pace.js';
import { createLoop } from '../../loop.js';
import { ratioOn } from '../../scene3d/fitted.js';
import { watchFinger } from '../feel.js';
import { notePlaced } from '../placed.js';
import { hashText, seeded } from '../random.js';
import { touched } from '../touched.js';
import { berryReady } from './berry.js';
import { canMorph, createFigure, STAND } from './figure.js';
import { fitted, fitting, leapIn } from './headroom.js';
import { fartherAt } from '../form/gait.js';
import { goes, goOn, setOff } from './going.js';
import { bodyOf, gaitOf, hatchlingOf, natureOf, tallOf, juvenileOf } from './body.js';
import { act, atRest, cellFor, createMotion, frameOf, leave, letLookAhead, letMorph, letPose, letPuff, letRest, letTurn, lookAt, lookingOut, loopFrame, poke, setBody, setLook, setQuiet, setVoice, sideFaced, step, stillFrame, stroke, WINGBEAT_SECONDS } from './motion.js';
import { isMet, keepMet, metStill } from './met-stills.js';
import { drawnAtRest, isOwn, isWanted, keepStill, ownStill } from './own-stills.js';
import { plateFrame } from './plate.js';
import { createStandIn, isLikeItsKind, standInsOf, wayOf } from './stand-in.js';
import { createBreath } from './breath.js';
import { calmGap, stirs } from './stir.js';
import { coloursOf, prepareColours, recolours } from './colours.js';
import { mirrored } from './rig/light.js';
import { hasMarks } from './rig/marks.js';
import { rigReady } from './rig/draw.js';
import { drawer, pictureReady } from './rig/tool.js';
import { grownOn } from './heads/layers.js';
import { createQueue } from './queue.js';
import { cellOf, dressingOf, littleRoom, paintingsOf, partsOf, posesOf, turnsOf } from './sheets.js';
import { boxAt, partsAt, pointOn } from './seen.js';
import { specksReady } from './specks.js';
import { VIEWS } from './views.js';
import { wornBy } from './worn.js';
import { backFinOf } from './backs/place.js';
import { clawsOf } from './claws/place.js';
import { irisOf } from './irises/place.js';
import { finsOf } from './fins/place.js';
import { tipOf } from './tails/place.js';

const MAX_FRAME = 0.35; // a longer gap (tab was hidden) counts as this many seconds
const STILL_RATIO = 3, STILL_IN_LITTLE = 2, STRIP_RATIO = 2;
const OWN_RATIO = [3, 2, 2, 1.5]; // a live one on a canvas of its own, by step of detail: that is small beside a scene and stays sharp. One that is shown in a scene gets as many pixels as that
const FINE_RATIO = 2; // at least so many where it is small in there (`fine`): laid into a scene of no more pixels than itself it would be blurred twice
const IDLE_SECONDS = 2.4, STRIDE = 0.268; // STRIDE: of its height, one round of plain steps (strideOf in rig/pose.js, about the same for all)
export const LIVE_ASPECT = 1.5;
const STEP_MS = 6; // getting a figure ready takes so much of one picture, or one piece of the work if that is longer
const desk = { at: 0, spent: 0 }; // all dragons share that time: several that come at once are got ready one after the other
const FORM_MS = 900; // so long an empty place waits for a 3D form: in a new browser its shader has to be made first, and that takes seconds. Then a picture stands in for it
const OWN_MS = 250, KEEP_MS = 3000; // one that shows the dragon itself does so earlier, before the first form of a page at once; so long a form is there before a picture is made for the next visit
const breath = createBreath(); // of all live dragons together
const company = new Set(); // all live dragons, so that no two do the same at once (form/alive.js)
let formSeen = false; // whether there has been a form in this page: the next ones are there soon
const KEEP_APART = 1500, KEEP_WIDE = 400; // ms between two such pictures, for each takes a moment; px: one that is seen larger than that is kept as it rests here, too, not only standing
const PATIENT_MS = 5000; // `patient`, one nobody has seen yet: that rather comes a little later than as another one of its kind, without its own horns, wings and colours, that changes a moment later
const STRANGE_MS = 15000; // and on the map, where the picture of its kind would show quite another dragon that then turns into this one: so late only where a form takes that long
const STRIP_MS = { rests: 2500, moves: 10000 }; // so long moving pictures wait for it: then the still picture of the form stands in for one that rests, and for one that moves or is seen from behind its painting, which looks like another dragon: that has more time. One loop is never of two kinds. When the form is there after all, they are all painted anew and changed in one go
const PATIENCE_MS = 1500; // so long the painting waits for its parts before it is shown without them
const SCENE_GAP = 14, ALONE_GAP = 30; // ms between two pictures at least: in a scene that moves with it, and standing on its own
const WATCH_MS = 1600, FOLLOWS = 1.7; // so long it keeps looking where a finger was; half its own picture away it has turned to it fully
const NEAR = 14; // px: a finger that misses it by so much still means it
// Where the feet stand and how tall the dragon is, as shares of the picture's height.
export const SQUARE = { floor: 0.86, height: 0.8 };
export const COMPACT = { floor: 0.93, height: 0.86 }; // on the map
export const COMPACT_BACK = { floor: 0.875, height: 0.79 }; // seen from behind the tail hangs lower than the feet and the wings are wide
export const STRETCHED = { floor: 0.79, height: 0.73 }; // flying away stretched out (level.js): the tail hangs far down, the wings go high up
export const ROOMY = { floor: 0.72, height: 0.6 }; // `roomy`, for one seen large from the side in the air: nothing of its tail and of wings that hang down is cut off
export const LIVE = { floor: 0.91, height: 0.85 };

/** Of the pictures of a strip. */
const placeOf = ({ compact, level, view, roomy }) => (compact ? (view === 'back' ? COMPACT_BACK : COMPACT) : level ? STRETCHED : roomy ? ROOMY : SQUARE);

const inTurn = createQueue();
const stills = new WeakMap(); // canvas of a still picture -> the promise that it is painted
/** Resolves when this still picture is on its canvas: what a dragon wears or has grown is painted some turns after its sheet is there. */
export const stillPainted = (canvas) => stills.get(canvas) ?? Promise.resolve();
const themselves = new WeakSet(); // canvases that show the dragon drawn from its 3D form, not what stands in for that
/** Whether a painted picture shows its 3D form, and so what `plate` says. */
export const showsForm = (canvas) => themselves.has(canvas);
const meantime = new WeakMap(); // canvas of a still picture -> a promise of a copy of it, made while a still picture of its 3D form stands in for that
/** Resolves with the first there is to show of it: another canvas with what stands in for its 3D form until stillPainted(), or, as nearly always, this one. */
export const soonestStill = (canvas) => Promise.race([stillPainted(canvas).then(() => canvas), meantime.get(canvas)].filter(Boolean));
const ratioOf = (most) => Math.min(window.devicePixelRatio || 1, most);
/** Pictures of this very dragon, kept since it was drawn from its form: of one that lives with the child, or that stands on the map. -> a promise of them or null */
const itsStill = async (dragon, growth, cell) => await ownStill(dragon, growth, wayOf(cell).in) ?? metStill(dragon, growth, wayOf(cell).in);
/** Neither one that lives with the child nor like the picture of its kind. */
const isStrange = (dragon, growth) => !isOwn(dragon, growth) && !isLikeItsKind(dragon, growth);
const whenIdle = (run) => (window.requestIdleCallback ?? ((later) => setTimeout(later, 60)))(run);
let line = Promise.resolve();
let standing = 0; // so many still pictures have something standing in for their form just now: then the next one waits for its own not as long
const oneByOne = (run) => { line = line.then(() => new Promise((next) => setTimeout(() => whenIdle(() => run().then(next, next)), KEEP_APART))); };
const sceneGap = () => (detail('scene') < PLAIN_FROM ? SCENE_GAP : ALONE_GAP);

/** solid: () -> figuresOf() of form/figure.js, where this dragon is to be drawn from its 3D form (solid.alone: no painting shows it as it is); null: from its painting. The same for the two below. */
export function paintedImage(dragon, size, options = {}, onFail, solid = null) {
    const place = options.compact ? COMPACT : options.broad ? LIVE : options.roomy ? ROOMY : SQUARE, high = options.broad ? (size * SQUARE.height) / LIVE.height : size, wide = options.broad ? high * LIVE_ASPECT : size; // the dragon in it is as tall in the one as in the other
    const canvas = document.createElement('canvas'), ratio = ratioOf(littleRoom() ? STILL_IN_LITTLE : STILL_RATIO), pixels = Math.round(high * ratio), middle = Math.round(wide * ratio) / 2, rests = { ...stillFrame(options), ...(options.facing === 'left' && { flip: -1 }) };
    Object.assign(canvas, { width: 2 * middle, height: pixels });
    Object.assign(canvas.style, { width: `${wide}px`, height: `${high}px` });
    const cell = (place.height * pixels) / STAND;
    let image = null, single = false, parts = null, dressing = []; // only the parts can grow up, take on another shape, have other wings and wear something, and other colours are put on them by the graphics card
    const make = (height) => createFigure(image, dragon, { single, height, growth: options.growth, fed: options.fed, fills: !!options.compact, parts, dressing });
    const tall = () => !options.compact && parts && (dragon.look?.stature || grownOn(dragon)); // may reach over the edge
    let formed = false, stands = false, tell = null; // stands: a picture stands in for its form
    const isLetGo = () => !canvas.width; // whoever wanted it has turned the page meanwhile and given its room back
    if (solid) meantime.set(canvas, new Promise((go) => { tell = go; }));
    const paint = () => formed || (canvas.getContext('2d').clearRect(0, 0, 2 * middle, pixels), tall() ? fitted(make, place.height * pixels, place.floor * pixels).figure : make(place.height * pixels))(
        canvas.getContext('2d'), rests, middle, place.floor * pixels, { shadowed: !options.compact && options.shadow !== false });
    const flat = () => {
        if (juvenileOf(options.growth) || hatchlingOf(options.growth, FIRST_SKULL.until) || recolours(dragon.look) || hasMarks(dragon.look) || dragon.look?.shape || dragon.look?.snout || dragon.look?.stature || dragon.look?.eyes || irisOf(dragon) || dragon.look?.wings || dragon.look?.wingShape || wornBy(dragon).length || grownOn(dragon) || finsOf(dragon) || backFinOf(dragon) || clawsOf(dragon) || tipOf(dragon)) stills.set(canvas, Promise.all([paintingsOf(dragon, { pose: cellFor(options), cell }), dressingOf(dragon, options.growth)]).then(([found, grown]) => {
            if (!found) return onFail(canvas);
            ({ image, parts } = found);
            dressing = grown;
            // the colours in two halves, then each layer of what grows on its head, then the picture: each is work enough for one turn
            inTurn(() => { prepareColours(dragon); });
            inTurn(() => { coloursOf(dragon); });
            for (const layer of dressing) inTurn(() => { layer.on('stand'); });
            return inTurn(paint);
        }));
        else {
            const sheet = cellOf(dragon, cellFor(options), cell), plain = () => { ({ image } = sheet); single = true; inTurn(() => { prepareColours(dragon); }); inTurn(() => { coloursOf(dragon); }); return inTurn(paint); };
            return sheet.ready.then((worked) => (worked ? plain() : onFail(canvas)));
        }
        return null;
    };
    const meanwhile = async () => {
        const pictures = await itsStill(dragon, options.growth, cellFor(options)) ?? await standInsOf(dragon, cellFor(options));
        if (formed || stands || isLetGo()) return null;
        if (!pictures) return flat();
        stands = true;
        standing += 1;
        fitted((height) => createStandIn(pictures, { height, growth: options.growth, fills: !!options.compact }), place.height * pixels, place.floor * pixels).figure(canvas.getContext('2d'), rests, middle, place.floor * pixels, { shadowed: !options.compact && options.shadow !== false });
        const copy = Object.assign(document.createElement('canvas'), { width: 2 * middle, height: pixels });
        copy.style.cssText = canvas.style.cssText;
        copy.getContext('2d').drawImage(canvas, 0, 0);
        tell(copy);
        return null;
    };
    const late = solid && setTimeout(meanwhile, options.patient > 1 ? options.patient : options.patient ? (isStrange(dragon, options.growth) ? STRANGE_MS : PATIENT_MS) : standing ? OWN_MS : FORM_MS);
    const drawn = solid ? solid().then((figures) => inTurn(() => {
        clearTimeout(late);
        formed = true;
        if (stands) standing -= 1;
        if (isLetGo()) return figures.drop();
        canvas.getContext('2d').clearRect(0, 0, 2 * middle, pixels);
        try { fitted((height) => figures.make({ height, growth: options.growth, fed: options.fed, fills: !!options.compact }), place.height * pixels, place.floor * pixels).figure(canvas.getContext('2d'), options.plate ? plateFrame(options, dragon.look?.gait === 'four') : lookingOut(rests), middle, place.floor * pixels, { shadowed: !options.compact && options.shadow !== false, place: options.place, above: options.above, lit: options.sun && { sun: options.sun, lights: [] }, alone: !options.compact }); } catch (error) { figures.drop(); throw error; }
        themselves.add(canvas);
        if (isMissing()) oneByOne(() => remember(figures).catch(console.warn).finally(figures.drop)); else figures.drop(); // that one is large: while much is still on its way to the graphics card the whole page would wait for it
    })).catch((error) => { clearTimeout(late); formed = false; console.warn(error); return meanwhile(); }) : flat();
    /** A wild one on the map may be met next, and is to be seen as itself there at once: whether there is no picture of it yet that stands in for its form. */
    function isMissing() {
        const { compact, growth } = options, way = wayOf(cellFor(options)).in;
        return compact && way === 'standing' && Number.isFinite(growth) && isStrange(dragon, growth) && !isMet(dragon, growth, way);
    }
    async function remember(figures) {
        const { growth, fed } = options, cell = cellFor(options);
        return keepMet(dragon, growth, wayOf(cell).in, drawnAtRest((height) => figures.make({ height, growth, fed }), cell));
    }
    if (drawn) stills.set(canvas, drawn);
    return canvas;
}

/** How this dragon walks: seconds for one round of its steps, and how far that takes it, as a share of its height. */
export function walkOf(dragon, { mood = natureOf(dragon), growth, fed, runs } = {}) {
    const { seconds, step, stands } = gaitOf(MOODS[mood] ?? MOODS.calm, bodyOf(dragon, { growth, fed }), runs);
    return { seconds, stride: (STRIDE * step * MOODS.calm.stands) / stands };
}

/** next() paints one picture of the loop; while the pictures are still loading it paints nothing and says there is more to come. */
export function paintedStripSteps(dragon, size, { frames = 8, action, seconds, larger = 1, sharp = false, patient, ...options } = {}, onFail, solid = null) {
    const walk = action === 'walk' ? walkOf(dragon, options) : null, body = bodyOf(dragon, options);
    if (walk) options.mood ??= natureOf(dragon);
    const canvas = document.createElement('canvas'), pixels = Math.round(size * Math.min(larger * (window.devicePixelRatio || 1), sharp && !littleRoom() && detail('scene') < PLAIN_FROM ? STILL_RATIO : STRIP_RATIO));
    const place = placeOf(options);
    canvas.width = pixels * frames;
    canvas.height = pixels;
    canvas.style.cssText = `display:block;width:${size * frames}px;height:${size}px`;
    const cell = (place.height * pixels) / STAND, view = !options.view || options.view === 'halfFront' ? 'side' : options.view, rests = !action && (view === 'side' || view === 'front');
    let figure = null, at = 0, instead = null, found = null, still = null, dressing = [], dressed = 0, waits = true, figures = null, chests = [], told = null, stride = walk ? walk.stride * place.height * (options.compact ? 1 : tallOf(options.growth)) : 0;
    const flat = (last = true) => Promise.all([paintingsOf(dragon, { pose: cellFor(options), view, cell }), dressingOf(dragon, options.growth)]).then(([paintings, grown]) => { if (figures || (!paintings && !last)) return; found = paintings; dressing = grown; waits = false; });
    const meanwhile = async (last = false) => {
        const pictures = rests ? await itsStill(dragon, options.growth, cellFor(options)) ?? await standInsOf(dragon, cellFor(options)) : null;
        if (figures) return;
        if (!pictures) { await flat(last); return; }
        still = pictures;
        waits = false;
    };
    const late = solid && !solid.alone && setTimeout(meanwhile, patient ?? (options.compact && isStrange(dragon, options.growth) ? STRANGE_MS : STRIP_MS[rests ? 'rests' : 'moves'])); // on the map its still picture stands there meanwhile
    const paint = (onto, shape, i, marks) => {
        const ctx = onto.getContext('2d');
        ctx.save();
        ctx.beginPath();
        ctx.rect(i * pixels, 0, pixels, pixels);
        ctx.clip();
        ctx.clearRect(i * pixels, 0, pixels, pixels);
        const frame = loopFrame(i / frames, { ...options, action }, body);
        shape(ctx, solid && rests ? lookingOut(frame) : frame, (i + 0.5) * pixels, place.floor * pixels, { shadowed: !options.compact && options.shadow !== false, place: options.place, above: options.above });
        ctx.restore();
        if (shape.chest) marks.push([shape.chest[0] / pixels - i, shape.chest[1] / pixels]);
    };
    // The painting has been shown since: all pictures are painted beside it, one in a picture of the screen, and then laid in its place together. A canvas that was used up is only filled again for somebody who waits for it.
    async function renew(made, shape) {
        const fresh = Object.assign(document.createElement('canvas'), { width: canvas.width || pixels * frames, height: pixels }), marks = [];
        try {
            for (let i = 0; i < frames; i++) {
                await new Promise(requestAnimationFrame);
                if (!canvas.width && !told) return;
                await inTurn(() => paint(fresh, shape, i, marks));
            }
        } finally { made.drop(); }
        if (!canvas.width && !told) return;
        Object.assign(canvas, { width: fresh.width, height: pixels }); // that clears it, too
        canvas.getContext('2d').drawImage(fresh, 0, 0);
        chests.splice(0, chests.length, ...marks);
        if (walk) stride = shape.stride() * fartherAt(options.run) * place.height;
        told?.();
    }
    if (solid) solid().then((made) => {
        clearTimeout(late);
        const shape = made.make({ height: place.height * pixels, growth: options.growth, fed: options.fed, fills: !!options.compact });
        if ((found || still) && at >= frames) return renew(made, shape);
        figures = made;
        figure = shape;
        [found, still, dressing, at] = [null, null, [], 0]; // half of them painted: they begin again
        if (walk) stride = figure.stride() * fartherAt(options.run) * place.height;
        waits = false;
        return null;
    }).catch((error) => { clearTimeout(late); console.warn(error); return found || still ? null : meanwhile(true); });
    else flat();
    const next = () => {
        if (waits) return true;
        if (!found && !figures && !still) { instead ??= onFail(canvas); return instead(); }
        if (at >= frames) { figures?.drop(); figures &&= { drop() {} }; return false; }
        if (dressed < dressing.length) { dressing[dressed++].on(view === 'side' ? 'stand' : view); return true; } // what grows on its head is drawn once, each layer in a turn of its own
        if (still) figure ??= createStandIn(still, { height: place.height * pixels, growth: options.growth, fills: !!options.compact });
        figure ??= createFigure(found.image, dragon, { height: place.height * pixels, growth: options.growth, fed: options.fed, fills: !!options.compact, parts: found.parts, turns: found.turns, dressing });
        paint(canvas, figure, at, chests);
        at += 1;
        return true;
    };
    return { canvas, frames, seconds: seconds ?? walk?.seconds ?? (action === 'fly' ? WINGBEAT_SECONDS : IDLE_SECONDS), get stride() { return stride; }, chests, next, renewed(then) { told = then; } };
}

/**
 * A screen lies over this dragon: the one opened last holds neither the canvas nor the screen the canvas is in
 * (a panel inside the dragon's own screen does not cover it).
 */
export function covered(canvas, top = topScreenLately()) {
    return Boolean(top) && !top.contains(canvas) && !canvas.closest('[role="dialog"]')?.contains(top);
}

export function mountPainted(container, dragon, options, onFail, solid = null) {
    berryReady();
    const pacer = createPacer();
    let current = { ...options }, figure = null, still = null, poses = null, asked = null, parts = null, turns = null, dressing = [], formed = false, glows = [], head = null, standing = null, spots = null, finger = null, where = null, rests = false, watched = 0, width = 0, height = 0, ratio = 1, last = 0, running = false, onScreen = true, gone = false, plays = false, settled = false, spare = 0, shown = null, figures = null, work = null, again = false, is = null, waits = true; // settled: it only breathed in its last picture; spare: room for a leap; shown: what was painted last; work: the pieces of its next figure, again: it is old before it is ready, is: what the one it has is made of; waits: for its parts
    const motion = createMotion(current, seeded((dragon.seed ^ hashText('motion')) >>> 0));
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `display:block;width:100%;aspect-ratio:${LIVE_ASPECT}`;
    /** How tall it is beside a grown one and to which side it looks: the balloon of its words points at its mouth (kit/speaks.js). Asked at every step of a walk. */
    const tellMouth = () => { for (const [name, value] of [['tall', tallOf(current.growth).toFixed(3)], ['faces', String(sideFaced(motion.look))]]) if (canvas.dataset[name] !== value) canvas.dataset[name] = value; };
    tellMouth();
    container.append(canvas);

    const make = (made, tall) => (made.figures ? made.figures.make({ ...made, height: tall }) : made.still ? createStandIn(made.still, { ...made, height: tall }) : createFigure(made.poses, dragon, { ...made, height: tall }));
    let larger = 1; // how many times its size it is shown: a game may be enlarged as a whole (games/zoom.js)
    const ratioHere = () => { const step = detail('scene'), screen = larger * (window.devicePixelRatio || 1); return current.fine ? Math.min(Math.max(FINE_RATIO, ratioOn(step, screen)), screen) : current.onPaint || current.inScene ? ratioOn(step, screen) : Math.min(OWN_RATIO[step], screen); };
    function layout() {
        width = canvas.clientWidth || 200;
        larger = canvas.currentCSSZoom ?? 1;
        height = width / LIVE_ASPECT;
        ratio = ratioHere();
        renew();
        stand();
    }
    function stand() {
        setBody(motion, bodyOf(dragon, current));
        if (current.ground) container.style.setProperty('--dragon-floor', `${(LIVE.floor * 100).toFixed(1)}%`);
    }

    // What grows on it is drawn once for each picture it is seen in, a layer at a time; after that createFigure only takes it.
    function* pieces(made, tall) {
        if (made.figures || made.still) { yield; return yield* fitting((high) => make(made, high), LIVE.height * tall, LIVE.floor * tall); }
        const seen = new Set(['stand', cellFor(current), ...(made.turns ? VIEWS : [])]);
        for (const picture of seen) for (const layer of made.dressing) {
            const net = layer.on(picture);
            yield;
            if (made.parts) { pictureReady(net?.image); yield; }
        }
        if (dragon.look?.element) { specksReady(); yield; }
        if (made.parts) { rigReady(made.parts); yield; }
        return yield* fitting((high) => make(made, high), LIVE.height * tall, LIVE.floor * tall);
    }

    // Its next figure is got ready in pieces; until it is there the one before is painted. What came with it can be shown from then on.
    function renew() {
        if (!(figures || still || poses || parts) || waits || !width) return;
        if (work) { again = true; return; } // it is finished first: a box that changes with every picture would never show anything
        const made = { growth: current.growth, fed: current.fed, figures, still, poses, parts, turns, dressing, wide: Math.round(width * ratio), tall: Math.round(height * ratio) };
        if (is && Object.keys(made).every((key) => made[key] === is[key])) return;
        const steps = pieces(made, made.tall);
        work = () => {
            const { done, value } = steps.next();
            if (!done) return;
            ({ figure, spare } = value);
            is = made;
            work = null;
            const all = Boolean(made.figures); // a form can do all of it
            letMorph(motion, all || canMorph(dragon.species, made.parts));
            letPose(motion, all || Boolean(made.poses || made.still?.[wayOf(cellFor(current)).in])); // asleep in its picture, its form is asleep, too
            if (all) letPuff(motion, dragon.species, company);
            if (all || made.turns) letTurn(motion);
            if (all || made.still) letLookAhead(motion, Boolean(made.still)); // in a still picture it does so already: its form goes on from there
            if (again) { again = false; renew(); }
        };
    }

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)'); // then its mouth stays shut

    // The views from the front and from behind are fetched when they are first asked for, and for a dragon that plays: it goes round and round. In a scene it walks about: there they come with its parts (below).
    function fetchTurns() {
        if (solid || turns || (!plays && !current.lively && ['left', 'right', undefined].includes(current.facing))) return;
        turnsOf(dragon, formed).then((found) => { if (found && !turns && !gone) { turns = found; renew(); if (formed) turnsOf(dragon, true); } });
    }

    // The heights of its skin are fetched when something shines on it, or it shines itself; a device that is slow does without (rig/light.js).
    const shines = () => Boolean(current.sun || current.lights?.length || SIGNS[dragon.look?.element]?.glow) && fidelity() === 'full';
    function fetchForms() {
        if (solid || formed || !shines()) return;
        formed = true;
        partsOf(dragon, true);
        if (poses) posesOf(dragon, true);
        if (turns) turnsOf(dragon, true);
    }

    // The sheet with its other poses is fetched when it is to sit or lie, or when there are no parts it could stand on.
    function fetchPoses(needed = cellFor(current) !== 'stand') {
        if (solid || !needed) return null;
        return asked ??= posesOf(dragon, formed).then((image) => {
            if (gone) return;
            if (!image) { if (!parts) onFail(); return; }
            poses = image;
            renew();
            if (formed) posesOf(dragon, true);
        });
    }

    // One picture. anew: nobody saw it until now, so there is no jump. -> how long nothing new is wanted, ms
    function tick(ms, anew) {
        const usual = current.gap ?? (current.onPaint ? sceneGap() : ALONE_GAP);
        if (work) {
            const before = figure;
            if (desk.at !== ms) Object.assign(desk, { at: ms, spent: 0 });
            while (work && desk.spent < STEP_MS) { const began = performance.now(); work(); desk.spent += performance.now() - began; }
            if (!before && desk.spent >= STEP_MS) return 0; // its first picture is a piece of its own
        }
        if (!figure) return 0;
        if (!solid && !poses && !drawer()) fetchPoses(true); // the graphics card was taken away
        const gap = rests ? calmGap(usual) : usual;
        if (pacer.due(ms, gap) === null) return work || !shown ? 0 : Math.max(0, shown.at + gap - ms);
        if (anew) last = ms;
        if (motion.target && ms - watched > WATCH_MS) lookAt(motion, null);
        setQuiet(motion, calm.matches, detail('scene') >= PLAIN_FROM);
        letRest(motion, Boolean(current.rests && is.figures && !figure.sparks), settled);
        step(motion, Math.min(MAX_FRAME, Math.max(0, (ms - last) / 1000)), figure.stride?.() ?? walkOf(dragon, current).stride * tallOf(current.growth));
        last = ms;
        if (ratio !== ratioHere()) layout(); // a step down in the middle of the scene
        const own = frameOf(motion), aside = Math.max(-1, Math.min(1, current.aside ?? 0)) * own.flip;
        const still = !anew && shown?.figure === figure && !stirs(shown.frame, { ...own, aside }); // it only breathes
        settled = still;
        if (still && atRest(motion) && !work) { // and for some seconds not even that
            shown.at = ms;
            return Math.min(current.onPaint?.(ms, false) ?? usual, usual);
        }
        // in a scene the place may move at every picture, a dragon that only breathes does at every second one
        if (current.onPaint && still && ms - shown.at < ALONE_GAP) return Math.min(current.onPaint(ms, false) || 0, shown.at + ALONE_GAP - ms);
        rests = !current.onPaint && still && usual > SCENE_GAP && (detail('scene') >= PLAIN_FROM || breath.short());
        shown = { figure, at: ms, frame: { ...own, aside } };
        const { wide, tall } = is;
        if (canvas.width !== wide || canvas.height !== tall) { canvas.width = wide; canvas.height = tall; }
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, wide, tall);
        const began = performance.now(), moment = { ...own, hop: leapIn(own.hop, spare), aside }, lit = is.figures || shines() ? { sun: current.sun, lights: current.lights } : null; // a 3D form has its light at every step: it costs nothing there, and the dragon looks the same on every device
        figure(ctx, moment, wide / 2, LIVE.floor * tall, { ground: !!current.ground, shadowed: current.shadow !== false, lit, place: current.place, above: typeof current.above === 'function' ? current.above() : current.above, ms: anew ? undefined : ms, alone: true });
        breath.add(began, performance.now() - began);
        notePlaced(canvas, Boolean(is.figures && current.place));
        glows = shines() ? mirrored(figure.glows, moment.flip) : [];
        head = { x: figure.head.x / wide, y: figure.head.y / tall, size: figure.head.size / tall };
        if (own.cell === 'stand' && !own.joy && !own.hop && !own.bow && !own.walk && !own.fly && !own.posture) standing = { ...head, solid: Boolean(is.figures) }; // the painted figure that is seen until its form is there holds its head elsewhere
        spots = figure.spots ?? null;
        const placeRests = current.onPaint?.(ms, true) || 0;
        if (work) return 0;
        if (current.onPaint) return still ? Math.min(placeRests, Math.max(usual, ALONE_GAP)) : 0; // only when both of them are quiet
        return rests ? calmGap(usual) : usual;
    }
    const loop = createLoop(tick, () => covered(canvas));

    // It looks where the finger is.
    function watch({ clientX, clientY }) {
        const box = seenIn(), { x, y } = head ?? { x: 0.6, y: 0.35 };
        if (!box.width) return;
        watched = performance.now();
        lookAt(motion, { x: FOLLOWS * ((clientX - box.left) / box.width - x), y: FOLLOWS * ((clientY - box.top) / box.height - y) });
    }
    /** On the screen: a scene may show the canvas elsewhere. */
    const seenIn = () => { const at = where?.(); return at ? boxAt(at, LIVE, LIVE_ASPECT) : canvas.getBoundingClientRect(); };
    window.addEventListener('pointerdown', watch, { passive: true });
    window.addEventListener('pointermove', watch, { passive: true });

    // The loop only runs while the dragon can be seen.
    function run() {
        const wanted = Boolean((figure || work) && onScreen && !document.hidden && !gone);
        if (wanted === running) return;
        running = wanted;
        if (wanted) loop.start(); else loop.stop();
    }
    const watcher = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (!width) layout(); run(); }); // that comes for a hidden one as well
    const resizer = new ResizeObserver(layout);
    watcher.observe(canvas);
    resizer.observe(canvas);
    document.addEventListener('visibilitychange', run);
    stand(); // its size is told by the two above once the page has laid itself out: asked for here, the whole new screen would have to be worked out at once
    run();
    // All it is made of comes at about the same time, and each time its figure would have to be got ready anew: so it waits for the last of it.
    const show = () => { if (!gone) { renew(); run(); } };
    const flat = () => {
        fetchTurns();
        const onTheWay = [
            Promise.all([partsOf(dragon), fetchPoses()]).then(([found]) => { parts = found; return parts && drawer() ? null : fetchPoses(true); }),
            dressingOf(dragon, options.growth).then((found) => { dressing = found; }),
            options.onPaint && turnsOf(dragon).then((found) => { turns ??= found; }),
        ];
        Promise.all(onTheWay).then(() => { if (gone) return; waits = false; fetchForms(); show(); });
        onTheWay[0].then(() => { setTimeout(() => { if (waits) { waits = false; show(); } }, PATIENCE_MS); }); // without what is late
    };
    /** Until its form is there: a still picture of that; without one as it is painted, from the side, and if it sits or lies it needs the sheet with its poses for that, too. */
    const meanwhile = async () => {
        if (still) return;
        const pictures = await itself ?? await standInsOf(dragon, cellFor(current));
        if (pictures) standsIn(pictures); else if (!gone && !figures && solid && !still) asPainted();
    };
    const standsIn = (pictures) => {
        if (gone || figures || !solid || still) return;
        still = pictures;
        waits = false;
        show();
    };
    /** A picture of it is made for its next visit, unless there is one that shows it as it is. */
    const keep = async (cell) => {
        const own = { ...dragon, ribbon: current.ribbon ?? dragon.ribbon }, { growth, fed } = current, way = wayOf(cell).in;
        if (gone || !(await isWanted(own, growth, way)) || gone || work || !is?.figures || is.growth !== growth || document.hidden) return;
        await keepStill(own, growth, way, drawnAtRest((height) => is.figures.make({ height, growth, fed }), cell));
    };
    const keepSoon = () => { for (const cell of new Set(['stand', ...(is?.wide >= KEEP_WIDE ? [cellFor(current)] : [])])) oneByOne(() => keep(cell)); };
    const asPainted = () => Promise.all([partsOf(dragon), dressingOf(dragon, options.growth), cellFor(current) === 'stand' ? null : posesOf(dragon)]).then(([found, grown, sheet]) => {
        if (gone || figures || !solid || !found || !drawer() || (!sheet && cellFor(current) !== 'stand')) return;
        parts = found;
        poses = sheet;
        dressing = grown;
        waits = false;
        show();
    });
    /** Its form cannot be made here: the still pictures stay, one for each way to rest. */
    const without = async () => {
        const pictures = await standInsOf(dragon, 'stand', 'sit', 'sleep');
        if (gone) return;
        figures = null;
        still = pictures;
        if (!pictures) { solid = null; flat(); return; }
        waits = false;
        show();
    };
    const own = isOwn(dragon, current.growth), itself = solid && (own || isStrange(dragon, current.growth) ? itsStill(dragon, current.growth, cellFor(current)) : standInsOf(dragon, cellFor(current))); // a promise of pictures that show the dragon itself, or of null
    if (solid) {
        const waiting = [setTimeout(meanwhile, options.patient ? PATIENT_MS : FORM_MS), setTimeout(async () => { const pictures = await itself; if (pictures) standsIn(pictures); }, formSeen ? OWN_MS : 0)];
        solid().then((made) => {
            formSeen = true;
            waiting.forEach(clearTimeout);
            if (gone) { made.drop(); return; }
            figures = made;
            still = null;
            if (current.ribbon !== undefined) made.tie(current.ribbon);
            waits = false;
            show();
            made.warm().catch(() => {});
            if (own) setTimeout(keepSoon, KEEP_MS);
        }).catch((error) => { waiting.forEach(clearTimeout); console.warn(error); without(); });
    } else flat();

    /** It feels a finger that comes down on `element`, which lies over it on the screen. */
    function feel(element, at, { quiet } = {}) {
        finger?.drop();
        where = at ?? null;
        finger = watchFinger({
            element, quiet,
            pointOf: ({ clientX, clientY }) => pointOn(seenIn(), LIVE, clientX, clientY),
            spots: () => partsAt({ spots: spots && shares(spots), head, flip: motion.side, size: tallOf(current.growth) }, LIVE, LIVE_ASPECT),
            there: ({ clientX, clientY }) => touched(canvas, seenIn(), clientX, clientY, NEAR),
            tell(told) {
                if (told.stroke) stroke(motion, told.stroke); else if (told.poke) poke(motion, told.poke); else act(motion, LURE.does);
                loop.wake();
            },
        });
    }
    const shares = (spots) => Object.fromEntries(Object.entries(spots).map(([part, [x, y]]) => [part, [x / is.wide, y / is.tall]]));

    return {
        feel,
        tapped: () => finger?.tapped() ?? true,
        set(changes) {
            const sooner = changes.gap < (current.gap ?? ALONE_GAP), grown = ['growth', 'fed'].some((key) => changes[key] != null && changes[key] !== current[key]);
            current = { ...current, ...changes };
            setLook(motion, changes);
            if (changes.mouth !== undefined) setVoice(motion, changes.mouth);
            if (changes.ribbon !== undefined) { figures?.tie(changes.ribbon); loop.wake(); }
            tellMouth();
            if (grown) layout();
            if (sooner && running) { loop.stop(); loop.start(); } // it may sleep for as long as the old gap
            fetchTurns();
            fetchPoses();
            fetchForms();
        },
        glows: () => glows,
        head: () => head,
        standingHead: () => (standing?.solid === Boolean(is?.figures) ? standing : null),
        action(name, options) {
            if (options?.food) berryReady(options.food);
            if (name === 'play' || name === 'spin') { plays = true; fetchTurns(); }
            act(motion, name, options);
            loop.wake();
        },
        went(far, leaps) { const stood = !goes(motion.going); goOn(motion.going, far, leaps); if (stood) loop.wake(); },
        setsOff(...how) { setOff(motion.going, ...how); loop.wake(); },
        destroy() {
            gone = true;
            leave(motion);
            run();
            watcher.disconnect();
            resizer.disconnect();
            document.removeEventListener('visibilitychange', run);
            finger?.drop();
            window.removeEventListener('pointerdown', watch);
            window.removeEventListener('pointermove', watch);
            canvas.remove();
            figures?.drop();
        },
    };
}
