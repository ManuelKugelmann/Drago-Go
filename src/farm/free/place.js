// The free field in real depth: grass inside a wall of field stones, beds wherever the child lays them, seen at a slant from above. What grows: src/data/crops.js; where: care/plots.js.
import { artPath } from '../../art.js';
import { calm } from '../../calm.js';
import { cornersOf, fits, within } from '../../care/plots.js';
import { plantsOf } from '../../care/rows.js';
import { CROPS } from '../../data/crops.js';
import { ROUND, WALL_LINE, WAY_IN } from '../../data/freeField.js';
import { PATH } from '../../data/farmFields.js';
import { FORMS, GRASS } from '../../data/schoolway.js';
import { driftAt } from '../../scene3d/drifts.js';
import { fitted } from '../../scene3d/fitted.js';
import { groundMesh, smooth } from '../../scene3d/ground.js';
import { blend, onBuilt } from '../../scene3d/hillside.js';
import { createStage } from '../../scene3d/stage.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';
import { bedMesh, heapAt, turfMesh } from '../bed.js';
import { pathMesh, shadeAlong, stonesAlong, tuftsAlong } from '../ground.js';
import { signOf } from '../stake.js';
import { LIT, TUFT, TURF, turfRow } from '../turf.js';
import { WALL } from '../walls.js';
import { DOWN, eyeOver, groundUnder, pointOf } from './eye.js';
import { crestAlong, flagOf, plantMeshes, runsOut, stringMeshes } from './meshes.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85, DRAGON = 1.75, CLOSER = 0.7; // of the live dragon's canvas; metres high; metres
const HIGH = 0.17, ROUNDED = 0.3, EARTH = { dry: [1.12, 1.12, 1.1], wet: [0.72, 0.68, 0.7] }, LEAN = DOWN * 0.62, SPROUT = 0.34, SMALL = 0.82; // metres; colours over the earth; how far plants lean away; how high a sprout is; plants stand closer here than in the old beds
const PEG = 0.62, FLAG = 1, SIGN = 0.62, SHOOTS_MS = 700, STRING = { free: [0.96, 0.9, 0.74], tight: [0.78, 0.42, 0.3] };
const LAND = { left: -24, right: 24, near: 17, far: -56, step: 0.8 };
const SHAPE = 'map/ground/gravel';

const waves = (x, z) => 0.13 * Math.sin(x * 0.42 + 0.6) + 0.1 * Math.sin(x * 0.7 - z * 0.5) + 0.07 * Math.sin(z * 0.9 + 1.4);
const rises = (x, z) => 0.028 * Math.max(0, -z - 8) ** 1.5 + 0.02 * Math.max(0, Math.abs(x) - 9) ** 1.5; // round the field the land goes up a little
const height = (x, z) => waves(x, z) + rises(x, z);

const plantOf = ({ crop, stage }) => {
    if (!crop || stage === 'bare' || stage === 'sown') return null;
    const { high, art, foot } = CROPS[crop].plants;
    return stage === 'sprout' ? { art: 'farm/sprout', high: SPROUT, foot: 0 } : { art: art?.[stage] ?? `farm/${crop}-${stage}`, high: high[stage] * SMALL, foot: foot?.[stage] ?? 0 };
};
function drawn(wide, high, paint) { const canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high }); paint(canvas.getContext('2d')); return canvas; }
const softSpot = () => drawn(64, 64, (ctx) => { const tone = ctx.createRadialGradient(32, 32, 0, 32, 32, 32); tone.addColorStop(0, 'rgb(24 26 12 / 0.6)'); tone.addColorStop(0.6, 'rgb(24 26 12 / 0.34)'); tone.addColorStop(1, 'rgb(24 26 12 / 0)'); ctx.fillStyle = tone; ctx.fillRect(0, 0, 64, 64); });
function peg(ctx) {
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 2;
    const wood = ctx.createLinearGradient(10, 0, 26, 0); wood.addColorStop(0, '#cfa76e'); wood.addColorStop(1, '#8c6339');
    ctx.fillStyle = wood; ctx.beginPath(); ctx.moveTo(11, 8); ctx.lineTo(24, 5); ctx.lineTo(25, 92); ctx.lineTo(12, 93); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#efe2c0'; ctx.lineWidth = 3; for (const y of [30, 35, 40]) { ctx.beginPath(); ctx.moveTo(11, y); ctx.lineTo(25, y - 2); ctx.stroke(); }
}
function flag(ctx) {
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 2; ctx.fillStyle = '#a97c49';
    ctx.beginPath(); ctx.rect(14, 6, 6, 120); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b5523c'; ctx.beginPath(); ctx.moveTo(20, 10); ctx.quadraticCurveTo(48, 4, 78, 20); ctx.quadraticCurveTo(52, 32, 20, 46); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#f3e7cb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(37, 26, 8, -0.5, 4.2); ctx.stroke(); // it is turned by this one
    ctx.beginPath(); ctx.moveTo(41, 15); ctx.lineTo(45, 22); ctx.lineTo(37, 23); ctx.stroke();
}
const shoots = (t) => (t >= 1 ? 1 : 1 - (1 - t) ** 2 * Math.cos(t * 7.5));

/**
 * canvas; light: of the hour (data/light.js); arts: pictures the child may still choose. -> null where it cannot be shown, else {
 *   look(at)             where the eye looks: { x, z, far } (eye.js)
 *   bed(plot, state, fresh)   state: { crop, stage: 'bare' | 'sown' | 'sprout' | 'leaves' | 'tall' | 'ripe', dry }; fresh: its plants shoot up
 *   away(id)             it is grass again
 *   string(plot, plots)  a string from peg to peg round it, with a flag to turn it by; null: none
 *   groundAt([x, y]), pointOf([x, z], up)   px of the window -> metres of the field, and back: { x, y, unit }
 *   dragon([x, z]), show(live, floor), painted(now), moves(), leave()
 * }
 */
export async function createFreeField(canvas, { light, lost }) {
    const arts = [...new Set([GRASS.ground, PATH.art, WALL.art, SHAPE, ...TURF, 'farm/soil', 'farm/sprout', ...ROUND.map(({ art }) => art), ...Object.entries(CROPS).flatMap(([crop, { fruit, sign, plants }]) => [fruit, ...(sign ? [sign] : []), ...['leaves', 'tall', 'ripe'].map((stage) => plants.art?.[stage] ?? `farm/${crop}-${stage}`)])])];
    const pictures = new Map(await Promise.all(arts.map(async (name) => [name, await unpacked(artPath(name)).catch(() => null)])));
    let stage = null;
    try { stage = [...pictures.values()].some((one) => !one) || !canvas.isConnected ? null : createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) { pictures.forEach((picture) => picture && letGo(picture)); return null; }
    const size = fitted(canvas), picture = (name) => pictures.get(name), spot = softSpot(), turf = turfRow(TURF.map(picture)), pegs = drawn(36, 100, peg), flags = drawn(84, 128, flag), plain = drawn(4, 4, (ctx) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 4, 4); });
    const beds = new Map(), springs = new Map(), onEarth = { dry: blend(light.place, [...light.things, 0], 0.5), wet: blend(light.place, [...light.things, 0], 0.12) }, grown = onBuilt(light);
    let view = null, at = { x: 0, z: 0, far: 20 }, dragon = null, below = 0.09, stands = [0, 0];

    stage.forms({ ...FORMS, sun: light.sun });
    stage.light(light.place);
    canvas.addEventListener('webglcontextlost', () => { if (stage) { leave(); lost(); } });

    const sheet = (key, art, x, z, high, { turned = false, own = null, foot = 0.06 } = {}) => {
        const image = typeof art === 'string' ? picture(art) : art, [w, h] = sizeOf(image), wide = (high * w) / h, y = height(x, z);
        stage.sheet(`${key}-shade`, { at: [x + 0.05, y, z - 0.02], width: wide * 1.05, height: wide * 0.42, below: 0.5, picture: spot, onTop: true, shared: true });
        stage.sheet(key, { at: [x, y, z], width: turned ? -wide : wide, height: high, below: 0.03, picture: image, foot: high * foot, tufts: true, shared: true, haze: [0.8, 0.9, 0.94, z < -12 ? Math.min(0.5, (-12 - z) * 0.045) : 0], light: own ?? grown });
    };
    function lay() {
        const tone = (x, z, normal) => { const lit = Math.max(0, normal[0] * -0.45 + normal[1] * 0.8 + normal[2] * 0.4), drift = driftAt(x, z, GRASS.drift), out = Math.hypot(x / 7.6, (z + 0.5) / 8.4) > 1 ? [0.88, 0.95, 0.86] : [1, 1, 1]; return GRASS.high.map((one, i) => one * drift[i] * out[i] * (GRASS.shade + (1 - GRASS.shade) * lit)); };
        stage.mesh('ground', groundMesh(height, { ...LAND, tile: GRASS.tile, paint: tone }), picture(GRASS.ground));
        const line = smooth(WALL_LINE).map(([x, z], i, all) => { const end = Math.min(i, all.length - 1 - i) / 8; return { x, z, top: height(x, z) + WALL.tall * (0.86 - 0.8 * Math.max(0, 1 - end) ** 2) }; }), [w, h] = sizeOf(picture(WALL.art));
        stage.mesh('wall-shade', shadeAlong(height, line, 0.5, 0.5), picture(SHAPE), { soft: true });
        stage.mesh('wall', stonesAlong(line, { tall: WALL.tall, long: (WALL.tall * w) / h }), picture(WALL.art), { edges: true });
        stage.mesh('crest', crestAlong(line, { wide: 0.42, long: (WALL.tall * w) / h }), picture(WALL.art), { edges: true });
        for (const key of ['wall', 'crest']) stage.lightOn(key, grown);
        stage.mesh('wall-grass', tuftsAlong(height, line.map(({ x, z }) => [x * 0.985, z + 0.1]), 0.08, TUFT, 0.3), picture(TURF[1]), { edges: true });
        stage.mesh('way', runsOut(pathMesh(height, smooth(WAY_IN), PATH), WAY_IN.at(-1), 1.6), picture(PATH.art), { soft: true, plain: true });
        grassAtWay();
        ROUND.forEach(({ art, x, z, high, turned }, i) => sheet(`round-${i}`, art, x, z, high, { turned }));
    }

    /** The tufts beside the way: none in a bed. */
    function grassAtWay() {
        const all = [...beds.values()].map(({ plot }) => plot), runs = [[]];
        for (const at of smooth(WAY_IN).slice(0, -8)) if (all.some((plot) => within(plot, at, 0.4))) runs.push([]); else runs.at(-1).push(at);
        const made = runs.filter((run) => run.length > 1).map((run) => tuftsAlong(height, run, PATH.half, TUFT));
        stage.mesh('way-grass', { positions: made.flatMap((one) => one.positions), uvs: made.flatMap((one) => one.uvs), colors: made.flatMap((one) => one.colors) }, picture(TURF[1]), { edges: true });
    }
    function plants(id, now) {
        const { plot, state, seed } = beds.get(id), plant = plantOf(state);
        if (!plant) { stage.remove(`plants-${id}`); stage.remove(`plants-shade-${id}`); return; }
        const [w, h] = sizeOf(picture(plant.art)), since = springs.get(id), own = { ...plot, turn: (plot.turn * Math.PI) / 180 };
        const spots = plantsOf(plot, state.crop, seed).map(({ x, z, size: part, turned }, i) => ({ x, y: height(x, z) + heapAt(HIGH, own, x - plot.x, z - plot.z), z, turned, high: plant.high * part * (since === undefined ? 1 : shoots(Math.max(0.05, Math.min(1, (now - since - i * 14) / SHOOTS_MS)))) }));
        const made = plantMeshes(spots, { shape: w / h, lean: LEAN, foot: plant.foot, tint: state.dry && state.stage !== 'ripe' ? [1.02, 0.94, 0.76] : [1, 1, 1] });
        stage.mesh(`plants-shade-${id}`, made.shade, spot, { soft: true, plain: true });
        stage.mesh(`plants-${id}`, made.plants, picture(plant.art), { edges: true, plain: true });
        stage.lightOn(`plants-${id}`, grown);
    }
    function laid(id, now = performance.now()) {
        const { plot, state, seed } = beds.get(id), own = { ...plot, turn: (plot.turn * Math.PI) / 180, round: ROUNDED, high: HIGH }, damp = state.dry ? 'dry' : 'wet';
        stage.mesh(`earth-${id}`, bedMesh(height, own, { seed, high: HIGH, colour: EARTH[damp] }), picture('farm/soil'), { soft: true });
        stage.lightOn(`earth-${id}`, onEarth[damp]);
        stage.mesh(`turf-${id}`, turfMesh(height, own, { seed, tall: 0.24, long: 1.9, tint: LIT }), turf, { edges: true });
        const [x, z] = cornersOf(plot, -0.3)[3];
        if (state.crop) sheet(`sign-${id}`, signOf(state.crop, picture(CROPS[state.crop].sign ?? CROPS[state.crop].fruit)), x, z, SIGN, { own: light.mates }); else for (const key of [`sign-${id}`, `sign-${id}-shade`]) stage.remove(key);
        plants(id, now);
    }
    function leave() {
        if (!stage) return;
        size.leave();
        stage.dispose();
        stage = null;
        pictures.forEach(letGo);
    }
    lay();
    const shape = () => [canvas.clientWidth, canvas.clientHeight];
    const see = () => { const [wide, high] = shape(); return eyeOver(at, wide / Math.max(1, high)); };
    return {
        look(next) { at = next; view = null; },
        bed(plot, state, fresh = false) {
            const before = beds.get(plot.id);
            beds.set(plot.id, { plot, state, seed: before?.seed ?? plot.id.charCodeAt(0) - 96 });
            if (fresh && !calm()) springs.set(plot.id, performance.now()); else springs.delete(plot.id);
            laid(plot.id);
            grassAtWay();
        },
        away(id) { beds.delete(id); grassAtWay(); springs.delete(id); for (const key of ['earth', 'turf', 'plants', 'plants-shade', 'sign']) stage.remove(`${key}-${id}`); stage.remove(`sign-${id}-shade`); },
        string(plot, plots = []) {
            if (!plot) { for (const key of ['string', 'metres', 'flag', 'flag-shade', ...[0, 1, 2, 3].flatMap((i) => [`peg-${i}`, `peg-${i}-shade`])]) stage.remove(key); return; }
            const { string, lines } = stringMeshes(plot, height, fits(plots, plot) ? STRING.free : STRING.tight);
            stage.mesh('metres', lines, plain, { soft: true, plain: true });
            stage.mesh('string', string, plain, { soft: true, plain: true });
            cornersOf(plot).forEach(([x, z], i) => sheet(`peg-${i}`, pegs, x, z, PEG, { own: light.things }));
            sheet('flag', flags, ...flagOf(plot), FLAG, { own: light.things });
        },
        groundAt: (px) => groundUnder(view ??= see(), px, shape(), height),
        pointOf: ([x, z], up = 0) => pointOf(view ??= see(), [x, height(x, z) + up, z], shape()),
        dragon(next) { stands = next; },
        tall: () => DRAGON,
        show(canvasNow, floor) { dragon = canvasNow; below = 1 - floor; },
        moves: () => springs.size > 0,
        painted(now = performance.now()) {
            if (!stage || document.hidden) return;
            size.fit();
            for (const [id, since] of [...springs]) { if (now - since > SHOOTS_MS + 1500) springs.delete(id); plants(id, now); }
            const live = dragon?.(), [x, z] = stands;
            if (live?.width) {
                const high = DRAGON / FIGURE / Math.sqrt(Math.cos(DOWN));
                stage.sheet('dragon-shade', { at: [x, height(x, z), z], width: DRAGON * 1.1, height: DRAGON * 0.5, below: 0.5, picture: spot, onTop: true, shared: true });
                const foot = [x, height(x, z), z], { eye } = view ??= see(), nearer = CLOSER / Math.hypot(...eye.map((one, i) => one - foot[i])), part = high * (1 - nearer); // so much towards the eye and as much smaller: it looks the same, and the ground does not cut off its toes
                stage.sheet('dragon', { at: foot.map((one, i) => one + (eye[i] - one) * nearer), width: part * LIVE_ASPECT, height: part, below, picture: live, light: light.dragon });
                stage.repaint('dragon');
            }
            stage.look(view = see());
            stage.draw();
        },
        leave,
    };
}
