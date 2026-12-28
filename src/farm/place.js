// The farm in real depth: the hill (scene3d/hillside.js) with beds of dug earth and what grows in them. Which plants, how high and how many: src/data/crops.js.
import { calm } from '../calm.js';
import { GONE_AFTER, pile, shaken } from '../clear/loose.js';
import { BEDS, CROPS, WEED } from '../data/crops.js';
import { BUILDS } from '../data/farmBuilds.js';
import { FIELDS, PATH } from '../data/farmFields.js';
import { FIELD_PLANTS, WINTER_PLANTS, inWinter } from '../data/farmland.js';
import { RUBBLE } from '../data/rubble.js';
import { isWinter } from '../kit/winter.js';
import { smooth } from '../scene3d/ground.js';
import { blend, createHillside } from '../scene3d/hillside.js';
import { sizeOf } from '../unpacked.js';
import { bedMesh, edgeMeshes, heapAt, roomOf, spotIn, turfMesh } from './bed.js';
import { beePicture, beesAt } from './bees.js';
import { layBuilding } from './buildings.js';
import { pathMesh, rowsBetween, shadeAlong, stepped, stonesAlong, wallLine } from './ground.js';
import { basketAt, fieldIn, plantsIn, sitesAt } from './layout.js';
import { layLight, litArts } from './lit.js';
import { dusted } from './dusted.js';
import { createPoured } from './poured.js';
import { signOf } from './stake.js';
import { TURF, turfRow } from './turf.js';

const EARTH = { dry: [1.12, 1.12, 1.1], wet: [0.72, 0.68, 0.7], snowy: { dry: [1.34, 1.28, 1.16], wet: [0.86, 0.8, 0.74] } }, UNDUG = { heap: 0.2, part: 0.86 }; // colours over the painted earth; the earth of a bed that is not cleared yet: shares of its heap and size
const STONES = { wall: { art: 'farm/wall', tall: 0.95 }, edge: { art: 'farm/edging', tall: 0.36 } }, NET = 0.36, GRASS = 0.3; // pictures of field stones, units high; how fine the net of the ground is; how high the grass round a bed stands
const FINGER = 48, LOW_PX = 480, SPROUT = 0.42; // px; units high
const RISING_MS = 900, SPRING_MS = 720, APART_MS = 45, SETTLED_MS = GONE_AFTER * 1000 + 60; // a plant shoots up, one after the other; until everything at a bed stands still again
const LOOKS = { whole: '', cracked: '-cracked', gone: '-rest' };
const HANGS = { high: 0.84, wide: 1.06, pale: [1.02, 0.94, 0.76, 0.22] }; // a thirsty plant
const DRAGON = 1.9, BASKET = 0.8, STAKE = 0.72; // units high

/** From small to full size, a little beyond it and back. t: 0..1 */
const shoots = (t) => (t >= 1 ? 1 : 1 - (1 - t) ** 2 * Math.cos(t * 7.5));
const heapOf = ({ stage }, { high }) => (stage === 'stones' ? UNDUG.heap * high : high);
const artOf = (crop, stage) => `farm/${crop}-${stage}`;
/** What of a crop is seen: null where there is only earth. */
const plantOf = ({ crop, stage }) => {
    if (['stones', 'bare', 'sown'].includes(stage)) return null;
    const { high, count, art } = CROPS[crop].plants;
    return { art: stage === 'sprout' ? 'farm/sprout' : art?.[stage] ?? artOf(crop, stage), high: stage === 'sprout' ? SPROUT : high[stage], count: stage === 'sprout' ? [3, 4] : count };
};
const ARTS = ['map/ground/gravel', 'farm/soil', 'farm/soil-hard', ...TURF, STONES.wall.art, STONES.edge.art, 'things/basket', 'farm/can', WEED.art, 'farm/sprout', ...Object.values(BUILDS).map(({ art }) => art), ...Object.entries(CROPS).flatMap(([crop, { fruit, sign = fruit }]) => [sign, ...['leaves', 'tall', 'ripe'].map((stage) => plantOf({ crop, stage }).art)])];

/** canvas, light, lost: as for the hill; bees: whether they fly now; rubble: the kinds of data/rubble.js that still lie there. -> null where it cannot be shown, else its stand, hop, show and leave, and
 *   bed(id, look, fresh)   look: { crop, stage, grown, dry, weeds, pieces: as piecesOn() of care/crops.js } what is seen there now; fresh: it has just changed, the plants shoot up, a stone cracks or comes away
 *   pour(id, work)         'water' | 'sow': the can comes, or seed falls
 *   site(id, state, fresh) something of data/farmBuilds.js: 'open' could be built, 'built' stands there; fresh: it has just been built
 *   boxOf(id)              the bed with its plants, or such a thing, on the screen, px: { x, y, width, height }
 *   behind()               whether such things stand behind the beds
 *   rear(id)               whether a bed or such a thing lies so far back that a question above the dragon would hide it
 *   dragonAt(id)           where the dragon stands when it works there, px, as for stand(); null: beside the first bed, before anything is chosen
 *   basket()               where the basket stands, px: { x, y }
 *   painted(now) */
export async function createFarmPlace(canvas, { light, lost, rubble = [], bees = false }) {
    const looks = new Map(), springs = new Map(), struck = new Map(), soils = new Map(); // bed -> what is seen there; bed -> when its plants began to shoot up; bed -> id of the piece that was struck then; the pictures of the earth
    const sites = new Map(), rising = new Map(); // what is built or could be -> 'open' | 'built'; since when it comes up
    const seasonal = (plants) => (isWinter(light) ? inWinter(plants) : plants), tufts = [...new Set(seasonal(Object.values(FIELDS).flatMap((one) => one.tufts)).map(({ art }) => art))];
    const arts = [...ARTS, ...tufts, ...litArts(light), ...rubble.flatMap((kind) => Object.values(LOOKS).map((end) => `clear/${kind}${end}`))];
    const onWhite = isWinter(light) ? blend(light.place, [...light.things, 0], 0.55) : null; // the light on beds and plants: on snow a dark bed is hard to read by night
    const onEarth = { dry: blend(light.place, [...light.things, 0], 0.5), wet: blend(light.place, [...light.things, 0], 0.12) }; // and by night dry earth and wet earth would look the same: what is dry is pale
    let field = null, turf = null, at = null, laidFor = null, drawn = new Map(); // drawn: bed -> keys of its sheets
    const place = await createHillside(canvas, { light, plants: isWinter(light) ? WINTER_PLANTS : FIELD_PLANTS, arts: [...new Set(arts)], outside: [...Object.values(BUILDS).map(({ art }) => art), ...Object.values(STONES).map(({ art }) => art), ...tufts], shape, laid, lost });
    if (!place) return null;
    const { stage, height, picture } = place.land;
    const poured = createPoured({ stage, floor: (bed, x, z) => height(bed.x + x, bed.z + z) + heapAt(bed.high, bed, x, z), can: () => picture('farm/can'), light: light.things });

    function shape(hill, seen, low, ends) {
        field = fieldIn(seen, low);
        return { height: stepped(hill, field.steps), step: NET, rowsAt: rowsBetween(field.steps, { ...ends, step: NET }) };
    }
    /** The picture of the earth, 'farm/soil' or 'farm/soil-hard', with snow on it if it lies. */
    function soil(name) { if (!soils.has(name)) soils.set(name, isWinter(light) ? dusted(laidFor.picture(name)) : laidFor.picture(name)); return soils.get(name); }
    /** How a picture of stones lies along a line. */
    function stonesOf({ art, tall }) { const [w, h] = sizeOf(laidFor.picture(art)); return { tall, long: (tall * w) / h }; }
    function layWalls() {
        const { left, right } = laidFor.seen();
        field.steps.forEach((step, i) => {
            const line = wallLine(laidFor.height, step, left * 1.5 - 1, right * 1.5 + 1);
            laidFor.stage.mesh(`wall-${i}`, stonesAlong(line, stonesOf(STONES.wall)), laidFor.picture(STONES.wall.art), { edges: true });
            laidFor.stage.mesh(`wall-shade-${i}`, shadeAlong(laidFor.height, line, 0.34, 0.5), laidFor.picture('map/ground/gravel'), { soft: true });
        });
    }
    function laid(land) {
        laidFor = land;
        const seen = land.seen(), { beds } = field, [x, z] = basketAt(seen, beds);
        land.stage.mesh('path', pathMesh(land.height, smooth(field.path), PATH), soil('farm/soil-hard'), { soft: true });
        layWalls();
        seasonal(field.tufts).forEach((tuft, i) => land.plant(`tuft-${i}`, { ...tuft, turned: i % 2 === 1 }));
        at = { beds: new Map(BEDS.map((id, i) => [id, { ...beds[i], seed: i + 1 }])), basket: [x, land.height(x, z), z], ...placesIn(seen, [x, z]) };
        const basket = land.picture('things/basket'), [w, h] = sizeOf(basket);
        land.stage.sheet('basket-shadow', { at: [x + 0.05, at.basket[1], z - 0.02], width: BASKET * w / h * 1.2, height: BASKET * 0.34, below: 0.5, picture: land.shadow, onTop: true, shared: true });
        land.stage.sheet('basket', { at: at.basket, width: (BASKET * w) / h, height: BASKET, below: 0.03, picture: basket, foot: 0.05, tufts: true, shared: true, light: light.things });
        for (const id of looks.keys()) lay(id);
        for (const id of sites.keys()) raise(id);
    }
    function placesIn(seen, basket) { const { behind, places } = sitesAt(seen, canvas.clientHeight <= LOW_PX, basket); return { behind, sites: new Map(Object.keys(BUILDS).map((id, i) => [id, places[i]])) }; }
    function raise(id, now = performance.now()) {
        layBuilding(laidFor, id, at.sites.get(id), sites.get(id), rising.has(id) ? shoots(Math.max(0.05, Math.min(1, (now - rising.get(id)) / RISING_MS))) : 1, light);
        if (sites.get(id) === 'built' && !rising.has(id)) layLight(laidFor, id, at.sites.get(id), light); // the lamp is lit when it stands
    }
    function flyBees(now) {
        const { x, z, size } = at.sites.get('hive'), high = BUILDS.hive.high * size, y = height(x, z);
        beesAt(now / 1000, high).forEach((bee, i) => stage.sheet(`bee-${i}`, { at: [x + bee.x, y + bee.y, z + 0.1], width: bee.size * 1.33 * (bee.turned ? -1 : 1), height: bee.size, picture: beePicture(), onTop: true, shared: true, light: light.things }));
    }

    /** The earth of a bed, and its plants at the size they have at this moment. */
    function lay(id, now = performance.now()) {
        const look = looks.get(id), bed = at.beds.get(id), one = laidFor, keys = [];
        one.stage.mesh(`earth-${id}`, bedMesh(one.height, bed, { seed: bed.seed, part: look.stage === 'stones' ? UNDUG.part : 1, high: heapOf(look, bed), colour: (onWhite ? EARTH.snowy : EARTH)[look.dry ? 'dry' : 'wet'], dug: look.stage !== 'stones' }), soil(look.stage === 'stones' ? 'farm/soil-hard' : 'farm/soil'), { soft: true });
        one.stage.lightOn(`earth-${id}`, onWhite ?? onEarth[look.dry ? 'dry' : 'wet']);
        if (bed.edged && look.stage !== 'stones') {
            const { stones, shade } = edgeMeshes(one.height, bed, { seed: bed.seed, ...stonesOf(STONES.edge) });
            one.stage.mesh(`edge-shade-${id}`, shade, one.picture('map/ground/gravel'), { soft: true });
            one.stage.mesh(`edge-${id}`, stones, one.picture(STONES.edge.art), { edges: true });
        }
        turf ??= turfRow(TURF.map((name) => one.picture(name)), Boolean(onWhite));
        if (!bed.edged || look.stage === 'stones') one.stage.mesh(`turf-${id}`, turfMesh(one.height, bed, { seed: bed.seed, part: look.stage === 'stones' ? UNDUG.part : 1, tall: GRASS, long: GRASS * 8 }), turf, { edges: true });
        else one.stage.remove(`turf-${id}`);
        sheets(id, look, bed, keys, now);
        for (const key of drawn.get(id) ?? []) if (!keys.includes(key)) one.stage.remove(key);
        drawn.set(id, keys);
    }
    function sheets(id, look, bed, keys, now) {
        const { stage: on, height: ground, picture: art } = laidFor, since = springs.get(id);
        const put = (key, { x, z, high, wide = 1, name, turned = false, own = onWhite, image = art(name) }) => {
            const [w, h] = sizeOf(image), width = (high * w * wide) / h, px = bed.x + x, pz = bed.z + z;
            keys.push(key);
            on.sheet(key, { at: [px, ground(px, pz) + 0.02 + heapAt(heapOf(look, bed), bed, x, z), pz], width: turned ? -width : width, height: high, below: 0.02, picture: image, onTop: true, foot: high * 0.05, tufts: true, shared: true, ...(own ? { light: own } : {}) });
        };
        const plant = plantOf(look);
        if (plant) {
            const pale = (onWhite ?? light.place).map((one, i) => (i === 3 ? Math.max(one, HANGS.pale[3]) : one * HANGS.pale[i])), thirsty = look.dry && look.stage !== 'ripe';
            plantsIn(bed, plant.count, bed.seed).forEach(({ x, z, size, turned }, i) => {
                const come = since === undefined ? 1 : shoots(Math.max(0.05, Math.min(1, (now - since - i * APART_MS) / SPRING_MS))), high = plant.high * size * (0.74 + 0.26 * look.grown) * come;
                put(`plant-${id}-${i}`, { x, z, high: high * (thirsty ? HANGS.high : 1), wide: thirsty ? HANGS.wide : 1, name: plant.art, turned, ...(thirsty && { own: pale }) });
            });
        }
        for (const { id: piece, kind, at: [x, z], state } of look.pieces ?? []) {
            const seconds = struck.get(id) === piece && since !== undefined ? (now - since) / 1000 : -1, part = state === 'gone' ? pile(seconds) : 1;
            if (!part) continue;
            const { high } = RUBBLE[kind], whole = sizeOf(art(`clear/${kind}`)), name = `clear/${kind}${LOOKS[state]}`, [w, h] = sizeOf(art(name)); // every state is as wide as the whole piece
            const spot = spotIn(bed, x, z);
            put(`piece-${piece}`, { x: spot.x + shaken(seconds) * high, z: spot.z, high: ((high * whole[0]) / whole[1]) * (h / w) * part, wide: 1 / part, name });
        }
        if (look.weeds) for (const [i, [x, z]] of WEED.at.entries()) put(`weed-${id}-${i}`, { ...spotIn(bed, x, z), high: WEED.high * (1 + 0.2 * Math.sin(bed.seed * 3 + i)), name: WEED.art, turned: i % 2 === 1 });
        if (look.crop) { const sign = signOf(look.crop, art(CROPS[look.crop].sign ?? CROPS[look.crop].fruit)); put(`sign-${id}`, { ...spotIn(bed, Math.sign(bed.x) * 0.36, 0.36), high: STAKE, image: sign, own: light.mates }); }
    }

    return {
        ...place,
        bed(id, look, fresh = false) {
            const before = looks.get(id)?.pieces ?? [], hit = look.pieces?.find(({ state }, i) => before[i] && before[i].state !== state);
            if (hit) struck.set(id, hit.id);
            looks.set(id, look);
            if ((fresh || hit) && !calm()) springs.set(id, performance.now()); else springs.delete(id);
            lay(id);
        },
        pour(id, work) { if (!calm()) poured.start(id, work); },
        site(id, state, fresh = false) {
            sites.set(id, state);
            if (fresh && !calm()) rising.set(id, performance.now());
            raise(id);
        },
        behind: () => at.behind,
        rear: (id) => (at.sites.has(id) ? at.behind : Boolean(at.beds.get(id)?.rear)),
        boxOf(id) {
            if (sites.has(id)) {
                const { x, z, size } = at.sites.get(id), { art, high } = BUILDS[id], [w, h] = sizeOf(picture(art)), foot = place.land.pxOf([x, height(x, z), z]), tall = high * size * foot.unit, wide = (tall * w) / h;
                return { x: foot.x - wide / 2, y: foot.y - Math.max(FINGER, tall), width: wide, height: Math.max(FINGER, tall) };
            }
            const bed = at.beds.get(id), { left, right, back, front } = roomOf(bed, bed.seed), middle = (left + right) / 2, low = place.land.pxOf([middle, height(middle, front), front]), top = place.land.pxOf([middle, height(middle, back) + bed.high, back]);
            const wide = Math.max(FINGER, (right - left) * low.unit), tall = Math.max(FINGER, low.y - top.y);
            return { x: low.x - wide / 2, y: low.y - tall, width: wide, height: tall };
        },
        dragonAt(id) {
            const [x, z] = (at.sites.get(id) ?? at.beds.get(id ?? BEDS[0])).stand, { x: left, y, unit } = place.land.pxOf([x, height(x, z), z]);
            return { x: left, y, tall: DRAGON * unit };
        },
        basket: () => { const { x, y, unit } = place.land.pxOf(at.basket); return { x, y: y - BASKET * 0.55 * unit }; },
        /** Whether something falls or springs up now, and wants more pictures than a still field. */
        moves: () => springs.size > 0 || rising.size > 0 || poured.falls(),
        /** A plant that has just come up is laid anew with every picture until it stands. */
        painted(now = performance.now()) {
            for (const [id, since] of [...springs]) {
                if (now - since < SETTLED_MS) { sheets(id, looks.get(id), at.beds.get(id), [], now); continue; }
                springs.delete(id);
                lay(id);
            }
            for (const [id, since] of [...rising]) { if (now - since >= RISING_MS) rising.delete(id); raise(id, now); }
            if (bees && sites.get('hive') === 'built' && !calm()) flyBees(now);
            poured.painted((id) => at.beds.get(id), now);
            return place.painted(now);
        },
        stage, picture,
    };
}
