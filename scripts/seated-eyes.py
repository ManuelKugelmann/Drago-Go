# Finds the eye of every sitting dragon in its sheet and writes src/data/dragonSeatedEyes.js: the iris moves there and a lid comes down.
# The eye is what differs from the skin round about, holes filled, lashes and brow cut off. Where that fails the box stands in BY_HAND.
#   python scripts/seated-eyes.py [picture to check it by]
import json, subprocess, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw

CELL, COLUMNS, SIT, UP = 448, 3, 2, 4
BY_HAND = {'glutnase': (141, 201, 71, 71), 'perlenauge': (62, 238, 67, 71), 'pilzhuetchen': (79, 252, 69, 68), 'schneeflitz': (167, 155, 59, 57)} # px of the check picture
FAR = {'perlenauge': (237, 216, 27, 53), 'pilzhuetchen': (263, 226, 24, 50)} # where the eye on the other side is seen well
read = "import {BOXES} from './src/data/dragonArt.js';import {POINTS} from './src/data/dragonPoints.js';console.log(JSON.stringify(Object.fromEntries(Object.keys(BOXES).map((k)=>[k,POINTS[k].sit.eye]))))"
eyes = json.loads(subprocess.run(['node', '--input-type=module', '-e', read], capture_output=True, text=True, check=True).stdout)
REACH = 40  # px of the cell about the eye

def crop(species):
    sheet = Image.open(f'public/art/dragons/{species}.webp').convert('RGBA')
    x, y = (round(v * CELL) for v in eyes[species])
    left, top = SIT % COLUMNS * CELL + x - REACH, SIT // COLUMNS * CELL + y - REACH
    return sheet.crop((left, top, left + 2 * REACH, top + 2 * REACH)).resize((2 * REACH * UP,) * 2, 3).convert('RGB'), x - REACH, y - REACH

def find(picture):
    lab = cv2.cvtColor(np.asarray(picture), cv2.COLOR_RGB2LAB).astype('float32')
    middle, rows = REACH * UP, np.indices(lab.shape[:2])
    far = np.hypot(rows[0] - middle, rows[1] - middle)
    skin = np.median(lab[(far > 26 * UP) & (far < 36 * UP)], axis=0)
    other = (np.linalg.norm(lab - skin, axis=2) > 34).astype('uint8')
    other = cv2.morphologyEx(other, cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8'))
    outlines, _ = cv2.findContours(other, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    whole = np.zeros_like(other)
    cv2.drawContours(whole, outlines, -1, 1, -1)
    whole = cv2.morphologyEx(whole, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9 * UP, 9 * UP)))
    count, names, stats, middles = cv2.connectedComponentsWithStats(whole)
    best = min(range(1, count), key=lambda i: np.hypot(*(middles[i] - middle)), default=None)
    if best is None:
        return None
    left, top, wide, high, _ = stats[best]
    return [(left + wide / 2) / UP, (top + high / 2) / UP, wide / 2 / UP, high / 2 / UP]

found, check = {}, Image.new('RGB', (6 * 320, 4 * 320))
for i, species in enumerate(eyes):
    picture, left, top = crop(species)
    box = find(picture)
    if species in BY_HAND:
        box = [v / UP for v in BY_HAND[species]]
    found[species] = []
    for x, y, wide, high in ([box] if box else []) + ([[v / UP for v in FAR[species]]] if species in FAR else []):
        ImageDraw.Draw(picture).ellipse([v * UP for v in (x - wide, y - high, x + wide, y + high)], outline=(255, 0, 255), width=2)
        found[species].append([round((left + x) / CELL, 4), round((top + y) / CELL, 4), round(wide / CELL, 4), round(high / CELL, 4)])
    check.paste(picture, (i % 6 * 320, i // 6 * 320))
if len(sys.argv) > 1:
    check.save(sys.argv[1])
lines = ''.join(f'    {name}: {json.dumps(box)},\n' for name, box in found.items())
with open('src/data/dragonSeatedEyes.js', 'w', encoding='utf8', newline='\n') as out:
    out.write('// The eyes in the painting of the sitting dragon, the near one first, the other only where it is seen well: middle x, y and half its width and height, shares of the cell.\n'
              '// Written by scripts/seated-eyes.py, not by hand.\nexport const SEATED_EYES = {\n' + lines + '};\n')
