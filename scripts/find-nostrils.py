"""Finds the nostrils painted on the dragons as 3D forms, and a place for others farther ahead: writes src/data/dragonNostrils.js (drawn by src/dragons/form/nostril-shade.js).
To be run after a form or its painting was made anew: python scripts/find-nostrils.py (needs node, numpy, Pillow)."""
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FORMS = ROOT / 'public/art/dragons/form'
RISES = 0.55  # from the axis of its snout to the new place: so far up for every step out
OUT = (0.004, 0.40)  # beside its middle: heights, and shares of half its breadth there
FINE = 40  # dots along the edge of a triangle

READ = """
import { readFileSync } from 'node:fs';
import { KIND_FORMS } from './src/data/dragonForms.js';
import { muzzleOf } from './src/dragons/form/muzzle.js';
import { PIECE, surfaceOf } from './src/dragons/form/rig.js';
const all = {};
for (const [kind, form] of Object.entries(KIND_FORMS)) {
    const file = (end) => `public/art/dragons/form/${form}-coarse.${end}`, raw = readFileSync(file('bin')), rig = JSON.parse(readFileSync(file('json')));
    const surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), { positions, uvs, index, rough, pieces } = surface;
    all[kind] = { form, ...muzzleOf(rig, surface), positions: [...positions], uvs: [...uvs], index: [...index], skin: [...rough].map((value, i) => pieces[i] === PIECE.body && value >= 0 && value <= 1.5) };
}
process.stdout.write(JSON.stringify(all));
"""


def dots_of(kind):
    """The left half of its snout as many dots: where, in what colour."""
    painted = np.asarray(Image.open(FORMS / f"{kind['form']}-coarse.webp").convert('RGB')).astype(float) / 255
    high, wide, _ = painted.shape
    at, uvs, skin = np.array(kind['positions']).reshape(-1, 3), np.array(kind['uvs']).reshape(-1, 2), np.array(kind['skin'])
    shares = np.array([(i, j, FINE - i - j) for i in range(FINE + 1) for j in range(FINE + 1 - i)]) / FINE
    places, tones = [], []
    for corners in np.array(kind['index']).reshape(-1, 3):
        where = at[corners]
        if not skin[corners].all() or where[:, 2].mean() <= 0 or where[:, 0].max() < kind['from'] + 0.35 * kind['long'] or where[:, 1].min() < kind['lip'] - 0.1 * kind['long']:
            continue
        u, v = (shares @ uvs[corners]).T
        places.append(shares @ where)
        tones.append(painted[np.clip((v * high).astype(int), 0, high - 1), np.clip((u * wide).astype(int), 0, wide - 1)])
    return np.concatenate(places), np.concatenate(tones)


def nostril_of(kind):
    places, tones = dots_of(kind)
    start, long, lip = kind['from'], kind['long'], kind['lip']
    light = tones @ [0.3, 0.55, 0.15]
    nose = (places[:, 0] > start + 0.5 * long) & (places[:, 1] > lip + 0.1 * long)
    dark = places[nose & (light < np.median(light[nose]) * 0.5)]
    was = np.median(dark, 0)
    dark = dark[np.linalg.norm(dark - was, axis=1) < 0.03]
    was = dark.mean(0)
    reach = np.percentile(np.linalg.norm(dark - was, axis=1), 98)
    away = np.linalg.norm(places - was, axis=1)
    tone = np.median(tones[(away > reach * 1.5) & (away < reach * 2.4)], 0)
    half = places[np.abs(places[:, 0] - start - 0.85 * long) < 0.05 * long][:, 2].max()
    axis = np.array([start + 0.62 * long, lip + 0.02, 0])
    ways = places - axis
    ways /= np.linalg.norm(ways, axis=1)[:, None]
    best = None
    for degrees in range(8, 75):  # farther and farther round, until it lies as far beside the middle as it shall
        turn = np.radians(degrees)
        way = np.array([np.cos(turn), RISES, np.sin(turn)])
        found = places[np.argmax(ways @ (way / np.linalg.norm(way)))]
        if best is None or abs(found[2] - OUT[0] - OUT[1] * half) < abs(best[2] - OUT[0] - OUT[1] * half):
            best = found
    return was, reach, tone, best


def listed(values, digits):
    return '[' + ', '.join(f'{value:.{digits}f}' for value in values) + ']'


kinds = json.loads(subprocess.run(['node', '--input-type=module', '-e', READ], cwd=ROOT, capture_output=True, check=True, text=True).stdout)
lines = []
for name, kind in kinds.items():
    was, reach, tone, at = nostril_of(kind)
    lines.append(f"    {name}: {{ was: {listed([*was, reach], 4)}, tone: {listed(tone, 2)}, at: {listed(at, 4)} }},\n")
(ROOT / 'src/data/dragonNostrils.js').write_text(f"""// The nostrils of the dragons as 3D forms (src/dragons/form/nostril-shade.js), in the place where the form of a kind was made: heights, the left one; the right one is mirrored.
// They were painted on top of the snout, where a high one looks like a bill from half ahead; the skin beside them goes over them now, and they are drawn on the rounding of the nose, where both are seen.
// was: where it was painted, how far it reached; tone: of the painting beside it; at: where it is. Made by scripts/find-nostrils.py.
export const NOSTRILS = {{
{''.join(lines)}}};
""", encoding='utf-8', newline='\n')
