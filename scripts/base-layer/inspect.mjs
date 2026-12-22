// Shows what is in a GeoPackage, before the build trusts any layer name or code of it.
//   node scripts/base-layer/inspect.mjs <file.gpkg>                    its layers
//   node scripts/base-layer/inspect.mjs <file.gpkg> <layer>            the kinds of that layer's first shapes
//   node scripts/base-layer/inspect.mjs <file.gpkg> <layer> <column>   the values of a column, the most frequent first
import { DatabaseSync } from 'node:sqlite';
import { layersOf, valuesOf, shapesOf } from './gpkg.mjs';

const [file, table, column] = process.argv.slice(2);
if (!file) throw new Error('usage: node scripts/base-layer/inspect.mjs <file.gpkg> [layer [column]]');
const db = new DatabaseSync(file, { readOnly: true });
if (column) for (const { value, rows } of valuesOf(db, table, column)) console.log(`${String(rows).padStart(9)}  ${value}`);
else if (table) console.log(shapesOf(db, table));
else for (const layer of layersOf(db)) console.log(`${layer.table}  (${layer.type}, ${layer.rows} rows${layer.shape ? `, ${layer.shape.kind} in ${layer.shape.column}, grid ${layer.shape.grid} (the file's number ${layer.shape.srs})` : ''})\n    ${layer.columns.join(', ')}`);
db.close();
