// The picture of a cavern's world: planes, plants and dragons at real depths, seen by one camera.
import { artPath } from '../../art.js';
import { dragonImage, dragonReady } from '../../dragons/canvas.js';
import { camera, project, windowCamera } from '../../scene3d/maths.js';
import { createStage } from '../../scene3d/stage.js';
import { cameraOn, dragonOn } from './flight.js';

const FOV = (50 * Math.PI) / 180;
const MAX_RATIO = 2;
const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas and how much of its height the dragon fills
const TALL = 2; // how high a grown dragon is, in world units
const STILL = { size: 160, floor: 0.86, figure: 0.8 };
const AIR = [0.13, 0.12, 0.13]; // far things sink into the dark

// Unpacked before it is handed out, so the first drawing does not have to stop for it.
async function loadPicture(name) {
    const image = new Image();
    image.src = artPath(name);
    return image.decode().then(() => image, () => null);
}

// Throws the painted picture into the room: its own frame is what the painter's eye sees.
function projectorOf({ eye, fov, horizon }, picture) {
    const view = camera({ eye, target: [eye[0], eye[1], eye[2] - 1], fovY: (fov * Math.PI) / 180, aspect: picture.naturalWidth / picture.naturalHeight });
    return { view, sheet: { width: 2, height: 2, floor: horizon, lineY: 0 } };
}

// The painting ends a few steps in front of its painter. From where it fades (FADE of its height) the ground goes on
// towards the child as the painting's own lowest part, mirrored, so the colours meet.
const FADE = 0.8;
function groundAhead(picture) {
    const { naturalWidth: wide, naturalHeight: tall } = picture, strip = Math.round(tall * (1 - FADE));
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

const cropped = (picture, share) => {
    const canvas = document.createElement('canvas'), { naturalWidth: wide, naturalHeight: tall } = picture, away = Math.round(wide * share);
    canvas.width = wide - 2 * away;
    canvas.height = tall;
    canvas.getContext('2d').drawImage(picture, -away, 0);
    return Object.assign(canvas, { naturalWidth: canvas.width, naturalHeight: tall });
};

// The painting on the floor, the far end and the rising sides of a valley.
function buildValley(stage, world, picture) {
    const { sides, wall } = world.picture, near = world.picture.eye[2] - 0.5, projector = projectorOf(world.picture, picture);
    const half = sides[0][0], [wide, high] = sides.at(-1);
    stage.surface('floor', [[-half, 0, near], [half, 0, near], [-half, 0, wall], [half, 0, wall]], picture, projector);
    stage.surface('back', [[-wide, 0, wall], [wide, 0, wall], [-wide, high, wall], [wide, high, wall]], picture, projector);
    const rise = Math.min(near, world.frame.z - 0.1); // the slopes begin behind the opening
    for (const [index, [out, up]] of sides.slice(1).entries()) for (const side of [-1, 1]) {
        const [from, low] = sides[index];
        stage.surface(`side${side}${index}`, [[side * from, low, rise], [side * from, low, wall], [side * out, up, rise], [side * out, up, wall]], picture, projector);
    }

    const from = fadesAt(world.picture), to = world.flight.outside.eye[2];
    // as wide as the painter sees at the place where the two meet, so path lies on path
    const { eye, fov } = world.picture, reach = ((eye[2] - from) * Math.tan((fov * Math.PI) / 360) * picture.naturalWidth) / picture.naturalHeight;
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
    const wide = (height * picture.naturalWidth) / picture.naturalHeight, far = 200, grows = far / (far - wall), middle = height / 2;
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
 * -> { draw(at, sway, { sun, seconds }), feet(), others(friends), follow(canvas), leave() } once the pictures are there, or null where the
 * world cannot be drawn. arrival: a promise; the scene is only built after it, as that takes a moment. follow: the live
 * dragon's own canvas. feet: where the dragon is on the screen, px, and its height.
 */
export async function createWorldStage(canvas, world, arrival) {
    const ground = world.room ?? world.picture;
    const names = [ground.art, ...(world.room ? [world.room.floor.art] : []), world.frame.art, ...world.things.map((thing) => thing.art)];
    const pictures = new Map(await Promise.all(names.map(async (name) => [name, await loadPicture(name)])));
    await arrival;
    const painting = pictures.get(ground.art), picture = painting && ground.crop ? cropped(painting, ground.crop) : painting;
    const stage = picture && createStage(canvas);
    if (!stage) return null;
    canvas.style.background = ground.shade;

    if (world.room) buildRoom(stage, world.room, picture, pictures.get(world.room.floor.art));
    else buildValley(stage, world, picture);

    const frame = pictures.get(world.frame.art);
    if (frame) {
        const { width, height: tall, y, z } = world.frame;
        stage.panel('frame', [[-width / 2, y, z], [width / 2, y, z], [-width / 2, y + tall, z], [width / 2, y + tall, z]], frame);
        // on a wide screen the rock goes on beside and above the opening: the rim of its picture, drawn out
        const RIM = 0.01, FAR = 40, top = y + tall;
        for (const side of [-1, 1]) {
            const [from, to] = [(side * width) / 2, side * FAR].sort((a, b) => a - b), u = side < 0 ? [0, RIM] : [1 - RIM, 1];
            stage.panel(`rock${side}`, [[from, y, z], [to, y, z], [from, top, z], [to, top, z]], frame, [u[0], 0, u[1], 1]);
        }
        stage.panel('rock', [[-FAR, top, z], [FAR, top, z], [-FAR, FAR, z], [FAR, FAR, z]], frame, [0, 0, RIM, RIM]);
    }
    for (const [index, thing] of world.things.entries()) {
        const image = pictures.get(thing.art);
        if (!image) continue;
        stage.sheet(`thing${index}`, { at: [thing.x, thing.hang ? thing.hang - thing.height : 0, thing.z], width: (thing.height * image.naturalWidth) / image.naturalHeight, height: thing.height, picture: image, haze: [...AIR, Math.max(0, Math.min(0.55, -thing.z * 0.025))] });
    }

    // The sun is a glow of its own, so it can be full or asleep; sparks of its light drift through the valley.
    const { sun } = world, glow = sun && glowOf(sun.colour);
    const shine = (strength, seconds) => {
        if (!sun) return;
        stage.light(sun.full.map((value, i) => sun.asleep[i] + (value - sun.asleep[i]) * strength));
        const size = sun.size * (0.55 + 0.45 * strength) * (1 + Math.sin(seconds * 0.9) * 0.02);
        for (const [key, share] of [['halo', 2.6], ['sun', 1]]) stage.sheet(key, { at: [sun.at[0], sun.at[1] - (size * share) / 2, sun.at[2] + (key === 'sun' ? 0.2 : 0)], width: size * share, height: size * share, picture: key === 'sun' ? glow.disc : glow.halo, glow: 1 });
        for (let i = 0; i < sun.sparks; i++) {
            const way = (seconds * (0.02 + (i % 5) * 0.004) + i * 0.618) % 1, big = (0.1 + (i % 4) * 0.035) * Math.sin(way * Math.PI) * strength + 0.001;
            stage.sheet(`spark${i}`, { at: [Math.sin(i * 2.4 + seconds * 0.25) * (1.2 + (i % 6) * 0.7), 0.6 + way * 6, -2 - ((i * 7) % 23)], width: big, height: big, picture: glow.disc, glow: 1 });
        }
    };

    let live = null, liveBelow = 0, view = null, spot = null;
    return {
        follow(dragon, floor) { live = dragon; liveBelow = 1 - floor; },
        async others(friends) {
            await Promise.all(friends.slice(0, world.others.length).map(async (friend, index) => {
                await dragonReady(friend);
                const at = world.others[index], size = (TALL * 0.8) / STILL.figure;
                stage.sheet(`other${index}`, { at, width: size, height: size, below: 1 - STILL.floor, onTop: true, picture: dragonImage(friend, STILL.size, { growth: friend.growth, fed: friend.fed, pose: 'lie' }), haze: [...AIR, 0.25] });
            }));
        },
        /** An upright picture of the caller's own in this world (scene3d/stage.js, sheet), painted anew before every drawing. */
        put(key, sheet) { stage.sheet(key, sheet); stage.repaint(key); },
        draw(at, sway = 0, { sun: strength = 1, seconds = 0 } = {}) {
            shine(strength, seconds);
            const ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
            const wide = Math.round(canvas.clientWidth * ratio), tall = Math.round(canvas.clientHeight * ratio);
            if (canvas.width !== wide || canvas.height !== tall) { canvas.width = wide; canvas.height = tall; }
            view = camera({ ...cameraOn(world.flight, at, sway), fovY: FOV, aspect: wide / tall });
            spot = dragonOn(world.flight, at).at;
            if (live?.width) {
                const size = TALL / FIGURE;
                stage.sheet('dragon', { at: spot, width: size * LIVE_ASPECT, height: size, below: liveBelow, picture: live, onTop: true });
                stage.repaint('dragon');
            }
            stage.look(view);
            stage.draw();
        },
        feet() {
            const foot = project(view, spot), head = project(view, [spot[0], spot[1] + TALL, spot[2]]);
            const y = (value) => ((1 - value) / 2) * canvas.clientHeight;
            return { x: ((foot.x + 1) / 2) * canvas.clientWidth, y: y(foot.y), height: y(foot.y) - y(head.y) };
        },
        leave() { stage.dispose(); },
    };
}
