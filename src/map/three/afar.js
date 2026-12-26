// What stands between the built land and the roughly painted distance: simple houses and clumps of trees. Where the map is there they are the real houses (simple-house.js), beyond it
// rows of houses where the coarse map knows a town, and a church in every village. The farther the fewer: one after the other gives way to the dabs of the brush. Pure.
import { coverAt } from './cover.js';
import { ROOFS } from './houses.js';
import { sliceOf } from './slices.js';
import { templeAfar } from './temple.js';
import { rgbOf } from '../drawn.js';

/** Nearer to the child than this none is needed: the eye is never so far behind the child that it would be seen. */
const FROM_M = 220;
/** The first of them are gone this far away, the last ones here. */
export const FEWER_M = [1300, 2700];
/** They are kept in so many slices around the child, so that only those in view are drawn. */
export const SLICES = 8;
/** When the child has gone this far it is asked anew. */
export const AFAR_AGAIN_M = 120;
/** So many there are at most, the nearest first. */
const MOST_HOUSES = 4200, MOST_CLUMPS = 3200;
/** A town is made of quarters, each with streets in its own direction, and a plot for every house along them: metres. Every third row is a street. */
const QUARTER_M = 190, PLOT_M = [21, 25], LOOSE_M = 5;
const PLASTER = ['#fbeccb', '#f7ecd6', '#f3d79c', '#eec39c', '#eab9ae', '#efe2cf', '#d9c39e'].map(rgbOf), SLATE = rgbOf('#77808c');
/** Trees: one place for a clump every so many metres, and how likely there is one inside a wood, in a town and on the fields. */
const CLUMP_M = 19, CLUMPS = { wood: 0.30, town: 0.20, field: 0.016 }, RIM_M = 30;

/** Nobody has planted anything on a slope steeper than this, metres up a metre. */
const STEEP = 0.55;

/** A number between 0 and 1 that is always the same for the same place. */
const chance = (i, j, n) => { const v = Math.sin(i * 127.1 + j * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
const between = (low, high, share) => low + (high - low) * share;
/** Whether one that lasts so long, 0 to 1, is still needed at this distance: the child comes nearer before it is asked again. */
const lasts = (lasting, away) => away < between(...FEWER_M, lasting) + AFAR_AGAIN_M;

/** All cells of a net around the child: [column, row]. */
function* cells(x, y, side, reach) {
    for (let j = Math.floor((y - reach) / side); j <= (y + reach) / side; j++) for (let i = Math.floor((x - reach) / side); i <= (x + reach) / side; i++) yield [i, j];
}

/** A church as a village has one: a hall from west to east, and its tower; of more than half of them it is that of an old temple. */
function villageChurch([x, y]) {
    const own = chance(Math.round(x), Math.round(y), 1), walls = PLASTER[Math.floor(own * 2)], wide = between(9, 13, own), long = wide * 2.1;
    const hall = { x, y, turn: 0, wide, long, wall: 8, roof: wide * 0.6, ridge: 1, tone: ROOFS[Math.floor(own * 3)], walls, tall: true }, tone = own < 0.6 ? SLATE : ROOFS[2], other = chance(Math.round(y), Math.round(x), 2);
    const tower = { ...hall, x: x - long / 2 - 2, wide: 6.6, long: 6.6 };
    return [hall, ...(other < 0.6 ? templeAfar(tower, 0, between(32, 42, own), tone) : [{ ...tower, wall: between(17, 23, own), roof: between(10, 15, other), ridge: 0, tone }])];
}

/** Rows of houses in the towns beyond the map that is there. */
function* rows(cover, x, y, known) {
    for (const [i, j] of cells(x, y, QUARTER_M, FEWER_M[1])) {
        const [cx, cy] = [(i + 0.5) * QUARTER_M, (j + 0.5) * QUARTER_M];
        const turn = chance(i, j, 3) * Math.PI, along = [Math.cos(turn), Math.sin(turn)], many = PLOT_M.map((side) => Math.ceil((QUARTER_M * 0.71) / side));
        for (let row = -many[1]; row <= many[1]; row++) {
            if ((row + many[1]) % 3 === 0) continue;
            for (let n = -many[0]; n <= many[0]; n++) {
                const own = (what) => chance(i * 61 + n, j * 67 + row, what), a = n * PLOT_M[0] + (own(4) - 0.5) * LOOSE_M, b = row * PLOT_M[1] + (own(5) - 0.5) * LOOSE_M;
                const dx = a * along[0] - b * along[1], dy = a * along[1] + b * along[0];
                if (Math.max(Math.abs(dx), Math.abs(dy)) > QUARTER_M / 2 || own(6) < 0.12) continue;
                const [hx, hy] = [cx + dx, cy + dy], away = Math.hypot(hx - x, hy - y);
                if (away < FROM_M || !lasts(own(7), away) || !coverAt(cover, hx - x, hy - y)[1] || known(hx, hy)) continue;
                const wide = between(8.5, 11, own(8)), wall = own(9) < 0.6 ? 6 : 9;
                yield { x: hx, y: hy, turn: turn + (own(10) < 0.25 ? Math.PI / 2 : 0), wide, long: between(10, 17, own(11)), wall, roof: wide * 0.42, ridge: own(12) < 0.7 ? 1 : 0.35, tone: ROOFS[Math.floor(own(13) * ROOFS.length)], walls: PLASTER[Math.floor(own(14) * PLASTER.length)], tall: false, lasting: own(7) };
            }
        }
    }
}

/** The nearest of [how far away, east, north, …], slice after slice, in each the nearest first. -> { all, many: how many there are in every slice } */
function sliced(all, most) {
    const slices = Array.from({ length: SLICES }, () => []);
    for (const one of all.sort((a, b) => a[0] - b[0]).slice(0, most)) slices[sliceOf(one[1], one[2], SLICES)].push(one);
    return { all: slices.flat(), many: Uint16Array.from(slices, (slice) => slice.length) };
}

/** The numbers of all houses for the graphics card: spots: x, y, how high the land is there, turn; sizes: wide, long, wall, roof; looks: the colour of the roof, ridge, the colour of the walls, how long it lasts – 255: always. */
function packHouses(houses, height) {
    const spots = new Float32Array(houses.length * 4), sizes = new Float32Array(houses.length * 4), looks = new Uint8Array(houses.length * 8), byte = (part) => Math.round(255 * Math.min(1, Math.max(0, part)));
    houses.forEach((one, i) => {
        spots.set([one.x, one.y, height(one.x, one.y), one.turn], i * 4);
        sizes.set([one.wide, one.long, one.wall, one.roof], i * 4);
        looks.set([...one.tone.map(byte), byte(one.ridge), ...one.walls.map(byte), one.tall ? 255 : Math.round(one.lasting * 250)], i * 8);
    });
    return { spots, sizes, looks };
}

/**
 * real: the simple houses of the pieces of the map that are there. known(x, y): whether a place lies in one of them. cover: coverAround() or null, places: the villages of the coarse map [[x, y]].
 * x, y: the child. height(x, y): how high the land is painted there. -> packHouses() and many (sliced)
 */
export function housesAfar({ real, known, cover, places }, x, y, height) {
    const away = (one) => Math.hypot(one.x - x, one.y - y), all = [];
    for (const one of real) {
        const lasting = one.lasting ?? chance(Math.round(one.x), Math.round(one.y), 7);
        if (away(one) >= FROM_M && (one.tall || lasts(lasting, away(one)))) all.push({ ...one, lasting });
    }
    if (cover) {
        for (const place of places) if (!known(...place)) all.push(...villageChurch(place).filter((one) => away(one) >= FROM_M));
        all.push(...rows(cover, x, y, known));
    }
    const near = sliced(all.map((one) => [away(one), one.x - x, one.y - y, one]), MOST_HOUSES);
    return { ...packHouses(near.all.map((one) => one[3]), height), many: near.many };
}

/** Clumps of trees: at the rim of every wood, here and there inside it, in the gardens of the towns, and a few on the fields. cover: coverAround() or null. -> { spots: x, y, how high the land is there, how long it lasts; sizes: wide, high; many (sliced) } */
export function clumpsAfar(cover, x, y, height) {
    const found = [];
    if (!cover) return { spots: new Float32Array(0), sizes: new Float32Array(0), many: new Uint16Array(SLICES) };
    for (const [i, j] of cells(x, y, CLUMP_M, FEWER_M[1])) {
        const own = (what) => chance(i, j, what), cx = (i + own(1)) * CLUMP_M, cy = (j + own(2)) * CLUMP_M, east = cx - x, north = cy - y, away = Math.hypot(east, north), lasting = own(3);
        if (away < FROM_M || !lasts(lasting, away)) continue;
        const [wood, town] = coverAt(cover, east, north), rim = wood && [[RIM_M, 0], [-RIM_M, 0], [0, RIM_M], [0, -RIM_M]].some(([a, b]) => !coverAt(cover, east + a, north + b)[0]);
        if (!rim && own(4) >= (wood ? CLUMPS.wood : town ? CLUMPS.town : CLUMPS.field)) continue;
        found.push([away, east, north, lasting, ...(rim ? [between(11, 19, own(5)), between(10, 17, own(6))] : wood ? [between(13, 21, own(5)), between(19, 25, own(6))] : [between(7, 13, own(5)), between(6, 11, own(6))])]);
    }
    const steep = (east, north) => { const at = (a, b) => height(x + east + a, y + north + b), here = at(0, 0); return Math.hypot(at(CLUMP_M, 0) - here, at(0, CLUMP_M) - here) > STEEP * CLUMP_M; };
    const { all, many } = sliced(found.filter(([, east, north]) => !steep(east, north)), MOST_CLUMPS);
    return { spots: Float32Array.from(all.flatMap(([, east, north, lasting]) => [x + east, y + north, height(x + east, y + north), lasting])), sizes: Float32Array.from(all.flatMap((one) => one.slice(4))), many };
}
