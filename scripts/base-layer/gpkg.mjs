// What is in a GeoPackage: its layers, the values of a column, the kinds of its shapes. The questions the build
// has to ask the survey's file before it trusts a layer name or a code. `db` is a DatabaseSync of node:sqlite.
import { readGeometry } from './geometry.mjs';

const quoted = (name) => `"${String(name).replaceAll('"', '""')}"`;

// A layer without its number of rows: counting reads the whole table, and the survey's tables are large.
// `srs` is the file's own number for the grid; `grid` says whose number it really is, e.g. 'EPSG:25832'.
function layers(db) {
    const grids = new Map(db.prepare('select srs_id, organization, organization_coordsys_id from gpkg_spatial_ref_sys').all().map((row) => [row.srs_id, `${row.organization}:${row.organization_coordsys_id}`]));
    const shapes = new Map(db.prepare('select table_name, column_name, geometry_type_name, srs_id from gpkg_geometry_columns').all().map((row) => [row.table_name, row]));
    return db.prepare('select table_name, data_type from gpkg_contents order by table_name').all().map(({ table_name: table, data_type: type }) => {
        const shape = shapes.get(table);
        return {
            table, type,
            shape: shape ? { column: shape.column_name, kind: shape.geometry_type_name, srs: shape.srs_id, grid: grids.get(shape.srs_id) ?? null } : null,
            columns: db.prepare(`pragma table_info(${quoted(table)})`).all().map((column) => column.name)
        };
    });
}

/** -> [{ table, type, shape: { column, kind, srs, grid } | null, rows, columns: [name] }], as the file lists them */
export function layersOf(db) {
    return layers(db).map((layer) => ({ ...layer, rows: db.prepare(`select count(*) n from ${quoted(layer.table)}`).get().n }));
}

function known(db, table, column) {
    const layer = layers(db).find((each) => each.table === table);
    if (!layer) throw new Error(`no layer ${table}`);
    if (column !== undefined && !layer.columns.includes(column)) throw new Error(`layer ${table} has no column ${column}`);
    return layer;
}

/** The values of a column with how often each occurs, the most frequent first. -> [{ value, rows }] */
export function valuesOf(db, table, column, limit = 100) {
    known(db, table, column);
    return db.prepare(`select ${quoted(column)} value, count(*) n from ${quoted(table)} group by 1 order by n desc, 1 limit ?`).all(limit).map(({ value, n }) => ({ value, rows: n }));
}

/**
 * Reads the first `limit` shapes of a layer. -> { area, line, point, none, points, unread: [message] }:
 * how many shapes of each kind, how many points in all, and what could not be read (each message once).
 */
export function shapesOf(db, table, limit = 1000) {
    const layer = known(db, table);
    if (!layer.shape) throw new Error(`layer ${table} has no shapes`);
    const found = { area: 0, line: 0, point: 0, none: 0, points: 0, unread: [] };
    for (const row of db.prepare(`select ${quoted(layer.shape.column)} shape from ${quoted(table)} limit ?`).iterate(limit)) {
        if (row.shape === null) { found.none += 1; continue; }
        try {
            const { kind, parts } = readGeometry(row.shape);
            found[kind] += 1;
            found.points += kind === 'area' ? parts.flat().reduce((sum, ring) => sum + ring.length, 0) : kind === 'line' ? parts.reduce((sum, line) => sum + line.length, 0) : parts.length;
        } catch (error) {
            if (!found.unread.includes(error.message)) found.unread.push(error.message);
        }
    }
    return found;
}
