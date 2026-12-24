// The picture of a cavern's world: planes, plants and dragons at real depths, seen by one camera.
import { artPath } from '../../art.js';
import { dragonImage, stillPainted } from '../../dragons/canvas.js';
import { fitted } from '../../scene3d/fitted.js';
import { camera, project, windowCamera } from '../../scene3d/maths.js';
import { createProps } from '../../scene3d/props.js';
import { formOfPicture } from '../../scene3d/form.js';
import { breathing, ownGlow, seenFrom } from '../../scene3d/glows.js';
import { shadowSheet } from '../../scene3d/shadow.js';
import { FORMS, PAINTED_SUN } from '../../data/meetings.js';
import { fidelity } from '../../fidelity.js';
import { calm } from '../../calm.js';
import { createStage } from '../../scene3d/stage.js';
import { cameraOn, dragonOn } from './flight.js';
import { loadDeep } from './deep.js';
import { surround } from './surround.js';
import { threshold } from './threshold.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';

const FOV = (50 * Math.PI) / 180;
const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas and how much of its height the dragon fills
const TALL = 2; // how high a grown dragon is, in world units
const STILL = { size: 160, floor: 0.86, figure: 0.8 };
const ROCK = 'base-rock'; // the home's own, around the opening
const AIR = [0.13, 0.12, 0.13]; // far things sink into the dark
const FROM_ABOVE = [-0.3, 0.9, 0.3]; // where the light of the cavern's own sun comes from
const RUNS_OUT = 0.09; // the lowest part of what stands there, as a share of its height, goes over into the ground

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

// Stones as a floor: one picture laid side by side, every other one mirrored so the edges meet, and darkened.
function laidOut(stones, shade, columns, rows) {
    const size = 480, canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = columns * size;
    canvas.height = rows * size;
    for (let x = 0; x < columns; x++) for (let y = 0; y < rows; y++) {
        const [turnX, turnY] = [x % 2, y % 2];
        ctx.setTransform(turnX ? -1 : 1, 0, 0, turnY ? -1 : 1, (x + turnX) * size, (y + turnY) * size);
        ctx.drawImage(stones, 0, 0, size, size);
    }
    ctx.resetTransform();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return canvas;
}

// A painting as the back wall, and stones on the floor in front of it.
const STONE = 4.5, COLUMNS = 4, ROWS = 3; // how much floor one picture of stones covers, and how many there are
function buildRoom(stage, { wall, height, floor }, picture, stones) {
    // thrown from so far off that it hardly spreads
    const wide = height * shapeOf(picture), far = 200, grows = far / (far - wall), middle = height / 2;
    const view = windowCamera({ eye: [0, middle, far], window: { left: (-wide / 2) * grows, right: (wide / 2) * grows, top: middle + middle * grows, bottom: middle - middle * grows }, near: 0.1, far: 1000 });
    stage.surface('back', [[-30, 0, wall], [30, 0, wall], [-30, 2 * height, wall], [30, 2 * height, wall]], picture, { view, sheet: { width: 2, height: 2, floor: 0.5, lineY: 0 }, fade: 1 });
    if (!stones) return;
    const laid = laidOut(stones, floor.shade, COLUMNS, ROWS), half = (STONE * COLUMNS) / 2, deep = STONE * ROWS;
    for (const part of [0, 1]) {
        const back = wall + deep * part, front = back + deep;
        stage.panel(`floor${part}`, [[-half, 0, front], [half, 0, front], [-half, 0, back], [half, 0, back]], laid, part ? [0, 1, 1, 0] : [0, 0, 1, 1]);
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
 * -> { draw(at, sway, { sun, seconds, glows (what shines on the dragon) }), sun, lights(), feet(), others(friends), follow(canvas), lay(buttons), leave() } once the pictures are there, or null where the
 * world cannot be drawn. arrival: a promise; the scene is only built after it, as that takes a moment. follow: the live
 * dragon's own canvas. feet(at): where the dragon is on the screen, px, and its height; in the last picture, or at that place of the flight.
 */
export async function createWorldStage(canvas, world, arrival) {
    const ground = world.room ?? world.picture;
    const names = [ground.art, ...(world.room ? [world.room.floor.art] : []), world.frame.art, ROCK, ...world.things.map((thing) => thing.art)];
    const [deep, ...loaded] = await Promise.all([world.picture && loadDeep(world.picture), ...names.map(async (name) => [name, await loadPicture(name)])]), pictures = new Map(loaded);
    await arrival;
    const picture = pictures.get(ground.art);
    const stage = picture && createStage(canvas);
    if (!stage) return null;
    canvas.style.background = ground.shade;
    const onScreen = fitted(canvas);
    onScreen.fit(); // before the pictures: a canvas that changes its size waits until the graphics card has taken them all

    if (deep && fidelity() !== 'light') {
        stage.forms({ sun: FROM_ABOVE, painted: PAINTED_SUN, ...(world.forms ?? FORMS), ...(deep.shaped ? {} : { sheen: 0 }) });
        stage.around(deep.around(Boolean(world.glows)));
    }
    if (world.room) buildRoom(stage, world.room, picture, pictures.get(world.room.floor.art));
    else if (deep) threshold(stage, pictures.get(ROCK), deep.ends, world.flight.outside.eye[2]);
    else { buildSides(stage, world, picture); buildAhead(stage, world, picture); }

    const frame = pictures.get(world.frame.art);
    if (frame) {
        const { width, height: tall, y, z } = world.frame;
        stage.panel('frame', [[-width / 2, y, z], [width / 2, y, z], [-width / 2, y + tall, z], [width / 2, y + tall, z]], frame);
        surround(stage, world.frame, frame, pictures.get(ROCK));
    }
    for (const [index, thing] of world.things.entries()) {
        const image = pictures.get(thing.art);
        if (!image) continue;
        const width = thing.height * shapeOf(image), at = [thing.x, 0, thing.z];
        stage.sheet(`shadow${index}`, shadowSheet({ at, width, height: thing.height, sun: FROM_ABOVE }));
        stage.sheet(`thing${index}`, { at, width, height: thing.height, picture: image, foot: thing.height * RUNS_OUT, onTop: true, form: deep && fidelity() !== 'light' ? formOfPicture(image) : null, haze: [...AIR, Math.max(0, Math.min(0.55, -thing.z * 0.025))] });
    }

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
    const cameraAt = (at, sway = 0) => camera({ ...cameraOn(world.flight, at, sway), fovY: FOV, aspect: canvas.width / canvas.height });
    let live = null, liveBelow = 0, view = null, spot = null, lamps = [];
    return {
        follow(dragon, floor) { live = dragon; liveBelow = 1 - floor; },
        async others(friends) {
            await Promise.all(friends.slice(0, world.others.length).map(async (friend, index) => {
                const picture = dragonImage(friend, STILL.size, { growth: friend.growth, fed: friend.fed, pose: 'lie' });
                await stillPainted(picture);
                const at = world.others[index], size = (TALL * 0.8) / STILL.figure;
                stage.sheet(`other${index}`, { at, width: size, height: size, below: 1 - STILL.floor, onTop: true, picture, haze: [...AIR, 0.25] });
            }));
        },
        /** An upright picture of the caller's own in this world (scene3d/stage.js, sheet), painted anew before every drawing. */
        put(key, sheet) { stage.sheet(key, sheet); stage.repaint(key); },
        draw(at, sway = 0, { sun: strength = 1, seconds = 0, now = performance.now(), glows = [] } = {}) {
            shine(strength, seconds);
            onScreen.fit();
            deep?.hang(stage, canvas.width / canvas.height);
            view = cameraAt(at, sway);
            spot = dragonOn(world.flight, at).at;
            if (live?.width) {
                const size = TALL / FIGURE;
                stage.sheet('dragon', { at: spot, width: size * LIVE_ASPECT, height: size, below: liveBelow, picture: live, onTop: true, form: deep ? 'tint' : null });
                stage.repaint('dragon');
            }
            if (at === 1) props.draw(now);
            const embers = breathing(world.glows, now, calm());
            lamps = embers.lamps;
            stage.lamps([...ownGlow(glows, spot, TALL), ...lamps], 1.08 * embers.beat);
            stage.look(view);
            stage.draw();
        },
        /** Where the light comes from, and what shines near the dragon right now, as dragons/canvas.js wants it. */
        sun: FROM_ABOVE,
        lights: () => seenFrom(lamps, spot, TALL),
        /** The things before the dragon (scene3d/props.js), once the camera has come to rest. */
        lay(buttons) { props.lay(buttons, cameraAt(1)); },
        feet(at = null) {
            const eye = at === null ? view : cameraAt(at), [x, up, z] = at === null ? spot : dragonOn(world.flight, at).at;
            const foot = project(eye, [x, up, z]), head = project(eye, [x, up + TALL, z]);
            const y = (value) => ((1 - value) / 2) * canvas.clientHeight;
            return { x: ((foot.x + 1) / 2) * canvas.clientWidth, y: y(foot.y), height: y(foot.y) - y(head.y) };
        },
        leave() { onScreen.leave(); stage.dispose(); pictures.forEach(letGo); deep?.letGo(); },
    };
}
