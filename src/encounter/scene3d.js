// The encounter place as a real 3D stage (trial, behind ?scene3d): the painted picture is draped over a ground
// and a back wall, the dragon and the things of the place stand on the ground as upright sheets, and the camera
// drifts a little, so near things move against far ones. Today's flat scene stays underneath and shows whenever
// the stage cannot be built (no WebGL, picture missing).
import { artPath } from '../art.js';
import { STAGE, STAGE_THINGS } from '../data/scenes3d.js';
import { SCENES } from '../data/scenes.js';
import { camera, drape, groundAt, project, unitsPerScreen } from '../scene3d/maths.js';
import { createPace, visit } from '../scene3d/pace.js';
import { createStage } from '../scene3d/stage.js';
import { buildScene } from './scene.js';

const RADIANS = Math.PI / 180;
const MAX_RATIO = 2;
const LIVE_ASPECT = 1.5; // the live dragon's canvas is 1.5 times as wide as high (dragons/canvas.js)

const loadPicture = (name) => new Promise((done) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => done(null);
    image.src = artPath(name);
});

const FORCED_PLACE = new URLSearchParams(location.search).get('place'); // ?scene3d&place=meadow: every meeting there, for a look
const SHOW = new URLSearchParams(location.search).get('scene3d') === 'show'; // ?scene3d=show: a line that says what the stage does
const FIXED_SWAY = new URLSearchParams(location.search).get('sway'); // ?sway=-1..1 holds the camera, for checks
const calm = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * -> the scene element (as buildScene gives it) with the stage on top. scene.follow(picture) puts the dragon on
 * the stage: `picture` is the element that holds the live dragon's canvas; call it again whenever the layout moves it.
 * scene.leave() gives the stage back and shows the flat scene; it also happens by itself on a phone that is too slow.
 * scene.painted(ms) is to be called whenever the dragon has painted itself: only then the stage is drawn again.
 * flat: the map has found the phone slow – no stage. With ?scene3d=show a small line tells whether the stage is on
 * and how many pictures a second are drawn (on the screen only).
 */
export function buildScene3d(wanted, { flat = false } = {}) {
    const id = SCENES[FORCED_PLACE] ? FORCED_PLACE : wanted;
    const box = buildScene(id);
    const note = SHOW ? box.appendChild(Object.assign(document.createElement('p'), { className: 'encounter-stage-note' })) : null;
    let state = '3D an', pictures = 0, countedAt = 0;
    if (note) note.textContent = state;
    // counts the screen's pictures over full spells of 2.5 s while the meeting is open; the first number comes
    // after the first full spell
    const tell = (now) => {
        if (!box.isConnected) return;
        requestAnimationFrame(tell);
        if (!countedAt) { countedAt = now; return; }
        pictures++;
        if (now - countedAt < 2500) return;
        note.textContent = `${state} · ${Math.round((pictures * 1000) / (now - countedAt))} Bilder/s`;
        pictures = 0;
        countedAt = now;
    };
    if (note) requestAnimationFrame(tell);
    const off = (why) => { state = `3D aus: ${why}`; if (note) note.textContent = state; };
    const scene = SCENES[id] ?? SCENES.meadow;
    const canvas = document.createElement('canvas');
    canvas.className = 'encounter-stage';
    canvas.hidden = true;
    let stage = null;
    try { stage = scene.art && !flat && !visit.tooSlow ? createStage(canvas) : null; } catch (error) { console.warn(error); }
    if (!stage) {
        off(flat ? 'Karte war langsam' : visit.tooSlow ? 'zu langsam' : 'kein WebGL');
        return box;
    }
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
    let rest = null, picture = null, followed = null, drawnAt = 0, touchedAt = performance.now(), aside = 0, drift = 0, swing = 0;
    const touched = () => { touchedAt = performance.now(); };
    addEventListener('pointerdown', touched, { passive: true });
    // Tilting the phone to a side moves the camera that way; once the phone tells its tilt, the drift is not needed.
    // It counts from how the phone is usually held (a slow average), and a small shake of the hand does nothing.
    let tilt = null, held = null, heldAt = 0;
    const tilted = (event) => {
        if (event.gamma == null) return;
        // the average follows over about eight seconds, however often the phone reports
        const since = Math.min(1, (event.timeStamp - heldAt) / 1000);
        heldAt = event.timeStamp;
        held = held == null ? event.gamma : held + (event.gamma - held) * (since / 8);
        const turn = (event.gamma - held) / STAGE.tiltDegrees, free = Math.max(0, Math.abs(turn) - STAGE.tiltRest);
        tilt = Math.sign(turn) * Math.min(1, free / (1 - STAGE.tiltRest));
    };
    addEventListener('deviceorientation', tilted, { passive: true });

    // Back to the flat scene: when the meeting ends, or when the phone takes the 3D drawing away.
    function leave(why = 'beendet') {
        if (!stage) return;
        off(why);
        removeEventListener('pointerdown', touched);
        removeEventListener('deviceorientation', tilted);
        canvas.hidden = true;
        box.classList.remove('staged');
        followed?.classList.remove('encounter-picture-staged');
        stage.dispose();
        stage = null;
    }
    canvas.addEventListener('webglcontextlost', () => leave('Kontext verloren'));

    const pace = createPace(); // two slow runs of pictures in a row, and the flat scene takes over
    box.leave = () => leave();

    function measure() {
        const width = box.clientWidth, height = box.clientHeight;
        if (!stage || !width || !height || !picture) return;
        const ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        rest = viewFrom(0, width / height);
        projector.view = rest;
        projector.sheet = drape({ floor: scene.floor, lineY: project(rest, [0, 0, STAGE.wall]).y, aspect: width / height, pictureAspect: picture.naturalWidth / picture.naturalHeight });
        place();
        canvas.hidden = false;
        box.classList.add('staged');
        draw();
    }

    // The dragon stands where its feet are on the screen: that point of the ground, as large as its canvas is shown.
    function place() {
        const dragon = followed?.querySelector('canvas');
        if (!stage || !rest || !dragon?.width) return;
        const frame = box.getBoundingClientRect(), at = followed.getBoundingClientRect();
        const share = parseFloat(getComputedStyle(followed).getPropertyValue('--dragon-floor')) / 100 || 0.8;
        const feetX = at.left + at.width / 2 - frame.left, feetY = at.top + (at.width / LIVE_ASPECT) * share - frame.top;
        const spot = groundAt(rest, (feetX / frame.width) * 2 - 1, 1 - (feetY / frame.height) * 2);
        if (!spot) return;
        // feet shown above the foot of the wall would stand behind it: the dragon stays on the stage
        if (spot[2] < STAGE.wall + STAGE.front) { const k = (rest.eye[2] - (STAGE.wall + STAGE.front)) / (rest.eye[2] - spot[2]); spot[0] *= k; spot[2] = STAGE.wall + STAGE.front; }
        const width = unitsPerScreen(rest, spot) * (at.width / frame.height);
        // an upright sheet is seen a little from above: it is made taller by as much as that shortens it
        stage.sheet('dragon', { at: spot, width, height: width / LIVE_ASPECT / Math.cos(pitch), below: 1 - share, picture: dragon, onTop: true, always: true });
        followed.classList.add('encounter-picture-staged');
    }

    // The camera drifts for a while after a touch and then eases back to rest; a child reading a task has a still place.
    function moveCamera(now, seconds) {
        if (FIXED_SWAY != null) { aside = Number(FIXED_SWAY) || 0; return; }
        if (tilt != null && !calm()) { aside += (tilt - aside) * Math.min(1, seconds * 5); return; }
        const wanted = !calm() && now - touchedAt < STAGE.driftSeconds * 1000 ? 1 : 0;
        drift += (wanted - drift) * Math.min(1, seconds * 1.2);
        swing += seconds * 0.45 * drift;
        aside = Math.sin(swing) * drift;
    }

    function draw(now = performance.now()) {
        if (!stage || document.hidden || !rest) return;
        moveCamera(now, Math.min(0.1, (now - drawnAt) / 1000));
        if (drawnAt && pace.add(now - drawnAt)) { visit.tooSlow = true; leave('zu langsam'); }
        drawnAt = now;
        if (!stage) return;
        stage.repaint('dragon');
        // with the camera picture as the place only the dragon is drawn, from the resting camera
        const bare = box.classList.contains('with-camera');
        stage.look(viewFrom(bare ? 0 : aside, rest.aspect));
        stage.draw(bare);
    }

    box.painted = draw;
    box.follow = (element) => { followed = element; place(); };

    loadPicture(scene.art).then(async (loaded) => {
        if (!loaded || !stage) return;
        picture = loaded;
        const { halfWidth: w, wall, near, wallHeight } = STAGE;
        stage.surface('ground', [[-w, 0, near], [w, 0, near], [-w, 0, wall], [w, 0, wall]], picture, projector);
        stage.surface('wall', [[-w, 0, wall], [w, 0, wall], [-w, wallHeight, wall], [w, wallHeight, wall]], picture, projector);
        for (const [index, thing] of (STAGE_THINGS[id] ?? []).entries()) {
            const image = await loadPicture(thing.art);
            if (image) stage?.sheet(`thing${index}`, { at: [thing.x, 0, thing.z], width: (thing.height * image.naturalWidth) / image.naturalHeight, height: thing.height, picture: image, haze: thing.z < STAGE.hazeFrom ? [...air, STAGE.haze] : undefined });
        }
        new ResizeObserver(measure).observe(box);
        measure();
    });
    return box;
}
