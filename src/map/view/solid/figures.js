// The things of the game in the scene: dragons, berry bushes, signposts, portals. Each stands on its real place among the
// trees and houses. A see-through button of the page follows it, so it can be tapped and read out like any button.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, Vector3 } from 'three';
import { soonestStill, stillPainted } from '../../../dragons/canvas.js';
import { brightOf, FRESH } from '../../../dragons/form/bright.js';
import { eyeFrom, SOLES } from '../../../dragons/form/eye.js';
import { COMPACT } from '../../../dragons/painted/canvas.js';
import { createBlobs } from './blobs.js';
import { createBodies } from './bodies.js';
import { figureMaterial, shared } from './materials.js';
import { doorMaterial } from './portal.js';
import { createSleepers } from './sleepers.js';
import { createThrown } from './thrown.js';
import { comesAt } from '../../curious.js';
import { TURNED, setsOff, strollAt, viewOf } from '../../stroll.js';
import { CELLS } from '../../three/sheet-cells.js';
import { VIEW, sizesOn } from '../../three/scale.js';
import { asPictured, sideOf } from '../../three/stance.js';
import { LAYER } from './world.js';

/** Buttons are at least this large. */
const TAP_PX = 48;
/** See-through ones are laid out this large and scaled, and follow their figures so often: with every picture the page spent more on their styles than on many a tree. */
const HIT_PX = 100, FOLLOW_SECONDS = 0.1;
/** What stands on the map stands this share above the lower edge of its picture (compact still and strip, dragons/canvas.js); with a dragon that is its near foot, which from so high up is seen lower than the middle of its feet. */
const FOOT = 1 - COMPACT.floor, footOf = (above) => FOOT + COMPACT.height * SOLES * eyeFrom(above).sinks;
/** From so high the picture of a dragon shows it, radians: as steeply as one looks at the map (lookOf in map.js). */
const shownFrom = () => ((90 - (shared.vault.value.w ? VIEW.vaulted : VIEW.pitch)) * Math.PI) / 180;
const HOP_SECONDS = 1.1;
/** A hatchling stands so tall beside one that is half grown; a grown one is taller than that by as much. */
const YOUNG = 0.85;
/** The strips a dragon can have: standing, flying, and walking in all its views. */
const STRIPS = ['idle', 'walking', 'flying', ...TURNED, 'back'];
/** To turn round takes this long. */
const TURN_SECONDS = 0.35;
/** Right before the eye a dragon would fill the screen: nearer than this it fades away, and from the second distance on it comes back. The child is never so near (VIEW.nearest). */
const GONE_M = 64, BACK_M = 70, FADE_SECONDS = 0.3;
/** Seen from above it lies this high over the ground, as a share of its height, and turns by so many radians a second. */
const LIES = 0.2, WHEELS = 2.5;
/** From so near a dragon with a body looks at the child; its middle is this high, a share of its height. */
const WATCHES_M = 90, MIDDLE = 0.36;

/** A portal is a small crystal in the grass until the child is near enough to go through: then it opens so wide, in so many seconds. crystal: how large that is, a share of the portal; its button is a little larger. */
const OPEN = { near: 1.06, seconds: 0.4, crystal: 0.36, button: 0.5 };

const upright = new PlaneGeometry(1, 1).translate(0, 0.5, 0);

/** once: the page does not keep the picture; the graphics card has it (renew() asks for it again if that forgets everything). */
function textureOf(canvas, once = false) {
    const texture = new CanvasTexture(canvas);
    if (once) texture.onUpdate = () => { texture.onUpdate = null; canvas.width = canvas.height = 0; };
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    return texture;
}

/** hits: the element the buttons live in. world: createWorld(). relief: createRelief(). still: nothing moves by itself, what changes is so at once. onChange(): something looks different now. ready: of createBodies(). */
export function createFigures(scene, { hits, world, relief, still, onChange, ready }) {
    const all = new Set(), blobs = createBlobs(scene), bodies = createBodies(scene, ready), sleepers = createSleepers(scene, still);
    let last = 0, followed = -1, calm = false;
    const spot = new Vector3(), size = sizesOn(window.innerWidth, window.innerHeight);

    /** Only what is new is written: the page looks at its styles again after every word. */
    function write(one, name, value) {
        one.written ??= {};
        if (one.written[name] !== value) one.element.style[name] = one.written[name] = value;
    }

    /** Bushes and signposts are drawn from the plant sheet, all in one go. */
    function replant() {
        world.plant('places', Float32Array.from([...all].filter((one) => !one.mesh).flatMap((one) => [one.x, one.y, size[one.kind], one.kind === 'lure' ? CELLS.signpost : one.resting ? CELLS.bush : CELLS.berries])));
        onChange();
    }

    /**
     * A dragon walks its round, turned to where it goes. With the child close by, or on a slow phone, it stops at the next spot; then it looks at the child.
     * On its way to the child (one.comes) it goes on until it is there; that is its new place then.
     */
    function walk(one, dt) {
        if (one.comes) {
            const { spot: to, nth, then, how } = one.comes, comes = comesAt(one.seed, nth, one.comes.clock += dt, to, how);
            // who cannot walk, on a slow phone, is there when nobody looks; for a berry it hops
            const way = how !== 'walks' || one.walking || one.body || !comes.goes && !comes.there ? comes : one.seen ? { x: 0, y: 0, goes: null, gone: 0 } : { ...comes, x: to[0], y: to[1], goes: null, there: true };
            one.x = one.home[0] + way.x;
            one.y = one.home[1] + way.y;
            one.stroll = way;
            if (way.there) { one.home = [one.x, one.y]; one.comes = null; then(); }
        } else if (one.spots) {
            let stroll = strollAt(one.seed, one.clock, one.spots);
            if (stroll.goes || !(one.near || calm)) stroll = strollAt(one.seed, one.clock += dt, one.spots);
            one.x = one.home[0] + stroll.x;
            one.y = one.home[1] + stroll.y;
            one.stroll = stroll;
        }
    }

    /** Which of its pictures is seen. above: the eye is high over it. Then one sees its back: that picture is laid flat on the ground, its head points to where it goes. */
    function show(one, seconds, dt, above) {
        const { film, side, picture, lies } = one.mesh.material.uniforms, { x: rx, y: ry } = shared.right.value, child = shared.reach.value;
        const goes = one.stroll?.goes, flies = goes && one.stroll.up > 0 && one.flying, view = goes && !flies ? viewOf(goes, [rx, ry], one.view) : 'side', wanted = above && one.back ? 'back' : one[view] ? view : 'side';
        // the pictures look to the right
        const sideways = goes ? goes[0] * rx + goes[1] * ry : one.near && one.kind === 'dragon' ? ((child.x - one.x) * rx + (child.y - one.y) * ry) / size.dragon : 0;
        if (Math.abs(sideways) > 0.25) one.facing = Math.sign(sideways);
        // it turns until only its edge is seen, and there one view takes over from the other
        const to = wanted !== one.view ? 0 : wanted === 'back' ? 1 : one.facing;
        side.value += Math.sign(to - side.value) * Math.min(Math.abs(to - side.value), (2 * dt) / TURN_SECONDS);
        if (still) [one.view, side.value] = [wanted, wanted === 'back' ? 1 : one.facing];
        else if (side.value === 0) one.view = wanted;
        const [hx, hy] = goes ?? (one.near ? [child.x - one.x, child.y - one.y] : [Math.cos(one.heads), Math.sin(one.heads)]), wheel = Math.atan2(hy, hx) - one.heads;
        one.heads += Math.max(-WHEELS * dt, Math.min(WHEELS * dt, Math.atan2(Math.sin(wheel), Math.cos(wheel))));
        lies.value.set(Math.cos(one.heads), Math.sin(one.heads), one.view === 'back' ? LIES : 0);
        const strip = one[one.view] ?? (flies || (goes && one.walking) || one.idle);
        if (!strip) return;
        if (picture.value !== strip.texture) {
            picture.value = strip.texture;
            film.value.y = strip.frames;
        }
        const round = strip !== one.idle && strip !== flies ? (one.stroll?.gone ?? 0) / (strip.stride * one.tall) : seconds / strip.seconds;
        film.value.x = Math.floor((round % 1) * strip.frames);
    }

    function forget(one) {
        all.delete(one);
        scene.remove(one.mesh);
        one.body?.drop();
        one.thrown?.drop();
        for (const texture of [one.still, ...STRIPS.map((kind) => one[kind]?.texture)]) texture?.dispose();
        one.mesh.material.dispose();
    }

    /** Back to the still picture: what moves is made anew when it is wanted. */
    function hush(one) {
        for (const kind of STRIPS) { one[kind]?.texture.dispose(); one[kind] = null; }
        one.view = 'side';
        const { picture, film, side } = one.mesh.material.uniforms;
        if (one.body) side.value = one.facing = sideOf(one.body.heading, shared.right.value.toArray());
        one.body?.drop();
        one.body = null;
        picture.value = one.still;
        film.value.set(0, 1);
        one.spots = one.stroll = one.comes = null;
        one.home = [one.x, one.y]; // it stays where it is
        onChange();
    }

    /** Its picture has changed. */
    function redrawn(one, look) {
        one.still.needsUpdate = true;
        one.mesh.material.uniforms.glows?.value.forEach((glow, i) => { const { x, y, r } = look.lights()[i] ?? { x: 0, y: 0, r: 0 }; glow.set(x, 1 - y, r); });
        onChange();
    }

    return {
        replant,
        /** The graphics card has forgotten everything. */
        renew() { for (const one of all) if (one.mesh && !one.door) hush(one); },
        /** A slow phone: nobody sets off any more. */
        rest() { calm = true; },
        /** Whether a dragon in sight is on its way. */
        walking: () => [...all].some((one) => one.seen && one.stroll?.goes),
        /**
         * element: the button. x, y: its place in the frame. look: { kind: 'dragon', dragon, canvas, asleep }, { kind: 'bait', canvas, from: { x, y } on the page if it is thrown there from the hand, then(): it lies there },
         * { kind: 'door', canvas: what is seen in the portal, ready: it is painted, turn: how it sways }, { kind: 'find' or 'work', canvas, ready, again(): draws it as it is now, lights(): what shines on a 'work' in the dark, { x, y, r } as shares of its picture } or { kind: 'bush' | 'lure' }. */
        add(element, x, y, look) {
            const one = { element, x, y, home: [x, y], kind: look.kind, near: false, resting: false, asleep: look.asleep, start: Math.random() * 3, facing: 1, view: 'side', heads: Math.random() * 6 };
            hits.append(element);
            // the figure stands in the scene; the button itself is only there for the finger
            element.classList.toggle('map-hit', look.kind !== 'dragon' || Boolean(look.canvas));
            if (look.canvas) {
                one.still = textureOf(look.canvas);
                one.then = look.then;
                if (look.kind === 'bait') one.thrown = createThrown(look.canvas, one.still, still ? null : look.from);
                one.door = look.kind === 'door';
                one.mesh = one.thrown?.mesh ?? new Mesh(upright, one.door ? doorMaterial(one.still) : figureMaterial(one.still, Boolean(look.lights)));
                one.mesh.renderOrder = LAYER.figure;
                one.mesh.frustumCulled = false;
                if (one.door) one.mesh.material.uniforms.turn.value = look.turn; else if (!one.thrown) one.mesh.material.uniforms.foot.value = look.dragon ? footOf(shownFrom()) : FOOT;
                one.mesh.material.uniforms.seen.value = still || one.thrown ? 1 : 0; // it comes softly
                if (look.dragon) one.mesh.material.uniforms.own.value.set(1 / FRESH, 1 / brightOf(look.dragon.species)); // on the map they are calmer than elsewhere, the near ones (bodies.js) and their pictures alike
                one.tall = size[one.kind] * (look.dragon ? (YOUNG + (1 - YOUNG) * 2 * Math.min(1, look.dragon.growth ?? 0)) / COMPACT.height : 1); // of its picture: the dragon in it is that much smaller
                scene.add(one.mesh);
                // the still gets its painting a moment after it was made
                (look.ready ?? stillPainted(look.canvas)).then(() => redrawn(one, look));
                if (!look.ready) soonestStill(look.canvas).then((first) => { if (first !== look.canvas) redrawn(one, look); });
            }
            all.add(one);
            if (!one.mesh) replant();
            return {
                /** state: what it looks like now; with another one a find, or what is built, is drawn anew. */
                set({ near = one.near, resting = one.resting, state = one.state }) {
                    const changed = resting !== one.resting;
                    if (one.state !== undefined && state !== one.state) look.again().then(() => redrawn(one, look));
                    one.state = state;
                    one.near = near;
                    one.resting = resting;
                    if (changed && !one.mesh) replant();
                },
                /** strip: { canvas, frames, seconds, stride, renewed } (dragons/canvas.js); its canvas is used up, and again when its pictures are renewed. kind: 'idle', 'walking' (seen from the side), 'flying', one of TURNED (stroll.js) or 'back' (for an eye high above). */
                animate(strip, kind = 'idle') {
                    const { canvas, frames, seconds } = strip, taken = () => ({ texture: textureOf(canvas, true), frames, seconds, stride: strip.stride });
                    one[kind]?.texture.dispose();
                    let own = one[kind] = taken();
                    strip.renewed(() => {
                        if (one[kind] !== own) return; // let go meanwhile
                        own.texture.dispose();
                        own = one[kind] = taken();
                        onChange();
                    });
                    onChange();
                },
                /** It gets a body if its kind has one (bodies.js) and needs no strips then. -> whether it has one */
                async embody() {
                    const body = one.body ?? await bodies.embody(look.dragon, shownFrom());
                    if (one.body || !all.has(one)) { if (body !== one.body) body?.drop(); return Boolean(one.body); }
                    if (body) body.heading = one.stroll?.goes ? one.heads : asPictured(one.facing, shared.right.value.toArray()); // or for a moment one would see it with two heads
                    one.body = body;
                    onChange();
                    return Boolean(body);
                },
                /** This strip is not needed any more. */
                drop(kind) {
                    one[kind]?.texture.dispose();
                    one[kind] = null;
                    if (one.view === kind) one.view = 'side';
                },
                /** It is far away and stands still: its strips are let go. */
                hush: () => hush(one),
                /** From now on it strolls between its place and these spots (stroll.js). */
                roam(spots, seed) {
                    one.home = [one.x, one.y];
                    one.spots = spots;
                    one.seed = seed;
                    one.clock = setsOff(seed);
                },
                /** Whether it stands somewhere and is not on its way. */
                settled: () => !one.comes && !one.stroll?.goes,
                /** From where it stands it goes to this spot (metres from there), and that is its place then (curious.js). nth: its how manieth step that is; then(): it has arrived; how: it 'walks', 'runs' or 'flies'. */
                come(spot, seed, nth, then, how = 'walks') {
                    one.home = [one.x, one.y];
                    one.spots = null;
                    one.seed = seed;
                    one.comes = { spot, nth, then, how, clock: 0 };
                },
                move(nx, ny) {
                    one.x += nx - one.home[0];
                    one.y += ny - one.home[1];
                    one.home = [nx, ny];
                },
                place: () => [one.x, one.y],
                /** A dragon fades away, a bush is gone at once. */
                remove() {
                    element.remove();
                    if (one.mesh) { one.leaves = true; return onChange(); }
                    all.delete(one);
                    replant();
                }
            };
        },
        /** The dragons in the scene: [{ x, y, seen: it is on the screen }]. Trees and houses may cover them: they hide there. */
        dragons: () => [...all].filter((one) => one.kind === 'dragon' && one.mesh && !one.leaves),
        /** Whether this is the button of a dragon in reach. */
        inReach: (element) => [...all].some((one) => one.element === element && one.kind === 'dragon' && one.near),
        /** Before each picture: the dragons breathe, walk and hop, and the buttons follow. pixels(distance) -> CSS px per metre. share: how much of their size they have now (lessNear in scale.js). */
        update(seconds, camera, above, screen, pixels, share) {
            const dt = Math.min(0.2, Math.max(0, seconds - last));
            last = seconds;
            const { width, height } = screen, child = shared.reach.value;
            const shaded = [], asleep = [], follow = still || Math.abs(seconds - followed) > FOLLOW_SECONDS;
            if (follow) followed = seconds;
            for (const one of all) {
                if (one.thrown) {
                    const [hx, hy] = one.home, now = one.thrown.move(dt, one.home, relief.at(hx, hy) + world.deck(hx, hy), one.tall * share, camera, pixels, screen);
                    [one.x, one.y, one.stroll, one.rests] = [now.x, now.y, { up: now.up, goes: now.there ? null : [1, 0] }, now.rests];
                    if (now.there && !one.lies) { one.lies = true; one.then?.(); }
                } else if (one.mesh) { walk(one, dt); if (!one.body && !one.door) show(one, seconds + one.start, dt, above); }
                const deck = world.deck(one.x, one.y);
                const up = one.stroll?.up ?? 0;
                spot.set(one.x, one.y, relief.at(one.x, one.y) + deck + up);
                const away = camera.position.distanceTo(spot);
                if (one.mesh) {
                    one.mesh.position.copy(spot);
                    one.mesh.scale.setScalar(one.tall * share);
                    const { bounce, open, awake, seen: there } = one.mesh.material.uniforms, t = seconds + one.start;
                    if (one.door) {
                        open.value += ((one.near && !one.resting ? OPEN.near : 0) - open.value) * (still ? 1 : 1 - Math.exp(-dt / OPEN.seconds));
                        awake.value = one.resting ? 0 : 1;
                        one.shut = open.value < 0.5;
                    }
                    const goes = one.stroll?.goes, hop = (goes ? !up && !one.walking && !one.body && !one.thrown : one.near && one.kind === 'dragon') ? Math.max(0, Math.sin((t / HOP_SECONDS) * Math.PI * 2)) : 0;
                    one.hop = 0.1 * hop + up / (one.tall * share);
                    bounce?.value.set(1 + 0.05 * hop + (one.kind === 'dragon' ? 0.015 * Math.sin(t * 1.85) : 0), 0.1 * hop);
                    if (away < GONE_M || away > BACK_M) one.gone = away < GONE_M && !one.thrown;
                    one.thrown?.put(spot, one.tall * share, one.rests);
                    if (one.body) {
                        const toChild = [child.x - one.x, child.y - one.y], alone = !one.mesh.visible, looker = [camera.position.x - one.x, camera.position.y - one.y]; // as long as its picture is there it stands as in that, its face to who looks at the map
                        one.body.update({ spot, deck, camera, size: one.tall * share, seconds: t, dt: still ? 1 : dt, goes: goes ?? null, gone: one.stroll?.gone ?? 0, faces: alone && one.near ? toChild : null, watches: !alone && !goes ? looker : Math.hypot(...toChild) < WATCHES_M ? toChild : null, hop: one.hop, hidden: one.gone || one.leaves, screen });
                        one.heads = one.body.heading;
                    }
                    const flat = !one.gone && !one.leaves && !(one.body?.shown === 1); // its picture stays until its body is all there
                    there.value = still ? Number(flat) : Math.min(1, Math.max(0, there.value + (flat ? dt : -dt) / FADE_SECONDS));
                    one.mesh.visible = there.value > 0;
                    if (one.leaves && !(there.value > 0 || one.body?.shown > 0)) { forget(one); continue; }
                    // farther dragons first, so that nearer ones cover them softly
                    one.mesh.renderOrder = LAYER.figure + 1 - Math.min(0.999, away / 10000);
                }
                if (one.body) spot.z += one.tall * share * MIDDLE;
                const box = Math.max(TAP_PX, (one.tall ? one.tall * share : size[one.kind]) * pixels(away) * (one.shut ? OPEN.button : one.mesh ? 0.72 : 1));
                spot.project(camera);
                const seen = spot.z < 1 && Math.abs(spot.x) < 1.3 && Math.abs(spot.y) < 1.4 && (!one.mesh || one.mesh.visible || one.body?.shown > 0);
                if (seen && one.asleep && !one.leaves) asleep.push({ x: one.x, y: one.y, z: one.mesh.position.z, size: one.tall * share, heads: one.facing });
                one.seen = spot.z < 1 && Math.abs(spot.x) < 0.95 && Math.abs(spot.y) < 0.98;
                if (seen && one.mesh && (!one.door || one.shut)) shaded.push({ x: one.x, y: one.y, deck, size: one.tall * share * (one.door ? OPEN.crystal : 1), hop: one.hop });
                const unseen = one.element.classList.contains('map-hit');
                if (unseen && !follow) continue;
                write(one, 'display', seen ? '' : 'none');
                if (!seen) continue;
                const at = `translate(${((spot.x + 1) / 2 * width - box / 2).toFixed(1)}px, ${((1 - spot.y) / 2 * height - (one.view === 'back' || one.body ? box / 2 : box)).toFixed(1)}px)`;
                // a see-through one keeps one size and is scaled: a new width would have the page laid out anew
                write(one, 'width', `${unseen ? HIT_PX : box.toFixed(1)}px`);
                write(one, 'height', `${unseen ? HIT_PX : box.toFixed(1)}px`);
                write(one, 'transform', unseen ? `${at} scale(${(box / HIT_PX).toFixed(2)})` : at);
                write(one, 'zIndex', String(9999 - Math.min(9998, Math.round(away))));
            }
            blobs.lay(shaded);
            sleepers.lay(asleep);
        }
    };
}
