// A level seen at a slant, in real depth: banks and walls are solid (land.js), things and the dragon stand on the ground,
// what is near passes what is far. The 3D picture (scene3d/stage.js) is painted into the level's canvas; light and the end
// of the story go over it as over the flat picture (scene.js), which stays for devices that cannot show this one.
import { fidelity } from '../../fidelity.js';
import { visit } from '../../scene3d/pace.js';
import { createStage } from '../../scene3d/stage.js';
import { drawEnding } from '../ending.js';
import { drawLight } from '../light.js';
import { lookOf, speck, tileFor } from '../look.js';
import { drawStandingTile } from '../standing.js';
import { drawThing } from '../things.js';
import { EYE, eyeOn, screenOf, tileUnder } from './eye.js';
import { BEYOND, HEIGHT, crownsOf, groundOf, heightAt, layerOf, sheetOf, sidesOf, topOf } from './land.js';
import { FLAT, UPRIGHT, flatPicture, foamPicture, groundPicture, plainPicture, ringPicture, shadePicture, shadowPicture, uprightPicture } from './pictures.js';
import { LIVING } from './walker.js';

const RATIO = { full: 2, light: 1.25 };
const PIECE_PX = { full: 192, light: 128 }; // a thing's own picture
const SHARED_PX = 256; // trees and rocks: one picture for all of a kind, with smaller copies for far away
const TALLER = 1 / Math.cos(EYE.down * Math.PI / 180); // seen from above everything upright looks shorter; pictures keep their shape
const CROWNS = { thicket: 0.55, rock: 0.1 }; // share of the wood or rock around a level on which a tree or a stone stands
const WALL_SIDE = { tint: [0.72, 0.72, 0.78], rim: [[1.1, 1.1, 1.1], 0.05] }; // its front is the wall's own picture, darker, with a lit edge on top
const PATIENCE = 600; // ms the level waits for its painted pictures, so it is not built twice; then it comes drawn in code
const LIFT = 0.015; // what lies on the ground is a touch above it
const DRAGON = 1.7; // tiles, the still picture
const HOP = { still: 0.14, living: 0.05 }; // how high it hops from tile to tile: a dragon that moves its legs needs it less
const LYING = (thing) => thing.kind === 'bridge' || (thing.kind === 'power' && (thing.needs === 'ice' || thing.needs === 'water'));

const lying = (wide) => sheetOf({ x0: -wide / 2, y0: -wide / 2, x1: wide / 2, y1: wide / 2 }, 0, true); // is moved to where it lies
const rgb = (hex) => [1, 3, 5].map((from) => parseInt(hex.slice(from, from + 2), 16) / 255);

/** scene: of createScene in scene.js. -> null where there is no 3D, else { resize, draw, tileAt, useArt, leave }; lost(): it cannot be shown any longer; ready(): it can be drawn now */
export function createDeep(scene, { lost, ready }) {
    const { island } = scene, look = lookOf(island), glass = document.createElement('canvas');
    let stage = null;
    try { stage = visit.tooSlow ? null : createStage(glass); } catch (error) { console.warn(error); }
    if (!stage) return null;
    glass.addEventListener('webglcontextlost', () => { if (stage) { stage = null; lost(); } });

    const ground = groundOf(island, Boolean(look.closed)), { lie, heightOf, footOf } = ground;
    const area = { x0: 0, y0: 0, x1: island.width, y1: island.height }, far = { x0: -BEYOND, y0: -BEYOND, x1: island.width + BEYOND, y1: island.height + BEYOND };
    const dry = (x, y) => lie(x, y) !== 'wet', raised = (x, y) => lie(x, y) === 'high' || lie(x, y) === 'wall', walled = (x, y) => lie(x, y) === 'wall';
    const layers = { low: layerOf(dry, area), high: layerOf(raised, area), wall: look.closed ? layerOf(walled, area) : [] };
    const plain = plainPicture(), shown = new Map(), standing = scene.pieces.filter(({ piece }) => piece.standing).map(({ piece }) => piece);
    if (look.closed) standing.push(...crownsOf(island, lie, (x, y) => speck(x, y, 11), CROWNS[look.closed]).map((tile) => ({ ...tile, kind: island.rocks === 'crystal' ? 'crystal' : 'tree' })));
    let waits = setTimeout(() => { waits = null; ready(); }, PATIENCE);
    let size = null, view = null, drawn = null, dressed = null; // drawn: the state in the picture; dressed: the pictures the ground was made with

    function dress() {
        dressed = scene.art;
        shown.clear();
        const picture = (part) => groundPicture(island, part, scene.art);
        stage.air(rgb(look.air), 16, 34);
        stage.mesh('water', sheetOf(look.closed ? area : far, HEIGHT.wet), picture('wet'));
        stage.mesh('shore', topOf(layers.low, HEIGHT.low), picture('low'));
        stage.mesh('shore-side', sidesOf(layers.low, HEIGHT.low, HEIGHT.wet, rgb(look.lowEdge), [rgb(look.lowEdge), 0.02]), plain);
        stage.mesh('floor', topOf(layers.high, HEIGHT.high), picture('high'));
        stage.mesh('floor-side', sidesOf(layers.high, HEIGHT.high, HEIGHT.low, rgb(look.ledge), [rgb(look.ledge).map((part) => Math.min(1, part * 1.25)), 0.03]), plain);
        if (look.closed) {
            const wall = picture('wall');
            stage.mesh('wall', topOf(layers.wall, HEIGHT.wall), wall);
            const { x0, y0, x1, y1 } = far, W = island.width, H = island.height;
            const rim = [{ x0, y0, x1, y1: 0 }, { x0, y0: H, x1, y1 }, { x0, y0: 0, x1: 0, y1: H }, { x0: W, y0: 0, x1, y1: H }].map((part) => sheetOf(part, HEIGHT.wall));
            stage.mesh('wall-beyond', { positions: rim.flatMap((part) => part.positions), uvs: rim.flatMap((part) => part.uvs), colors: rim.flatMap((part) => part.colors) }, wall);
            stage.mesh('wall-side', sidesOf(layers.wall, HEIGHT.wall, HEIGHT.low, WALL_SIDE.tint, WALL_SIDE.rim), wall);
        }
        // foam where land meets water, shade at the foot of what stands higher
        const around = { x0: -1, y0: -1, x1: island.width + 1, y1: island.height + 1 }, laid = (key, height, picture) => stage.mesh(key, sheetOf(around, height + LIFT, true), picture, { soft: true });
        laid('foam', HEIGHT.wet, foamPicture(dry, around));
        laid('shade-low', HEIGHT.low, shadePicture(raised, around, 'rgb(20 26 40 / 0.6)', 0.4));
        if (look.closed) laid('shade-wall', HEIGHT.high, shadePicture(walled, around, 'rgb(12 14 30 / 0.75)', 0.6));
        for (const thing of island.things.filter(LYING)) stage.mesh(thing.id, lying(FLAT), plain, { soft: true }); // their pictures come with the things; here they get their turn, under ring and shadow
        stage.mesh('ring', lying(0.72), ringPicture(), { soft: true });
        stage.mesh('shadow', lying(0.95), shadowPicture(), { soft: true });
        dressStanding();
    }

    // Trees and rocks never change; all of a kind share a picture.
    function dressStanding() {
        const kinds = new Map();
        for (const { x, y, kind } of standing) {
            const which = `${kind}${speck(x, y, 4) >= 0.5}`;
            if (!kinds.has(which)) kinds.set(which, uprightPicture(SHARED_PX, (ctx, T) => { ctx.translate(-x * T, -y * T); drawStandingTile(ctx, island, { x, y, kind }, T, scene.art); }));
            stage.sheet(`${x},${y}`, { at: [x + 0.5, heightOf(x, y), footOf(x, y)], width: UPRIGHT.wide, height: UPRIGHT.tall * TALLER, picture: kinds.get(which), shared: true });
        }
    }

    // A thing is painted again only when something about it has changed.
    function dressThings(state) {
        for (const thing of island.things) {
            const now = [state.done[thing.id], state.steps[thing.id], thing.kind === 'shrine' || thing.kind === 'exit' ? state.placed : 0, Boolean(scene.ending)].join();
            if (shown.get(thing.id) === now) continue;
            shown.set(thing.id, now);
            const paint = (ctx, T) => { ctx.translate(-thing.x * T, -thing.y * T); drawThing(ctx, island, state, thing, T, scene.art, Boolean(scene.ending)); };
            const px = PIECE_PX[fidelity()], x = thing.x + 0.5, y = heightOf(thing.x, thing.y);
            if (LYING(thing)) {
                stage.mesh(thing.id, lying(FLAT), flatPicture(px, paint), { soft: true });
                stage.move(thing.id, [x, y + LIFT, thing.y + 0.5]);
            } else stage.sheet(thing.id, { at: [x, y, footOf(thing.x, thing.y)], width: UPRIGHT.wide, height: UPRIGHT.tall * TALLER, picture: uprightPicture(px, paint) });
        }
    }

    // between two tiles it stands as far back as on the one with a wall in front
    const dragonFoot = ({ x, y }) => y + Math.min(...[Math.floor, Math.ceil].map((side) => footOf(side(x), side(y)) - side(y)));
    function dressDragon(dragon) {
        const { picture } = scene, wide = picture.width || picture.naturalWidth, high = picture.height || picture.naturalHeight;
        const x = dragon.x + 0.5, z = dragonFoot(dragon) + 0.01, y = heightAt(heightOf, x, dragon.y + 0.5);
        stage.move('shadow', [x, y + LIFT * 2, dragon.y + 0.72]);
        const living = scene.walker?.picture();
        if (living?.width) {
            stage.sheet('dragon', { at: [x, y + dragon.hop * HOP.living, z], width: LIVING.wide, height: LIVING.tall * TALLER, below: 1 - LIVING.floor - 0.04, picture: living });
            stage.repaint('dragon');
            return;
        }
        if (!wide || !high) return; // the fallback picture is still loading
        stage.sheet('dragon', { at: [x, y + dragon.hop * HOP.still, z], width: DRAGON * dragon.facing, height: DRAGON * high / wide * TALLER, below: 0.06, picture });
        stage.repaint('dragon'); // it may have painted itself since
    }

    return {
        useArt() { clearTimeout(waits); waits = null; dressed = null; },
        resize(canvas) {
            const box = canvas.getBoundingClientRect(), ratio = Math.min(RATIO[fidelity()], window.devicePixelRatio || 1);
            size = { width: box.width || 328, height: box.height || 400, ratio };
            size.tile = tileFor(size.width);
            scene.walker?.fit(size.tile);
            canvas.width = glass.width = Math.round(size.width * ratio);
            canvas.height = glass.height = Math.round(size.height * ratio);
        },
        draw(canvas, state, dragon, target) {
            if (!stage || !size) return;
            const ctx = canvas.getContext('2d'), { ratio, width, height } = size;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = look.air;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            if (waits !== null) return;
            drawn = state;
            if (dressed !== scene.art) dress();
            dressThings(state);
            dressDragon(dragon);
            stage.move('ring', target && [target.x + 0.5, heightOf(target.x, target.y) + LIFT, target.y + 0.55]);
            view = eyeOn(island, { x: dragon.x + 0.5, z: dragon.y + 0.5 }, size);
            stage.look(view);
            stage.draw();
            ctx.drawImage(glass, 0, 0);
            const flat = Math.sin(EYE.down * Math.PI / 180), at = ({ x, y }) => screenOf(view, [x + 0.5, heightAt(heightOf, x + 0.5, y + 0.5), y + 0.5], size);
            drawLight({ ...size, light: scene.light, glows: scene.glows, shade: scene.shade ??= document.createElement('canvas') }, canvas, dragon, (pool) => {
                const { x, y, unit } = at(pool);
                return { x, y: y - unit * 0.3, reach: pool.reach * unit, flat: (1 + flat) / 2 };
            });
            if (!scene.ending) return;
            // the end of the story is told in the plane the shrine stands in
            const shrine = island.things.find((thing) => thing.kind === 'shrine'), stand = screenOf(view, [shrine.x + 0.5, heightOf(shrine.x, shrine.y), footOf(shrine.x, shrine.y)], size);
            const plane = { island, width, height, tile: stand.unit, cameraX: (shrine.x + 0.5) * stand.unit - stand.x, cameraY: (shrine.y + 1) * stand.unit - stand.y };
            ctx.setTransform(ratio, 0, 0, ratio, -plane.cameraX * ratio, -plane.cameraY * ratio);
            drawEnding(ctx, plane, scene.ending, { ...dragon, x: (at(dragon).x + plane.cameraX) / stand.unit - 0.5 });
        },
        tileAt(x, y) {
            return (view && tileUnder(view, x, y, size, island, drawn, ground)) ?? { x: -1, y: -1 };
        },
        leave() { clearTimeout(waits); const last = stage; stage = null; last?.dispose(); },
    };
}
