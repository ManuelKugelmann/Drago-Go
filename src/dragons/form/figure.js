// A dragon drawn from its 3D form where a painted one is drawn (createFigure in painted/figure.js): the same frames, the same place on the canvas.
import { Vector3 } from 'three';
import { COLOURS } from '../../data/dragonColours.js';
import { ON_MAP } from '../../data/dragonSigns.js';
import { FORM_SPOTS, FORM_SPOTS_NEAR } from '../../data/dragonTouches.js';
import { FOODS } from '../../data/foods.js';
import { noteForm } from '../first-form.js';
import { berryReady, pictureOf, shadeOn } from '../painted/berry.js';
import { natureOf, tallOf } from '../painted/body.js';
import { stillFrame } from '../painted/motion.js';
import { mirrored, PAINTED_SUN, together } from '../painted/rig/light.js';
import { glowOf, signsAt } from '../painted/signs.js';
import { paintSpecks } from '../painted/specks.js';
import { deskOf, drawable, filesOf, isFine, putAway, stay } from './desk.js';
import { eyeFrom } from './eye.js';
import { createForm } from './form.js';
import { FLYING, placeInFlight } from './flight.js';
import { createMorsel } from './morsel.js';
import { actionOf, headingOf, movesOf } from './moves.js';
import { netReady } from './nets.js';
import { ribbonTone } from './ribbon.js';
import { createShelf } from './shelf.js';
import { coloursReady } from './tint.js';
import { inTurn, takePlace } from './turns.js';
import { aheadIn, wingsWithin } from './wing-room.js';

const FAR = 4000; // px the eye is away
const SIZE = 0.86; // how large it is against a painted one, which was painted without its long horns
const ROOM = 2.3, FLOOR = 0.76; // side of its square in its own heights, and where its feet stand in there
const ON_GROUND = 1.7; // on a painted ground its shadow is so much stronger
const SOLES = 0.01; // of its height, seen from LEVEL (eye.js): seen from above its near foot lies so much below the middle one, and that one stands on the line
const SUN = PAINTED_SUN, INK = 1 / 175, FINER = 0.3, LEAST = 0.55; // px of its contour: a share of its height, so much less where it flies away (it is seen shortened), and at least
const SKULL = 0.34, HEAD = [0.07, 0.05, 0], CHEST = [0.03, 0.04, 0]; // size of its head; its middle from the bone of the head, and where a collar sits, from that of the neck, heights
const MORSEL = 0.08, LANDS = 0.3, BOW = 0.16, TUMBLES = -2.4, ASKEW = -0.05, SHADED = 0.42; // heights: how large half of its food is, how far before its mouth that lies on the ground, how high it flies; radians it turns over on its way and is turned out of the picture; its shade
const BERRY = { colour: '#97303a', inside: '#cf7275' };
const CLEAR_FROM = 130; // px of its height
const WIND = 0.7; // heights in a second that the air goes by in flight
const REACH = 1.04, TAILS = 0.98; // so high it stands with its horns; so much of what its tail reaches counts: of the room that is left for a leap (headroom.js) its swinging takes half
const AIR = { small: { aside: 0.56, up: 1.05 }, large: { aside: 0.61, up: 1.05 } }, WINGS_UP = 0.25, WINGS_OUT = 0.75; // the same in flight, in square pictures (COMPACT and SQUARE there); when in a beat its wings are highest and reach farthest aside
const BOBS = 0.03; // of `height`: so far it rises with every step, seen from above
const COMPACT_ROOM = { aside: 0.57, up: 1.07, down: 0.055 }; // of `height`, in a picture it fills (COMPACT in painted/canvas.js): wings that are too wide for that are smaller there, and who has a long tail or a high cap is so as a whole
const fits = new WeakMap(); // form -> { way to stand or rest: how much smaller it is drawn, and its wings }
const towards = new Vector3(), spot = new Vector3();

let odd = '1.';
/** For measuring (src/dev/tempo.js): from now on their programs differ by a hair nobody sees from all that were made before. So none comes out of a store of the browser or of the graphics driver, as on a first visit. share: 0..1, by chance */
export const forgetPrograms = (share) => { odd = (1 + 1e-6 * Math.ceil(share * 999)).toFixed(6); };

/** Small as it is here, the scales and hollows make a form duller than its painting: so much brighter and more colourful it is shown, and as its mood wants it. */
export const airOf = () => ({ uniforms: { fresh: { value: 1 }, bright: { value: 1 } }, code: `uniform float fresh, bright; vec3 airOver(vec3 c) { return mix(vec3(dot(c, vec3(.3, .59, .11))), c, fresh) * bright * ${odd}; }` });
const FRESH = 1.14, BRIGHT = 1.14, PALE = [0.78, 0.92]; // a hide so light is not made brighter any more, or snow would lose its shades
const brightOf = (species) => { const [from, to] = PALE, light = COLOURS[species]?.body[0] ?? 0; return BRIGHT - (BRIGHT - 1) * Math.min(1, Math.max(0, (light - from) / (to - from))); };

/** A dragon is asked for several times in a row: its still picture, its steps, its back, itself. Its body is made for the first of them and waits for the next one. */
const bodies = createShelf({ most: 8, ms: 20_000 }); // with its copy on the graphics card one weighs 1.3 MB
const keyOf = ({ species, look, seed, ribbon }, name, { growth, fed, fine }) => JSON.stringify([name, species, seed, look, Boolean(ribbon), growth ?? null, fed ?? null, fine]);

/** options: { growth, fed } it will be asked for, small: it is one of many and only seen small (filesOf). -> { make({ height, growth, fed, fills }) -> figure as createFigure() gives it, warm(): gets ready for a meal, tie(on): a ribbon round its neck or none, drop() }; rejects where it cannot be shown */
export async function figuresOf(dragon, name, { growth, fed, small = false } = {}) {
    const asked = performance.now(), place = takePlace(), fine = isFine() && !small;
    let made = bodies.take(keyOf(dragon, name, { growth, fed, fine })) ?? (small ? bodies.take(keyOf(dragon, name, { growth, fed, fine: true })) : null), leave = stay();
    const known = made, shared = known?.shared ?? await filesOf(name, small).catch((error) => { leave(); throw error; }), there = performance.now();
    known?.leave();
    known?.form.floats(null);
    /** Its body depends on how old and how full it is, not on how large it is drawn. */
    function formOf(growth, fed, net) {
        if (made && made.growth === growth && made.fed === fed) return made;
        if (made) clear();
        const air = airOf();
        return (made = { growth, fed, fine, air, shared, form: createForm(shared, { dragon, growth, fed, air, fine, net }), morsels: new Map() });
    }
    function clear(body = made) {
        for (const morsel of body.morsels.values()) morsel.dispose();
        putAway(body.form);
        if (made === body) made = null;
    }
    if (!known) try {
        await coloursReady(dragon, place);
        const net = await netReady(shared, dragon, { growth, fed, fine });
        const { group } = (await inTurn(() => formOf(growth, fed, net), place)).form, whole = performance.now();
        await drawable(group);
        noteForm({ files: there - asked, body: whole - there, programs: performance.now() - whole });
    } catch (error) { leave(); throw error; }
    return {
        make: ({ height, growth, fed, fills = false }) => figure(() => formOf(growth, fed), dragon, { height, tall: fills ? 1 : tallOf(growth), larger: fills ? ON_MAP : 1, small: fills }),
        async warm() {
            await berryReady();
            if (!made) return;
            await drawable(morselOf(made, 'berry').group);
        },
        tie(on) { dragon = { ...dragon, ribbon: on }; made?.form.tie(ribbonTone(dragon)); },
        drop() {
            const body = made, over = leave;
            made = null;
            leave = () => {};
            if (body) bodies.put(keyOf(dragon, name, body), Object.assign(body, { leave: over }), () => { clear(body); over(); }); else over();
        },
    };
}

/** made: of formOf(); its food as a body, once for each kind of it and of the picture that has arrived for it */
function morselOf({ morsels, form: { lights }, air }, food) {
    const picture = pictureOf(food), known = morsels.get(food);
    if (known?.picture === picture) return known;
    known?.dispose();
    const { colour: skin, inside } = FOODS[food] ?? BERRY, morsel = Object.assign(createMorsel({ picture, skin, inside, lights, air }), { picture });
    morsels.set(food, morsel);
    return morsel;
}

function figure(bodyNow, dragon, { height, tall, larger, small }) {
    const element = dragon.look?.element, nature = natureOf(dragon), clear = brightOf(dragon.species), whole = height * tall, side = Math.ceil(whole * ROOM);
    draw.reaches = [() => whole * Math.max(REACH, tailOf(bodyNow().form) * TAILS)];
    draw.stride = () => { const { form } = bodyNow(); return form.stride * form.drawn * SIZE * tall; }; // of `height`, in one round of steps
    draw.glows = [];
    draw.sparks = false; // whether something floats round it that never rests
    draw.head = { x: 0, y: 0, size: 0 };
    return draw;

    /** The same for every picture of a way to stand or rest, moving or not. -> { fit: how much smaller all of it is drawn, wide: and its wings besides */
    function fitOf(form, { cell, flip }, eye) {
        const way = actionOf(cell), known = fits.get(form) ?? fits.set(form, {}).get(form);
        return (known[eye.lifts ? `${way} ${eye.lifts}` : way] ??= (() => {
            const heading = headingOf({ flip }), size = SIZE * form.drawn, movesIn = (view, heads) => movesOf(form.rest, { ...stillFrame({ pose: way }), view, lifts: eye.lifts }, Math.cos(heads), nature);
            const wide = wingsWithin(form.wings(movesIn('side', heading), heading, eye.up, { aside: COMPACT_ROOM.aside / size, high: COMPACT_ROOM.up / size }));
            const roomOf = (view, heads) => { const moves = movesIn(view, heads); moves.pose.wide *= wide; return form.room(moves, heads, eye.lifts ? eye.up : undefined); };
            const { left, right, top: beside } = roomOf('side', heading), top = eye.lifts ? Math.max(beside, roomOf('back', headingOf({ view: 'back' })).top) : beside; // going away it holds its head higher
            return { fit: Math.min(1, COMPACT_ROOM.aside / (Math.max(left, right) * size), (COMPACT_ROOM.up - (eye.lifts && shortOf(form, heading, eye) + SOLES * eye.sinks + BOBS)) / (top * size)), wide };
        })());
    }

    /** So high its tail reaches while it stands turned to who looks at it: it is behind it then, and what is farther away is seen higher. */
    function tailOf(form) {
        const known = fits.get(form) ?? fits.set(form, {}).get(form);
        return (known.tail ??= SIZE * form.drawn * form.tailTop(movesOf(form.rest, stillFrame({ pose: 'stand' }), 0, nature).pose, -Math.PI / 2, eyeFrom().up));
    }

    /** Its place in flight, seen from there. -> { fit, ahead } */
    function flightOf(form, facing) {
        const known = fits.get(form) ?? fits.set(form, {}).get(form), { fit, spread, ahead } = (known.air ??= (() => {
            const size = SIZE * form.drawn * FLYING.size, { aside, up } = AIR[small ? 'small' : 'large'];
            const room = (view, stride) => { const heading = headingOf({ view, flip: 1 }); return form.room(movesOf(form.rest, { ...stillFrame({ pose: 'stand' }), view, fly: 1, stride }, Math.cos(heading), nature), heading); };
            return placeInFlight(room('side', WINGS_UP), room('back', WINGS_OUT), { aside: aside / size, up: up / size });
        })());
        return { fit: Math.min(1 - (1 - fit) * Math.abs(Math.cos(facing)), 1 - (1 - spread) * Math.abs(Math.sin(facing))), ahead };
    }

    /** Puts what it eats into its hands, or on the way there. -> { group, at: [ahead, up, aside], heights of the dragon } */
    function serve(body, { food, way, size, crumbs }, { mouth, food: held, bite }, facing) {
        const { group } = body.form, morsel = morselOf(body, food), goal = group.worldToLocal(body.form.from('chest', spot.set(...held))).toArray(), from = [mouth[0] + LANDS, MORSEL, 0], share = way * way * (3 - 2 * way);
        const at = goal.map((value, i) => from[i] + (value - from[i]) * share + (i === 1 ? BOW * Math.sin(Math.PI * way) : 0));
        group.add(morsel.group);
        morsel.show({ size, at, near: share, bite, radius: MORSEL, turn: ASKEW - facing, roll: TUMBLES * (1 - share), crumbs });
        return { group: morsel.group, at };
    }

    /** alone: the canvas shows nothing but this picture, and it ends at its edges */
    function draw(ctx, frame, x, floor, { ground = false, shadowed = true, lit = null, place = null, above, ms, alone = false } = {}) {
        const eye = eyeFrom(above);
        towards.set(...eye.towards);
        const { form, air } = bodyNow(), { renderer, scene, camera } = deskOf(side), facing = headingOf(frame), meal = frame.meal && form.grasp(MORSEL), moves = movesOf(form.rest, eye.lifts ? { ...frame, lifts: eye.lifts } : frame, Math.cos(facing), nature, meal), { group } = form, fly = Boolean(frame.fly) && frame.slide === undefined, aloft = fly ? flightOf(form, facing) : null, filling = small && !fly ? fitOf(form, frame, eye) : null, px = whole * SIZE * form.drawn * (fly ? FLYING.size * aloft.fit : filling?.fit ?? 1), flip = frame.flip < 0 ? -1 : 1;
        air.uniforms.fresh.value = FRESH + (frame.mood.colour ?? 0) * 0.6;
        air.uniforms.bright.value = clear + (frame.mood.light ?? 0);
        form.shadow(shadowed && !frame.fly);
        group.position.set(fly ? aloft.ahead * px * Math.sin(moves.heading + Math.PI / 2) : alone ? aheadIn(frame.leap ?? 0, facing) * px : 0, (fly ? -FLYING.lower * px : frame.slide === undefined ? SOLES * eye.sinks * height : 0) + frame.hop * height, 0);
        group.scale.set(px * (1 + 0.3 * moves.squash), px * (1 - moves.squash), px * (1 + 0.3 * moves.squash));
        group.rotation.y = facing;
        const behind = fly ? Math.max(0, Math.sin(facing)) : 0;
        group.rotation.x = FLYING.above * behind;
        group.position.y += FLYING.higher * behind * px;
        const lies = restsAt(form, frame, eye.up) * eye.further * px; // what is nearer to the eye is seen lower: it rests so much farther back that all of it is above the line its feet stand on
        group.position.y += lies;
        if (small && !fly) group.position.y += shortOf(form, facing, eye) * height;
        form.rests({ ground: lies, much: ground ? ON_GROUND : 1 });
        Object.assign(camera, { left: -side / 2, right: side / 2, top: side / 2, bottom: -side / 2 });
        const middle = (FLOOR - 0.5) * side * eye.further; // its feet stay on the same line
        camera.position.set(0, middle, 0).addScaledVector(towards, FAR);
        camera.lookAt(0, middle, 0);
        camera.updateMatrixWorld();
        camera.updateProjectionMatrix();
        if (alone && !(frame.fly >= 1)) { // in flight it has a place of its own where all of it has room
            const within = wingsWithin(form.wings(moves, facing, eye.up, { aside: Math.min(x + group.position.x, ctx.canvas.width - x - group.position.x, side / 2) / group.scale.x, high: (floor - group.position.y) / group.scale.y }));
            moves.pose.wide *= within + (1 - within) * (frame.fly ?? 0);
        }
        if (filling) moves.pose.wide *= filling.wide;
        form.pose(moves);
        const around = element && !frame.bare ? signsAt(element, frame.sign) : null, high = frame.cell === 'sleep' ? 0.5 : 1;
        draw.glows = lit && around ? glowOf(element, around, high) : [];
        form.light({ width: side, height: side, line: Math.max(LEAST, whole * INK * (1 - FINER * behind)), view: towards, sun: lit?.sun ?? SUN, lamps: lit ? nearest(lit.lights, draw.glows, flip, whole) : [], place });
        const near = !(small || frame.bare || whole < CLEAR_FROM);
        draw.sparks = near && Boolean(element);
        form.floats(near ? frame.sign : null, { blows: frame.puff ?? 0, wind: fly ? WIND : 0 }); // on the map and in small pictures nothing is seen of it but noise
        const food = meal && serve(bodyNow(), frame.meal, meal, facing);
        scene.add(group);
        renderer.render(scene, camera);
        scene.remove(group);
        if (food) group.remove(food.group);
        const seen = (at, bone = 'head') => { form.from(bone, spot.set(...at)).project(camera); return [x + (spot.x * side) / 2, floor + (0.5 - spot.y / 2 - FLOOR) * side]; };
        const [headX, headY] = seen(HEAD), size = SKULL * whole;
        draw.head = { x: headX, y: headY, size };
        draw.chest = seen(CHEST, 'neck1');
        if (ms !== undefined) draw.spots = spotsOf(seen, Math.cos(facing) < 0 ? 'R' : 'L');
        const specks = (behind) => around && paintSpecks(ctx, around.filter((one) => one.behind === behind), x, floor - frame.hop * height, whole, high * whole, flip, larger);
        specks(true);
        if (food && frame.meal.way < 1) { const [ahead, high] = food.at, under = 1 + 2 * high; shadeOn(ctx, x + ahead * px * Math.cos(facing), floor, MORSEL * px * under, MORSEL * px * 0.35 * under, (SHADED * (1 - frame.meal.way)) / under); }
        ctx.drawImage(renderer.domElement, 0, renderer.domElement.height - side, side, side, x - side / 2, floor - FLOOR * side, side, side);
        specks(false);
    }
}

/** Where its parts are seen, px of the canvas. side: which one is nearer. */
const spotsOf = (seen, side) => Object.fromEntries([...Object.entries(FORM_SPOTS), ...Object.entries(FORM_SPOTS_NEAR).map(([part, [bone, at]]) => [part, [bone + side, at]])].map(([part, [bone, at]]) => [part, seen(at, bone)]));

/** From above its near paws are seen below the others. How much higher it is drawn in a picture it fills, so that they are not cut off, shares of `height`. */
const shortOf = (form, heading, { up, sinks, further, lifts }) => (lifts ? Math.max(0, -form.low('stand', heading, up) * SIZE * form.drawn - SOLES * sinks - COMPACT_ROOM.down) * further : 0);

/** How much higher it is drawn when it rests, heights. */
function restsAt(form, { cell, morph, fly, slide, view, flip, turned }, up) {
    if (fly || slide !== undefined) return 0;
    const goal = headingOf({ view, flip, turned }), above = (kind) => (actionOf(kind) === 'stand' ? 0 : form.low('stand', goal, up) - form.low(actionOf(kind), goal, up));
    return morph ? above(morph.from) * (1 - morph.t) + above(morph.to) * morph.t : above(cell);
}

/** The lamps in px of the picture, what glows on itself last. */
const nearest = (lights = [], glows, flip, whole) => [...lights, ...mirrored(together(glows), flip)].map((one) => ({ ...one, at: one.at.map((value) => value * whole) }));
