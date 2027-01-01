// A house as it is seen from far away: a box along its longest wall with a plain roof, in the colours it has near by (houses.js). A castle gets its keep and
// two turrets, a tower its tip. Pure.
import { cleanRing } from '../skeletonRoof.js';
import { SLOPED } from './house.js';
import { TERRACE, dressOf, isTower, storeyed } from './houses.js';
import { signedArea } from './rings.js';
import { roofRise } from './roof.js';
import { ridgeOf } from './survey.js';
import { templeAfar } from './temple.js';

/** What is smaller is not seen from there. */
const LEAST_M2 = 45;
/** The roof of a house and of a church rises so much for every metre from the eaves inwards. */
const STEEP = Math.tan((SLOPED.pitch * Math.PI) / 180), NAVE_STEEP = 1.19, NAVE_SHARE = 0.55;
/** A house as wide as this and lower than that is a hall with a flat roof (house.js). */
const HALL = { wide: 22, high: 7.5 };
const KEEP = { share: 0.36, least: 7, most: 14, above: 7, roof: 7.5 }, TURRET = { wide: 4.6, above: 3.5, roof: 6, from: 420 };

/** The box around an outline that lies along its longest wall, or along its ridge where that is known, made smaller until it covers as much as the outline does. */
function boxOf(outline, area, ridge = null) {
    let along = ridge ?? [1, 0], most = 0;
    if (!ridge) outline.forEach(([x, y], i) => {
        const [nx, ny] = outline[(i + 1) % outline.length], long = Math.hypot(nx - x, ny - y);
        if (long > most) { most = long; along = [(nx - x) / long, (ny - y) / long]; }
    });
    const spans = [along, [along[1], -along[0]]].map(([ax, ay]) => { const at = outline.map(([x, y]) => x * ax + y * ay); return [Math.min(...at), Math.max(...at)]; });
    const [[a0, a1], [b0, b1]] = spans, a = (a0 + a1) / 2, b = (b0 + b1) / 2, full = Math.sqrt(area / Math.max(1, (a1 - a0) * (b1 - b0))), sizes = [(a1 - a0) * full, (b1 - b0) * full];
    const [x, y] = [along[0] * a + along[1] * b, along[1] * a - along[0] * b], turn = Math.atan2(along[1], along[0]);
    return ridge || sizes[0] >= sizes[1] ? { x, y, turn, long: sizes[0], wide: sizes[1] } : { x, y, turn: turn + Math.PI / 2, long: sizes[1], wide: sizes[0] };
}

/** With its own ridge; one that leans to one side only is as high as the middle of its roof. */
function surveyedHouse(roof, { outline, area, wall, tone, walls }) {
    const ridge = ridgeOf(roof), box = boxOf(outline, area, ridge?.along);
    return { ...box, walls, tone, tall: false, ...(ridge ? { wall, roof: roof.rise, ridge: Math.min(1, ridge.long / box.long) } : { wall: wall + roof.rise / 2, roof: 0, ridge: 1 }) };
}

/**
 * house: one of a block (blocksOf() in houses.js). -> [{ x, y, turn: the direction of its ridge, wide, long, wall: how high its walls are, roof: how high that is, ridge: how much of its
 * length the ridge has, 0 for a tip, tone, walls: colours, tall: a landmark }], none for a shed
 */
export function simpleHouse(house, frame) {
    const { rings: [ring], height, base, survey, modern, church } = house, outline = cleanRing(ring), area = Math.abs(signedArea(outline)), tower = isTower(house.top);
    if (outline.length < 3 || (base && !tower) || (area < LEAST_M2 && !tower)) return [];
    const { kind, tone, top, spire, castle, face, lid } = dressOf(house, frame), box = { ...boxOf(outline, area), walls: face.wall };
    if (top === 'temple') return templeAfar(box, base, height, spire);
    if (tower) { const rise = roofRise(area, height - base, base > 0); return [{ ...box, wall: height - rise, roof: rise, ridge: 0, tone: spire, tall: true }]; }
    if (church) { const rise = Math.min(height * NAVE_SHARE, (box.wide / 2) * NAVE_STEEP); return [{ ...box, wall: height - rise, roof: rise, ridge: 1, tone, tall: true }]; }
    const wall = storeyed(height);
    if (survey?.roof) return [surveyedHouse(survey.roof, { outline, area, wall, tone, walls: face.wall })];
    if (!survey && wall <= SLOPED.maxHeight && !(modern && area > SLOPED.large) && !(box.wide >= HALL.wide && wall < HALL.high)) {
        return [{ ...box, wall, roof: Math.min(6, Math.max(2.2, wall * 0.6), (box.wide / 2) * STEEP), ridge: kind === 'gabled' ? 1 : Math.max(0, 1 - box.wide / box.long), tone, tall: false }];
    }
    const flat = { ...box, wall: wall + 1, roof: 0, ridge: 1, tone: castle ? TERRACE : lid, tall: false };
    if (!castle) return [flat];
    const keep = Math.min(KEEP.most, Math.max(KEEP.least, box.wide * KEEP.share)), [ax, ay] = [Math.cos(box.turn), Math.sin(box.turn)];
    const at = (along, across, wide, above, roof) => ({ ...box, x: box.x + ax * along + ay * across, y: box.y + ay * along - ax * across, wide, long: wide, wall: wall + above, roof, ridge: 0, tone: castle, tall: false });
    const [a, b] = [box.long / 2, box.wide / 2];
    return [flat, at(0, 0, keep, KEEP.above, KEEP.roof), ...(area >= TURRET.from ? [[a, b], [-a, -b]].map(([along, across]) => at(along, across, TURRET.wide, TURRET.above, TURRET.roof)) : [])];
}
