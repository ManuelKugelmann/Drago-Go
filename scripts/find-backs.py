"""Finds the line of the back in the paintings (public/art/dragons/, rig/, turns/): the outline from the end of the tail along its upper side to where the wing covers it.
Writes src/data/dragonBackLines.js, for fins that grow there (src/dragons/painted/backs/).
Run from the root of the project, after find-tail-ends.py: python scripts/find-backs.py [check.png]"""
import json
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import cv2

CELL, VIEW, SOLID, SPOTS = 448, 320, 110, 11
CELLS = {'stand': 0, 'sit': 2, 'sleep': 3, 'hungry': 4}
SOFT = 7  # px of a cell the line is smoothed over: small painted spikes do not count
TURNS_BACK = 14  # px: where the outline goes back so far it has left the back and follows the wing
ART = 'public/art/dragons/'
# the wing meets the tail there: only down to its lowest point; or the tail lies round its feet: where the back begins, shares of the picture
MEETS_WING = ['echohorn sit', 'funkenfloh sit', 'perlenauge sit', 'sonnenschuppe sit', 'zapfenzahn sit']
THINNEST = 16  # px: half from behind the end of the tail may touch the wing; made thinner bit by bit they come apart, and the outline goes down between them
BETWEEN = 0.5  # share of the picture: so far down it must go
CURLED = {'glutnase sleep': (0.03, 0.8), 'kohlebauch sleep': (0.03, 0.8)}
HIDDEN = ['kaktuskralle sit']  # its tail lies behind the wing
SHORTEST = 45  # px of a cell; what is shorter is left out


def known():
    names = {'dragonTailEnds': 'TAIL_ENDS', 'dragonPoints': 'POINTS', 'dragonArt': 'BOXES'}
    code = ''.join(f"const {{ {name} }} = await import('./src/data/{file}.js');" for file, name in names.items())
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', f"{code}console.log(JSON.stringify({{ {', '.join(names.values())} }}))"], capture_output=True, text=True, check=True).stdout)


def standing(species, box):
    """The body without its wing, as large and where it is in the cell."""
    with open(f'{ART}rig/{species}.json', encoding='utf-8') as file:
        rig = json.load(file)
    body, (left, _, _, bottom) = rig['parts']['body'], rig['box']
    u, v, wide, tall = body['from']
    unit = (rig['box'][3] - rig['box'][1]) / (box[3] - box[1]) / CELL
    place = lambda x, y: (box[0] * CELL + (x - left) / unit, box[3] * CELL + (y - bottom) / unit)
    cell = Image.new('RGBA', (CELL, CELL))
    cell.paste(Image.open(f'{ART}rig/{species}.webp').convert('RGBA').crop((u, v, u + wide, v + tall)).resize([round(size / unit) for size in body['size']]), tuple(round(at) for at in place(*body['at'])))
    return cell, place(*rig['joints']['wing'])


def outline(picture, thinner):
    mask = ndi.binary_opening(np.asarray(picture)[..., 3] > SOLID, iterations=1)
    mask = (ndi.binary_erosion(mask, iterations=thinner) if thinner else mask).astype(np.uint8)
    lines, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return max(lines, key=cv2.contourArea)[:, 0, :].astype(float)


def back_of(picture, end, horn, stop, unit, mirrored, meets, thinner):
    line = outline(picture, thinner)
    start = np.hypot(*(line - end).T).argmin()
    ways = [np.roll(line, -start, axis=0), np.roll(line[::-1], start + 1, axis=0)]
    reached = [np.append(np.where(np.hypot(*(way - horn).T) < 60 * unit)[0], len(way))[0] for way in ways]
    way = ways[int(np.argmin(reached))][:min(reached)]
    way = np.stack([ndi.gaussian_filter1d(way[:, k], SOFT * unit, mode='nearest') for k in (0, 1)], axis=1)
    along = -way[:, 0] if mirrored else way[:, 0]
    low = way[:, 1].argmax()  # from the lowest point it goes up the back
    furthest, last = along[low], low
    for i in range(low, low if meets else len(way)):
        if along[i] > furthest:
            furthest, last = along[i], i
        if along[i] < furthest - TURNS_BACK * unit or (stop is not None and along[i] > stop):
            break
    way = way[:last + 1]
    if thinner and len(way) > 2:
        dx, dy = np.gradient(way, axis=0).T
        way = way + np.stack([-dy, dx] if mirrored else [dy, -dx], axis=1) / np.hypot(dx, dy)[:, None] * thinner
    far = np.append(0, np.cumsum(np.hypot(*np.diff(way, axis=0).T)))
    return np.stack([np.interp(np.linspace(0, far[-1], SPOTS), far, way[:, k]) for k in (0, 1)], axis=1), far[-1] / unit


def main():
    data = known()
    check, lines = Image.new('RGB', (10 * 240, 9 * 240), (125, 138, 128)), []
    for i, species in enumerate(sorted(data['TAIL_ENDS'])):
        cells, turns, points, out = Image.open(f'{ART}{species}.webp').convert('RGBA'), Image.open(f'{ART}turns/{species}.webp').convert('RGBA'), data['POINTS'][species], []
        for k, name in enumerate([*CELLS, 'halfBack']):
            side, stop, mirrored = CELL, None, name == 'halfBack'
            if name == 'stand':
                picture, wing = standing(species, data['BOXES'][species]['stand'])
                stop = wing[0]
            elif mirrored:
                side, picture = VIEW, turns.crop((VIEW, 0, 2 * VIEW, VIEW))
            else:
                at = CELLS[name]
                picture = cells.crop((at % 3 * CELL, at // 3 * CELL, (at % 3 + 1) * CELL, (at // 3 + 1) * CELL))
                stop = (points[name]['nape'][0] - 0.04) * CELL if name == 'sleep' else None
            horn = np.array([0.5, 0.2] if mirrored else points[name]['horn']) * side
            end = CURLED.get(f'{species} {name}', data['TAIL_ENDS'][species][name][2:4])
            for thinner in range(0, THINNEST, 2) if mirrored else [0]:
                back, far = back_of(picture, np.array(end) * side, horn, stop, side / CELL, mirrored, f'{species} {name}' in MEETS_WING, thinner)
                if back[:, 1].max() > BETWEEN * side:
                    break
            if far < SHORTEST or f'{species} {name}' in HIDDEN:
                continue
            out.append(f"{name}: [{', '.join(f'{x / side:.3f}, {y / side:.3f}' for x, y in back)}]")
            small, left, top = picture.resize((240, 240)), (i % 2 * 5 + k) * 240, i // 2 * 240
            check.paste(small, (left, top), small)
            draw = ImageDraw.Draw(check)
            draw.line([(left + x / side * 240, top + y / side * 240) for x, y in back], fill=(255, 0, 255), width=3)
            for x, y in back:
                draw.ellipse([left + x / side * 240 - 3, top + y / side * 240 - 3, left + x / side * 240 + 3, top + y / side * 240 + 3], fill=(255, 255, 0))
        lines.append(f"    {species}: {{ {', '.join(out)} }},")
    with open('src/data/dragonBackLines.js', 'w', encoding='utf-8', newline='\n') as file:
        file.write('\n'.join(['// The line of the back in every painting, from the end of the tail along its upper side to where the wing covers it: places [x, y, x, y, ...] at even distances, shares of the picture.',
                              '// For fins that grow there. Written by scripts/find-backs.py, not by hand.', 'export const BACKS = {', *lines, '};', '']))
    if len(sys.argv) > 1:
        check.save(sys.argv[1])


main()
