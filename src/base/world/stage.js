// The picture of a cavern's world: planes, plants and dragons at real depths, seen by one camera.
import { artPath } from '../../art.js';
import { fitted } from '../../scene3d/fitted.js';
import { camera, groundAt, project } from '../../scene3d/maths.js';
import { inShade, tonedFor } from '../../kit/grounded.js';
import { createProps } from '../../scene3d/props.js';
import { formOfPicture } from '../../scene3d/form.js';
import { LIVELY } from '../../dragons/lively.js';
import { breathing, ownGlow, seenFrom } from '../../scene3d/glows.js';
import { footShadow } from '../../scene3d/footshadow.js';
import { rootedIn } from '../../scene3d/rooted.js';
import { shadowSheet } from '../../scene3d/shadow.js';
import { FORMS, PAINTED_SUN } from '../../data/meetings.js';
import { tintFor } from '../../dragons/placed.js';
import { fidelity } from '../../fidelity.js';
import { calm } from '../../calm.js';
import { hangInDepth } from '../../ambient/deep.js';
import { createStage } from '../../scene3d/stage.js';
import { CLOSE, INSIDE, cameraOn, dragonOn, toBed } from './flight.js';
import { flightIn } from './framing.js';
import { cropped } from '../../scene3d/crop.js';
import { hourIn } from './hours.js';
import { bedOf, homesIn, looksFrom, pieceIn, standsIn } from './room.js';
import { PAINTED, TALL, beside, hiddenShare, pointIn, reach, withRims } from './spots.js';
import { loadDeep } from './deep.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';
import { isFloor } from './walk.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas and how much of its height the dragon fills
const BY_LAMPS = 0.6; // where a fire burns at every hour its light falls on the dragon by itself (lights()): so much of the painting's colours comes on top of it, else brown skin turns orange
const LOWEST = 0.97; // of the window's height: so far down its feet may be, where a dragon walks
const STILL = { floor: 0.86, figure: 0.8 }; // where a dragon stands in its still picture, and how much of the picture it fills
const BREATH = { seconds: 3.1, share: 0.014 }; // those that live there breathe
const ROCK = 'base-rock'; // the home's own
const AIR = [0.13, 0.12, 0.13]; // far things sink into the dark
const TAPPED = 0.5; // so much of the air lies over what can be tapped: it is to be found by night, too
const FROM_ABOVE = [-0.3, 0.9, 0.3]; // where the light of the cavern's own sun comes from

const turn = () => new Promise((next) => { setTimeout(next, 0); }); // the page gets its turn: the world is built in pieces, none of them long
const loadPicture = (name) => unpacked(artPath(name)).catch(() => null);
const shapeOf = (picture) => { const [wide, tall] = sizeOf(picture); return wide / tall; };

// Throws the painted picture into the room: its own frame is what the painter's eye sees.
function projectorOf({ eye, fov, horizon }, picture) {
    const view = camera({ eye, target: [eye[0], eye[1], eye[2] - 1], fovY: (fov * Math.PI) / 180, aspect: shapeOf(picture) });
    return { view, sheet: { width: 2, height: 2, floor: horizon, lineY: 0 } };
}

// The painting ends a few steps in front of its painter. From where it fades (FADE of its height) the ground goes on
// towards the child as the painting's own lowest part, mirrored, so the colours meet.
const LOOKS_ASIDE = 0.8; // of the window's width: with its middle so far out the child looks at that side of the cavern
const FADE = 0.8;
function groundAhead(picture) {
    const [wide, tall] = sizeOf(picture), strip = Math.round(tall * (1 - FADE));
    const canvas = document.createElement('canvas');
    canvas.width = wide;
    canvas.height = strip * 2;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(picture, 0, tall - strip, wide, strip, 0, 0, wide, strip);
    ctx.setTransform(1, 0, 0, -1, 0, strip * 2);
    ctx.drawImage(picture, 0, tall - strip, wide, strip, 0, 0, wide, strip);
    return canvas;
}
const fadesAt = ({ eye, fov, horizon }) => eye[2] - eye[1] / (2 * (FADE - horizon) * Math.tan((fov * Math.PI) / 360));

// The painting on the floor, the far end and the rising sides of a valley.
function buildSides(stage, world, picture) {
    const { sides, wall } = world.picture, near = world.picture.eye[2] - 0.5, projector = projectorOf(world.picture, picture);
    const half = sides[0][0], [wide, high] = sides.at(-1);
    stage.surface('floor', [[-half, 0, near], [half, 0, near], [-half, 0, wall], [half, 0, wall]], picture, projector);
    stage.surface('back', [[-wide, 0, wall], [wide, 0, wall], [-wide, high, wall], [wide, high, wall]], picture, projector);
    for (const [index, [out, up]] of sides.slice(1).entries()) for (const side of [-1, 1]) {
        const [from, low] = sides[index];
        stage.surface(`side${side}${index}`, [[side * from, low, near], [side * from, low, wall], [side * out, up, near], [side * out, up, wall]], picture, projector);
    }
}

// The ground before the painter's feet.
function buildAhead(stage, world, picture) {
    const half = world.picture.sides[0][0], from = fadesAt(world.picture), to = world.picture.eye[2];
    // as wide as the painter sees at the place where the two meet, so path lies on path
    const { eye, fov } = world.picture, reach = (eye[2] - from) * Math.tan((fov * Math.PI) / 360) * shapeOf(picture);
    const ahead = groundAhead(picture), more = Math.ceil((half - reach) / (2 * reach)); // a wide valley: mirrored on to both sides
    for (let i = -more; i <= more; i++) {
        const left = (2 * i - 1) * reach, right = left + 2 * reach;
        stage.panel(`ahead${i}`, [[left, -0.03, to], [right, -0.03, to], [left, -0.03, from], [right, -0.03, from]], ahead, i % 2 ? [1, 0, 0, 1] : [0, 0, 1, 1]);
    }
}

// Two round lights: a soft-edged disc and a wide faint halo. Each fades in many small steps down to nothing, or its rim is seen as a ring.
const HEART = '#fff6da', STEPS = 16, COVERS = 0.4; // COVERS: both lie over the bright mist more than they add to it; light that is only added has red and green full first, and turns lemon yellow
const alphaAt = (much) => Math.round(255 * Math.min(1, Math.max(0, much))).toString(16).padStart(2, '0');
function glowOf(colour) {
    const round = (...layers) => {
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        canvas.width = canvas.height = 128;
        for (const [tint, muchAt] of layers) {
            const tone = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
            for (let i = 0; i <= STEPS; i++) tone.addColorStop(i / STEPS, tint + alphaAt(muchAt(i / STEPS)));
            ctx.fillStyle = tone;
            ctx.fillRect(0, 0, 128, 128);
        }
        return canvas;
    };
    return {
        disc: round([colour, (r) => 0.62 * (1 - r) ** 2.4], [HEART, (r) => 1 / (1 + (r / 0.36) ** 5) - 0.002]),
        halo: round([colour, (r) => 0.28 * (1 - r) ** 2.6]),
    };
}

/**
 * -> the stage once the pictures are there, or null where the world cannot be drawn. arrival: a promise; the scene is only built after it, in pieces, and
 * given out when the graphics card has all of it.
 *   homes               where dragons live in it (homesIn in room.js)
 *   live(list)          who lives there: [{ id, home: one of these, picture: a finished dragonImage(), lies }]; who is not in the next list is gone
 *   alive(pictureOf, changed)   those of them that are alive show pictureOf(id), of the shape LIVELY (dragons/lively.js), or null; changed: the ids of those whose picture is another one now
 *   hides(id)           whether it is somewhere else just now, as a guest at the front or at work
 *   comeTo(home)        close up the camera is before that bed, whoever lies in it, and not before the live dragon (null: as always)
 *   hide(id, as)        that one is not at its place: it comes to the child, or helps (as: 'guest' or 'helper'; null: that one is back)
 *   follow(canvas, floor, home, bow, stays)   the live dragon's own canvas, where it lives and how it comes from there (flight.js), or it stays there; null: there is none
 *   draw(at, sway, { hour (hours.js), seconds, glows (what shines on the live dragon), look (the part of it the window shows, looking.js; null: all, as at rest) })   at: as in flight.js
 *   flight()            the way of the camera in the window as it is now (framing.js)
 *   sun, place, lights()   where the light comes from, which painted place throws its colours back, and what shines near the live dragon right now, as dragons/canvas.js wants it
 *   lay(buttons, at, feet)   the page's things that stand in the scene (scene3d/props.js), once the camera has come to rest at `at`
 *   stands              where the things of the cavern have their places, { id: { at, tall, haze } } (standsIn in room.js)
 *   seen(home, at)      where the dragon that lives there is on the screen, and how high, px; at null: in the last picture
 *   feet(at)            the same for the live dragon; without `at` in the last picture
 *   eye()               where the eye was in the last picture, or null
 *   put(key, sheet), leave()
 *   pieceIn(piece, high, shape), stand(key, picture, { at, width, height, shade, art }), away(key), halfWide(z), digs(canvas, floor, at, tall)   see there
 */
export async function createWorldStage(canvas, world, arrival) {
    const ground = world.picture, onScreen = fitted(canvas);
    onScreen.fit(); // before the stage: a canvas that changes its size waits until the graphics card is done with everything
    const stage = createStage(canvas, { patient: true }); // its programs are built while the pictures come
    const leave = () => { onScreen.leave(); stage?.dispose(); };
    if (!stage) { leave(); return null; }
    const hazeAt = (z, share = 1) => [...(world.air ?? AIR), Math.max(0, Math.min(0.55, -z * 0.025)) * share]; // what stands far back lies in the air of the place
    const names = world.things.map((thing) => thing.art), burning = Array.isArray(world.glows); // a fire is there at every hour, and it flickers
    const [deep, ...loaded] = await Promise.all([loadDeep(ground), ...names.map(async (name) => [name, await loadPicture(name)])]), pictures = new Map(loaded);
    const picture = deep ? null : await loadPicture(ground.art); // without depth of its own it is thrown onto floor, sides and far end
    if (picture) pictures.set(ground.art, picture);
    await arrival;
    if (!deep && !picture) { leave(); return null; }
    canvas.style.background = `linear-gradient(rgb(18 11 9 / 0.72) 0 0), url(${artPath(ROCK)}) top / min(100%, 520px)`; // over a cavern is rock

    if (deep && fidelity() !== 'light') {
        stage.forms({ sun: FROM_ABOVE, painted: PAINTED_SUN, ...(world.forms ?? FORMS), ...(deep.shaped ? {} : { sheen: 0 }) });
        stage.around(deep.around(burning));
    }
    if (deep) deep.hang(stage, canvas.width / canvas.height); else { buildSides(stage, world, picture); buildAhead(stage, world, picture); }
    await turn();

    // what is only seen close up grows while the camera comes near: seen from inside it would hang in the air, the painted ground lies lower there
    let grown = -1;
    const standThings = (near, share) => {
        for (const [index, thing] of world.things.entries()) {
            const image = pictures.get(thing.art);
            if (!image || Boolean(thing.close) !== near) continue;
            if (!share) { stage.remove(`shadow${index}`); stage.remove(`thing${index}`); continue; }
            const height = thing.height * share, width = height * shapeOf(image), at = [thing.x, thing.y ?? 0, thing.z];
            const { shade, sheet } = rootedIn(thing.art, height);
            if (shade) stage.sheet(`shadow${index}`, shadowSheet({ at, width, height, sun: FROM_ABOVE, shade }));
            stage.sheet(`thing${index}`, { ...sheet, at, width, height, picture: image, light: thing.light ?? null, onTop: true, form: deep && fidelity() !== 'light' ? formOfPicture(image, thing.art) : null, haze: hazeAt(thing.z) });
        }
    };
    standThings(false, 1);
    const growClose = (at) => {
        const share = Math.max(0, Math.min(1, (at - INSIDE - 0.5) * 2));
        if (share === grown) return;
        grown = share;
        standThings(true, share);
    };

    // The sun is a glow of its own, so it can be full or asleep; sparks of its light drift through the valley.
    const { sun } = world, suns = new Map(), sunIn = (colour) => suns.get(colour) ?? suns.set(colour, glowOf(colour)).get(colour);
    let light = hourIn(world, 'day');
    const shine = (seconds) => {
        const strength = light.sun;
        stage.light(light.place);
        if (!sun) return;
        const glow = sunIn(light.shine), size = sun.size * (0.55 + 0.45 * strength) * (1 + Math.sin(seconds * 0.9) * 0.02);
        for (const [key, share] of [['halo', 2.6], ['sun', 1]]) stage.sheet(key, { at: [sun.at[0], sun.at[1] - (size * share) / 2, sun.at[2] + (key === 'sun' ? 0.2 : 0)], width: size * share, height: size * share, picture: key === 'sun' ? glow.disc : glow.halo, glow: COVERS });
        for (let i = 0; i < sun.sparks; i++) {
            const way = (seconds * (0.02 + (i % 5) * 0.004) + i * 0.618) % 1, big = (0.1 + (i % 4) * 0.035) * Math.sin(way * Math.PI) * strength + 0.001;
            stage.sheet(`spark${i}`, { at: [Math.sin(i * 2.4 + seconds * 0.25) * (1.2 + (i % 6) * 0.7), 0.6 + way * 6, -2 - ((i * 7) % 23)], width: big, height: big, picture: glow.disc, glow: 1 });
        }
    };

    const props = createProps(stage, canvas, () => FROM_ABOVE, (keeps) => inShade(tonedFor(ground.art, light), keeps)); // what is to be tapped and the dragons are found by night, too
    const flights = new Map(); // by the shape of the window
    const flightNow = () => { const aspect = canvas.width / canvas.height; return flights.get(aspect) ?? flights.set(aspect, flightIn(world, aspect)).get(aspect); };
    const through = (flight, at, sway) => { const { eye, target, fov } = cameraOn(flight, at, sway); return camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect: flight.aspect }); };
    const cameraAt = (at, sway) => { const flight = flightNow(); return through(bed() ? { ...toBed(flight, bed()), aspect: flight.aspect } : flight, at, sway); };
    let rests = null; // the flight of this window for which the things have their facing: they stand still while the eye sways and flies, only a dragon that walks turns with it
    const settle = () => { const flight = flightNow(); if (flight !== rests) { rests = flight; stage.rest(through(flight, INSIDE)); } };
    let live = null, view = null, spot = null, lamps = [], living = [], watched = null, lives = () => null; // lives: friend id -> the picture of one that is alive
    const fresh = new Set(), hides = (id) => [...away.values()].includes(id); // fresh: whose picture is another one than in the last drawing
    const away = new Map(); // 'guest' or 'helper' -> who is not at its place
    const bed = () => watched ?? (live?.stays ? live.home : null);
    const { front } = world.flight, homes = homesIn(world, deep?.depth), [brood = null] = world.brood ? homesIn({ ...world, homes: [world.brood] }, deep?.depth) : [], before = { at: front, tall: TALL, nest: null };
    const spotAt = (at) => (live?.stays ? { at: bedOf(live.home), tall: live.home.tall, walking: false, within: Boolean(live.home.nest) } : dragonOn(live?.home ?? before, front, at, live?.bow));
    const seen = (eye, { at: [x, up, z], tall }) => {
        const foot = project(eye, [x, up, z]), head = project(eye, [x, up + tall, z]), [wide, high] = onScreen.size(), y = (value) => ((1 - value) / 2) * high;
        return { x: ((foot.x + 1) / 2) * wide, y: y(foot.y), height: y(foot.y) - y(head.y) };
    };
    const nests = [...homes, brood].flatMap((home) => home?.nest ?? []), rimmed = deep && withRims(deep.depth, nests);
    if (deep) deep.rims(stage, nests);
    const ambient = deep && hangInDepth(stage, ground.art, { pointAt: (x, y, away) => pointIn(ground, x, y, away), depth: deep.depth, across: PAINTED * reach(ground) });
    if (!await stage.ready()) { leave(); return null; } // the first picture makes nobody wait
    deep?.letGo(); // the graphics card has the painting now: the page need not hold it too
    return {
        live(list) {
            for (const { id } of living) if (!list.some((one) => one.id === id)) stage.remove(`home-${id}`);
            living = list;
        },
        alive(pictureOf, changed) { lives = pictureOf; for (const id of changed) fresh.add(id); },
        hides,
        comeTo(home) { watched = home; },
        hide(id, as = 'guest') { away.set(as, id); if (id !== null) stage.remove(`home-${id}`); },
        follow(canvasOfIt, floor, home, bow, stays = false) {
            if (!canvasOfIt && live) stage.remove('dragon');
            live = canvasOfIt && { picture: canvasOfIt, below: 1 - floor, home, bow, stays };
        },
        /** An upright picture of the caller's own in this world (scene3d/stage.js, sheet), painted anew before every drawing. */
        put(key, sheet) { stage.sheet(key, sheet); stage.repaint(key); },
        draw(at, sway, { hour = light, seconds = 0, now = performance.now(), glows = [], look = null } = {}) {
            light = hour;
            shine(seconds);
            onScreen.fit();
            deep?.hang(stage, canvas.width / canvas.height);
            view = cameraAt(at, sway);
            settle();
            for (const [index, { id, home, picture: still, lies }] of living.entries()) {
                if (hides(id)) continue;
                const alive = lives(id), picture = alive ?? still, { floor, figure, aspect = 1 } = picture.width > picture.height ? LIVELY : STILL, size = home.tall / figure, wide = size * aspect, haze = [...AIR, Math.min(0.25, Math.max(0, -home.at[2] / 60))];
                const breath = 1 + Math.sin((seconds / BREATH.seconds + index * 0.37) * Math.PI * 2) * BREATH.share;
                stage.sheet(`home-${id}`, { at: lies ? bedOf(home) : home.at, width: looksFrom(home) === 'left' ? -wide : wide, height: size * breath, below: 1 - floor, onTop: !deep, lies: !home.nest, picture, haze, light: lies ? light.mates : light.dragon, form: deep ? 'tint' : null });
                if (alive && fresh.has(id)) stage.repaint(`home-${id}`);
            }
            fresh.clear();
            spot = spotAt(at);
            growClose(bed() ? INSIDE : at); // what stands by the feet of one that has come is not at a bed
            if (live?.picture.width) {
                const tall = spot.tall / FIGURE;
                stage.sheet('dragon', { at: spot.at, width: tall * LIVE_ASPECT, height: tall, below: live.below, picture: live.picture, light: light.dragon, onTop: !(deep && spot.within), turns: true, form: deep ? tintFor(live.picture) : null });
                stage.repaint('dragon');
            }
            if (at === INSIDE || at === CLOSE) { props.draw(now); props.follow(view); }
            ambient?.(calm() ? null : now / 1000);
            const embers = breathing(light.glows, now, calm() || !burning);
            lamps = embers.lamps;
            const { left, right } = world.sideLamps ?? {}, share = (look?.x ?? 0) / onScreen.size()[0], first = !look ? null : share > LOOKS_ASIDE ? right : share < 1 - LOOKS_ASIDE ? left : null; // three at most shine: the one at a side first when the child looks there
            stage.lamps([...ownGlow(glows, spot.at, spot.tall), ...[first, ...lamps, right, left].filter((one, i, all) => one && all.indexOf(one) === i)], 1.08 * embers.beat);
            stage.look(look ? cropped(view, look, ...onScreen.size()) : view);
            stage.draw();
        },
        homes,
        brood, // the nest with the egg, or null
        front: world.flight.front, // where a dragon stands that has come to the child
        /** Where a piece of rubble lies in this cavern (room.js). */
        pieceIn: (piece, high, shape) => pieceIn(world, piece, high, shape, deep?.depth),
        /** Whether one can stand there: the painting shows its floor, and its feet are in the window. */
        floor: (at) => Boolean(deep) && isFloor(world.picture, rimmed, at) && seen(cameraAt(INSIDE), { at, tall: TALL }).y < onScreen.size()[1] * LOWEST,
        /** The point of the ground that is seen at that place of the window at rest, px; null: there is none. */
        groundAt(x, y) { const [wide, high] = onScreen.size(); return groundAt(cameraAt(INSIDE), (2 * x) / wide - 1, 1 - (2 * y) / high); },
        /** How much of a dragon that stands there the child would not see, 0 .. 1: behind what is painted, or outside the window. */
        unseen(at, long, tall) {
            const spot = seen(cameraAt(INSIDE), { at, tall });
            return spot.y > canvas.clientHeight * 1.04 ? 1 : beside(spot, long / tall, onScreen.size()[0]) + (deep ? hiddenShare(world.picture, rimmed, at, long, tall) : 0);
        },
        /** Something lies or flies there, as deep in the dark as who sleeps there; shade: it lies on the ground and throws a shadow; art: the name of its picture, if light shall fall on its form; glow: it is light, so strong. The picture never changes, unless it is live. */
        stand(key, picture, { at, width, height, below = 0, shade = false, art = null, live = false, glow = 0 }) {
            const { below: sunk = 0, ...rooted } = art ? rootedIn(art, height).sheet : {}; // a stone lies in the ground, it does not hang over it
            if (shade) {
                const own = live ? null : footShadow({ picture, at, width, height, below: below || sunk, sun: FROM_ABOVE, sunk: !below }), round = own ? null : shadowSheet({ at, width, height, sun: FROM_ABOVE, shade: 0.8 });
                stage.sheet(`under-${key}`, own ?? { ...round, at: [round.at[0], at[1], round.at[2]] });
            } else stage.remove(`under-${key}`);
            stage.sheet(key, { ...rooted, at, width, height, below: below || sunk, picture, glow, onTop: !deep, light: glow ? null : light.mates, shared: !live, form: art && deep && fidelity() !== 'light' ? formOfPicture(picture, art) : null, haze: [...AIR, Math.max(0, Math.min(0.4, -at[2] * 0.02))] });
            if (live) stage.repaint(key);
        },
        away(key) { stage.remove(key); stage.remove(`under-${key}`); },
        /** How far to each side one sees at that distance, units. */
        halfWide(z) { const flight = flightNow(), { eye, fov } = cameraOn(flight, INSIDE); return Math.tan((fov * Math.PI) / 360) * (eye[2] - z) * flight.aspect; },
        flight: flightNow,
        /** A live dragon at work: its own canvas, painted anew before every drawing; null: nobody. free: it walks on the free floor, before and behind the things that stand there. */
        digs(canvasOfIt, floor, at, tall, free = false) {
            if (!canvasOfIt?.width) { stage.remove('digger'); return; }
            const high = tall / FIGURE;
            stage.sheet('digger', { at, width: high * LIVE_ASPECT, height: high, below: 1 - floor, picture: canvasOfIt, light: light.dragon, onTop: !deep, over: free, turns: true, form: deep ? tintFor(canvasOfIt) : null });
            stage.repaint('digger');
        },
        sun: FROM_ABOVE,
        place: { name: ground.deep, much: burning ? BY_LAMPS : 1 },
        lights: () => seenFrom(lamps, spot.at, spot.tall),
        lay(buttons, at, feet) { props.lay(buttons, cameraAt(at), feet); },
        stands: Object.fromEntries(Object.entries(standsIn(world, deep?.depth)).map(([id, spot]) => [id, { ...spot, haze: world.air && hazeAt(spot.at[2], TAPPED) }])),
        seen: (home, at) => seen(at === null ? view : cameraAt(at), home),
        eye: () => view?.eye ?? null,
        feet: (at = null) => (at === null ? seen(view, spot) : seen(cameraAt(at), spotAt(at))),
        leave() { leave(); pictures.forEach(letGo); deep?.letGo(); },
    };
}
