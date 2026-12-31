// The adventure's places as painted landscapes: where their squares lie, how the painting hangs in a window, where a tap goes.
import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { NEARER, RESTS, aboveWords, atRest, cameraOver, cameraUp, crossingAt, groundAt, fliesAside, freeMiddle, fromPainting, gapAt, inPainting, inWindow, lyingAt, meantAt, openSky, placeOn, restsOver, rowsCloser, seenFrom, seenAt, spotSeen, opensAt, tapOn, wordsFrom } from '../src/adventure/painted/place.js';
import { LANDSCAPES } from '../src/data/landscapes.js';
import { unpackFar } from '../src/kit/net.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { readIsland } from '../src/adventure/rules.js';
import { within } from '../src/kit/pan.js';

const WINDOWS = [[390, 780], [780, 360], [246, 437], [360, 640], [412, 915], [568, 320], [1366, 700], [1024, 600]];
const places = Object.entries(LANDSCAPES).map(([id, place]) => ({ id, place, island: readIsland([...ISLANDS, FINALE].find((each) => each.id === id)) }));

test('the painting covers every window, and a square is wide enough for a finger where the camera rests', () => {
    assert.ok(places.length >= 1);
    for (const { id, place } of places) {
        for (const [width, height] of WINDOWS) {
            const seen = placeOn(place, width, height), label = `${id} ${width}x${height}`;
            assert.ok((place.unit[0] - 2 * seen.sides) * seen.unit >= width - 1e-6 && (place.unit[1] - seen.above - seen.below) * seen.unit >= height - 1e-6, `${label}: the painting ends inside the window`);
            assert.deepEqual(seen.middle, [width / 2, height / 2]);
            const cell = seen.unit * place.cell * RESTS;
            assert.ok(cell >= 48 && cell <= 135, `${label}: a square is ${cell} px wide`);
        }
        const phone = placeOn(place, 390, 780).unit * place.cell * RESTS;
        assert.ok(phone > 54 && phone < 65, `${id}: ${phone} px a square on a phone`);
    }
});

test('the dragon is seen from as high up as the ground it stands on: from higher the nearer it comes', () => {
    for (const { id, place } of places) {
        const rows = place.spots.map((row) => row.filter(Boolean).map((spot) => (seenFrom(place, spot) * 180) / Math.PI)).filter((row) => row.length);
        for (const angle of rows.flat()) assert.ok(angle > 10 && angle < 40, `${id}: seen from ${angle} degrees`);
        assert.ok(Math.min(...rows.at(-1)) > Math.max(...rows[0]), `${id}: the last row is the nearest`);
    }
});

test('the ground between two squares lies between them, and nobody stands where there is none', () => {
    for (const { id, place, island } of places) {
        assert.equal(place.spots.length, island.height, id);
        for (const thing of island.things) assert.ok(groundAt(place, thing.x, thing.y), `${id}: ${thing.id} has no ground`);
        let pairs = 0;
        place.spots.forEach((row, y) => row.forEach((spot, x) => {
            if (!spot) return;
            assert.deepEqual(groundAt(place, x, y), spot);
            for (const [dx, dy] of [[1, 0], [0, 1]]) {
                const next = place.spots[y + dy]?.[x + dx];
                if (!next) { assert.ok(groundAt(place, x + dx * 0.4, y + dy * 0.4).every((part, i) => Math.abs(part - spot[i]) < 1e-9), `${id}: beside a square without ground one stands on one's own`); continue; }
                pairs += 1;
                const half = groundAt(place, x + dx * 0.5, y + dy * 0.5), quarter = groundAt(place, x + dx * 0.25, y + dy * 0.25);
                for (let i = 0; i < 3; i++) {
                    assert.ok(Math.abs(half[i] - (spot[i] + next[i]) / 2) < 1e-9);
                    assert.ok(Math.abs(quarter[i] - (spot[i] * 3 + next[i]) / 4) < 1e-9);
                }
            }
        }));
        assert.ok(pairs > 50, `${id}: ${pairs} ways from square to square`);
        assert.equal(groundAt(place, 0, 0), null);
        assert.equal(groundAt(place, -3, 40), null);
    }
});

test('what the camera rests on is in the middle of the free part of the window, wherever the painting allows', () => {
    for (const { id, place, island } of places) {
        for (const [width, height] of WINDOWS) {
            const seen = placeOn(place, width, height), free = height * 0.45;
            let middle = 0, all = 0;
            place.spots.forEach((row, y) => row.forEach((spot, x) => {
                if (!spot) return;
                all += 1;
                const camera = cameraOver(place, seen, spot, free, RESTS, width, height), at = seenAt(seen, camera, [0, 0], width, height, spot), label = `${id} ${width}x${height} square ${x},${y}`;
                assert.deepEqual(camera, within(seen, camera, width, height), `${label}: the camera shows what lies beside the painting`);
                assert.ok(at.x > 20 && at.x < width - 20 && at.y > 20 && at.y < height - 4, `${label}: it stands at ${at.x}, ${at.y}`);
                assert.ok(Math.abs(at.unit - (seen.unit * RESTS * place.away) / (place.away - spot[2])) < 1e-9);
                if (Math.abs(at.x - width / 2) < 1 && Math.abs(at.y - at.unit * place.cell * 0.45 * place.up[1] - free) < at.unit * place.cell * 0.2) middle += 1;
            }));
            assert.ok(middle > all * 0.05, // a phone shows most of the painting's height at once: only the rows in its middle can be there
                 `${id} ${width}x${height}: only ${middle} of ${all} squares can be in the middle`);
        }
        // the place where the level begins is seen with its things around it
        const seen = placeOn(place, 390, 780), camera = cameraOver(place, seen, groundAt(place, island.start.x, island.start.y), 390, restsOver(place, seen, island.start.x, island.start.y, 390), 390, 780);
        const near = island.things.filter((thing) => { const at = seenAt(seen, camera, [0, 0], 390, 780, groundAt(place, thing.x, thing.y)); return at.x > 0 && at.x < 390 && at.y > 0 && at.y < 780; });
        assert.ok(near.length >= 2, `${id}: ${near.length} things in sight at the start`);
    }
});

test('who stands in the lowest rows is seen over the words, or the camera has come as near as it may for that', () => {
    for (const { id, place } of places) {
        for (const [width, height] of WINDOWS) {
            const seen = placeOn(place, width, height), line = wordsFrom(width, height);
            place.spots.forEach((row, y) => row.forEach((spot, x) => {
                if (!spot) return;
                const rests = restsOver(place, seen, x, y, width), camera = aboveWords(seen, cameraOver(place, seen, spot, height * 0.45, rests, width, height), spot, { left: 0, right: width, top: line }, 10, width, height, NEARER);
                assert.ok(camera.zoom <= NEARER + 1e-9 && camera.zoom >= Math.min(rests, NEARER) - 1e-9);
                assert.ok(seenAt(seen, camera, [0, 0], width, height, spot).y <= line || camera.zoom > NEARER - 0.01, `${id} ${width}x${height} square ${x},${y}`);
            }));
        }
    }
});

test('where the words hang at the dragon the window is free down to its edge, elsewhere they keep their room there', () => {
    assert.deepEqual([wordsFrom(1024, 600), freeMiddle(60, 1024, 600)], [600, 330]);
    assert.deepEqual([wordsFrom(568, 320), freeMiddle(60, 568, 320)], [256, 158], 'a phone held sideways');
    assert.ok(wordsFrom(390, 780) < 640 && freeMiddle(60, 390, 780) < 350);
});

test('a place opens at the top of its painting, as far away as the camera goes, where it is brightest near by', () => {
    const { place } = places[0], [wide, high] = [80, 60];
    const lit = (from, to) => Uint8ClampedArray.from({ length: wide * high * 4 }, (_, n) => { const x = (n >> 2) % wide; return n % 4 === 3 ? 255 : x >= from && x < to ? 230 : 40; });
    for (const [width, height] of WINDOWS) {
        const seen = placeOn(place, width, height), rest = within(seen, { x: width / 2, y: height / 2, zoom: RESTS }, width, height);
        const [left, even, right] = [lit(0, 30), lit(0, wide), lit(50, wide)].map((tones) => opensAt(seen, tones, [wide, high], rest, width, height));
        for (const camera of [left, even, right]) {
            assert.deepEqual(camera, within(seen, camera, width, height), `${width}x${height}: beside the painting`);
            assert.equal(camera.zoom, 1);
            assert.ok(Math.abs(inWindow(seen, camera, 0, 0, width, height)[1] * place.unit[1] - seen.above) < 1e-6, 'its upper edge');
        }
        assert.ok(Math.abs(even.x - rest.x) < 1e-6, 'as bright everywhere: over where it will rest');
        assert.ok(left.x <= even.x && right.x >= even.x && (width > height * 1.2 || right.x > left.x + 50), `${width}x${height}: ${left.x} ${right.x}`);
    }
});

test('where a point is seen: at rest and through the camera the same, nearer is larger, the eye moved aside shifts what is far', () => {
    const { place } = places[0], seen = placeOn(place, 390, 780), camera = { x: 195, y: 390, zoom: 1 };
    for (const point of [[0, 0, 0], [12, -7, 0], [-30, 26, -37], [20, -20, 15]]) {
        const [x, y, px] = atRest(seen, point), at = seenAt(seen, camera, [0, 0], 390, 780, point);
        assert.ok(Math.abs(at.x - x) < 1e-9 && Math.abs(at.y - y) < 1e-9 && Math.abs(at.unit - px) < 1e-9, String(point));
        const near = seenAt(seen, { ...camera, zoom: 2 }, [0, 0], 390, 780, point);
        assert.ok(Math.abs(near.unit - 2 * px) < 1e-9 && Math.abs(near.x - 195 - 2 * (x - 195)) < 1e-9 && Math.abs(near.y - 390 - 2 * (y - 390)) < 1e-9);
        const aside = seenAt(seen, camera, [3, 0], 390, 780, point);
        assert.equal(Math.sign(Math.round((aside.x - x) * 1e6)) + 0, Math.sign(-point[2]) + 0, `${point}: what lies behind the plane goes with the eye, what lies before it against it`);
    }
    assert.ok(atRest(seen, [0, 0, 20])[2] > atRest(seen, [0, 0, 0])[2] && atRest(seen, [0, 0, 0])[2] > atRest(seen, [0, 0, -40])[2]);
});

test('a tap goes to the thing whose picture is hit or nearly hit, else to the nearest square, else nowhere', () => {
    const chest = { tile: { x: 3, y: 2 }, left: 100, top: 100, right: 160, bottom: 160 }, small = { tile: { x: 5, y: 2 }, left: 200, top: 130, right: 220, bottom: 150 };
    const squares = [{ tile: { x: 3, y: 3 }, x: 130, y: 200, unit: 60 }, { tile: { x: 4, y: 3 }, x: 190, y: 200, unit: 60 }, { tile: { x: 3, y: 2 }, x: 130, y: 155, unit: 55 }];
    assert.deepEqual(tapOn([chest, small], squares, 130, 130), chest.tile);
    assert.deepEqual(tapOn([chest, small], squares, 164, 104), chest.tile, 'a little beside it still means it');
    assert.deepEqual(tapOn([chest, small], squares, 190, 160), small.tile, 'a small thing is as large as a finger');
    assert.deepEqual(tapOn([chest, small], squares, 232, 140), small.tile);
    assert.deepEqual(tapOn([chest, small], squares, 180, 140), small.tile, 'between two the nearer middle');
    assert.deepEqual(tapOn([chest, small], squares, 172, 140), chest.tile);
    assert.deepEqual(tapOn([chest, small], squares, 185, 205), { x: 4, y: 3 });
    assert.deepEqual(tapOn([chest, small], squares, 150, 215), { x: 3, y: 3 });
    const rows = [{ tile: { x: 1, y: 2 }, x: 100, y: 100, unit: 60 }, { tile: { x: 2, y: 1 }, x: 140, y: 78, unit: 60 }];
    assert.deepEqual(tapOn([], rows, 125, 95, 1.6), { x: 1, y: 2 }, 'a px up or down counts for more than one to the side: rows lie closer');
    assert.deepEqual(tapOn([], rows, 125, 95), { x: 2, y: 1 });
    assert.equal(tapOn([chest, small], squares, 340, 420), null);
    assert.equal(tapOn([], [], 10, 10), null);
});

test('every thing and every square of a place can be tapped where it is seen', () => {
    for (const { id, place, island } of places) {
        const seen = placeOn(place, 390, 780), camera = { x: 195, y: 390, zoom: 1 }, sees = (at) => seenAt(seen, camera, [0, 0], 390, 780, at), flatter = rowsCloser(place);
        assert.ok(flatter > 1 && flatter < 4, `${id}: rows lie ${flatter} times closer than columns`);
        const things = island.things.map((thing) => { const at = sees(groundAt(place, thing.x, thing.y)), wide = at.unit * place.cell; return { tile: { x: thing.x, y: thing.y }, left: at.x - wide / 2, right: at.x + wide / 2, top: at.y - wide * 0.9, bottom: at.y + wide * 0.1 }; });
        const squares = place.spots.flatMap((row, y) => row.map((at, x) => at && { tile: { x, y }, ...sees(at), unit: sees(at).unit * place.cell })).filter(Boolean);
        for (const thing of things) assert.deepEqual(tapOn(things, squares, (thing.left + thing.right) / 2, (thing.top + thing.bottom) / 2), thing.tile, `${id}: thing at ${thing.tile.x},${thing.tile.y}`);
        const taken = new Set(island.things.map(({ x, y }) => `${x},${y}`));
        let hidden = 0;
        for (const square of squares) {
            if (taken.has(`${square.tile.x},${square.tile.y}`)) continue;
            const found = tapOn(things, squares, square.x, square.y, flatter);
            if (found.x !== square.tile.x || found.y !== square.tile.y) hidden += 1; // behind a thing: a tap there means the thing
            else assert.deepEqual(tapOn([], squares, square.x + 5, square.y - 3, flatter), square.tile);
        }
        assert.ok(hidden <= island.things.length * 2, `${id}: ${hidden} squares are hidden behind things`);
    }
});

test('what lies on the ground is level with it: as wide as asked for, its far side higher in the picture and farther away', () => {
    const { place } = places[0], { positions, uvs } = lyingAt([10, 5, -8], place.up, 6, 4);
    assert.equal(positions.length, 18);
    assert.equal(uvs.length, 12);
    const corner = (n) => positions.slice(n * 3, n * 3 + 3), [farLeft, nearLeft, farRight] = [corner(0), corner(1), corner(2)];
    assert.ok(Math.abs(farRight[0] - farLeft[0] - 6) < 1e-9 && Math.abs(Math.hypot(farLeft[1] - nearLeft[1], farLeft[2] - nearLeft[2]) - 4) < 1e-5);
    assert.ok(farLeft[1] > nearLeft[1] && farLeft[2] < nearLeft[2]);
    const across = [farLeft[0] - nearLeft[0], farLeft[1] - nearLeft[1], farLeft[2] - nearLeft[2]];
    assert.ok(Math.abs(across[0] * place.up[0] + across[1] * place.up[1] + across[2] * place.up[2]) < 1e-9, 'it does not lean');
    for (let i = 0; i < 3; i++) assert.ok(Math.abs([0, 1, 2, 3, 4, 5].reduce((sum, n) => sum + corner(n)[i], 0) / 6 - [10, 5, -8][i]) < 1e-9);
});

test('a bridge, and a cloud over a gap, reach from the ground before them to the ground behind them, also down to a lower bank, and are walked on', () => {
    const near = (a, b, most = 1e-9) => a.every((part, i) => Math.abs(part - b[i]) <= most);
    const middle = (a, b) => a.map((part, i) => (part + b[i]) / 2);
    let seen = 0;
    for (const { id, place, island } of places) {
        for (const bridge of island.things.filter(({ kind, needs }) => kind === 'bridge' || needs === 'sky')) {
            seen += 1;
            const at = (x, y) => place.spots[y]?.[x] ?? null, here = at(bridge.x, bridge.y), { positions, uvs } = crossingAt(place, bridge.x, bridge.y), label = `${id} ${bridge.id}`;
            assert.equal(positions.length, 72);
            assert.equal(uvs.length, 48);
            const corners = Array.from({ length: 24 }, (_, n) => ({ at: positions.slice(n * 3, n * 3 + 3), u: uvs[n * 2], v: uvs[n * 2 + 1] })), where = (u, v) => corners.find((corner) => corner.u === u && corner.v === v).at;
            assert.ok(near(where(0.5, 0.5), here), `${label}: its middle is not its place`);
            const [west, east, far, close] = [at(bridge.x - 1, bridge.y), at(bridge.x + 1, bridge.y), at(bridge.x, bridge.y - 1), at(bridge.x, bridge.y + 1)];
            assert.ok((far && close) || (west && east), `${label}: no way across`);
            // its ends lie where the dragon walks: in the middle between its place and the ground on either side
            const alone = (x, y) => [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].filter(Boolean).length < 2;
            if (far && close && !(west && east && (alone(bridge.x - 1, bridge.y) || alone(bridge.x + 1, bridge.y)))) {
                assert.ok(near(where(0.5, 0), middle(here, far)) && near(where(0.5, 1), middle(here, close)), `${label}: it does not reach the banks`);
                assert.ok(near(where(0.5, 0), groundAt(place, bridge.x, bridge.y - 0.5)) && near(where(0.5, 1), groundAt(place, bridge.x, bridge.y + 0.5)));
                assert.ok(Math.abs(where(1, 0.5)[0] - where(0, 0.5)[0] - place.cell) < 1e-9);
            } else {
                assert.ok(near(where(0, 0.5), middle(here, west)) && near(where(1, 0.5), middle(here, east)), `${label}: it does not reach the banks`);
                assert.ok(near(where(0, 0.5), groundAt(place, bridge.x - 0.5, bridge.y)) && near(where(1, 0.5), groundAt(place, bridge.x + 0.5, bridge.y)));
            }
            // the same corner is the same place in every piece: it has no cracks
            for (const one of corners) for (const other of corners) if (one.u === other.u && one.v === other.v) assert.ok(near(one.at, other.at));
            const longer = crossingAt(place, bridge.x, bridge.y, 1.25, 0.25).positions;
            assert.ok(longer.slice(0, 3).every((part, i) => part !== positions[i]));
        }
    }
    assert.ok(seen >= 4, `${seen} ways across`);
    // without ground on both sides it lies level
    const lone = { spots: [[null, null, null], [null, [0, 0, 0], null], [null, null, null]], cell: 6, up: [0, 0.9397, 0.342] }, flat = crossingAt(lone, 1, 1), level = lyingAt([0, 0, 0], lone.up, 6);
    for (let n = 0; n < 24; n++) {
        const u = flat.uvs[n * 2], v = flat.uvs[n * 2 + 1], corner = flat.positions.slice(n * 3, n * 3 + 3);
        if (u === 0.5 || v === 0.5) continue;
        const twin = [0, 1, 2, 3, 4, 5].find((m) => level.uvs[m * 2] === u && level.uvs[m * 2 + 1] === v);
        assert.ok(near(corner, level.positions.slice(twin * 3, twin * 3 + 3)), `${u}, ${v}`);
    }
});

test('a point of the room is found in the painting: the middle in its middle, the far side smaller', () => {
    const place = LANDSCAPES['four-stones'], [wide, high] = place.unit, near = (a, b) => Math.abs(a - b) < 1e-9;
    assert.deepEqual(inPainting(place, [0, 0, 0]), [0.5, 0.5]);
    const [across, down] = inPainting(place, [wide / 4, high / 4, 0]);
    assert.ok(near(across, 0.75) && near(down, 0.25));
    const [far] = inPainting(place, [wide / 4, 0, -place.away]);
    assert.ok(near(far, 0.625)); // twice as far from the eye, half as far from the middle
    for (const row of place.spots) for (const spot of row) if (spot) assert.ok(inPainting(place, spot).every((share) => share > 0 && share < 1), `${spot} lies beside the painting`);
});

test('the gap a gate or a guardian stands in is measured on the relief; open ground has none', () => {
    for (const { id, place, island } of places) {
        const one = JSON.parse(readFileSync(new URL(`../public/art/deep/place-${id}.json`, import.meta.url), 'utf8')), net = { ...one, far: unpackFar(one) }, most = 2 * place.cell;
        const gap = (thing) => gapAt(place, net, groundAt(place, thing.x, thing.y), most);
        for (const thing of island.things.filter(({ kind }) => kind === 'gate' || kind === 'guardian')) {
            const wide = gap(thing);
            assert.ok(wide > 0.5 * place.cell && wide <= most, `${id} ${thing.id}: a gap of ${wide} m`);
        }
        const open = island.things.filter(({ kind }) => kind === 'chest' || kind === 'bush' || kind === 'shrine').map(gap);
        assert.ok(open.filter((wide) => wide === most).length >= open.length * 0.6, `${id}: chests and bushes stand in gaps: ${open.map((wide) => wide.toFixed(1))}`);
    }
    // a flat net: no gap anywhere; a wall on one side ends it there
    const flat = { unit: [100, 100], away: 100, cell: 5, up: [0, 0, 1] }, level = { columns: 10, rows: 10, far: new Float32Array(121).fill(100) };
    assert.equal(gapAt(flat, level, [0, 0, 0], 10), 10);
    const walled = { ...level, far: level.far.map((far, n) => (n % 11 >= 6 ? 90 : far)) }; // from 10 m right of the middle on the land is 10 m nearer
    const wide = gapAt(flat, walled, [0, 0, 0], 20);
    assert.ok(wide > 10 && wide < 11.5, `${wide}`);
});

test('the camera rests so that two columns to each side of the dragon are in sight on a phone, and no farther off than that takes', () => {
    for (const { id, place } of places) {
        let farther = 0, squares = 0;
        for (const [width, height] of [[390, 780], [246, 437], [780, 360]]) {
            const seen = placeOn(place, width, height);
            place.spots.forEach((row, y) => row.forEach((spot, x) => {
                if (!spot) return;
                const zoom = restsOver(place, seen, x, y, width), [from] = atRest(seen, spot), label = `${id} ${width}x${height} at ${x},${y}`;
                assert.ok(zoom >= 1 && zoom <= RESTS, `${label}: ${zoom}`);
                squares += 1;
                if (zoom < RESTS) farther += 1;
                for (const side of [-2, 2]) {
                    const beside = place.spots[y][x + side];
                    if (!beside || zoom === 1) continue; // farther off than the whole painting it cannot go
                    const [at, , px] = atRest(seen, beside);
                    assert.ok((Math.abs(at - from) + 0.4 * place.cell * px) * zoom <= width / 2 + 1e-6, `${label}: the square ${side} columns beside it is ${Math.abs(at - from) * zoom} px away`);
                }
                // between two squares it is about between their two values: nothing jumps while the dragon walks
                const next = row[x + 1] && restsOver(place, seen, x + 1, y, width), half = next && restsOver(place, seen, x + 0.5, y, width);
                if (half && row[x + 2] && row[x + 3] && row[x - 1] && row[x - 2]) assert.ok(half >= Math.min(zoom, next) - 0.08 && half <= Math.max(zoom, next) + 0.08, `${label}: ${zoom}, ${half}, ${next}`);
            }));
        }
        assert.ok(farther > 0 && farther < squares, `${id}: farther off at ${farther} of ${squares} squares`);
    }
    const lone = { unit: [100, 100], away: 100, cell: 5, up: [0, 0, 1], spots: [[[0, 0, 0]]] };
    assert.equal(restsOver(lone, placeOn(lone, 390, 780), 0, 0, 390), RESTS, 'nothing beside it: as near as usual');
    assert.equal(restsOver(lone, placeOn(lone, 390, 780), 4, 4, 390), RESTS);
});

test('at the end of the story the camera looks up: the shrine in the lower third, the sky over the upper third as far as the painting has one', () => {
    for (const { id, place, island } of places) {
        const shrine = island.things.find(({ kind }) => kind === 'shrine'), foot = groundAt(place, shrine.x, shrine.y);
        const one = JSON.parse(readFileSync(new URL(`../public/art/deep/place-${id}.json`, import.meta.url), 'utf8')), net = { ...one, far: unpackFar(one) }, farthest = Math.max(...net.far);
        for (const [width, height] of [[390, 780], [246, 437], [780, 360]]) {
            const seen = placeOn(place, width, height), camera = cameraUp(place, seen, foot, RESTS, width, height), label = `${id} ${width}x${height}`;
            if (!place.sky) { assert.equal(camera, null, `${label}: a cave has no sky`); continue; }
            const sees = (point) => seenAt(seen, camera, [0, 0], width, height, point), stands = sees(foot), edge = [0, place.unit[1] * (0.5 - place.sky), 0], sky = sees(edge), top = sees([0, place.unit[1] / 2, 0]);
            assert.ok(camera.zoom >= 1 && camera.zoom <= RESTS, `${label}: ${camera.zoom}`);
            assert.ok(top.y <= 1e-6, `${label}: above the painting nothing is seen (${top.y})`);
            const feet = stands.y + 1.25 * place.cell * stands.unit, deep = Math.abs(top.y) < 1e-6; // deep: the painting ends at the window's top, more of it there is not
            assert.ok(stands.y > 0 && feet <= height + 1e-6, `${label}: the shrine is at ${stands.y} of ${height} px`);
            assert.ok(stands.y >= height * 0.7 - 1e-6 || feet > height - 1e-6 || deep, `${label}: the shrine could stand lower`);
            // the sky reaches a third down, or the dragon's feet are at the window's lower edge already; it goes back only as far as that takes
            assert.ok(sky.y >= height / 3 - 1e-6 || feet > height - 1e-6 || deep, `${label}: the sky ends ${sky.y} px down`);
            if (camera.zoom < RESTS) assert.ok(sky.y <= height / 3 + 1e-6 || deep, `${label}: it went back farther than the sky needs (${sky.y})`);
            // a point of the window is found again in the painting
            const [u, v] = inWindow(seen, camera, stands.x, stands.y, width, height), [across, down] = inPainting(place, foot);
            assert.ok(Math.abs(u - across) < 1e-9 && Math.abs(v - down) < 1e-9, `${label}: ${u}, ${v} for ${across}, ${down}`);
            assert.equal(openSky(net, farthest, u, v), false, `${label}: the shrine stands in the sky`);
        }
        // above where its sky ends some of the painting is open sky, and none of it where one walks
        if (!place.sky) continue;
        const open = (v) => Array.from({ length: 41 }, (_, n) => openSky(net, farthest, n / 40, v)).filter(Boolean).length;
        assert.ok(open(place.sky / 3) > 0, `${id}: no open sky in its sky`);
        assert.equal(open(inPainting(place, foot)[1] + 0.05), 0, `${id}: open sky under the shrine`);
        assert.equal(openSky(net, farthest, -0.1, 0.01), false);
    }
    // where words lie over the lower part of the window, the dragon a square under the shrine stays above them
    for (const { id, place, island } of places.filter(({ place }) => place.sky)) {
        const shrine = island.things.find(({ kind }) => kind === 'shrine'), foot = groundAt(place, shrine.x, shrine.y), seen = placeOn(place, 246, 437), camera = cameraUp(place, seen, foot, RESTS, 246, 437, 305);
        const stands = seenAt(seen, camera, [0, 0], 246, 437, foot);
        assert.ok(stands.y + 1.25 * place.cell * stands.unit <= 305 + 1e-6, `${id}: the feet beside the shrine are at ${stands.y + 1.25 * place.cell * stands.unit} px, the words begin at 305`);
        assert.ok(camera.zoom >= 1 && camera.zoom <= RESTS);
    }
    // with sky enough the camera stays as near as it was
    const wide = { unit: [100, 300], away: 100, cell: 5, up: [0, 0, 1], sky: 0.3, spots: [] }, hung = placeOn(wide, 390, 780), near = cameraUp(wide, hung, [0, 45, 0], RESTS, 390, 780);
    assert.equal(near.zoom, RESTS);
    assert.ok(seenAt(hung, near, [0, 0], 390, 780, [0, 300 * (0.5 - 0.3), 0]).y >= 780 / 3);
    assert.ok(Math.abs(seenAt(hung, near, [0, 0], 390, 780, [0, 45, 0]).y - 780 * 0.7) < 1e-6);
    // the edges that are never seen while one plays are the same few metres in a tall painting as in a wide one
    const { summit, 'four-stones': first } = LANDSCAPES;
    if (summit) assert.equal(placeOn(summit, 390, 780).above, placeOn(first, 390, 780).above);
});

test('Funkel ends in open sky: to the right as always, else the same way to the left, else the nearest free spot', () => {
    const everywhere = () => true, nowhere = () => false, leftOnly = (x) => x < 195, band = (x) => x > 60 && x < 150;
    assert.equal(fliesAside(everywhere, 195, 80, 100, 50, 390), 1);
    assert.equal(fliesAside(leftOnly, 195, 80, 100, 50, 390), -1);
    assert.equal(fliesAside(nowhere, 195, 80, 100, 50, 390), 1);
    // a peak to both sides: nearer to the middle, with room around it
    const times = fliesAside(band, 195, 80, 100, 50, 390);
    assert.ok(195 + 80 * times - 27.5 > 60 && 195 + 80 * times + 27.5 < 150, `${times}`);
    // never out of the window
    assert.equal(fliesAside(everywhere, 360, 80, 100, 50, 390), -1);
    // on the star summit some spot of its sky is free for it in every window
    const place = LANDSCAPES.summit, island = places.find(({ id }) => id === 'summit').island, shrine = island.things.find(({ kind }) => kind === 'shrine'), foot = groundAt(place, shrine.x, shrine.y);
    const one = JSON.parse(readFileSync(new URL('../public/art/deep/place-summit.json', import.meta.url), 'utf8')), net = { ...one, far: unpackFar(one) }, farthest = Math.max(...net.far);
    for (const [width, height] of [[390, 780], [246, 437], [780, 360]]) {
        const seen = placeOn(place, width, height), camera = cameraUp(place, seen, foot, RESTS, width, height), seat = seenAt(seen, camera, [0, 0], width, height, foot), square = seat.unit * place.cell;
        const horizon = seenAt(seen, camera, [0, 0], width, height, [0, place.unit[1] * (0.5 - place.sky), 0]).y, open = (x, y) => openSky(net, farthest, ...inWindow(seen, camera, x, y, width, height));
        const aside = fliesAside(open, seat.x, 1.7 * square, horizon * 0.45, square, width);
        assert.ok(open(seat.x + 1.7 * square * aside, horizon * 0.45), `${width}x${height}: it ends before a peak (${aside})`);
    }
});

test('a spot of the painting is found in the window and back', () => {
    const place = LANDSCAPES['four-stones'], seen = placeOn(place, 390, 780), camera = { x: seen.middle[0] + 40, y: seen.middle[1] - 90, zoom: 1.3 };
    for (const [u, v] of [[0, 0], [0.5, 0.5], [0.31, 0.77], [1, 1]]) {
        const [x, y] = fromPainting(seen, camera, u, v, 390, 780), [backU, backV] = inWindow(seen, camera, x, y, 390, 780);
        assert.ok(Math.abs(backU - u) < 1e-9 && Math.abs(backV - v) < 1e-9, `${u}, ${v}`);
    }
    // as a point in the plane z = 0 is seen
    const at = seenAt(seen, camera, [0, 0], 390, 780, [place.unit[0] * (0.31 - 0.5), place.unit[1] * (0.5 - 0.77), 0]), [x, y] = fromPainting(seen, camera, 0.31, 0.77, 390, 780);
    assert.ok(Math.abs(at.x - x) < 1e-6 && Math.abs(at.y - y) < 1e-6, `${at.x}, ${at.y} for ${x}, ${y}`);
});

test('a tap means a thing, then a square it is close to, then the scenery, then the squares as before', () => {
    const squares = [{ tile: { x: 0, y: 0 }, x: 100, y: 100, unit: 50 }, { tile: { x: 1, y: 0 }, x: 150, y: 100, unit: 50 }], things = [{ tile: { x: 5, y: 5 }, left: 280, right: 320, top: 80, bottom: 120 }];
    const tree = { id: 'tree' }, always = () => tree, never = () => null;
    assert.deepEqual(meantAt(things, squares, 300, 100, 1, always), { tile: { x: 5, y: 5 } }); // the thing, though something is painted there
    assert.deepEqual(meantAt([], squares, 125, 125, 1, always), { tile: { x: 0, y: 0 } }); // between squares: a way stays a way
    assert.deepEqual(meantAt([], squares, 100, 145, 1, always), { sight: tree }); // 0.9 of a square off: the scenery
    assert.deepEqual(meantAt([], squares, 100, 145, 1, never), { tile: { x: 0, y: 0 } }); // nothing painted there: as before
    assert.deepEqual(meantAt([], squares, 100, 300, 1, never), { tile: null });
    let asked = 0;
    meantAt(things, squares, 300, 100, 1, () => { asked += 1; return tree; });
    meantAt([], squares, 100, 100, 1, () => { asked += 1; return tree; });
    assert.equal(asked, 0); // the scenery is looked up only where it can be meant
});

test('what there is to discover never gets in the way of walking: between the squares of a way a tap means a square', async () => {
    const [{ SIGHTS }, { sightAt }] = await Promise.all([import('../src/data/sights.js'), import('../src/adventure/sights.js')]);
    for (const { id, place, island } of places) {
        const tall = place.unit[1] / place.unit[0], flatter = rowsCloser(place);
        for (const [width, height] of [[390, 780], [246, 437]]) {
            const seen = placeOn(place, width, height), camera = { x: seen.middle[0], y: seen.middle[1], zoom: 1 };
            const at = (r, c) => place.spots[r]?.[c] && seenAt(seen, camera, [0, 0], width, height, place.spots[r][c]);
            const squares = place.spots.flatMap((row, r) => row.map((spot, c) => spot && { tile: { x: c, y: r }, ...at(r, c) })).filter(Boolean).map((one) => ({ ...one, unit: one.unit * place.cell }));
            const means = (x, y, label) => {
                const meant = meantAt([], squares, x, y, flatter, () => sightAt(SIGHTS[id], ...inWindow(seen, camera, x, y, width, height), tall));
                assert.ok(meant.tile, `${id} ${width}x${height} ${label}: a tap between squares means ${meant.sight?.id}`);
            };
            place.spots.forEach((row, r) => row.forEach((spot, c) => {
                const here = at(r, c), right = at(r, c + 1), below = at(r + 1, c), across = at(r + 1, c + 1);
                if (!here) return;
                means(here.x, here.y, `on ${c},${r}`);
                if (right) means((here.x + right.x) / 2, (here.y + right.y) / 2, `right of ${c},${r}`);
                if (below) means((here.x + below.x) / 2, (here.y + below.y) / 2, `below ${c},${r}`);
                if (right && below && across) means((here.x + right.x + below.x + across.x) / 4, (here.y + right.y + below.y + across.y) / 4, `the corner at ${c},${r}`);
            }));
        }
        // and each thing to discover can be hit somewhere: at one of its middles at least
        const seen = placeOn(place, 390, 780), camera = { x: seen.middle[0], y: seen.middle[1], zoom: 1 };
        const squares = place.spots.flat().filter(Boolean).map((spot) => seenAt(seen, camera, [0, 0], 390, 780, spot)).map((one) => ({ ...one, tile: {}, unit: one.unit * place.cell }));
        for (const { id: name, at: discs } of SIGHTS[id]) {
            const hit = discs.filter(([u, v]) => { const [x, y] = fromPainting(seen, camera, u, v, 390, 780); return meantAt([], squares, x, y, flatter, () => sightAt(SIGHTS[id], u, v, tall)).sight?.id === name; });
            assert.equal(hit.length, discs.length, `${id} ${name}: ${discs.length - hit.length} of its middles mean a square`);            // and no thing of the level stands before all of them
            const boxes = island.things.map((thing) => {
                const spot = seenAt(seen, camera, [0, 0], 390, 780, groundAt(place, thing.x, thing.y)), wide = spot.unit * place.cell;
                return { tile: thing, left: spot.x - wide / 2, right: spot.x + wide / 2, top: spot.y - wide * 0.9, bottom: spot.y + wide * 0.1 };
            });
            const free = discs.filter(([u, v]) => { const [x, y] = fromPainting(seen, camera, u, v, 390, 780); return meantAt(boxes, squares, x, y, flatter, () => sightAt(SIGHTS[id], u, v, tall)).sight?.id === name; });
            assert.ok(free.length >= 1, `${id} ${name}: a thing stands before every one of its middles`);
        }
    }
});

test('the spot of the painting under the finger is found though the eye has gone aside', () => {
    const place = LANDSCAPES['four-stones'], seen = placeOn(place, 390, 780), camera = { x: seen.middle[0] - 30, y: seen.middle[1] + 60, zoom: 1.4 };
    for (const [u, v, far] of [[0.3, 0.2, 460], [0.62, 0.7, 300], [0.5, 0.5, 250]]) {
        const point = [((u - 0.5) * place.unit[0] * far) / place.away, ((0.5 - v) * place.unit[1] * far) / place.away, place.away - far];
        for (const aside of [[0, 0], [3, 0], [-2.5, 1.8]]) {
            const { x, y } = seenAt(seen, camera, aside, 390, 780, point), [backU, backV] = spotSeen(seen, camera, aside, x, y, 390, 780, () => far);
            assert.ok(Math.abs(backU - u) < 1e-6 && Math.abs(backV - v) < 1e-6, `${u}, ${v} seen from ${aside}: ${backU}, ${backV}`);
        }
        // without that the finger would mean a spot beside it
        const { x, y } = seenAt(seen, camera, [3, 0], 390, 780, point), [flatU] = inWindow(seen, camera, x, y, 390, 780);
        if (far > place.away) assert.ok(Math.abs(flatU - u) > 0.002, `${flatU}`);
    }
});

test('at the end of a place whoever stands where it ends is seen over the last words, in the lowest row too', () => {
    const SHAPES = [[390, 780], [246, 437], [360, 640], [412, 915]], WIDE = 1.7 * 6; // metres the picture of a dragon is wide
    let helped = 0;
    for (const { id, place, island } of places) {
        const last = island.things.find(({ kind }) => kind === 'exit') ?? island.things.find(({ kind }) => kind === 'shrine'), stands = last.kind === 'exit' ? [last] : [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: last.x + dx, y: last.y + dy }));
        for (const [width, height] of SHAPES) {
            const seen = placeOn(place, width, height), words = { left: 10, right: width - 10, top: height * 0.8 };
            for (const { x, y } of stands) {
                const foot = groundAt(place, x, y);
                if (!foot) continue;
                const over = cameraOver(place, seen, foot, height * 0.45, restsOver(place, seen, x, y, width), width, height), camera = aboveWords(seen, over, foot, words, WIDE, width, height);
                const before = seenAt(seen, over, [0, 0], width, height, foot), at = seenAt(seen, camera, [0, 0], width, height, foot), label = `${id} ${width}x${height} at ${x},${y}`;
                assert.deepEqual(camera, within(seen, camera, width, height), `${label}: the painting never ends in the window`);
                assert.ok(at.y <= words.top - 15.9, `${label}: its feet are at ${at.y.toFixed(0)}, the words begin at ${words.top}`);
                assert.ok(at.x > 20 && at.x < width - 20, `${label}: it stays in sight`);
                if (before.y <= words.top - 16) assert.deepEqual(camera, over, `${label}: a camera that shows it already stays`); else helped += 1;
            }
        }
    }
    assert.ok(helped > 0, 'some place ends in a row so low that the camera has to come nearer');
    // in a wide window the words lie at one side: only who stands under them is lifted over them
    const { place, island } = places.find(({ id }) => id === 'crystal'), gate = island.things.find(({ kind }) => kind === 'exit'), foot = groundAt(place, gate.x, gate.y);
    const seen = placeOn(place, 568, 320), over = cameraOver(place, seen, foot, 320 * 0.45, restsOver(place, seen, gate.x, gate.y, 568), 568, 320), stood = seenAt(seen, over, [0, 0], 568, 320, foot);
    const under = aboveWords(seen, over, foot, { left: stood.x - 80, right: stood.x + 160, top: stood.y - 30 }, WIDE, 568, 320), lifted = seenAt(seen, under, [0, 0], 568, 320, foot);
    assert.ok(lifted.y < stood.y - 20, `under the words it stood at ${stood.y.toFixed(0)}, now at ${lifted.y.toFixed(0)}`);
    assert.deepEqual(under, within(seen, under, 568, 320));
    assert.deepEqual(aboveWords(seen, over, foot, { left: stood.x - 400, right: stood.x - 120, top: stood.y - 30 }, WIDE, 568, 320), over, 'words beside it move nothing');
});
