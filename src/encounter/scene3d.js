// The encounter place as a real 3D stage (trial, behind ?scene3d): the painted picture is draped over a ground
// and a back wall, the dragon and the things of the place stand on the ground as upright sheets, and the camera
// drifts a little, so near things move against far ones. Today's flat scene stays underneath and shows whenever
// the stage cannot be built (no WebGL, picture missing).
import { artPath } from '../art.js';
import { STAGE, STAGE_THINGS } from '../data/scenes3d.js';
import { SCENES } from '../data/scenes.js';
import { camera, drape, groundAt, project, unitsPerScreen } from '../scene3d/maths.js';
import { createStage } from '../scene3d/stage.js';
import { buildScene } from './scene.js';

const RADIANS = Math.PI / 180;
const MAX_RATIO = 2;
const FRAME_MS = 30; // the stage is drawn about 30 times a second: the task screen stays open for minutes
const LIVE_ASPECT = 1.5; // the live dragon's canvas is 1.5 times as wide as high (dragons/canvas.js)

const loadPicture = (name) => new Promise((done) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => done(null);
    image.src = artPath(name);
});

/** How far to the side the camera stands: fixed by ?sway=-1..1 for checks, else a slow drift (none with reduced motion). */
function swayAt(seconds) {
    const fixed = new URLSearchParams(location.search).get('sway');
    if (fixed != null) return Number(fixed) || 0;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 0;
    return Math.sin(seconds * 0.45);
}

/**
 * -> the scene element (as buildScene gives it) with the stage on top. scene.follow(picture) puts the dragon on
 * the stage: `picture` is the element that holds the live dragon's canvas; call it again whenever the layout moves it.
 */
export function buildScene3d(id) {
    const box = buildScene(id);
    const scene = SCENES[id] ?? SCENES.meadow;
    const canvas = document.createElement('canvas');
    canvas.className = 'encounter-stage';
    canvas.hidden = true;
    const stage = scene.art ? createStage(canvas) : null;
    if (!stage) return box;
    box.querySelector('.encounter-backdrop').after(canvas);

    const air = [1, 3, 5].map((i) => parseInt(scene.sky[1].slice(i, i + 2), 16) / 255); // the pale colour near the horizon
    const pitch = STAGE.pitch * RADIANS;
    const target = [STAGE.eye[0], STAGE.eye[1] - Math.sin(pitch) * 10, STAGE.eye[2] - Math.cos(pitch) * 10];
    const viewFrom = (aside, aspect) => camera({
        eye: [STAGE.eye[0] + aside * STAGE.sway, STAGE.eye[1], STAGE.eye[2]],
        target: [target[0] + aside * STAGE.sway * 0.25, target[1], target[2]],
        fovY: STAGE.fov * RADIANS,
        aspect,
    });
    const projector = { view: null, sheet: null }; // the resting camera throws the picture onto ground and wall
    let rest = null, picture = null, followed = null, started = 0, drawnAt = 0;

    function measure() {
        const width = box.clientWidth, height = box.clientHeight;
        if (!width || !height || !picture) return false;
        const ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        rest = viewFrom(0, width / height);
        projector.view = rest;
        projector.sheet = drape({ floor: scene.floor, lineY: project(rest, [0, 0, STAGE.wall]).y, aspect: width / height, pictureAspect: picture.naturalWidth / picture.naturalHeight });
        place();
        canvas.hidden = false;
        return true;
    }

    // The dragon stands where its feet are on the screen: that point of the ground, as large as its canvas is shown.
    function place() {
        const dragon = followed?.querySelector('canvas');
        if (!rest || !dragon?.width) return;
        const frame = box.getBoundingClientRect(), at = followed.getBoundingClientRect();
        const share = parseFloat(getComputedStyle(followed).getPropertyValue('--dragon-floor')) / 100 || 0.8;
        const feetX = at.left + at.width / 2 - frame.left, feetY = at.top + (at.width / LIVE_ASPECT) * share - frame.top;
        const spot = groundAt(rest, (feetX / frame.width) * 2 - 1, 1 - (feetY / frame.height) * 2);
        if (!spot) return;
        const width = unitsPerScreen(rest, spot) * (at.width / frame.height);
        // an upright sheet is seen a little from above: it is made taller by as much as that shortens it
        stage.sheet('dragon', { at: spot, width, height: width / LIVE_ASPECT / Math.cos(pitch), below: 1 - share, picture: dragon, onTop: true });
        followed.classList.add('encounter-picture-staged');
    }

    function frame(now) {
        if (!box.isConnected) { stage.dispose(); return; }
        requestAnimationFrame(frame);
        if (document.hidden || !rest || now - drawnAt < FRAME_MS) return;
        drawnAt = now;
        started ||= now;
        stage.repaint('dragon');
        stage.look(viewFrom(swayAt((now - started) / 1000), rest.aspect));
        stage.draw();
    }

    box.follow = (element) => { followed = element; place(); };

    loadPicture(scene.art).then(async (loaded) => {
        if (!loaded) return;
        picture = loaded;
        const { halfWidth: w, wall, near, wallHeight } = STAGE;
        stage.surface('ground', [[-w, 0, near], [w, 0, near], [-w, 0, wall], [w, 0, wall]], picture, projector);
        stage.surface('wall', [[-w, 0, wall], [w, 0, wall], [-w, wallHeight, wall], [w, wallHeight, wall]], picture, projector);
        for (const [index, thing] of (STAGE_THINGS[id] ?? []).entries()) {
            const image = await loadPicture(thing.art);
            if (image) stage.sheet(`thing${index}`, { at: [thing.x, 0, thing.z], width: (thing.height * image.naturalWidth) / image.naturalHeight, height: thing.height, picture: image, haze: thing.z < STAGE.hazeFrom ? [...air, STAGE.haze] : undefined });
        }
        new ResizeObserver(measure).observe(box);
        measure();
        requestAnimationFrame(frame);
    });
    return box;
}
