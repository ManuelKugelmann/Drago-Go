// The map as one real 3D scene (three.js): ground, houses, trees and dragons stand in the same world and hide each
// other. The game speaks to it only through what createView returns (blank.js offers the same where nothing can be drawn):
//   pad                    the element where fingers and the mouse turn the view
//   under(lat, lon)        what lies there, topmost first: [{ layer, class }]; null while that part is not known yet
//   around(lat, lon, metres) what lies around a place: { ways: lines a child can walk, houses, water: polygons }, points in metres from it
//   rise(lat, lon)         so many metres the place lies above the land around it; 0 while that is not known
//   pois()                 points of interest around: [{ lat, lon, class, subclass, rank }]; null while still loading
//   stand(element, place, look) puts a thing on the map -> { set({ near, resting }), remove() }, and for a dragon
//                          animate(strip, 'idle' | 'walking'), roam(spots, seed) (stroll.js), settled(), come(spot, seed, nth, then, how) (curious.js), drop(kind): this strip is not needed any more, hush(): only the still picture is left, place(): where it is now
//                          look: { kind: 'dragon', dragon, canvas }, { kind: 'bait', canvas, from, then }, { kind: 'find' or 'work', … } or { kind: 'bush' | 'lure' }; element: the button that follows it
//   center(place, walks)   the child is here now; the view travels along, and turns to its way if it walks
//   lookTo(place)          the view turns to something that is to be seen there
//   reach(metres)          the circle around the child
//   turn(dx, dy)           a finger went this far: the view turns around the child and tilts
//   ease(step)             show as much as this step of detail says (map/quality.js)
import { Mesh, PerspectiveCamera, Scene, SphereGeometry, Vector3, WebGLRenderer } from 'three';
import { topScreenLately } from '../../back.js';
import { SHORTEST } from '../../games/pace.js';
import { createLoop } from '../../loop.js';
import { watchCompass } from '../compass.js';
import { FAIR, turning } from '../weather.js';
import { seasonIn } from '../../season.js';
import { distanceMeters } from '../geo.js';
import { homeOf, landOf } from '../lands.js';
import { showRealm } from './solid/realm-ground.js';
import { between, createLook, ease } from '../look.js';
import { ORBIT_START_PX, orbit } from '../orbit.js';
import { createRest, follow } from '../steady.js';
import { WALKABLE_WAYS } from '../publicLand.js';
import { createFrame } from '../tiles/frame.js';
import { createKnown } from '../tiles/known.js';
import { unpack } from '../tiles/pack.js';
import { thingsUnder } from '../tiles/ask.js';
import { lightOf } from '../three/daylight.js';
import { glowOf } from '../three/lanterns.js';
import { sunnyFrom } from '../three/foliage.js';
import { LIGHT, aimLight } from '../three/light.js';
import { lightAt } from '../three/sun.js';
import { eyeOf, firstLook, isFromAbove, overLand, pixelsPerMetre, sideways, turnTowards } from '../three/eye.js';
import { drawnOneByOne } from '../../dragons/form/one-by-one.js';
import { createCampThings } from './solid/camp.js';
import { createClouds } from './solid/clouds.js';
import { createFigures } from './solid/figures.js';
import { shareTouches } from './solid/touches.js';
import { createFliers } from './solid/fliers.js';
import { HEIGHTS_BY, creditLine } from './credit.js';
import { createMarker } from './solid/marker.js';
import { shared, skyMaterial } from './solid/materials.js';
import { detail } from '../../fidelity.js';
import { STEPS } from '../quality.js';
import { createOpening } from './solid/opening.js';
import { plantSheet } from './solid/pictures.js';
import { PIECE_ZOOM } from '../three/land.js';
import { createRelief, hitLand } from '../three/relief.js';
import { shadowWay } from '../three/shadows.js';
import { BUILT, COMING_UP_M, VIEW, lessNear, sizesOn } from '../three/scale.js';
import { SEE_THROUGH, isHidden } from '../three/sight.js';
import { needed, prepare } from './solid/shaders.js';
import { createSkins } from './solid/skins.js';
import { LAYER, createWorld } from './solid/world.js';

/** So far one sees: a little farther than the country reaches (three/country.js); the mountains and the sky lie behind everything. */
const SEEN_M = 20_000;
const NEARLY = 1.15; // what is so little beside the picture counts as in sight, too: of half its width and height
const SHINS_M = 3; // a wall may hide so much of a dragon, metres from the ground, and it still stands there whole
const PATIENCE_MS = 12000;
const ASK_AGAIN_MS = 9000, KEEP_AFTER_MS = 3000;
/** Beyond the first the numbers get coarse, and nobody walks there: the world is laid out anew around the new place. After a jump as far as the second one, through a gate, too. */
const NEW_FRAME_M = 15000, ELSEWHERE_M = 1500;
/** While nothing but the dragons, the butterflies and the water moves, a picture every so many ms is enough. */
const CALM_MS = 60;
/** While a dragon walks in sight. */
const WALK_MS = 30;
/** A picture this much sooner than it is due is shown all the same: a screen has its own beat. */
const SOONER_MS = 5;
/** So long after the last movement every picture of the screen is still asked for: the finger may go on. */
const AWAKE_MS = 200;
/** The view turns to a dragon in this time. */
const TURN_MS = 600;
/** The dragons do not come all at once: so long after the first one the view looks for the nearest. */
const GREET_MS = 1500;
/** The child glides after its place so many seconds behind it: from one fix of the location to the next that is one even walk. So near and so slow it is there. */
const LAG_S = 0.9, THERE_M = 0.03;
/** So far the phone, or the way, turns away from where the view looks before the view goes along, degrees. */
const HOLDS = { bearing: 5, pitch: 4 };
/** So near the pin a finger holds it, px. */
const PIN_PX = 26;
/** Farther than this at once nobody walked. */
const JUMP_M = 400;

/** The land is shown when nothing new was put up for so long; or so long after the ground was there: then the houses and trees are seen growing. */
const QUIET_MS = 200, GROWS_MS = 350;

const ratioUpTo = (most) => Math.min(window.devicePixelRatio || 1, most);

/**
 * container: the element the map fills. at: { lat, lon } where the child is. metres: the reach at the start.
 * on: { ready() – the game may ask; renewed() – the strips of the dragons are gone and may be made anew; settled() – new parts are known; shown() – the land can be seen, once, and again when it was laid out anew somewhere else; above() – from now on dragons are seen from the top; missing(is) – it does not load, or does again; moved(ms) – so long after the one before came another picture because something moves;
 *       tap(place, event) – a tap on the ground; pull(place) – the pin is pulled there -> where it can be, or null; pulled(place) – and let go }
 */
export function createView(container, { at, metres, on }) {
    const canvas = document.createElement('canvas');
    canvas.className = 'map-solid';
    const hits = document.createElement('div');
    hits.className = 'map-hits';
    container.append(canvas, hits);
    const credit = creditLine(container, [HEIGHTS_BY]);

    aimLight(lightAt(Date.now(), at.lat, at.lon));
    shared.sunAt.value.set(...LIGHT);
    shared.falls.value.set(...shadowWay());
    const renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'low-power' });
    // asking for the errors of a shader makes the page wait for the graphics card
    renderer.debug.checkShaderErrors = import.meta.env.DEV;
    const scene = new Scene(), camera = new PerspectiveCamera(VIEW.angle, 1, 4, SEEN_M);
    const skins = createSkins(STEPS[detail('map')].surfaces);
    let dirty = true;
    let drawing = null, stirred = 0, held = 0, walkGap = 0; // stirred: when something moved last, held: when a finger did it; walkGap: ms from picture to picture while the child walks, by step of detail
    const touch = () => { dirty = true; drawing?.wake(); };
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const relief = createRelief(), landAt = (x, y) => relief.at(x, y);
    const plants = plantSheet(touch, seasonIn(landOf(at))[3] === 1), world = createWorld(scene, { skins: skins.texture, sheet: plants.texture, relief, still });
    const sky = new Mesh(new SphereGeometry(100, 24, 16), skyMaterial(skins.texture));
    sky.renderOrder = LAYER.sky;
    sky.frustumCulled = false;
    scene.add(sky);
    const clouds = createClouds(scene, { order: LAYER.sky + 0.2, heaped: sky.material.uniforms.heaped, onChange: touch });
    const figures = createFigures(scene, { hits, world, relief, still, onChange: touch, ready: async (object) => { await renderer.compileAsync(object, camera, scene); await drawnOneByOne(renderer, object, touch); } });
    shareTouches(hits, figures.inReach);

    // Android takes the graphics away from a page that was out of sight for long: what the page did not keep is made anew
    canvas.addEventListener('webglcontextrestored', () => { skins.renew(); plants.renew(); figures.renew(); on.renewed(); touch(); });

    /** The light of the time of day, the map screen carries it (life.js), in the weather there is; that turns slowly to the one it shall be. */
    const screen = container.closest('.map-screen');
    let dark = null, daytime = null, weather = FAIR, coming = FAIR, lit = null;
    function lightUp() {
        if (dark === screen.dataset.dark && lit === weather) return;
        ({ dark, daytime } = screen.dataset);
        lit = weather;
        const { light, faded, haze, mist, sky: blue, glow, lamps, weather: told } = lightOf(Number(dark ?? 0), weather, realm.vault);
        shared.light.value.set(...light);
        shared.faded.value = faded;
        shared.haze.value.set(...haze);
        shared.mist.value.set(...mist);
        shared.blue.value.set(...blue);
        shared.glow.value.set(...glow);
        shared.lamps.value = lamps;
        shared.weather.value.set(...told);
        world.shine(glowOf(lamps, weather));
    }

    let me = at, reach = metres;
    const inIce = (place) => homeOf(place)?.lives === 'ice';
    let icy = inIce(at); // among the ice dragons of the hollow world no butterflies fly
    let frame, known, turnOfFrame = 0, realm = landOf(at); // realm: the land outside or the hollow world (lands.js)
    let gotTile = false;
    /** Where the eye looks now and where it is going: the child. */
    const view = { x: 0, y: 0, distance: VIEW.distance, pitch: VIEW.pitch, bearing: 0 }; // the pitch: layOut()
    let camp = null;
    let above = false;
    let glide = null, turn = null, before = 0; // glide: { to, vx, vy }
    const turns = createRest(ease, HOLDS.bearing), tilts = createRest(ease, HOLDS.pitch);
    /** When the first dragons were there; Infinity: nobody has to be shown to the child any more. */
    let greeting = null;
    const look = createLook(VIEW.flattest), byFinger = () => { greeting = Infinity; held = performance.now(); look.finger(performance.now() / 1000); };
    watchCompass(look.phone);
    const turnTo = (dragon) => { byFinger(); turn = { from: view.bearing, to: view.bearing + sideways(view, dragon.x, dragon.y), start: performance.now() }; };
    /** The map opens, and no dragon is in sight: once the view turns to the nearest one by itself, unless it follows the child's way or the phone. */
    function greet(now) {
        const dragons = greeting === Infinity ? [] : figures.dragons();
        if (greeting === Infinity || !dragons.length) return;
        greeting ??= still ? now : now + GREET_MS;
        if (now < greeting) return;
        const first = look.wants(now / 1000).bearing === null && firstLook(view, dragons.map((dragon) => ({ ...dragon, free: isFree(dragon.x, dragon.y) })));
        greeting = Infinity;
        if (first && still) { view.bearing += sideways(view, first.x, first.y); touch(); }
        else if (first) turnTo(first);
    }
    /** Everything that stands: { place on earth, figure }. */
    const standing = new Set();

    const under = (lat, lon) => {
        const things = known.near(lat, lon);
        return things && thingsUnder(things, ...frame.toXY(lat, lon));
    };

    // where less movement is wanted nobody flutters about
    const fliers = still ? null : createFliers(scene);
    // the child itself; how far it reaches is drawn with the ground
    const marker = createMarker(scene, touch);

    const housesBetween = (a, b) => known.between('building', a, b), opening = createOpening({ housesBetween, landAt, still });
    /** Whether no house stands before that place: seen from where the eye is now, or, if the place is not in sight, from where it will be once the view has turned there (greet). */
    const isFree = (x, y) => {
        const turned = inSight(x, y) ? view : { ...view, bearing: view.bearing + sideways(view, x, y) }, { at: [ex, ey] } = eyeOf(turned);
        return !isHidden(housesBetween([x, y], [ex, ey]), [x, y, landAt(x, y) + SHINS_M], [ex, ey, overLand(turned, landAt)], landAt);
    };
    const inSight = (x, y) => { const foot = new Vector3(x, y, landAt(x, y) + world.deck(x, y)).project(camera); return foot.z < 1 && Math.abs(foot.x) < NEARLY && Math.abs(foot.y) < NEARLY; };

    // ---- the land: a worker fetches and builds it, here it is only put up ----
    const land = new Worker(new URL('./solid/land-worker.js', import.meta.url), { type: 'module' });
    land.onmessage = ({ data }) => {
        // from before the world was laid out anew
        if (data.turn !== turnOfFrame) return;
        if (data.what === 'trouble') return console.warn(data.text);
        if (data.what === 'forget') return known.drop(data.tile);
        if (data.what !== 'things') return world.take(data);
        known.add(data.tile, unpack(data.packed));
        if (!gotTile) {
            gotTile = true;
            clearTimeout(noMap);
            on.missing(false);
        }
        on.settled();
    };
    land.onerror = (event) => console.warn('land worker', event.message);
    // On the very first visit the service worker comes when the map has long been fetched, and this place would be missing offline.
    // It takes over the land's worker a moment after the page.
    land.postMessage({ files: new URL(import.meta.env.BASE_URL, document.baseURI).href, light: [...LIGHT] });
    const keeper = navigator.serviceWorker;
    if (keeper && !keeper.controller) keeper.addEventListener('controllerchange', () => setTimeout(() => land.postMessage({ keep: true }), KEEP_AFTER_MS), { once: true });
    const lookAround = () => land.postMessage({ at: { lat: me.lat, lon: me.lon } });

    let grew = 0, stood = 0, told = false; // when something new was put up last, since when the ground is there, and whether on.shown was told of this land
    function layOut() {
        const was = realm;
        realm = landOf(me);
        if (realm !== was || !frame) view.pitch = realm.vault ? VIEW.vaulted : VIEW.pitch;
        told = false;
        stood = 0;
        lit = null; // each has its own light
        clouds.show(!realm.vault);
        if (realm.vault) showRealm(shared, touch);
        const season = seasonIn(realm);
        shared.season.value.set(...season);
        plants.undress(season[3] === 1);
        world.clear(realm);
        frame = createFrame(me);
        known = createKnown(frame, PIECE_ZOOM);
        shared.vault.value.set(...(realm.vault ? [...frame.toXY(realm.vault.lat, realm.vault.lon), realm.vault.reach, 1] : [0, 0, 0, 0]));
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
        held = performance.now();
        touch();
    };
    container.addEventListener('wheel', (event) => {
        event.preventDefault();
        zoomTo(view.distance * 1.0015 ** event.deltaY);
    }, { passive: false });
    /** The pin is pulled to where the child really is: { finger, from: the foot of the pin seen from the finger, at: where it is now }. pinned: it was let go there, and the view comes after it. */
    let pull = null, pinned = null;
    const landUnder = (x, y) => {
        const box = canvas.getBoundingClientRect(), to = new Vector3(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2, 0.5).unproject(camera).sub(camera.position);
        return hitLand(landAt, camera.position.toArray(), to.toArray(), BUILT.to + view.distance);
    };
    /** Where a point of the ground is on the page, px, and how far from the eye, metres. */
    function onPage(x, y) {
        const box = canvas.getBoundingClientRect(), foot = new Vector3(x, y, landAt(x, y) + world.deck(x, y)), away = camera.position.distanceTo(foot);
        foot.project(camera);
        return { x: box.left + ((foot.x + 1) / 2) * box.width, y: box.top + ((1 - foot.y) / 2) * box.height, away };
    }
    /** Where the foot of the pin is on the page, and how high the pin is, px. */
    function pinOnPage() {
        const { x, y, away } = onPage(view.x, view.y);
        return { x, y, high: marker.height * lessNear(view.distance, sizesOn(width, height).less) * pixelsPerMetre(away, VIEW.angle, height) };
    }
    container.addEventListener('pointerdown', (event) => {
        if (pull || event.target !== canvas || !event.isPrimary || !gotTile) return;
        const pin = pinOnPage(), wide = Math.max(PIN_PX, pin.high * 0.4);
        if (Math.abs(event.clientX - pin.x) > wide || event.clientY > pin.y + PIN_PX / 2 || event.clientY < pin.y - pin.high - PIN_PX / 3) return;
        pull = { finger: event.pointerId, from: [pin.x - event.clientX, pin.y - event.clientY], start: [event.clientX, event.clientY], at: null };
    });
    container.addEventListener('pointermove', (event) => {
        if (pull?.finger !== event.pointerId) return;
        event.stopImmediatePropagation(); // the view does not turn meanwhile
        if (!pull.at && Math.hypot(event.clientX - pull.start[0], event.clientY - pull.start[1]) < ORBIT_START_PX) return;
        if (!pull.at) container.setPointerCapture(event.pointerId);
        const spot = landUnder(event.clientX + pull.from[0], event.clientY + pull.from[1]), place = spot && on.pull(frame.toPlace(...spot));
        if (place) pull.at = frame.toXY(place.lat, place.lon);
        moved = true;
        byFinger();
        touch();
    });
    for (const type of ['pointerup', 'pointercancel']) container.addEventListener(type, (event) => {
        if (pull?.finger !== event.pointerId) return;
        const { at } = pull;
        pull = null;
        if (!at || type === 'pointercancel') return touch();
        pinned = at;
        on.pulled(frame.toPlace(...at));
    });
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
        const spot = landUnder(event.clientX, event.clientY);
        if (spot) on.tap(frame.toPlace(...spot), event);
    });

    // ---- pictures ----
    let width = 0, height = 0, drawnAt = 0, mayOpen = false;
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
    const [bare, shaped] = needed({ world, sky: sky.material, marker, fliers });
    const prepared = Promise.all([prepare(renderer, camera, bare), prepare(renderer, camera, shaped, { normals: true })])
        .then(() => new Promise((go) => { renderer.initTexture(skins.texture); setTimeout(go); })) // 23 MB, or 6: not in one go with the first picture
        .catch((error) => console.warn(error));

    let moving = false; // the picture before was painted because something moved
    drawing = createLoop((now, anew) => {
        if (anew) moving = false;
        // one painting and a few houses at a time
        const gap = now - before, building = skins.step() | world.build(now), least = glide && now - held > AWAKE_MS ? Math.max(SHORTEST, walkGap - SOONER_MS) : SHORTEST;
        if (building) { dirty = true; grew = now; }
        if (!told && drawnAt && world.stands()) {
            stood ||= now;
            told = now - grew > QUIET_MS || now - stood > GROWS_MS;
            if (told) on.shown();
        }
        if (!anew && gap < least) return 0; // no rest: a sleeper wakes now sooner, now later, and one sees that in a view that moves
        if (glide) {
            const next = follow({ x: view.x, y: view.y, vx: glide.vx, vy: glide.vy }, glide.to, LAG_S, Math.min(0.2, gap / 1000)), left = Math.hypot(glide.to[0] - next.x, glide.to[1] - next.y), there = left < THERE_M && Math.hypot(next.vx, next.vy) < THERE_M;
            [view.x, view.y] = there ? glide.to : [next.x, next.y];
            glide = there ? null : { ...glide, vx: next.vx, vy: next.vy };
            dirty = true;
        }
        if (turn) {
            const done = Math.min(1, (now - turn.start) / TURN_MS);
            view.bearing = turnTowards(turn.from, turn.to, done * done * (3 - 2 * done));
            if (done === 1) turn = null;
            dirty = true;
        } else {
            const { bearing, pitch } = look.wants(now / 1000), seconds = Math.min(0.2, (now - before) / 1000);
            const round = bearing === null ? 0 : turns(between(view.bearing, bearing), seconds), tilt = pitch === null ? 0 : tilts(pitch - view.pitch, seconds);
            view.bearing += round;
            view.pitch += tilt;
            if (round || tilt) dirty = true;
        }
        before = now;
        const moves = dirty && !building;
        if (moves && moving) on.moved(gap);
        moving = moves;
        const calm = figures.walking() ? WALK_MS : CALM_MS;
        if (dirty) stirred = now;
        const rest = now - stirred < AWAKE_MS ? 0 : calm;
        if (!dirty && still) return rest;
        if (!dirty && now - drawnAt < calm) return 0;
        dirty = false;
        drawnAt = now;
        const seconds = still ? 0 : now / 1000;
        if (weather !== coming) { weather = still ? coming : turning(weather, coming, 0.06); dirty = true; }
        lightUp();
        const { at: eye, up, right } = eyeOf(view), deck = world.deck(view.x, view.y), floor = relief.at(view.x, view.y) + deck;
        camera.position.set(eye[0], eye[1], overLand(view, landAt));
        camera.up.set(...up);
        camera.lookAt(view.x, view.y, floor);
        const open = SEE_THROUGH && mayOpen ? opening(now, [view.x, view.y, floor + 1], camera.position.toArray()) : 0;
        if (open !== shared.opened.value) { shared.opened.value = open; dirty = true; }
        shared.reach.value.set(view.x, view.y, reach);
        camera.updateMatrixWorld();
        world.around(view.x, view.y, camera, open > 0);
        shared.child.value.set(view.x, view.y, floor + 5).applyMatrix4(camera.matrixWorldInverse);
        shared.time.value = seconds % 3600;
        // from farther up one sees farther
        const higher = Math.max(0, view.distance - VIEW.distance), details = Math.min(1.3, Math.max(0.75, VIEW.distance / view.distance));
        shared.comingUp.value.set(COMING_UP_M[0] * details, COMING_UP_M[1] * details);
        shared.ends.value.set(BUILT.from + higher, BUILT.to + higher);
        shared.right.value.set(...right);
        shared.sunny.value.set(...sunnyFrom(LIGHT, right, up));
        if (isFromAbove(view.pitch, above) !== above) {
            above = !above;
            if (above) on.above();
        }
        const share = lessNear(view.distance, sizesOn(width, height).less);
        if (!glide) pinned = null;
        const [px, py] = pull?.at ?? pinned ?? [view.x, view.y], under = world.deck(px, py), foot = relief.at(px, py) + under;
        marker.update(px, py, foot, under, camera.position.distanceTo({ x: px, y: py, z: foot }), share, still ? null : seconds, Boolean(glide || pull?.at));
        figures.update(seconds, camera, above, { width, height, ratio: renderer.getPixelRatio() }, (away) => pixelsPerMetre(away, VIEW.angle, height), share);
        fliers?.update({ seconds, x: view.x, y: view.y, floor, daytime, weather, icy, high: canvas.height });
        greet(now);
        renderer.render(scene, camera);
        camp?.draw(renderer, now);
        return dirty ? 0 : rest;
    }, () => document.hidden || !width || topScreenLately());

    function showStep({ ratio, bodies, fine, plants, relief: worked, strolls, walk, life }) {
        walkGap = 1000 / walk;
        shared.bodies.value = bodies;
        shared.fine.value = fine;
        shared.worked.value = worked ? 1 : 0;
        world.thin(plants, life && !still);
        fliers?.show(life);
        if (!strolls) figures.rest();
        renderer.setPixelRatio(ratioUpTo(ratio));
        measure();
    }

    showStep(STEPS[0]);
    credit.at(me);
    layOut();
    look.at(0, 0, true);
    prepared.then(() => {
        drawing.start();
        // what is seldom needed comes after the first picture
        return SEE_THROUGH ? prepare(renderer, camera, [world.later]) : null;
    }).then(() => { mayOpen = true; }).catch((error) => console.warn(error));
    // the game may ask at once; it learns more with every piece that arrives (on.settled)
    queueMicrotask(on.ready);

    return {
        pad: container,
        under,
        around(lat, lon, gap) {
            const [x, y] = frame.toXY(lat, lon), from = (points) => points.map(([px, py]) => [px - x, py - y]);
            const parts = (layer, kind) => known.around(layer, x, y, gap).filter((one) => one.kind === kind);
            const areas = (layer) => parts(layer, 'area').flatMap((one) => one.parts.map((rings) => rings.map(from)));
            return { ways: parts('transportation', 'line').filter((one) => WALKABLE_WAYS.has(one.class)).flatMap((one) => one.parts.map(from)), houses: areas('building'), water: areas('water') };
        },
        rise: (lat, lon) => relief.rise(...frame.toXY(lat, lon)),
        /** The place on earth that is seen at this point of the page, or null for the sky. */
        placeAt(x, y) { const spot = landUnder(x, y); return spot && frame.toPlace(...spot); },
        pois() {
            if (!known.has(me.lat, me.lon)) return null;
            return known.things().filter((one) => one.layer === 'poi').flatMap((one) => one.parts.map(([x, y]) => ({ ...frame.toPlace(x, y), class: one.class, subclass: one.props.subclass, rank: one.props.rank })));
        },
        stand(element, place, look) {
            const one = { place, figure: figures.add(element, ...frame.toXY(place.lat, place.lon), look) };
            standing.add(one);
            // when it stops or sets off where it is now, that is its place from then on
            const settles = () => { one.place = frame.toPlace(...one.figure.place()); };
            return {
                set: one.figure.set,
                animate: one.figure.animate,
                embody: one.figure.embody,
                roam(spots, seed) { settles(); one.figure.roam(spots, seed); },
                settled: one.figure.settled,
                come(spot, seed, nth, then, how) {
                    settles();
                    one.figure.come(spot, seed, nth, () => { settles(); then(); }, how);
                },
                drop: one.figure.drop,
                hush() { settles(); one.figure.hush(); },
                /** Where it is now: a dragon strolls about. */
                place: () => frame.toPlace(...one.figure.place()),
                remove() { standing.delete(one); one.figure.remove(); }
            };
        },
        center(place, walks = true) {
            const jump = distanceMeters(me, place);
            me = place;
            icy = inIce(me);
            credit.at(me);
            if (distanceMeters(frame.anchor, me) > NEW_FRAME_M || (!walks && jump > ELSEWHERE_M)) {
                view.x = view.y = 0;
                glide = null;
                look.at(0, 0, true);
                layOut();
                return;
            }
            const to = frame.toXY(me.lat, me.lon);
            look.at(...to, !walks || jump > JUMP_M);
            if (jump > 0) glide = { vx: 0, vy: 0, ...glide, to };
            lookAround();
        },
        lookTo({ lat, lon }) { greeting = Infinity; look.toward(...frame.toXY(lat, lon)); touch(); },
        /** The things of the page stand on the ground right before the child. bar: the row of their buttons. */
        camp(bar) { camp = createCampThings({ container, bar, onChange: touch }); },
        /** next: how the weather looks (map/weather.js); real: the credit line names who measured it. */
        weather(next, real) {
            credit.weather(real);
            if (next === coming) return;
            coming = next;
            touch();
        },
        reach(next) {
            if (next === reach) return;
            reach = next;
            touch();
        },
        turn(dx, dy) {
            byFinger();
            turn = null;
            Object.assign(view, orbit(view, dx, dy, VIEW.flattest));
            touch();
        },
        /** The eye is so high that dragons are seen from the top. */
        above: () => above,
        /** Whether that place on the ground is in sight just now, or nearly. */
        sees: ({ lat, lon }) => inSight(...frame.toXY(lat, lon)),
        /** Whether who stands there is seen from head to foot. */
        free: ({ lat, lon }) => isFree(...frame.toXY(lat, lon)),
        ease: showStep,
        /** For measuring: what the last picture cost. */
        cost: () => ({ ...renderer.info.render, ...renderer.info.memory })
    };
}
