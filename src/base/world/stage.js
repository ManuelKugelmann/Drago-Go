// The picture of a cavern's world: planes, plants and dragons at real depths, seen by one camera.
import { artPath } from '../../art.js';
import { fitted } from '../../scene3d/fitted.js';
import { camera, project } from '../../scene3d/maths.js';
import { createProps } from '../../scene3d/props.js';
import { formOfPicture } from '../../scene3d/form.js';
import { breathing, ownGlow, seenFrom } from '../../scene3d/glows.js';
import { shadowSheet } from '../../scene3d/shadow.js';
import { FORMS, PAINTED_SUN } from '../../data/meetings.js';
import { fidelity } from '../../fidelity.js';
import { calm } from '../../calm.js';
import { hangInDepth } from '../../ambient/deep.js';
import { createStage } from '../../scene3d/stage.js';
import { CLOSE, INSIDE, cameraOn, dragonOn } from './flight.js';
import { flightIn } from './framing.js';
import { bedOf, blanketOn, homesIn, looksFrom } from './room.js';
import { PAINTED, TALL, pointIn, reach } from './spots.js';
import { loadDeep } from './deep.js';
import { surround } from './surround.js';
import { threshold } from './threshold.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas and how much of its height the dragon fills
const STILL = { floor: 0.86, figure: 0.8 }; // where a dragon stands in its still picture, and how much of the picture it fills
const BREATH = { seconds: 3.1, share: 0.014 }; // those that live there breathe
const BLANKET = 'things/blanket'; // over those that rest until they are well
const ROCK = 'base-rock'; // the home's own, around the opening
const AIR = [0.13, 0.12, 0.13]; // far things sink into the dark
const FROM_ABOVE = [-0.3, 0.9, 0.3]; // where the light of the cavern's own sun comes from
const RUNS_OUT = 0.09; // the lowest part of what stands there, as a share of its height, goes over into the ground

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
    const rise = Math.min(near, world.frame.z - 0.1); // the slopes begin behind the opening
    for (const [index, [out, up]] of sides.slice(1).entries()) for (const side of [-1, 1]) {
        const [from, low] = sides[index];
        stage.surface(`side${side}${index}`, [[side * from, low, rise], [side * from, low, wall], [side * out, up, rise], [side * out, up, wall]], picture, projector);
    }
}

// The ground between the painter's feet and the opening.
function buildAhead(stage, world, picture) {
    const half = world.picture.sides[0][0], from = fadesAt(world.picture), to = world.flight.outside.eye[2];
    // as wide as the painter sees at the place where the two meet, so path lies on path
    const { eye, fov } = world.picture, reach = (eye[2] - from) * Math.tan((fov * Math.PI) / 360) * shapeOf(picture);
    const ahead = groundAhead(picture), more = Math.ceil((half - reach) / (2 * reach)); // a wide valley: mirrored on to both sides
    for (let i = -more; i <= more; i++) {
        const left = (2 * i - 1) * reach, right = left + 2 * reach;
        stage.panel(`ahead${i}`, [[left, -0.03, to], [right, -0.03, to], [left, -0.03, from], [right, -0.03, from]], ahead, i % 2 ? [1, 0, 0, 1] : [0, 0, 1, 1]);
    }
}

// Two round lights: a soft-edged disc and a wide faint halo.
function glowOf(colour) {
    const round = (stops) => {
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        canvas.width = canvas.height = 128;
        const tone = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        for (const [at, value] of stops) tone.addColorStop(at, value);
        ctx.fillStyle = tone;
        ctx.fillRect(0, 0, 128, 128);
        return canvas;
    };
    return {
        disc: round([[0, '#fff6cf'], [0.34, '#ffe9a0'], [0.42, `${colour}80`], [0.65, `${colour}2c`], [1, `${colour}00`]]),
        halo: round([[0, `${colour}48`], [0.35, `${colour}1c`], [1, `${colour}00`]]),
    };
}

/**
 * -> the stage once the pictures are there, or null where the world cannot be drawn. arrival: a promise; the scene is only built after it, in pieces, and
 * given out when the graphics card has all of it.
 *   homes               where dragons live in it (homesIn in room.js)
 *   live(list)          who lives there: [{ id, home: one of these, picture: a finished dragonImage(), lies, covered: with a blanket }]; who is not in the next list is gone
 *   hide(id)            that one is not at its place: it comes to the child (null: all are there)
 *   follow(canvas, floor, home, bow)   the live dragon's own canvas, where it lives and how it comes from there (flight.js); null: there is none
 *   draw(at, sway, { sun, seconds, glows (what shines on the live dragon) })   at: as in flight.js
 *   sun, lights()       where the light comes from, and what shines near the live dragon right now, as dragons/canvas.js wants it
 *   lay(buttons, at)    the page's things that stand in the scene (scene3d/props.js), once the camera has come to rest at `at`
 *   seen(home, at)      where the dragon that lives there is on the screen, and how high, px; at null: in the last picture
 *   feet(at)            the same for the live dragon; without `at` in the last picture
 *   put(key, sheet), leave()
 */
export async function createWorldStage(canvas, world, arrival) {
    const ground = world.picture, onScreen = fitted(canvas);
    onScreen.fit(); // before the stage: a canvas that changes its size waits until the graphics card is done with everything
    const stage = createStage(canvas, { patient: true }); // its programs are built while the pictures come
    const leave = () => { onScreen.leave(); stage?.dispose(); };
    if (!stage) { leave(); return null; }
    const names = [world.frame.art, ROCK, BLANKET, ...world.things.map((thing) => thing.art)];
    const [deep, ...loaded] = await Promise.all([loadDeep(ground, canvas.width / canvas.height), ...names.map(async (name) => [name, await loadPicture(name)])]), pictures = new Map(loaded);
    const picture = deep ? null : await loadPicture(ground.art); // without depth of its own it is thrown onto floor, sides and far end
    if (picture) pictures.set(ground.art, picture);
    await arrival;
    if (!deep && !picture) { leave(); return null; }
    canvas.style.background = `linear-gradient(rgb(18 11 9 / 0.72) 0 0), url(${artPath(ROCK)}) top / min(100%, 520px)`; // over a cavern is rock

    if (deep && fidelity() !== 'light') {
        stage.forms({ sun: FROM_ABOVE, painted: PAINTED_SUN, ...(world.forms ?? FORMS), ...(deep.shaped ? {} : { sheen: 0 }) });
        stage.around(deep.around(Boolean(world.glows)));
    }
    if (deep) {
        deep.hang(stage, canvas.width / canvas.height);
        await turn();
        threshold(stage, pictures.get(ROCK), deep.ends, world.flight.outside.eye[2]);
    } else { buildSides(stage, world, picture); buildAhead(stage, world, picture); }
    await turn();

    const frame = pictures.get(world.frame.art);
    if (frame) {
        const { width, height: tall, y, z } = world.frame;
        stage.panel('frame', [[-width / 2, y, z], [width / 2, y, z], [-width / 2, y + tall, z], [width / 2, y + tall, z]], frame);
        surround(stage, world.frame, frame, pictures.get(ROCK));
        await turn();
    }
    // what is only seen close up grows while the camera comes near: seen from inside it would hang in the air, the painted ground lies lower there
    let grown = -1;
    const standThings = (near, share) => {
        for (const [index, thing] of world.things.entries()) {
            const image = pictures.get(thing.art);
            if (!image || Boolean(thing.close) !== near) continue;
            if (!share) { stage.remove(`shadow${index}`); stage.remove(`thing${index}`); continue; }
            const height = thing.height * share, width = height * shapeOf(image), at = [thing.x, 0, thing.z];
            stage.sheet(`shadow${index}`, shadowSheet({ at, width, height, sun: FROM_ABOVE }));
            stage.sheet(`thing${index}`, { at, width, height, picture: image, foot: height * RUNS_OUT, onTop: true, form: deep && fidelity() !== 'light' ? formOfPicture(image, thing.art) : null, haze: [...AIR, Math.max(0, Math.min(0.55, -thing.z * 0.025))] });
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
    const { sun, light = sun } = world, glow = sun && glowOf(sun.colour);
    const shine = (strength, seconds) => {
        if (light) stage.light(light.full.map((value, i) => light.asleep[i] + (value - light.asleep[i]) * strength));
        if (!sun) return;
        const size = sun.size * (0.55 + 0.45 * strength) * (1 + Math.sin(seconds * 0.9) * 0.02);
        for (const [key, share] of [['halo', 2.6], ['sun', 1]]) stage.sheet(key, { at: [sun.at[0], sun.at[1] - (size * share) / 2, sun.at[2] + (key === 'sun' ? 0.2 : 0)], width: size * share, height: size * share, picture: key === 'sun' ? glow.disc : glow.halo, glow: 1 });
        for (let i = 0; i < sun.sparks; i++) {
            const way = (seconds * (0.02 + (i % 5) * 0.004) + i * 0.618) % 1, big = (0.1 + (i % 4) * 0.035) * Math.sin(way * Math.PI) * strength + 0.001;
            stage.sheet(`spark${i}`, { at: [Math.sin(i * 2.4 + seconds * 0.25) * (1.2 + (i % 6) * 0.7), 0.6 + way * 6, -2 - ((i * 7) % 23)], width: big, height: big, picture: glow.disc, glow: 1 });
        }
    };

    const props = createProps(stage, canvas, () => FROM_ABOVE);
    const flights = new Map(); // by the shape of the window
    const cameraAt = (at, sway) => {
        const aspect = canvas.width / canvas.height, { eye, target, fov } = cameraOn(flights.get(aspect) ?? flights.set(aspect, flightIn(world, aspect)).get(aspect), at, sway);
        return camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect });
    };
    let live = null, view = null, spot = null, lamps = [], living = [], away = null;
    const { front } = world.flight, homes = homesIn(world, deep?.depth), before = { at: front, tall: TALL, nest: null };
    const spotAt = (at) => dragonOn(live?.home ?? before, front, at, live?.bow);
    const seen = (eye, { at: [x, up, z], tall }) => {
        const foot = project(eye, [x, up, z]), head = project(eye, [x, up + tall, z]), y = (value) => ((1 - value) / 2) * canvas.clientHeight;
        return { x: ((foot.x + 1) / 2) * canvas.clientWidth, y: y(foot.y), height: y(foot.y) - y(head.y) };
    };
    if (deep) deep.rims(stage, homes.flatMap((home) => home.nest ?? []));
    const ambient = deep && hangInDepth(stage, ground.art, { pointAt: (x, y, away) => pointIn(ground, x, y, away), depth: deep.depth, across: PAINTED * reach(ground) });
    if (!await stage.ready()) { leave(); return null; } // the first picture makes nobody wait
    return {
        live(list) {
            for (const { id } of living) { if (!list.some((one) => one.id === id)) stage.remove(`home-${id}`); if (!list.some((one) => one.id === id && one.covered)) stage.remove(`blanket-${id}`); }
            living = list;
        },
        hide(id) { away = id; if (id !== null) for (const what of ['home', 'blanket']) stage.remove(`${what}-${id}`); },
        follow(canvasOfIt, floor, home, bow) {
            if (!canvasOfIt && live) stage.remove('dragon');
            live = canvasOfIt && { picture: canvasOfIt, below: 1 - floor, home, bow };
        },
        /** An upright picture of the caller's own in this world (scene3d/stage.js, sheet), painted anew before every drawing. */
        put(key, sheet) { stage.sheet(key, sheet); stage.repaint(key); },
        draw(at, sway, { sun: strength = 1, seconds = 0, now = performance.now(), glows = [] } = {}) {
            shine(strength, seconds);
            onScreen.fit();
            deep?.hang(stage, canvas.width / canvas.height);
            view = cameraAt(at, sway);
            for (const [index, { id, home, picture: still, lies, covered }] of living.entries()) {
                if (id === away) continue;
                const size = home.tall / STILL.figure, haze = [...AIR, Math.min(0.25, Math.max(0, -home.at[2] / 60))];
                const breath = 1 + Math.sin((seconds / BREATH.seconds + index * 0.37) * Math.PI * 2) * BREATH.share;
                stage.sheet(`home-${id}`, { at: lies ? bedOf(home) : home.at, width: looksFrom(home) === 'left' ? -size : size, height: size * breath, below: 1 - STILL.floor, onTop: !deep, lies: !home.nest, picture: still, haze, form: deep ? 'tint' : null });
                const wool = covered && pictures.get(BLANKET);
                if (!wool) continue;
                const { at: over, width } = blanketOn(home, ground.eye);
                stage.sheet(`blanket-${id}`, { at: over, width, height: (Math.abs(width) / shapeOf(wool)) * breath, onTop: !deep, picture: wool, haze, form: deep ? 'tint' : null });
            }
            spot = spotAt(at);
            growClose(at);
            if (live?.picture.width) {
                const tall = spot.tall / FIGURE;
                stage.sheet('dragon', { at: spot.at, width: tall * LIVE_ASPECT, height: tall, below: live.below, picture: live.picture, onTop: !(deep && spot.within), form: deep ? 'tint' : null });
                stage.repaint('dragon');
            }
            if (at === INSIDE || at === CLOSE) { props.draw(now); props.follow(view); }
            ambient?.(calm() ? null : now / 1000);
            const embers = breathing(world.glows, now, calm());
            lamps = embers.lamps;
            stage.lamps([...ownGlow(glows, spot.at, spot.tall), ...lamps], 1.08 * embers.beat);
            stage.look(view);
            stage.draw();
        },
        homes,
        sun: FROM_ABOVE,
        lights: () => seenFrom(lamps, spot.at, spot.tall),
        lay(buttons, at) { props.lay(buttons, cameraAt(at)); },
        seen: (home, at) => seen(at === null ? view : cameraAt(at), home),
        feet: (at = null) => (at === null ? seen(view, spot) : seen(cameraAt(at), spotAt(at))),
        leave() { leave(); pictures.forEach(letGo); deep?.letGo(); },
    };
}
