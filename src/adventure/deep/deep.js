// A level seen at a slant, in real depth: banks and walls are solid (land.js), things and the dragon stand on the ground,
// what is near passes what is far. The 3D picture (scene3d/stage.js) is painted into the level's canvas; light and the end
// of the story go over it as over the flat picture (scene.js), which stays for devices that cannot show this one.
import { BEAT_MS } from '../../ambient/timing.js';
import { calm } from '../../calm.js';
import { PLAIN_FROM, detail, fidelity } from '../../fidelity.js';
import { sceneRatio } from '../../scene3d/fitted.js';
import { visit } from '../../scene3d/pace.js';
import { createStage } from '../../scene3d/stage.js';
import { SMALL_ART } from '../../data/adventureArt.js';
import { ADVENTURE_LIGHTS } from '../../data/light.js';
import { drawEnding } from '../ending.js';
import { drawFound } from '../drawFound.js';
import { SEAT, WAVES, asideAt, dragonAside, gazeAt, guardianAside, treeAside } from '../farewell.js';
import { KEPT, drawLight, fadeOf, faded, lightTowards } from '../light.js';
import { bentNet } from '../../space/bend.js';
import { lookOf, speck, tileFor } from '../look.js';
import { passable, thingAt } from '../rules.js';
import { drawStandingTile, roomBehind, standingNames } from '../standing.js';
import { variedStands } from '../stands.js';
import { drawThing } from '../things.js';
import { hangDrift } from './drifting.js';
import { asideFrom, asideIn, eyeOn, horizonOf, liftTo, screenOf, slantOf, tileUnder, uprightTall } from './eye.js';
import { createLean } from '../../encounter/lean.js';
import { bentPieces, layerOf } from './banks.js';
import { BEYOND, HEIGHT, crownsOf, fieldOf, groundOf, heightAt, sheetOf, sidesOf, topOf } from './land.js';
import { FLAT, UPRIGHT, flatPicture, foamPicture, groundPicture, plainPicture, ringPicture, shadePicture, shadowPicture, uprightPicture } from './pictures.js';
import { drawSky, drawStars } from './sky.js';
import { kindFor, smallMesh, smallOf } from './small.js';
import { smallPicture } from './smallPicture.js';
import { LIVING } from './walker.js';


const PIECE_PX = { full: 192, light: 128 }; // a thing's own picture
const SHARED_PX = 256; // trees and rocks: one picture for all of a kind, with smaller copies for far away

const FUNKEL = { up: 0.72, at: 0.45 }; // so many tiles it flies up in the flat view; here to this share of the way to the horizon
const CROWNS = { thicket: 0.36, rock: 0.1 }; // share of the wood or rock around a level on which a tree or a stone stands
const WALL_SIDE = { tint: [0.72, 0.72, 0.78], rim: [[1.1, 1.1, 1.1], 0.05] }; // its front is the wall's own picture, darker, with a lit edge on top
const SMALL = { full: 0.16, light: 0.08 }; // small things on the ground: share of the seams between two free tiles that get a group of them
const PATIENCE = 3000; // ms the level waits to be given its painted pictures (useArt), so it is not built twice: art.js gives what it has after 2.5 s, and nothing is seen before that anyway
const LIFT = 0.015; // what lies on the ground is a touch above it
// Tiles from the eye at which the air begins and at which nothing else is left: in the level, where everything can be walked to,
// and beyond its rim, where the same ground goes on to the horizon (soft: tiles from the rim at which that holds).
const AIR = { near: 16, far: 34 }, MIST = { near: 11, far: 24, soft: 3 };
const DRAGON = 1.7; // tiles, the still picture
const REAR = 0.33; // tiles: so far back in the way out's tile it seems to stand, in its rear half: the rock in front of the place leaves its feet free
const THROUGH = 0.06; // tiles the dragon stands in front of the arch of the way out when it has stepped into it: its feet lie lower than the arch's foot
const SIDESTEP = { speed: 4.5, gap: 0.05 }; // when it makes room for what is behind it: tiles a second; a longer gap between two pictures counts as this many seconds
const SWAY = { aside: 0.35, up: 0.25 }; // tiles the eye goes with the phone's tilt or the mouse
const HOP = { still: 0.14, living: 0.05 }; // how high it hops from tile to tile: a dragon that moves its legs needs it less
const OWN = [1, 1, 1, 0]; // the light on the dragon: it keeps all of its colours
const AROUND = ['wall', 'wall-beyond', 'wall-side']; // the wood or rock around a level: its light can differ from the level's (fadeOf)
const LYING = (thing) => thing.kind === 'bridge' || (thing.kind === 'power' && (thing.needs === 'ice' || thing.needs === 'water' || thing.needs === 'sky')); // on the water, or a gap in the ground

const lying = (wide) => sheetOf({ x0: -wide / 2, y0: -wide / 2, x1: wide / 2, y1: wide / 2 }, 0, { whole: true }); // is moved to where it lies
const rgb = (hex) => [1, 3, 5].map((from) => parseInt(hex.slice(from, from + 2), 16) / 255);

/** scene: of createScene in scene.js. -> null where there is no 3D, else { resize, draw, tileAt, useArt, leave }; lost(): it cannot be shown any longer; ready(): it can be drawn now; inSight(): it is in the picture */
export function createDeep(scene, { lost, ready, inSight }) {
    const { island } = scene, look = lookOf(island), glass = document.createElement('canvas');
    let stage = null;
    try { stage = visit.tooSlow ? null : createStage(glass, { patient: true }); } catch (error) { console.warn(error); }
    if (!stage) return null;
    glass.addEventListener('webglcontextlost', () => { if (stage) { stage = null; lost(); } });

    const ground = groundOf(island, Boolean(look.closed)), { lie, heightOf, footOf, bend } = ground;
    const spot = (x, y, z) => { const [bentX, bentZ] = bend.to(x, z); return [bentX, y, bentZ]; }; // where a point of the level is drawn
    const area = { x0: 0, y0: 0, x1: island.width, y1: island.height }, far = { x0: -BEYOND, y0: -BEYOND, x1: island.width + BEYOND, y1: island.height + BEYOND };
    const dry = (x, y) => lie(x, y) !== 'wet', raised = (x, y) => lie(x, y) === 'high' || lie(x, y) === 'wall', walled = (x, y) => lie(x, y) === 'wall';
    const bent = (inside, joins) => bentPieces(layerOf(inside, area, joins), bend), layers = { low: bent(dry), high: bent(raised), wall: look.closed ? bent(walled, true) : [] };
    const exit = island.things.find(({ kind }) => kind === 'exit') ?? null;
    const plain = plainPicture(), shown = new Map(), upright = new Map(), standing = scene.pieces.filter(({ piece }) => piece.standing).map(({ piece }) => piece);
    if (look.closed) { // on the wood or rock around the level: fewer, and most of them tall
        const crowns = crownsOf(island, lie, (x, y) => speck(x, y, 11), CROWNS[look.closed]).map((tile) => ({ ...tile, kind: island.rocks === 'crystal' ? 'crystal' : 'tree' }));
        standing.push(...variedStands(crowns, { names: standingNames(island), room: (tile) => roomBehind(island, tile), some: speck }));
    }
    // small things on the ground: where they stand and which they are never changes
    const smallKinds = ['high', 'low'].flatMap((how) => (SMALL_ART[island.theme]?.[how] ?? []).map((kind) => ({ ...kind, lie: how, ground: how === 'high' ? look.floor : look.low })));
    const small = smallKinds.length ? smallOf(island, ground, standing, speck, SMALL[fidelity()]).map((thing) => ({ ...thing, kind: smallKinds.indexOf(kindFor(smallKinds.filter(({ lie: how }) => how === thing.lie), thing)) })).filter(({ kind }) => kind >= 0).map((thing) => { const [x, , z] = spot(thing.x, 0, thing.z); return { ...thing, x, z }; }).sort((a, b) => a.z - b.z) : [];
    let waits = setTimeout(() => { waits = null; ready(); }, PATIENCE);
    let waved = false, aside = 0, stepped = 0, size = null, view = null, drawn = null, dressed = null; // drawn: the state in the picture; dressed: the pictures the ground was made with
    let taken = null; // null: nothing was hung yet; false: the graphics card is still taking what was hung first; true: it can be drawn
    let stoodFor = ''; // the eye the upright pictures were last given their height for
    const lean = createLean();
    let leantAt = 0, stoodAt = { x: 0, z: 0 }; // stoodAt: where the dragon stands, the middle of what is seen
    let smallLook = null; // the picture of the small things, and where each kind is in it
    let pale = -1, paleAround = -1, air = look.air; // how much of its own colour the level, and what lies around it, has lost in the picture; air: its air with that loss, as a CSS colour
    const nightly = [fadeOf(island.theme, 'night'), fadeOf(island.theme, 'night', true)];
    // By night the level loses some of its own colour before the dark is laid over it; the dragon none, the things to tap less.
    const lightAround = () => { for (const key of AROUND) stage.lightOn(key, [1, 1, 1, Math.max(0, paleAround)]); }; // also when the ground is made, after the first fade
    function fade(share, around) {
        if (share === pale && around === paleAround) return;
        pale = share;
        paleAround = around;
        const lost = faded(rgb(look.air), around);
        air = `rgb(${lost.map((part) => Math.round(part * 255)).join(' ')})`;
        stage.light([1, 1, 1, share]);
        lightAround();
        stage.air(lost, AIR.near, AIR.far, { field: [0, 0, island.width, island.height], ...MIST });
        stoodFor = ''; // the things are stood again, with their own light
    }
    // what moves by itself: leaves, flakes, glints on the water
    const inPicture = ([x, z]) => { const at = screenOf(view, spot(x, heightAt(heightOf, x, z), z), size); return at.x > 0 && at.x < size.width && at.y > 0 && at.y < size.height; };
    const beat = BEAT_MS.full, drift = hangDrift(stage, island, {
        spot, wet: (x, y) => lie(x, y) === 'wet', groundAt: (x, z) => heightAt(heightOf, x, z), tallAt: (foot, tall) => uprightTall(view, foot, tall), sees: inPicture, middle: () => bend.from(stoodAt.x, stoodAt.z),
    });

    // All small things are one net: solid with soft edges, so each covers what stands behind it and is covered by what stands before it.
    // Like every upright picture each is as tall as its place needs to keep its shape.
    function standSmall() {
        if (!smallLook) return;
        const { picture, cells, shapes } = smallLook, looks = ({ kind }) => ({ cell: cells[kind], shape: shapes[kind], tall: smallKinds[kind].tall });
        stage.mesh('small', smallMesh(small, looks, (thing, tall) => uprightTall(view, [thing.x, HEIGHT[thing.lie], thing.z], tall)), picture, { edges: true });
    }

    function dress() {
        dressed = scene.art;
        shown.clear();
        const picture = (part) => groundPicture(island, part, scene.art);
        stage.mesh('water', look.closed ? sheetOf(area, HEIGHT.wet) : fieldOf(far, HEIGHT.wet, island, bend), picture('wet'));
        stage.mesh('shore', topOf(layers.low, HEIGHT.low), picture('low'));
        stage.mesh('shore-side', sidesOf(layers.low, HEIGHT.low, HEIGHT.wet, rgb(look.lowEdge), [rgb(look.lowEdge), 0.02]), plain);
        stage.mesh('floor', topOf(layers.high, HEIGHT.high), picture('high'));
        stage.mesh('floor-side', sidesOf(layers.high, HEIGHT.high, HEIGHT.low, rgb(look.ledge), [rgb(look.ledge).map((part) => Math.min(1, part * 1.25)), 0.03]), plain);
        if (look.closed) {
            const wall = picture('wall');
            stage.mesh('wall', topOf(layers.wall, HEIGHT.wall), wall);
            const { x0, y0, x1, y1 } = far, W = island.width, H = island.height;
            const rim = [{ x0, y0, x1, y1: 0 }, { x0, y0: H, x1, y1 }, { x0, y0: 0, x1: 0, y1: H }, { x0: W, y0: 0, x1, y1: H }].map((part) => fieldOf(part, HEIGHT.wall, island, bend));
            stage.mesh('wall-beyond', { positions: rim.flatMap((part) => part.positions), uvs: rim.flatMap((part) => part.uvs), colors: rim.flatMap((part) => part.colors) }, wall);
            stage.mesh('wall-side', sidesOf(layers.wall, HEIGHT.wall, HEIGHT.low, WALL_SIDE.tint, WALL_SIDE.rim), wall);
        }
        // foam where land meets water, shade at the foot of what stands higher
        const around = { x0: -1, y0: -1, x1: island.width + 1, y1: island.height + 1 }, laid = (key, height, picture) => stage.mesh(key, bentNet(sheetOf(around, height + LIFT, { whole: true, fine: true }), bend), picture, { soft: true });
        laid('foam', HEIGHT.wet, foamPicture(layerOf(dry, around), around));
        laid('shade-low', HEIGHT.low, shadePicture(layerOf(raised, around), around, 'rgb(20 26 40 / 0.6)', 0.4));
        if (look.closed) laid('shade-wall', HEIGHT.high, shadePicture(layerOf(walled, around, true), around, 'rgb(12 14 30 / 0.75)', 0.6));
        for (const thing of island.things.filter(LYING)) stage.mesh(thing.id, across(thing), plain, { soft: true }); // their pictures come with the things; here they get their turn, under ring and shadow
        stage.mesh('ring', lying(0.72), ringPicture(), { soft: true });
        stage.mesh('shadow', lying(0.95), shadowPicture(), { soft: true });
        smallLook = small.length ? smallPicture(smallKinds, look, scene.art) : null;
        standSmall();
        dressStanding();
        lightAround();
    }

    // what lies on its tile is bent with it, so a bridge reaches from bank to bank
    function across({ x, y }) {
        const middle = [x + 0.5, y + 0.5], reach = FLAT / 2, [[x0, y0], [x1, y1]] = [-reach, reach].map((far) => middle.map((one) => one + far));
        return bentNet(sheetOf({ x0, y0, x1, y1 }, heightOf(x, y) + LIFT, { whole: true, fine: true }), bend);
    }

    // between two tiles something stands as far back as on the one with a wall in front
    const footAt = ({ x, y }) => y + Math.min(...[Math.floor, Math.ceil].map((side) => footOf(side(x), side(y)) - side(y)));

    // An upright picture on its tile, as tall as its row needs to keep its shape (uprightTall).
    function stand(key, { x, y }, picture, shared = false, grown = 1) {
        const at = spot(x + 0.5, heightAt(heightOf, x + 0.5, y + 0.5), footAt({ x, y }));
        upright.set(key, { x, y, picture, shared, grown });
        // trees and rocks belong to the place; a thing of its own is there to be tapped
        stage.sheet(key, { at, width: UPRIGHT.wide * grown, height: uprightTall(view, at, UPRIGHT.tall * grown), picture, shared, light: shared ? null : [1, 1, 1, pale * KEPT] });
    }

    // Trees and rocks never change; all that look the same share a picture.
    function dressStanding() {
        const kinds = new Map();
        for (const { x, y, kind, pick, flip, grown, aside } of standing) { // one picture for each look; how large it stands is the sheet's
            const which = `${kind} ${pick} ${flip}`;
            if (!kinds.has(which)) kinds.set(which, uprightPicture(SHARED_PX, (ctx, T) => { ctx.translate(-x * T, -y * T); drawStandingTile(ctx, island, { x, y, kind, pick, flip }, T, scene.art); }));
            stand(`${x},${y}`, { x: x + aside, y }, kinds.get(which), true, grown);
        }
    }

    // A thing is painted again only when something about it has changed.
    function dressThings(state) {
        for (const thing of island.things) {
            const now = [state.done[thing.id], state.steps[thing.id], thing.kind === 'shrine' || thing.kind === 'exit' ? state.placed : 0, Boolean(scene.ending || scene.found)].join();
            if (shown.get(thing.id) === now) continue;
            shown.set(thing.id, now);
            const paint = (ctx, T) => { ctx.translate(-thing.x * T, -thing.y * T); drawThing(ctx, island, state, thing, T, scene.art, Boolean(scene.ending || scene.found)); };
            const px = PIECE_PX[fidelity()];
            if (LYING(thing)) {
                stage.mesh(thing.id, across(thing), flatPicture(px, paint), { soft: true });
            } else stand(thing.id, thing, uprightPicture(px, paint));
        }
    }

    // At the end of the story all who stand before the shrine make room, and watch Funkel go. -> where the dragon is
    function makeRoom(state, dragon) {
        const shrine = island.things.find(({ kind }) => kind === 'shrine'), way = asideAt(scene.ending.seconds);
        const moved = (who, { x, y }) => ({ x: who.x + x * way, y: who.y + y * way }), goes = dragonAside(dragon, shrine);
        for (const tree of standing) {
            const key = `${tree.x},${tree.y}`, aside = treeAside(tree, shrine);
            if (aside.x) stand(key, moved({ x: tree.x + tree.aside, y: tree.y }, aside), upright.get(key).picture, true, tree.grown);
        }
        for (const thing of island.things) {
            if (upright.has(thing.id) && thing !== shrine && passable(island, state, thing.x, thing.y)) stand(thing.id, moved(thing, guardianAside(thing, shrine, dragon)), upright.get(thing.id).picture);
        }
        if (way === 1) scene.walker?.stay('right');
        else if (way && goes.x) scene.walker?.go(dragon, { x: dragon.x + goes.x, y: dragon.y });
        if (!waved && scene.ending.seconds > WAVES) { waved = true; scene.walker?.wave(); }
        return { ...dragon, ...moved(dragon, goes), facing: 1, hop: goes.x ? Math.sin(way * Math.PI) : 0 };
    }

    // Where it stops it takes half a step to the side of what is behind it. Little by little, so it does not jump;
    // a still dragon is not drawn again once it stands, so then it has to be there.
    function stepAside(state, target) {
        const behind = thingAt(island, state.x, state.y - 1), stops = !target || behind === thingAt(island, target.x, target.y);
        const wish = behind && stops && !scene.ending && upright.has(behind.id) ? asideFrom(island, state, state) : 0;
        const goal = view ? asideIn(view, size, spot(state.x + 0.5, 0, state.y + 0.5), wish) : wish; // only as far as all of it stays in the picture
        const now = performance.now(), most = !scene.walker && !target ? Infinity : SIDESTEP.speed * Math.min(SIDESTEP.gap, (now - stepped) / 1000);
        stepped = now;
        aside += Math.max(-most, Math.min(most, goal - aside));
        return aside;
    }

    function dressDragon(dragon) {
        const { picture } = scene, wide = picture.width || picture.naturalWidth, high = picture.height || picture.naturalHeight;
        const y = heightAt(heightOf, dragon.x + 0.5, dragon.y + 0.5), [x, , back] = spot(dragon.x + 0.5, y, footAt(dragon));
        const near = exit ? Math.max(0, 1 - 2 * Math.hypot(dragon.x - exit.x, dragon.y - exit.y)) : 0, z = back + Math.max(0.01, THROUGH * near); // in the way out it stands in front of the arch, step by step
        // it keeps its place in front of the arch and is lifted as far as standing further back would lift it in the picture
        const lift = near ? liftTo(view, [x, y, z], spot(dragon.x + 0.5, y, footAt(dragon) - REAR * near)) : 0;
        stage.move('shadow', spot(dragon.x + 0.5, y + LIFT * 2, dragon.y + 0.72 - REAR * near));
        const living = scene.walker?.picture();
        if (living?.width) {
            stage.sheet('dragon', { at: [x, y + lift + dragon.hop * HOP.living, z], width: LIVING.wide, height: uprightTall(view, [x, y, z], LIVING.tall), below: 1 - LIVING.floor - 0.04, picture: living, light: OWN });
            stage.repaint('dragon');
            return;
        }
        if (!wide || !high) return; // the fallback picture is still loading
        stage.sheet('dragon', { at: [x, y + lift + dragon.hop * HOP.still, z], width: DRAGON * dragon.facing, height: uprightTall(view, [x, y, z], DRAGON * high / wide), below: 0.06, picture, light: OWN });
        stage.repaint('dragon'); // it may have painted itself since
    }

    return {
        useArt() { clearTimeout(waits); waits = null; dressed = null; },
        resize(canvas) {
            const box = canvas.getBoundingClientRect(), ratio = sceneRatio();
            size = { width: box.width || 328, height: box.height || 400, ratio };
            size.tile = tileFor(size.width);
            scene.walker?.fit(size.tile);
            canvas.width = glass.width = Math.round(size.width * ratio);
            canvas.height = glass.height = Math.round(size.height * ratio);
        },
        draw(canvas, state, dragon, target) {
            if (!stage || !size) return;
            const ctx = canvas.getContext('2d'), { ratio, width, height } = size;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            const up = scene.ending ? gazeAt(scene.ending.seconds) : 0;
            fade(...scene.fade.map((now, n) => now + (nightly[n] - now) * up));
            if (waits !== null) return drawSky(ctx, size, 0, air, 0);
            drawn = state;
            const [standsX, , standsZ] = spot(dragon.x + 0.5, 0, (dragon.look ?? dragon.y) + 0.5), stands = { x: standsX, z: standsZ }, rests = eyeOn(island, stands, size, up), now = performance.now();
            // The eye goes with the phone's tilt only where the level is drawn again and again anyway: for a dragon that lives.
            const leant = lean.at(Math.min(0.25, (now - leantAt) / 1000)), sways = scene.walker ? 1 - up : 0;
            leantAt = now;
            stoodAt = stands;
            view = sways ? eyeOn(island, stands, size, up, [leant * SWAY.aside * sways, lean.up() * SWAY.up * sways]) : rests;
            if (dressed !== scene.art) dress();
            const eye = `${rests.eye[1]} ${rests.eye[2]} ${rests.forward[1]}`; // sideways the eye changes no height, and the tilt too little
            if (stoodFor !== eye) {
                stoodFor = eye;
                for (const [key, { x, y, picture, shared, grown }] of upright) stand(key, { x, y }, picture, shared, grown);
                standSmall();
            }
            dressThings(state);
            if (scene.ending) dragon = makeRoom(state, dragon);
            dragon = { ...dragon, x: dragon.x + stepAside(state, target) };
            dressDragon(dragon);
            // small things move only where the level is drawn again and again anyway, and where a device shows all
            drift(scene.walker && !calm() && detail('scene') < PLAIN_FROM ? (Math.floor(now / beat) * beat) / 1000 : null);
            stage.move('ring', target && spot(target.x + 0.5, heightOf(target.x, target.y) + LIFT, target.y + 0.55));
            stage.look(view);
            if (taken === null) {
                taken = false;
                stage.ready().then((fine) => {
                    taken = true;
                    if (!stage) return; // left, or lost meanwhile
                    if (fine) return ready(); // a level in which nothing moves is not drawn again by itself
                    const last = stage;
                    stage = null;
                    last.dispose();
                    lost();
                });
            }
            if (!taken) return drawSky(ctx, size, 0, air, 0); // the page does not stand still for it; the sky is there meanwhile
            stage.draw();
            inSight();
            const horizon = horizonOf(view, size);
            drawSky(ctx, size, horizon, air, up);
            ctx.drawImage(glass, 0, 0, width, height);
            const flat = Math.sin(slantOf(up)), light = up ? lightTowards(scene.light, ADVENTURE_LIGHTS.night, up) : scene.light, at = ({ x, y }) => screenOf(view, spot(x + 0.5, heightAt(heightOf, x + 0.5, y + 0.5), y + 0.5), size);
            drawLight({ ...size, light, glows: scene.glows, shade: scene.shade ??= document.createElement('canvas') }, canvas, dragon, (pool) => {
                const { x, y, unit } = at(pool);
                return { x, y: y - unit * 0.3, reach: pool.reach * unit, flat: (1 + flat) / 2 };
            });
            if (!scene.ending && !scene.found) return;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            const shrine = island.things.find((thing) => thing.kind === 'shrine'), seat = screenOf(view, spot(shrine.x + 0.5, heightOf(shrine.x, shrine.y), footOf(shrine.x, shrine.y)), size);
            if (scene.found) return drawFound(ctx, size, scene.found, { x: seat.x, y: seat.y - seat.unit * (1 - SEAT), unit: seat.unit });
            drawStars(ctx, size, horizon, up);
            // the end of the story is told in the plane the shrine stands in
            const plane = { island, width, height, tile: seat.unit, cameraX: (shrine.x + 0.5) * seat.unit - seat.x, cameraY: (shrine.y + 1) * seat.unit - seat.y };
            plane.lift = 1 + up * Math.max(0, ((shrine.y + SEAT) * seat.unit - plane.cameraY - horizon * FUNKEL.at) / (FUNKEL.up * seat.unit) - 1);
            ctx.setTransform(ratio, 0, 0, ratio, -plane.cameraX * ratio, -plane.cameraY * ratio);
            drawEnding(ctx, plane, scene.ending, { ...dragon, x: (at(dragon).x + plane.cameraX) / seat.unit - 0.5 });
        },
        /** Where the middle of a tile is in the picture: { x, y, unit }; null before the first picture. */
        spotOf({ x, y }) {
            return view && screenOf(view, spot(x + 0.5, heightAt(heightOf, x + 0.5, y + 0.5), y + 0.5), size);
        },
        tileAt(x, y) {
            return (view && tileUnder(view, x, y, size, island, drawn, ground)) ?? { x: -1, y: -1 };
        },
        leave() { clearTimeout(waits); lean.stop(); const last = stage; stage = null; last?.dispose(); },
    };
}
