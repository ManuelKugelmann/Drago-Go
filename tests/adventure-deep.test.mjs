// The slanted view of the adventure places: solid ground with soft edges, and taps that find what the child sees.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DRAGON_HALF, asideFrom, asideIn, eyeOn, horizonOf, liftTo, screenOf, uprightTall } from '../src/adventure/deep/eye.js';
import { layerOf } from '../src/adventure/deep/banks.js';
import { HEIGHT, broad, crownsOf, fieldOf, groundOf, heightAt, sidesOf, topOf } from '../src/adventure/deep/land.js';
import { lookOf, tileFor } from '../src/adventure/look.js';
import { newState, passable, readIsland, thingAt } from '../src/adventure/rules.js';
import { extentsOf, feetOf } from '../src/dragons/extents.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { tapOn } from './adventure-taps.mjs';

const LEVELS = [...ISLANDS, FINALE].map(readIsland);
const PICTURES = [[222, 213], [336, 300], [480, 270], [388, 650]]; // the level's window on small, large and turned phones, CSS px
const groundIn = (island) => groundOf(island, Boolean(lookOf(island).closed));
const allDone = (island) => ({ ...newState(island), done: Object.fromEntries(island.things.map(({ id }) => [id, true])) });
const walkable = (island) => {
    const state = allDone(island);
    return island.tiles.flatMap((row, y) => row.map((_, x) => ({ x, y }))).filter(({ x, y }) => passable(island, state, x, y));
};
const areaOf = (mesh) => { // of its triangles, seen from above
    let sum = 0;
    for (let n = 0; n < mesh.positions.length; n += 9) {
        const [ax, , az, bx, , bz, cx, , cz] = mesh.positions.slice(n, n + 9);
        sum += Math.abs((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) / 2;
    }
    return sum;
};

test('a layer covers its tiles, with rounded corners only at its rim', () => {
    const area = { x0: 0, y0: 0, x1: 7, y1: 7 }, block = (x, y) => x > 1 && x < 5 && y > 1 && y < 5;
    const top = topOf(layerOf(block, area), 0.5);
    assert.ok(areaOf(top) > 8 && areaOf(top) < 9.4, `${areaOf(top)} of 9 tiles`);
    assert.ok(top.positions.every((value, n) => n % 3 !== 1 || value === 0.5), 'level');
    assert.equal(top.positions.length / 3, top.uvs.length / 2);
    assert.equal(top.positions.length / 3, top.colors.length / 4);
});

test('the ground beyond a level is one field of corners that two fields share, lit in broad patches', () => {
    const level = { width: 16, height: 16 }, flat = { to: (x, z) => [x, z] };
    const left = fieldOf({ x0: -40, y0: -40, x1: 0, y1: 16 }, HEIGHT.wall, level, flat), above = fieldOf({ x0: -40, y0: -40, x1: 56, y1: 0 }, HEIGHT.wall, level, flat);
    const cornersOf = (mesh) => Array.from({ length: mesh.positions.length / 3 }, (_, n) => ({ x: mesh.positions[n * 3], y: mesh.positions[n * 3 + 1], z: mesh.positions[n * 3 + 2], light: mesh.colors[n * 4] }));
    for (const mesh of [left, above]) {
        assert.equal(mesh.positions.length % 9, 0);
        assert.equal(mesh.uvs.length / 2, mesh.positions.length / 3);
        let area = 0;
        const all = cornersOf(mesh);
        for (let n = 0; n < all.length; n += 3) area += Math.abs((all[n + 1].x - all[n].x) * (all[n + 2].z - all[n].z) - (all[n + 2].x - all[n].x) * (all[n + 1].z - all[n].z)) / 2;
        for (const { y, light } of all) { assert.equal(y, HEIGHT.wall); assert.ok(light > 0.8 && light < 1.2, `light ${light}`); }
        assert.ok(Math.abs(area - (mesh === left ? 40 * 56 : 96 * 40)) < 1e-6, `it covers its whole room once: ${area}`);
    }
    // along the edge they share (x = 0 is the corner of both; z = 0 from -40 to 0 belongs to `left` inside, to `above` as its rim)
    const onEdge = (mesh) => [...new Set(cornersOf(mesh).filter(({ x, z }) => z === 0 && x <= 0).map(({ x }) => x))].sort((a, b) => a - b);
    assert.deepEqual(onEdge(above), onEdge(left));
    // the light is the same for everybody at a spot, and broad: from one tile to the next it changes little, over the whole field a lot
    const lights = [];
    for (let x = -40; x < 56; x++) { lights.push(broad(x, 5)); assert.ok(Math.abs(broad(x + 1, 5) - broad(x, 5)) < 0.04); }
    assert.ok(Math.max(...lights) - Math.min(...lights) > 0.1);
});

test('sides go once around a layer and nowhere through it', () => {
    const area = { x0: 0, y0: 0, x1: 9, y1: 9 }, ring = (x, y) => x > 0 && x < 8 && y > 0 && y < 8 && !(x === 4 && y === 4);
    const sides = sidesOf(layerOf(ring, area), 1, 0, [1, 1, 1], [[1, 1, 1], 0.1]);
    for (let n = 0; n < sides.positions.length; n += 3) {
        const [x, y, z] = sides.positions.slice(n, n + 3);
        assert.ok(y >= 0 && y <= 1);
        const rim = Math.min(Math.abs(x - 1), Math.abs(x - 8), Math.abs(z - 1), Math.abs(z - 8)) < 0.45, hole = Math.max(Math.abs(x - 4.5), Math.abs(z - 4.5)) < 0.65;
        assert.ok(rim || hole, `a side inside the layer at ${x}, ${z}`);
    }
});

test('banks lie above the water, bridges as high as their banks', () => {
    for (const island of LEVELS) {
        const { lie, heightOf } = groundIn(island);
        for (const { x, y } of walkable(island)) assert.ok(heightOf(x, y) > HEIGHT.wet, `${island.id}: ${x}, ${y} is under water`);
        for (const { x, y } of island.things.filter(({ kind }) => kind === 'bridge')) assert.ok(lie(x, y) === 'wet' && heightOf(x, y) >= HEIGHT.low);
        const { x, y } = island.start;
        assert.equal(heightAt(heightOf, x + 0.5, y + 0.5), heightOf(x, y));
    }
});

test('no tree of the wood around a level hides ground the dragon walks on', () => {
    for (const island of LEVELS.filter((level) => lookOf(level).closed)) {
        const { lie } = groundIn(island), crowns = crownsOf(island, lie, () => 0, 1);
        assert.ok(crowns.length > 20);
        for (const { x, y } of crowns) for (const up of [0, 1, 2]) assert.equal(lie(x, y - up), 'wall');
    }
});

test('the dragon stays in the picture, wherever it stands', () => {
    for (const [width, height] of PICTURES) {
        const size = { width, height, tile: tileFor(width) };
        for (const island of LEVELS) {
            const { heightOf } = groundIn(island);
            for (const { x, y } of walkable(island)) {
                const foot = screenOf(eyeOn(island, { x: x + 0.5, z: y + 0.5 }, size), [x + 0.5, heightOf(x, y), y + 0.5], size);
                assert.ok(foot.x > 22 && foot.x < width - 22 && foot.y > 60 && foot.y < height - 8, `${island.id} ${width}x${height}: ${x}, ${y} at ${Math.round(foot.x)}, ${Math.round(foot.y)}`);
                assert.ok(foot.unit > 40, `${island.id}: a tile has only ${foot.unit} px where the dragon stands`);
            }
        }
    }
});

test('the dragon stands beside what it stops in front of, on the side where there is room', () => {
    const island = readIsland({ ...ISLANDS[0], rows: ['TTTTTTT', 'TC.G.CT', 'T..@..T', 'TTTTTTT'] }), state = newState(island), guardian = island.things.find(({ x }) => x === 3);
    const at = (x, y) => Math.sign(asideFrom(island, state, { x, y }));
    assert.deepEqual([at(1, 2), at(2, 2), at(3, 2), at(5, 2)], [1, 0, -1, -1]);
    assert.equal(Math.sign(asideFrom(island, { ...state, done: { ...state.done, [guardian.id]: true } }, { x: 3, y: 2 })), 0, 'where the void has gone the dragon walks through');
});

test('stepping aside the dragon keeps its feet on the ground and its tail off what stands beside it, in every level', () => {
    const read = (file, sign) => Number(readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').match(sign)[1]);
    // tiles a grown dragon is high: its picture's height, and how much of that it fills
    const high = read('adventure/deep/walker.js', /LIVING = \{[^}]*tall: ([\d.]+)/) * read('dragons/painted/canvas.js', /LIVE = \{[^}]*height: ([\d.]+)/);
    const ages = [0, 0.35, 0.5, 0.65, 1], most = (all) => Math.max(...all) * high;
    const reach = most(ages.flatMap((age) => [extentsOf(age).ahead, extentsOf(age).behind])), feet = most(ages.flatMap((age) => feetOf(age, 'side').map(([x]) => Math.abs(x))));
    let tight = 0;
    for (const island of LEVELS) {
        for (const state of [newState(island), allDone(island)]) for (let y = 0; y < island.height; y++) for (let x = 0; x < island.width; x++) {
            if (!passable(island, state, x, y)) continue;
            const aside = asideFrom(island, state, { x, y }), side = Math.sign(aside), at = `${island.id} ${x}, ${y}`;
            if (!aside) continue;
            if (passable(island, state, x + side, y)) { assert.ok(Math.abs(aside) + reach <= 1.5, `${at}: it reaches beyond the free tile`); continue; }
            tight += 1;
            assert.ok(!thingAt(island, x + side, y) && groundIn(island).lie(x + side, y) === 'wet', `${at}: it steps towards what stands there, or into a wall`);
            assert.ok(Math.abs(aside) + feet <= 0.5, `${at}: its feet leave the tile`);
        }
    }
    assert.ok(tight > 0, 'no level has a tight spot any more: this test checks nothing there');
    const island = readIsland({ ...ISLANDS[0], rows: ['~~~~~~~~~', '~G~G~G~G~', '~@TCT.~.C', '~~~~~~~~~'] }), state = newState(island);
    assert.deepEqual([1, 3, 5, 7].map((x) => Math.sign(asideFrom(island, state, { x, y: 2 }))), [-1, 0, 1, -1], 'towards the water, not towards a tree or a chest');
    const cave = readIsland({ ...ISLANDS[0], theme: 'cave', rows: ['~~~~~~~', '~G~G~G~', '~@~.=.T', '~~~~~~~'] });
    assert.ok(lookOf(cave).closed);
    assert.deepEqual([1, 3, 5].map((x) => Math.sign(asideFrom(cave, newState(cave), { x, y: 2 }))), [0, 1, -1], 'in a cave the rim is a wall, a river is not');
});

test('an upright picture keeps its shape in every row: as high in the picture as a tile there is wide, times its height', () => {
    const shown = (view, size, foot, tall) => { // px from its foot to its top
        const made = uprightTall(view, foot, tall);
        return screenOf(view, foot, size).y - screenOf(view, [foot[0], foot[1] + made, foot[2]], size).y;
    };
    for (const island of LEVELS) {
        for (const [width, height] of PICTURES) {
            const size = { width, height, tile: tileFor(width) }, dragon = { x: island.start.x + 0.5, z: island.start.y + 0.5 };
            for (const up of [0, 0.5, 1]) {
                const view = eyeOn(island, dragon, size, up);
                for (let z = -2; z <= island.height + 2; z += 0.5) {
                    for (const [high, tall] of [[HEIGHT.low, 1.5], [HEIGHT.high, 1.5], [HEIGHT.high, 2.4]]) {
                        const foot = [dragon.x, high, z], seen = screenOf(view, foot, size);
                        if (seen.y < 0 || seen.y > height + seen.unit) continue; // not in the picture
                        const made = uprightTall(view, foot, tall);
                        assert.ok(made > 0 && made <= tall * 3 + 1e-9, `${island.id}: ${made}`);
                        if (made < tall * 3) assert.ok(Math.abs(shown(view, size, foot, tall) - tall * seen.unit) < 0.01 * tall * seen.unit, `${island.id} ${width}x${height} z ${z}: ${shown(view, size, foot, tall)} px for ${tall * seen.unit}`);
                    }
                }
            }
        }
    }
});

test('near the lower edge an upright picture is made taller than in the middle, never smaller than it is', () => {
    const island = LEVELS[0], size = { width: 388, height: 650, tile: tileFor(388) }, dragon = { x: island.start.x + 0.5, z: island.start.y + 0.5 };
    const view = eyeOn(island, dragon, size), at = (z) => uprightTall(view, [dragon.x, HEIGHT.high, z], 1.5);
    assert.ok(at(dragon.z + 3) > at(dragon.z) && at(dragon.z) > at(dragon.z - 4));
    assert.ok(at(dragon.z - 6) >= 1.5);
});

test('at the end of the story the eye looks up: sky over the horizon, the shrine and the dragon still in the picture', () => {
    const island = readIsland(FINALE), shrine = island.things.find(({ kind }) => kind === 'shrine');
    for (const [width, height] of PICTURES) {
        const size = { width, height, tile: tileFor(width) }, dragon = { x: shrine.x + 0.5, z: shrine.y + 1.5 };
        assert.ok(horizonOf(eyeOn(island, dragon, size), size) < 0, 'no sky on the way');
        const view = eyeOn(island, dragon, size, 1), horizon = horizonOf(view, size);
        assert.ok(horizon > height * 0.2 && horizon < height * 0.35, `${width}x${height}: horizon at ${Math.round(horizon)}`);
        for (const z of [shrine.y + 0.95, shrine.y + 1.95]) {
            const foot = screenOf(view, [dragon.x, 0, z], size);
            assert.ok(foot.y < height && foot.y - foot.unit * 1.2 > 0, `${width}x${height}: foot at ${Math.round(foot.y)}`);
        }
    }
});

test('every step beside the dragon can be tapped, and every thing next to it', () => {
    for (const [width, height] of PICTURES.slice(0, 3)) {
        for (const island of LEVELS) {
            const ways = walkable(island), blocked = [];
            for (const dragon of ways) {
                const state = { ...allDone(island), ...dragon };
                const near = ({ x, y }) => Math.abs(x - dragon.x) + Math.abs(y - dragon.y) === 1;
                for (const thing of island.things.filter(near)) assert.ok(tapOn(island, state, { width, height }, thing), `${island.id} ${width}x${height}: ${thing.id} from ${dragon.x}, ${dragon.y}`);
                blocked.push(...ways.filter(near).filter((tile) => !tapOn(island, state, { width, height }, tile)).map((tile) => `${dragon.x},${dragon.y} -> ${tile.x},${tile.y}`));
            }
            assert.deepEqual(blocked, [], `${island.id} ${width}x${height}`);
        }
    }
});

test('an eye that sways with the phone keeps the dragon where it is, and near things pass far ones', () => {
    const island = LEVELS[0], size = { width: 388, height: 650, tile: 48 }, dragon = { x: island.width / 2, z: island.height / 2 };
    const rests = eyeOn(island, dragon, size), same = eyeOn(island, dragon, size, 0, [0, 0]);
    for (const spot of [[dragon.x, 0, dragon.z], [1, 0, 1], [dragon.x + 2, 1, dragon.z + 3]]) {
        const a = screenOf(rests, spot, size), b = screenOf(same, spot, size);
        assert.ok(Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6, 'without a tilt it is the eye as it was');
    }
    for (const sway of [[0.35, 0], [-0.35, 0], [0, 0.25], [0, -0.25], [0.35, 0.25]]) {
        const swayed = eyeOn(island, dragon, size, 0, sway), at = (view, spot) => screenOf(view, spot, size);
        // the spot it looks at, a little before the dragon on the ground, stays; the dragon's own tile hardly moves
        const feet = [dragon.x, 0, dragon.z], moved = Math.hypot(at(swayed, feet).x - at(rests, feet).x, at(swayed, feet).y - at(rests, feet).y);
        assert.ok(moved < 0.12 * size.tile, `the dragon moves ${moved.toFixed(1)} px`);
        // what stands before it goes against the eye, what stands behind it goes with the eye
        const near = [dragon.x, 0, dragon.z + 3], far = [dragon.x, 0, dragon.z - 5];
        if (sway[0]) {
            const nearGoes = at(swayed, near).x - at(rests, near).x, farGoes = at(swayed, far).x - at(rests, far).x;
            assert.ok(nearGoes * sway[0] < -1 && farGoes * sway[0] > 1, `near ${nearGoes.toFixed(1)}, far ${farGoes.toFixed(1)} px`);
            assert.ok(Math.abs(nearGoes) < size.tile / 2 && Math.abs(farGoes) < size.tile / 2, 'only a little');
        }
    }
});

test('wherever the dragon can stand, all of its picture is in the window: at the rim of a level, and where it steps aside there', () => {
    let cut = 0;
    for (const island of LEVELS) {
        const { heightOf, bend } = groundIn(island), state = allDone(island);
        for (const [width, height] of PICTURES) {
            const size = { width, height, tile: tileFor(width) };
            for (const { x, y } of walkable(island)) {
                const [bentX, bentZ] = bend.to(x + 0.5, y + 0.5), view = eyeOn(island, { x: bentX, z: bentZ }, size);
                const wish = asideFrom(island, state, { x, y }), aside = asideIn(view, size, [bentX, 0, bentZ], wish);
                if (aside !== wish) cut += 1;
                const [sideX, sideZ] = bend.to(x + 0.5 + aside, y + 0.5), seen = screenOf(view, [sideX, heightOf(x, y), sideZ], size), half = DRAGON_HALF * seen.unit;
                assert.ok(Math.abs(aside) <= Math.abs(wish) && aside * wish >= 0, 'never further than wished, never to the other side');
                assert.ok(seen.x - half >= -1 && seen.x + half <= width + 1, `${island.id} ${width}x${height} at ${x},${y}: from ${Math.round(seen.x - half)} to ${Math.round(seen.x + half)}`);
            }
        }
    }
    assert.ok(cut > 0, 'somewhere a step aside is shorter than wished');
});

test('a point that keeps its place is lifted to where a point further back is seen', () => {
    for (const island of LEVELS) {
        const size = { width: 390, height: 780, tile: tileFor(390) }, view = eyeOn(island, { x: island.start.x + 0.5, z: island.start.y + 0.5 }, size, 0.5);
        for (const back of [0.1, 0.33, 1]) {
            const at = [island.start.x + 0.5, HEIGHT.low, island.start.y + 0.9], lift = liftTo(view, at, [at[0], at[1], at[2] - back]);
            assert.ok(lift > 0, 'what lies further back is seen higher');
            assert.ok(Math.abs(screenOf(view, [at[0], at[1] + lift, at[2]], size).y - screenOf(view, [at[0], at[1], at[2] - back], size).y) < 0.01);
        }
    }
});
