// The picture of a cavern's world: planes, plants and dragons at real depths, seen by one camera.
import { artPath } from '../../art.js';
import { dragonImage, dragonReady } from '../../dragons/canvas.js';
import { camera, project } from '../../scene3d/maths.js';
import { createStage } from '../../scene3d/stage.js';
import { cameraOn, dragonOn } from './flight.js';

const FOV = (50 * Math.PI) / 180;
const MAX_RATIO = 2;
const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas and how much of its height the dragon fills
const TALL = 2; // how high a grown dragon is, in world units
const STILL = { size: 160, floor: 0.86, figure: 0.8 };
const AIR = [0.13, 0.12, 0.13]; // far things sink into the dark

const loadPicture = (name) => new Promise((done) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => done(null);
    image.src = artPath(name);
});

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

/**
 * -> { draw(at, sway), feet(), others(friends), follow(canvas), leave() } once the pictures are there, or null where the
 * world cannot be drawn. follow: the live dragon's own canvas. feet: where the dragon is on the screen, px, and its height.
 */
export async function createWorldStage(canvas, world) {
    const names = [world.picture.art, world.frame.art, ...world.things.map((thing) => thing.art)];
    const pictures = new Map(await Promise.all(names.map(async (name) => [name, await loadPicture(name)])));
    const picture = pictures.get(world.picture.art);
    const stage = picture && createStage(canvas);
    if (!stage) return null;

    const { half, wall, height } = world.picture, near = world.picture.eye[2] - 0.5, projector = projectorOf(world.picture, picture);
    stage.surface('floor', [[-half, 0, near], [half, 0, near], [-half, 0, wall], [half, 0, wall]], picture, projector);
    stage.surface('back', [[-half, 0, wall], [half, 0, wall], [-half, height, wall], [half, height, wall]], picture, projector);
    for (const [key, x] of [['left', -half], ['right', half]]) stage.surface(key, [[x, 0, near], [x, 0, wall], [x, height, near], [x, height, wall]], picture, projector);

    const from = fadesAt(world.picture), to = world.flight.outside.eye[2];
    stage.panel('ahead', [[-half * 2, -0.03, to], [half * 2, -0.03, to], [-half * 2, -0.03, from], [half * 2, -0.03, from]], groundAhead(picture));

    const frame = pictures.get(world.frame.art);
    if (frame) {
        const { width, height: tall, y, z } = world.frame;
        stage.panel('frame', [[-width / 2, y, z], [width / 2, y, z], [-width / 2, y + tall, z], [width / 2, y + tall, z]], frame);
    }
    for (const [index, thing] of world.things.entries()) {
        const image = pictures.get(thing.art);
        if (!image) continue;
        stage.sheet(`thing${index}`, { at: [thing.x, thing.hang ? thing.hang - thing.height : 0, thing.z], width: (thing.height * image.naturalWidth) / image.naturalHeight, height: thing.height, picture: image, haze: [...AIR, Math.max(0, Math.min(0.55, -thing.z * 0.025))] });
    }

    let live = null, liveBelow = 0, view = null, spot = null;
    return {
        follow(dragon, floor) { live = dragon; liveBelow = 1 - floor; },
        async others(friends) {
            await Promise.all(friends.slice(0, world.others.length).map(async (friend, index) => {
                await dragonReady(friend);
                const at = world.others[index], size = (TALL * 0.8) / STILL.figure;
                stage.sheet(`other${index}`, { at, width: size, height: size, below: 1 - STILL.floor, onTop: true, picture: dragonImage(friend, STILL.size, { growth: friend.growth, pose: 'lie' }), haze: [...AIR, 0.25] });
            }));
        },
        draw(at, sway = 0) {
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
