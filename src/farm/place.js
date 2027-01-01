// The farm in real depth: the hill (scene3d/hillside.js) with beds of dug earth and what grows in them. Which plants, how high and how many: src/data/crops.js.
import { calm } from '../calm.js';
import { GONE_AFTER, pile, shaken } from '../clear/loose.js';
import { BEDS, CROPS, WEED } from '../data/crops.js';
import { BUILDS } from '../data/farmBuilds.js';
import { FIELDS, PATH } from '../data/farmFields.js';
import { farBehind } from '../data/backdrops.js';
import { FIELD_PLANTS } from '../data/farmland.js';
import { RUBBLE } from '../data/rubble.js';
import { smooth } from '../scene3d/ground.js';
import { blend, createHillside, onBuilt } from '../scene3d/hillside.js';
import { sizeOf } from '../unpacked.js';
import { bedMesh, edgeMeshes, heapAt, roomOf, spotIn, turfMesh } from './bed.js';
import { beePicture, beesAt } from './bees.js';
import { layBuilding } from './buildings.js';
import { BASKET_ARTS, fullBasket } from './full-basket.js';
import { pathMesh, rowsBetween, stepped, tuftsAlong } from './ground.js';
import { HEAPED, heapOfEarth } from './heaped.js';
import { basketAt, fieldIn, plantsIn, sitesAt } from './layout.js';
import { layLight, litArts } from './lit.js';
import { isOpen } from './open-way.js';
import { createPoured } from './poured.js';
import { signOf } from './stake.js';
import { LIT, TUFT, TURF, turfRow } from './turf.js';
import { WALL_ARTS, layWalls, stonesOf } from './walls.js';

const EARTH = { dry: [1.12, 1.12, 1.1], wet: [0.72, 0.68, 0.7] }, UNDUG = { heap: 0.2, part: 0.86 }, STONES = 0.4; // colours over the painted earth; the earth of a bed that is not cleared yet: shares of its heap and size; how high what lies on it stands, units
const EDGE = { art: 'farm/edging', tall: 0.36 }, NET = 0.36, GRASS = 0.3; // pictures of field stones, units high; how fine the net of the ground is; how high the grass round a bed stands
const WELL = 'farm/well-far'; // of FIELD_PLANTS
const FINGER = 48, LOW_PX = 480, SPROUT = 0.42; // px; units high
const RISING_MS = 900, SPRING_MS = 720, APART_MS = 45, SETTLED_MS = GONE_AFTER * 1000 + 60; // a plant shoots up, one after the other; until everything at a bed stands still again
const LOOKS = { whole: '', cracked: '-cracked', gone: '-rest' };
const HANGS = { high: 0.84, wide: 1.06, pale: [1.02, 0.94, 0.76, 0.22] }; // a thirsty plant
const HEAP = { plant: 0.8, least: 0.3, most: 0.52, lit: { dry: 1.02, wet: 1.22 } }; // the earth round the foot of a plant: how wide by the width of the plant, units at least and at most; as light as the bed, whose clods the sun strikes
const SHADE = { wide: 1.16, deep: 0.24 }; // under what lies on a bed that is not cleared yet, by its width
const DRAGON = 1.9, BASKET = 0.8, STAKE = 0.72; // units high

/** From small to full size, a little beyond it and back. t: 0..1 */
const shoots = (t) => (t >= 1 ? 1 : 1 - (1 - t) ** 2 * Math.cos(t * 7.5));
const heapOf = ({ stage }, { high }) => (stage === 'stones' ? UNDUG.heap * high : high);
const artOf = (crop, stage) => `farm/${crop}-${stage}`;
/** What of a crop is seen: null where there is only earth. */
const plantOf = ({ crop, stage }) => {
    if (['stones', 'bare', 'sown'].includes(stage)) return null;
    const { high, count, art, foot } = CROPS[crop].plants;
    return { art: stage === 'sprout' ? 'farm/sprout' : art?.[stage] ?? artOf(crop, stage), high: stage === 'sprout' ? SPROUT : high[stage], count: stage === 'sprout' ? [3, 4] : count, foot: foot?.[stage] ?? 0 };
};
const ARTS = [...WALL_ARTS, 'farm/soil', 'farm/soil-hard', PATH.art, ...TURF, EDGE.art, ...BASKET_ARTS, 'farm/can', WEED.art, 'farm/sprout', ...Object.values(BUILDS).map(({ art }) => art), ...Object.entries(CROPS).flatMap(([crop, { fruit, sign = fruit }]) => [sign, ...['leaves', 'tall', 'ripe'].map((stage) => plantOf({ crop, stage }).art)])];

/** canvas, light, lost: as for the hill; bees: whether they fly now; rubble: the kinds of data/rubble.js that still lie there; turned(): all lies anew, the window has another size. -> null where it cannot be shown, else its stand, hop, show and leave, and
 *   bed(id, look, fresh)   look: { crop, stage, grown, dry, weeds, pieces: as piecesOn() of care/crops.js } what is seen there now; fresh: it has just changed, the plants shoot up, a stone cracks or comes away
 *   pour(id, work)         'water' | 'sow': the can comes, or seed falls
 *   site(id, state, fresh) something of data/farmBuilds.js: 'open' could be built, 'built' stands there; fresh: it has just been built
 *   boxOf(id)              the bed with its plants, or such a thing, on the screen, px: { x, y, width, height }
 *   behind()               whether such things stand behind the beds
 *   rear(id)               whether a bed or such a thing lies so far back that a question above the dragon would hide it
 *   dragonAt(id)           where the dragon stands when it works there, px, as for stand(); null: beside the first bed, before anything is chosen
 *   go(from, to, tells)    it goes there; resolves when it has come
 *   basket()               where the basket stands, px: { x, y }
 *   fill(berries, treats)  what is seen in it: so many berries, and ids of data/foods.js
 *   thingBox(id)           what else is there to be touched, 'well' or 'basket', on the screen, px: { x, y, width, height }
 *   seenFrom(), painted(now) */
export async function createFarmPlace(canvas, { light, lost, rubble = [], bees = false, turned }) {
    const looks = new Map(), springs = new Map(), struck = new Map(); // bed -> what is seen there; bed -> when its plants began to shoot up; bed -> id of the piece that was struck then
    const sites = new Map(), rising = new Map(); // what is built or could be -> 'open' | 'built'; since when it comes up
    const tufts = [...new Set(Object.values(FIELDS).flatMap((one) => one.tufts).map(({ art }) => art))];
    const arts = [...ARTS, ...tufts, ...litArts(light), ...rubble.flatMap((kind) => Object.values(LOOKS).map((end) => `clear/${kind}${end}`))];
    const onEarth = { dry: blend(light.place, [...light.things, 0], 0.5), wet: blend(light.place, [...light.things, 0], 0.12) }; // and by night dry earth and wet earth would look the same: what is dry is pale
    const heaps = new Map(); // earth round a foot: which piece -> its picture
    let field = null, turf = null, at = null, laidFor = null, drawn = new Map(), full = null; // drawn: bed -> keys of its sheets; full: the basket with what lies in it, one picture
    const place = await createHillside(canvas, { light, plants: FIELD_PLANTS, arts: [...new Set(arts)], far: farBehind('field'), shape, laid, lost });
    if (!place) return null;
    const { stage, height, picture } = place.land;
    const poured = createPoured({ stage, floor: (bed, x, z) => height(bed.x + x, bed.z + z) + heapAt(bed.high, bed, x, z), can: () => picture('farm/can'), light: light.things });

    const standOf = (id) => (at.sites.get(id) ?? at.beds.get(id ?? BEDS[0])).stand;
    function shape(hill, seen, low, ends) {
        field = fieldIn(seen, low);
        return { height: stepped(hill, field.steps), step: NET, rowsAt: rowsBetween(field.steps, { ...ends, step: NET }) };
    }
    function laid(land) {
        laidFor = land;
        const seen = land.seen(), { beds } = field, [x, z] = basketAt(seen, beds);
        land.stage.mesh('path', pathMesh(land.height, smooth(field.path), PATH), land.picture(PATH.art), { soft: true, plain: true });
        land.stage.mesh('path-tufts', tuftsAlong(land.height, smooth(field.path), PATH.half, TUFT), land.picture(TURF[1]), { edges: true });
        layWalls(land, field.steps);
        field.tufts.forEach((tuft, i) => land.plant(`tuft-${i}`, { ...tuft, turned: i % 2 === 1 }));
        at = { beds: new Map(BEDS.map((id, i) => [id, { ...beds[i], seed: i + 1 }])), basket: [x, land.height(x, z), z], ...placesIn(seen, [x, z]) };
        layBasket(land);
        for (const id of looks.keys()) lay(id);
        for (const id of sites.keys()) raise(id);
        turned();
    }
    function layBasket(land) {
        const basket = full ?? land.picture('things/basket'), [w, h] = sizeOf(basket), [x, y, z] = at.basket;
        land.stage.sheet('basket-shadow', { at: [x + 0.05, y, z - 0.02], width: BASKET * w / h * 1.2, height: BASKET * 0.34, below: 0.5, picture: land.shadow, onTop: true, shared: true });
        land.stage.sheet('basket', { at: at.basket, width: (BASKET * w) / h, height: BASKET, below: 0.03, picture: basket, foot: 0.05, tufts: true, shared: true, light: light.things });
    }
    function placesIn(seen, basket) { const { behind, places } = sitesAt(seen, canvas.clientHeight <= LOW_PX, basket); return { behind, sites: new Map(Object.keys(BUILDS).map((id, i) => [id, places[i]])) }; }
    const turfOf = (land) => (turf ??= turfRow(TURF.map((name) => land.picture(name))));
    function raise(id, now = performance.now()) {
        layBuilding(laidFor, id, at.sites.get(id), sites.get(id), rising.has(id) ? shoots(Math.max(0.05, Math.min(1, (now - rising.get(id)) / RISING_MS))) : 1, light, turfOf(laidFor));
        if (sites.get(id) === 'built' && !rising.has(id)) layLight(laidFor, id, at.sites.get(id), light); // the lamp is lit when it stands
    }
    function flyBees(now) {
        const { x, z, size } = at.sites.get('hive'), high = BUILDS.hive.high * size, y = height(x, z);
        beesAt(now / 1000, high).forEach((bee, i) => stage.sheet(`bee-${i}`, { at: [x + bee.x, y + bee.y, z + 0.1], width: bee.size * 1.33 * (bee.turned ? -1 : 1), height: bee.size, picture: beePicture(), onTop: true, shared: true, light: light.things }));
    }

    /** The earth of a bed, and its plants at the size they have at this moment. */
    function lay(id, now = performance.now()) {
        const look = looks.get(id), bed = at.beds.get(id), one = laidFor, keys = [];
        one.stage.mesh(`earth-${id}`, bedMesh(one.height, bed, { seed: bed.seed, part: look.stage === 'stones' ? UNDUG.part : 1, high: heapOf(look, bed), colour: EARTH[look.dry ? 'dry' : 'wet'], dug: look.stage !== 'stones' }), one.picture(look.stage === 'stones' ? 'farm/soil-hard' : 'farm/soil'), { soft: true });
        one.stage.lightOn(`earth-${id}`, onEarth[look.dry ? 'dry' : 'wet']);
        if (bed.edged && look.stage !== 'stones') {
            const { stones, shade } = edgeMeshes(one.height, bed, { seed: bed.seed, ...stonesOf(one, EDGE) });
            one.stage.mesh(`edge-shade-${id}`, shade, one.picture('map/ground/gravel'), { soft: true });
            one.stage.mesh(`edge-${id}`, stones, one.picture(EDGE.art), { edges: true });
            one.stage.lightOn(`edge-${id}`, onBuilt(light));
        } else for (const key of [`edge-shade-${id}`, `edge-${id}`]) one.stage.remove(key);
        if (!bed.edged || look.stage === 'stones') one.stage.mesh(`turf-${id}`, turfMesh(one.height, bed, { seed: bed.seed, part: look.stage === 'stones' ? UNDUG.part : 1, tall: GRASS, long: GRASS * 8, tint: LIT }), turfOf(one), { edges: true });
        else one.stage.remove(`turf-${id}`);
        sheets(id, look, bed, keys, now);
        for (const key of drawn.get(id) ?? []) if (!keys.includes(key)) one.stage.remove(key);
        drawn.set(id, keys);
    }
    function sheets(id, look, bed, keys, now) {
        const { stage: on, height: ground, picture: art } = laidFor, since = springs.get(id), damp = look.dry ? 'dry' : 'wet', earth = onEarth[damp].map((one, i) => one * (i < 3 ? EARTH[damp][i] * HEAP.lit[damp] : 1));
        const put = (key, { x, z, high, wide = 1, name, turned = false, own = null, image = art(name), heaped = 0, foot = 0, shade = false }) => {
            const [w, h] = sizeOf(image), width = (high * w * wide) / h, px = bed.x + x, pz = bed.z + z;
            keys.push(key);
            const y = ground(px, pz) + 0.02 + heapAt(heapOf(look, bed), bed, x, z);
            on.sheet(key, { at: [px, y + foot * high, pz], width: turned ? -width : width, height: high, below: 0.02, picture: image, onTop: true, foot: high * 0.05, cut: Math.max(0, -foot), tufts: true, shared: true, ...(own ? { light: own } : {}) });
            if (shade) {
                keys.push(`${key}-shade`);
                on.sheet(`${key}-shade`, { at: [px, y, pz - 0.02], width: width * SHADE.wide, height: width * SHADE.deep, below: 0.5, picture: laidFor.shadow, onTop: true, shared: true });
            }
            if (!heaped) return;
            const round = Math.max(HEAP.least, Math.min(HEAP.most, width * heaped)), piece = turned ? 1 : 2;
            keys.push(`${key}-earth`);
            on.sheet(`${key}-earth`, { at: [px, y, pz + 0.01], width: turned ? -round : round, height: round * HEAPED.shape, below: HEAPED.below, picture: heaps.get(piece) ?? heaps.set(piece, heapOfEarth(art('farm/soil'), piece)).get(piece), onTop: true, shared: true, light: earth });
        };
        const plant = plantOf(look);
        if (plant) {
            const pale = light.place.map((one, i) => (i === 3 ? Math.max(one, HANGS.pale[3]) : one * HANGS.pale[i])), thirsty = look.dry && look.stage !== 'ripe';
            plantsIn(bed, plant.count, bed.seed).forEach(({ x, z, size, turned }, i) => {
                const come = since === undefined ? 1 : shoots(Math.max(0.05, Math.min(1, (now - since - i * APART_MS) / SPRING_MS))), high = plant.high * size * (0.74 + 0.26 * look.grown) * come;
                put(`plant-${id}-${i}`, { x, z, high: high * (thirsty ? HANGS.high : 1), wide: thirsty ? HANGS.wide : 1, name: plant.art, turned, foot: plant.foot, heaped: HEAP.plant, ...(thirsty && { own: pale }) });
            });
        }
        for (const { id: piece, kind, at: [x, z], state } of look.pieces ?? []) {
            const seconds = struck.get(id) === piece && since !== undefined ? (now - since) / 1000 : -1, part = state === 'gone' ? pile(seconds) : 1;
            if (!part) continue;
            const { high } = RUBBLE[kind], whole = sizeOf(art(`clear/${kind}`)), name = `clear/${kind}${LOOKS[state]}`, [w, h] = sizeOf(art(name)); // every state is as wide as the whole piece
            const spot = spotIn(bed, x, z);
            put(`piece-${piece}`, { x: spot.x + shaken(seconds) * high, z: spot.z, high: ((high * whole[0]) / whole[1]) * (h / w) * part, wide: 1 / part, name, shade: state !== 'gone' });
        }
        if (look.weeds) for (const [i, [x, z]] of WEED.at.entries()) put(`weed-${id}-${i}`, { ...spotIn(bed, x, z), high: WEED.high * (1 + 0.2 * Math.sin(bed.seed * 3 + i)), name: WEED.art, turned: i % 2 === 1, heaped: HEAP.plant });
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
            const wide = Math.max(FINGER, (right - left) * low.unit), tall = Math.max(FINGER, low.y - top.y + (looks.get(id)?.stage === 'stones' ? STONES * low.unit : 0));
            return { x: low.x - wide / 2, y: low.y - tall, width: wide, height: tall };
        },
        thingBox(id) {
            const plant = FIELD_PLANTS.find(({ art }) => art === WELL), { x, z } = canvas.clientHeight <= LOW_PX ? { ...plant, ...plant.low } : plant;
            const [at3, high, art] = id === 'well' ? [[x, height(x, z), z], plant.height, WELL] : [at.basket, BASKET, 'things/basket'];
            const [w, h] = sizeOf(picture(art)), foot = place.land.pxOf(at3), tall = Math.max(FINGER, high * foot.unit), wide = Math.max(FINGER, (high * foot.unit * w) / h);
            return { x: foot.x - wide / 2, y: foot.y - tall, width: wide, height: tall };
        },
        dragonAt(id) {
            const [x, z] = standOf(id), { x: left, y, unit } = place.land.pxOf([x, height(x, z), z]);
            return { x: left, y, tall: DRAGON * unit };
        },
        /** The dragon goes from one bed or thing to another, on foot where nothing lies before it. tells: { heads, went }, see go() of the hill */
        go(from, to, tells) { return place.go(this.dragonAt(to), { ...tells, leaps: !isOpen(standOf(from), standOf(to), [...at.beds.values()].map((bed) => roomOf(bed, bed.seed)), height) }); },
        fill(berries, treats) {
            full = fullBasket(picture, berries, treats);
            layBasket(laidFor);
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
        seenFrom: () => place.seenFrom(),
        stage, picture,
    };
}
