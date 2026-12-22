// A shape out of a GeoPackage (scripts/base-layer/geometry.mjs). The bytes are written here by hand, after the
// GeoPackage standard and well-known binary; no file of the survey is used.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readGeometry } from '../scripts/base-layer/geometry.mjs';
import { createPainter } from '../scripts/base-layer/paint.mjs';

// Writes numbers one after the other. 'b' a byte, 'u' four bytes, 'd' a float of eight bytes.
function bytesOf(little, ...parts) {
    const out = [];
    for (const [kind, value] of parts) {
        const piece = new DataView(new ArrayBuffer(kind === 'b' ? 1 : kind === 'u' ? 4 : 8));
        if (kind === 'b') piece.setUint8(0, value);
        else if (kind === 'u') piece.setUint32(0, value, little);
        else piece.setFloat64(0, value, little);
        out.push(...new Uint8Array(piece.buffer));
    }
    return out;
}
const start = (little, envelope = 0, srs = 25832) => [0x47, 0x50, 0, (little ? 1 : 0) | (envelope << 1), ...bytesOf(little, ['u', srs]), ...new Array([0, 32, 48, 48, 64][envelope]).fill(7)];
const head = (little, code) => bytesOf(little, ['b', little ? 1 : 0], ['u', code]);
const coords = (little, points) => points.flatMap((point) => bytesOf(little, ...point.map((value) => ['d', value])));
const row = (little, points) => [...bytesOf(little, ['u', points.length]), ...coords(little, points)];
const polygon = (little, rings, code = 3) => [...head(little, code), ...bytesOf(little, ['u', rings.length]), ...rings.flatMap((ring) => row(little, ring))];
const line = (little, points, code = 2) => [...head(little, code), ...row(little, points)];
const many = (little, code, shapes) => [...head(little, code), ...bytesOf(little, ['u', shapes.length]), ...shapes.flat()];
const read = (...parts) => readGeometry(Uint8Array.from(parts.flat()));

const outer = [[600000, 5300000], [600400, 5300000], [600400, 5300300], [600000, 5300300], [600000, 5300000]];
const hole = [[600100, 5300100], [600200, 5300100], [600200, 5300200], [600100, 5300100]];
const far = [[700000.5, 5400000.25], [700010, 5400000], [700010, 5400010], [700000.5, 5400000.25]];

test('an area with a hole, in either byte order and behind any envelope', () => {
    for (const little of [true, false]) {
        for (const envelope of [0, 1, 2, 3, 4]) {
            assert.deepEqual(read(start(little, envelope), polygon(little, [outer, hole])), { srs: 25832, kind: 'area', parts: [[outer, hole]] }, `little ${little}, envelope ${envelope}`);
        }
    }
    assert.equal(read(start(true, 0, -1), polygon(true, [outer])).srs, -1);
});

test('several areas and several lines; a part may be written the other way round than the start', () => {
    const areas = read(start(true, 1), many(true, 6, [polygon(false, [outer, hole]), polygon(true, [far])]));
    assert.deepEqual(areas, { srs: 25832, kind: 'area', parts: [[outer, hole], [far]] });
    const ways = read(start(false), many(false, 5, [line(true, outer.slice(0, 3)), line(false, far.slice(0, 2))]));
    assert.deepEqual(ways, { srs: 25832, kind: 'line', parts: [outer.slice(0, 3), far.slice(0, 2)] });
    assert.deepEqual(read(start(true), line(true, far)).parts, [far]);
    assert.deepEqual(read(start(true), head(true, 1), coords(true, [[1.5, -2]])), { srs: 25832, kind: 'point', parts: [[1.5, -2]] });
    assert.deepEqual(read(start(true), many(true, 4, [[...head(true, 1), ...coords(true, [[1, 2]])], [...head(true, 1), ...coords(true, [[3, 4]])]])).parts, [[1, 2], [3, 4]]);
    // a collection of collections, as long as all of it is one kind
    assert.deepEqual(read(start(true), many(true, 7, [many(true, 6, [polygon(true, [far])]), polygon(true, [outer])])).parts, [[far], [outer]]);
});

test('heights and measures at the points are left out', () => {
    const with3 = (points) => points.map(([x, y]) => [x, y, 512.5]), with4 = (points) => points.map(([x, y]) => [x, y, 512.5, 9]);
    assert.deepEqual(read(start(true, 2), polygon(true, [with3(outer), with3(hole)], 1003)).parts, [[outer, hole]]);
    assert.deepEqual(read(start(true, 3), line(true, with3(far), 2002)).parts, [far]);
    assert.deepEqual(read(start(false, 4), many(false, 3006, [polygon(false, [with4(outer)], 3003)])).parts, [[outer]]);
    assert.deepEqual(read(start(true), many(true, 1005, [line(true, with3(far), 1002)])).parts, [far]);
});

test('an empty shape is nothing; what cannot be read is an error and never a gap', () => {
    const empty = { srs: 25832, kind: 'none', parts: [] };
    assert.deepEqual(read(start(true), many(true, 6, [])), empty);
    assert.deepEqual(read(start(true), polygon(true, [])), empty);
    assert.deepEqual(read(start(true), line(true, [])), empty);
    assert.deepEqual(read(start(true), head(true, 1), coords(true, [[NaN, NaN]])), empty);
    assert.throws(() => read([0x50, 0x47, 0, 1, 0, 0, 0, 0], polygon(true, [outer])), /not a GeoPackage geometry/);
    assert.throws(() => readGeometry(new Uint8Array(3)), /not a GeoPackage geometry/);
    assert.throws(() => read(start(true), many(true, 10, [])), /type 10 is not read/, 'a surface with curved edges');
    assert.throws(() => read(start(true), head(true, 8), row(true, far)), /type 8 is not read/, 'a curve');
    assert.throws(() => read(start(true), many(true, 7, [polygon(true, [outer]), line(true, far)])), /mixes area and line/);
    assert.throws(() => read(start(true), polygon(true, [outer]), [0, 0]), /2 bytes left over/);
    assert.throws(() => read([0x47, 0x50, 0, 1 | 0x20, 0, 0, 0, 0], polygon(true, [outer])), /extended type/);
    assert.throws(() => read([0x47, 0x50, 0, 1 | (5 << 1), 0, 0, 0, 0], polygon(true, [outer])), /unknown envelope 5/);
    assert.throws(() => read(start(true), polygon(true, [outer]).slice(0, -9)), RangeError, 'cut short');
});

test('a shape read from its bytes sits in a larger array and paints the cells it covers', () => {
    const blob = [...start(false, 1), ...many(false, 6, [polygon(true, [[[1, 1], [5, 1], [5, 4], [1, 4], [1, 1]], [[2, 2], [3, 2], [3, 3], [2, 3], [2, 2]]])])];
    const within = Uint8Array.from([9, 9, 9, ...blob, 9]).subarray(3, 3 + blob.length);
    const { parts } = readGeometry(within), paint = createPainter({ cells: 8, classes: 4, wins: [] });
    for (const rings of parts) paint.paint(3, rings);
    const cells = paint.cellsOf(0, 0);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) assert.equal(cells[j * 8 + i], i >= 1 && i < 5 && j >= 1 && j < 4 && !(i === 2 && j === 2) ? 3 : 0, `cell ${i}, ${j}`);
});

test('the questions to a GeoPackage: its layers, the values of a column, the kinds of its shapes', async () => {
    const { DatabaseSync } = await import('node:sqlite');
    const { layersOf, valuesOf, shapesOf } = await import('../scripts/base-layer/gpkg.mjs');
    const db = new DatabaseSync(':memory:');
    db.exec(`create table gpkg_contents (table_name text, data_type text);
        create table gpkg_geometry_columns (table_name text, column_name text, geometry_type_name text, srs_id integer);
        create table gpkg_spatial_ref_sys (srs_id integer, organization text, organization_coordsys_id integer);
        insert into gpkg_spatial_ref_sys values (4326, 'EPSG', 4326), (100001, 'EPSG', 25832);
        create table "made up" (fid integer primary key, geom blob, kind text);
        create table notes (fid integer primary key, word text);
        insert into gpkg_contents values ('made up', 'features'), ('notes', 'attributes');
        insert into gpkg_geometry_columns values ('made up', 'geom', 'GEOMETRY', 100001);
        insert into notes (word) values ('a');`);
    const put = db.prepare('insert into "made up" (geom, kind) values (?, ?)');
    put.run(Uint8Array.from([...start(true, 1), ...polygon(true, [outer, hole])]), 'wood');
    put.run(Uint8Array.from([...start(true), ...many(true, 6, [polygon(true, [far]), polygon(true, [outer])])]), 'wood');
    put.run(Uint8Array.from([...start(false), ...line(false, far)]), 'road');
    put.run(Uint8Array.from([...start(true), ...many(true, 10, [])]), 'odd');
    put.run(Uint8Array.from([...start(true), ...many(true, 10, [])]), 'odd');
    put.run(null, 'wood');

    assert.deepEqual(layersOf(db), [
        { table: 'made up', type: 'features', shape: { column: 'geom', kind: 'GEOMETRY', srs: 100001, grid: 'EPSG:25832' }, rows: 6, columns: ['fid', 'geom', 'kind'] },
        { table: 'notes', type: 'attributes', shape: null, rows: 1, columns: ['fid', 'word'] }
    ]);
    assert.deepEqual(valuesOf(db, 'made up', 'kind').map((each) => ({ ...each })), [{ value: 'wood', rows: 3 }, { value: 'odd', rows: 2 }, { value: 'road', rows: 1 }]);
    assert.equal(valuesOf(db, 'made up', 'kind', 1).length, 1);
    assert.deepEqual(shapesOf(db, 'made up'), { area: 2, line: 1, point: 0, none: 1, points: outer.length + hole.length + far.length + outer.length + far.length, unread: ['geometry type 10 is not read'] });
    assert.equal(shapesOf(db, 'made up', 1).area, 1);
    assert.throws(() => valuesOf(db, 'made up"; drop table notes; --', 'kind'), /no layer/);
    assert.throws(() => valuesOf(db, 'made up', 'kind" from notes; --'), /has no column/);
    assert.throws(() => shapesOf(db, 'notes'), /has no shapes/);
    db.close();
});
