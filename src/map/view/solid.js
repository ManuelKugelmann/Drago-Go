// The map as one real 3D scene (three.js): ground, houses, trees and dragons stand in the same world and hide each
// other. The game speaks to it only through what createView returns (blank.js offers the same where nothing can be drawn):
//   pad                    the element where fingers and the mouse turn the view
//   under(lat, lon)        what lies there, topmost first: [{ layer, class }]; null while that part is not known yet
//   around(lat, lon, metres) what lies around a place: { ways: lines a child can walk, houses, water: polygons }, points in metres from it
//   pois()                 points of interest around: [{ lat, lon, class, subclass, rank }]; null while still loading
//   stand(element, place, look) puts a thing on the map -> { set({ near, resting }), move(place), remove() }, and for a dragon
//                          animate(strip, 'idle' | 'walking'), roam(spots, seed) (stroll.js), place(): where it is now
//                          look: { kind: 'dragon', dragon, canvas } or { kind: 'bush' | 'lure' }; element: the button that follows it
//   center(place)          the child is here now; the view travels along
//   reach(metres)          the circle around the child
//   turn(dx, dy)           a finger went this far: the view turns around the child and tilts
//   ease(level)            a slow phone: 1 = show a little less, 2 = as little as looks right
import { CircleGeometry, Mesh, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, Vector3, WebGLRenderer } from 'three';
import { topScreen } from '../../back.js';
import { distanceMeters } from '../geo.js';
import { ORBIT_START_PX, orbit } from '../orbit.js';
import { WALKABLE_WAYS } from '../publicLand.js';
import { createFrame } from '../tiles/frame.js';
import { createKnown } from '../tiles/known.js';
import { thingsNear, thingsUnder } from '../tiles/ask.js';
import { DAYLIGHT } from '../three/daylight.js';
import { eyeOf, overLand, pixelsPerMetre, sideways, turnTowards } from '../three/eye.js';
import { createFigures } from './solid/figures.js';
import { HEIGHTS_BY, creditLine } from './credit.js';
import { figureMaterial, flatMaterial, shared, skyMaterial } from './solid/materials.js';
import { plantSheet } from './solid/pictures.js';
import { createPointers } from './solid/pointers.js';
import { PIECE_ZOOM } from '../three/land.js';
import { createRelief, hitLand } from '../three/relief.js';
import { FETCH_M, HAZE, ME_M, VIEW } from '../three/scale.js';
import { createSkins } from './solid/skins.js';
import { LAYER, createWorld } from './solid/world.js';

const PATIENCE_MS = 12000;
const ASK_AGAIN_MS = 9000;
/** Beyond this the numbers get coarse, and nobody walks there: the world is laid out anew around the new place. */
const NEW_FRAME_M = 15000;
/** While nothing but the dragons moves, this many pictures a second are enough. */
const CALM_FPS = 15;
/** While a dragon walks in sight. */
const WALK_FPS = 30;
const GLIDE_MS = 600;

const ratioUpTo = (most) => Math.min(window.devicePixelRatio || 1, most);

/**
 * container: the element the map fills. at: { lat, lon } where the child is. metres: the reach at the start.
 * on: { ready() – the game may ask; settled() – new parts are known; missing(is) – it does not load, or does again;
 *       tap(place, event) – a tap on the ground }
 */
export function createView(container, { at, metres, on }) {
    const canvas = document.createElement('canvas');
    canvas.className = 'map-solid';
    const hits = document.createElement('div');
    hits.className = 'map-hits';
    container.append(canvas, hits);
    const credit = creditLine(container, [HEIGHTS_BY]);

    const renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(ratioUpTo(2));
    // asking for the errors of a shader makes the page wait for the graphics card
    renderer.debug.checkShaderErrors = import.meta.env.DEV;
    const scene = new Scene(), camera = new PerspectiveCamera(VIEW.angle, 1, 4, FETCH_M * 5);
    const skins = createSkins();
    let dirty = true;
    const touch = () => { dirty = true; };
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const relief = createRelief(), landAt = (x, y) => relief.at(x, y);
    const world = createWorld(scene, { skins: skins.texture, sheet: plantSheet(touch), relief, still });
    const sky = new Mesh(new SphereGeometry(100, 24, 16), skyMaterial(skins.texture));
    sky.renderOrder = LAYER.sky;
    sky.frustumCulled = false;
    scene.add(sky);
    const figures = createFigures(scene, { hits, world, relief, onChange: touch });

    /** The light of the time of day; the map screen carries it (life.js). */
    const screen = container.closest('.map-screen');
    let daytime = null;
    function lightUp() {
        if (daytime === screen.dataset.daytime) return;
        daytime = screen.dataset.daytime;
        const { light, haze, sky: blue, lamps } = DAYLIGHT[daytime] ?? DAYLIGHT.day;
        shared.light.value.set(...light);
        shared.haze.value.set(...haze);
        shared.blue.value.set(...blue);
        shared.lamps.value = lamps;
    }

    let me = at, reach = metres;
    let frame, known, turnOfFrame = 0;
    let gotTile = false;
    /** Where the eye looks now and where it is going: the child. */
    const view = { x: 0, y: 0, distance: VIEW.distance, pitch: VIEW.pitch, bearing: 0 };
    let glide = null, turn = null;
    const pointers = createPointers(container, (dragon) => { turn = { from: view.bearing, to: view.bearing + sideways(view, dragon.x, dragon.y), start: performance.now() }; });
    /** Everything that stands: { place on earth, figure }. */
    const standing = new Set();

    const under = (lat, lon) => {
        const things = known.near(lat, lon);
        return things && thingsUnder(things, ...frame.toXY(lat, lon));
    };

    // ---- the child itself; the ring around it is drawn with the ground ----
    const disc = (radius, color, order) => {
        const mesh = new Mesh(new CircleGeometry(radius, 48), flatMaterial(color, 1));
        mesh.renderOrder = LAYER.figure + order;
        scene.add(mesh);
        return mesh;
    };
    const BLUE = [0.18, 0.49, 0.96];
    const pulse = disc(ME_M, BLUE, 2), rim = disc(ME_M * 0.85, [1, 1, 1], 3), dot = disc(ME_M * 0.62, BLUE, 4);

    // ---- the land: a worker fetches and builds it, here it is only put up ----
    const land = new Worker(new URL('./solid/land-worker.js', import.meta.url), { type: 'module' });
    land.onmessage = ({ data }) => {
        // from before the world was laid out anew
        if (data.turn !== turnOfFrame) return;
        if (data.what === 'trouble') return console.warn(data.text);
        if (data.what === 'forget') return known.drop(data.tile);
        if (data.what !== 'things') return world.take(data);
        known.add(data.tile, data.things);
        if (!gotTile) {
            gotTile = true;
            clearTimeout(noMap);
            on.missing(false);
        }
        on.settled();
    };
    land.onerror = (event) => console.warn('land worker', event.message);
    const lookAround = () => land.postMessage({ at: { lat: me.lat, lon: me.lon } });

    function layOut() {
        world.clear();
        frame = createFrame(me);
        known = createKnown(frame, PIECE_ZOOM);
        land.postMessage({ turn: ++turnOfFrame, anchor: frame.anchor, at: frame.anchor });
        // everything keeps its place on earth and gets new numbers
        for (const one of standing) one.figure.move(...frame.toXY(one.place.lat, one.place.lon));
        figures.replant();
    }
    const noMap = setTimeout(() => { if (!gotTile) on.missing(true); }, PATIENCE_MS);
    // a piece that could not be fetched is asked for again when the network is back, and every now and then
    window.addEventListener('online', lookAround);
    setInterval(() => { if (!document.hidden) lookAround(); }, ASK_AGAIN_MS);

    // ---- fingers ----
    const zoomTo = (distance) => {
        view.distance = Math.min(VIEW.farthest, Math.max(VIEW.nearest, distance));
        touch();
    };
    container.addEventListener('wheel', (event) => {
        event.preventDefault();
        zoomTo(view.distance * 1.0015 ** event.deltaY);
    }, { passive: false });
    const fingers = new Map();
    let pinch = 0, downAt = null, moved = false;
    const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    container.addEventListener('pointerdown', (event) => {
        fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (fingers.size === 1) { downAt = { x: event.clientX, y: event.clientY }; moved = false; }
        else moved = true;
        if (fingers.size === 2) pinch = spread() * view.distance;
    });
    container.addEventListener('pointermove', (event) => {
        const finger = fingers.get(event.pointerId);
        if (!finger) return;
        finger.x = event.clientX;
        finger.y = event.clientY;
        if (downAt && Math.hypot(finger.x - downAt.x, finger.y - downAt.y) >= ORBIT_START_PX) moved = true;
        if (fingers.size === 2) zoomTo(pinch / Math.max(20, spread()));
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) container.addEventListener(type, (event) => fingers.delete(event.pointerId));
    canvas.addEventListener('click', (event) => {
        if (moved) return;
        const box = canvas.getBoundingClientRect();
        const to = new Vector3(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2, 0.5).unproject(camera).sub(camera.position);
        const spot = hitLand(landAt, camera.position.toArray(), to.toArray(), HAZE.to + view.distance);
        if (spot) on.tap(frame.toPlace(...spot), event);
    });

    // ---- pictures ----
    let width = 0, height = 0, drawnAt = 0;
    const measure = () => {
        width = container.clientWidth;
        height = container.clientHeight;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        touch();
    };
    new ResizeObserver(measure).observe(container);
    // the graphics card gets all shaders beforehand and works on them by itself: the first picture does not wait for it
    const samples = new Scene();
    for (const material of [...world.materials(), sky.material, figureMaterial(null), dot.material]) samples.add(new Mesh(new PlaneGeometry(), material));
    const prepared = renderer.compileAsync(samples, camera).catch((error) => console.warn(error));

    function draw(now) {
        requestAnimationFrame(draw);
        if (document.hidden || !width || topScreen()) return;
        // one painting and a few houses at a time
        if (skins.step() | world.build(now)) dirty = true;
        if (glide) {
            const done = Math.min(1, (now - glide.start) / GLIDE_MS), soft = done * done * (3 - 2 * done);
            view.x = glide.from[0] + (glide.to[0] - glide.from[0]) * soft;
            view.y = glide.from[1] + (glide.to[1] - glide.from[1]) * soft;
            if (done === 1) glide = null;
            dirty = true;
        }
        if (turn) {
            const done = Math.min(1, (now - turn.start) / GLIDE_MS);
            view.bearing = turnTowards(turn.from, turn.to, done * done * (3 - 2 * done));
            if (done === 1) turn = null;
            dirty = true;
        }
        if (!dirty && (still || now - drawnAt < 1000 / (figures.walking() ? WALK_FPS : CALM_FPS))) return;
        dirty = false;
        drawnAt = now;
        const seconds = still ? 0 : now / 1000;
        lightUp();
        const { at: eye, up, right } = eyeOf(view), floor = relief.at(view.x, view.y);
        camera.position.set(eye[0], eye[1], overLand(view, landAt));
        camera.up.set(...up);
        camera.lookAt(view.x, view.y, floor);
        world.around(view.x, view.y, camera.position);
        shared.reach.value.set(view.x, view.y, reach);
        camera.updateMatrixWorld();
        shared.time.value = seconds % 3600;
        // from farther up one sees farther
        const higher = Math.max(0, view.distance - VIEW.distance);
        shared.hazeAt.value.set(HAZE.from + higher, HAZE.to + higher);
        shared.right.value.set(...right);
        shared.lift.value = Math.min(1.5, 1 / Math.sin((Math.max(30, view.pitch) * Math.PI) / 180));
        for (const mesh of [pulse, rim, dot]) mesh.position.set(view.x, view.y, floor);
        const beat = still ? 0.5 : (seconds % 2) / 2;
        pulse.scale.setScalar(1 + beat * 1.2);
        pulse.material.uniforms.color.value.w = 0.35 * (1 - beat);
        figures.update(seconds, camera, width, height, (away) => pixelsPerMetre(away, VIEW.angle, height));
        pointers.update(view, figures.dragons());
        renderer.render(scene, camera);
    }

    credit(me);
    layOut();
    measure();
    prepared.then(() => requestAnimationFrame(draw));
    // the game may ask at once; it learns more with every piece that arrives (on.settled)
    queueMicrotask(on.ready);

    return {
        pad: container,
        under,
        around(lat, lon, gap) {
            const [x, y] = frame.toXY(lat, lon), from = (points) => points.map(([px, py]) => [px - x, py - y]);
            const parts = (layer, kind) => thingsNear(known.of(layer), x, y, gap).filter((one) => one.kind === kind);
            const areas = (layer) => parts(layer, 'area').flatMap((one) => one.parts.map((rings) => rings.map(from)));
            return { ways: parts('transportation', 'line').filter((one) => WALKABLE_WAYS.has(one.class)).flatMap((one) => one.parts.map(from)), houses: areas('building'), water: areas('water') };
        },
        pois() {
            if (!known.has(me.lat, me.lon)) return null;
            return known.things().filter((one) => one.layer === 'poi').flatMap((one) => one.parts.map(([x, y]) => ({ ...frame.toPlace(x, y), class: one.class, subclass: one.props.subclass, rank: one.props.rank })));
        },
        stand(element, place, look) {
            const one = { place, figure: figures.add(element, ...frame.toXY(place.lat, place.lon), look) };
            standing.add(one);
            return {
                set: one.figure.set,
                animate: one.figure.animate,
                roam: one.figure.roam,
                /** Where it is now: a dragon strolls about. */
                place: () => frame.toPlace(...one.figure.place()),
                move(to) { one.place = to; one.figure.move(...frame.toXY(to.lat, to.lon)); },
                remove() { standing.delete(one); one.figure.remove(); }
            };
        },
        center(place) {
            const jump = distanceMeters(me, place);
            me = place;
            credit(me);
            if (distanceMeters(frame.anchor, me) > NEW_FRAME_M) {
                view.x = view.y = 0;
                glide = null;
                layOut();
                return;
            }
            const to = frame.toXY(me.lat, me.lon);
            if (jump > 0) glide = { from: [view.x, view.y], to, start: performance.now() };
            lookAround();
        },
        reach(next) {
            if (next === reach) return;
            reach = next;
            touch();
        },
        turn(dx, dy) {
            turn = null;
            Object.assign(view, orbit(view, dx, dy, VIEW.flattest));
            touch();
        },
        ease(level) {
            world.thin(level === 1 ? 0.6 : 0.3);
            if (level > 1) figures.rest();
            renderer.setPixelRatio(ratioUpTo(level === 1 ? 1.5 : 1));
            measure();
        },
        /** For measuring: what the last picture cost. */
        cost: () => ({ ...renderer.info.render, ...renderer.info.memory })
    };
}
