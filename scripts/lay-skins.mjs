// Works out how skins and strokes lie on the forms of all kinds: public/art/dragons/form/<kind>-laid-coarse.bin.
// To be run after a form was built anew (tests/dragon-skins.test.mjs says so).
//   node scripts/lay-skins.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { linesOf, packed } from '../src/dragons/form/laid-file.js';
import { surfaceOf } from '../src/dragons/form/rig.js';

const FORMS = new URL('../public/art/dragons/form/', import.meta.url);
for (const kind of new Set(Object.values(KIND_FORMS))) {
    const rig = JSON.parse(readFileSync(new URL(`${kind}-coarse.json`, FORMS))), raw = readFileSync(new URL(`${kind}-coarse.bin`, FORMS));
    const bytes = packed(linesOf(rig, surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))));
    writeFileSync(new URL(`${kind}-laid-coarse.bin`, FORMS), new Uint8Array(bytes));
    console.log(kind, bytes.byteLength, 'bytes');
}
