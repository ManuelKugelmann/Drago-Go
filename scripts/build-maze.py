"""The hall of "Rechenhöhle" (src/games/maze): python scripts/build-maze.py   -> public/art/maze/, src/data/mazeWalls.js

A wall of rock with two to five ways in, put together from pieces of the main cavern (deep/home*.webp) that meet along the seam where they differ
least; all in one size, so no line is thicker than another. Behind it the dark rock of the hall, and to its left and right the walls that come towards the child."""
import json
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
ART, OUT = ROOT / 'public/art', ROOT / 'public/art/maze'
SHEET = 360             # units: the sheet of src/games/maze/layout.js is so wide
PX = 2.6                # px a unit of the wall
ZOOM = .26              # units a px of the main cavern
REACH = 205             # units: how far the wall goes to both sides of its middle
TALL, FOOT = 146, 16    # units of the wall above and below the threshold
RISE = 300              # units: how high the rock behind is painted
SOFT = 44               # units: so far the wall runs out into the dark
HOLD = 24               # units: so far the rock above and a piece lie over each other
DIM = np.float32((.97, .93, .88))  # it is lit by lamps and crystals, not by the sun of the main cavern (blue, green, red)

# A way in: its painting, the piece around it (left, top, right, bottom), the opening (left, right, top) and its threshold, in px. No opening: a piece of plain rock.
WAYS = {
    'fire': ('home', (0, 1650, 755, 2215), (223, 694, 1829), 2085), 'forest': ('home', (0, 1040, 690, 1665), (168, 567, 1272), 1575),
    'nook': ('home', (588, 1040, 1060, 1640), (693, 913, 1345), 1545), 'nest': ('home', (930, 1335, 1460, 1745), (1179, 1392, 1499), 1664),
    'play': ('home', (1080, 980, 1720, 1388), (1271, 1481, 1164), 1322), 'water': ('home', (1620, 1060, 2400, 1660), (1730, 2072, 1323), 1574),
    'pantry': ('home', (884, 1690, 1350, 2110), (1066, 1245, 1886), 2028), 'desert': ('home', (1445, 1640, 2400, 2090), (1545, 1887, 1835), 2016),
    'rock': ('home-left', (0, 1160, 530, 1790), None, 1700),
}
# Plain rock above the ways in, from left to right: the pieces are not equally high
ABOVE = [('home-left', (0, 1160, 530, 1580)), ('home-right', (180, 230, 620, 650)), ('home-left', (400, 740, 1000, 1160)), ('home-right', (760, 770, 1240, 1190))]
# Which ways in stand where on the sheet, for so many
WALLS = {
    2: [('fire', 96), ('rock', 190), ('water', 270)],
    3: [('nook', 56), ('forest', 178), ('nest', 302), ('rock', 380)],
    4: [('play', 42), ('desert', 134), ('nook', 230), ('pantry', 316)],
    5: [('pantry', 34), ('play', 106), ('nest', 180), ('nook', 254), ('play', 325)],
}


def painting(name):
    picture = cv2.imdecode(np.fromfile(ART / f'{name}.webp', np.uint8), cv2.IMREAD_UNCHANGED).astype(np.float32)
    if picture.shape[2] == 3: picture = np.dstack([picture, np.full(picture.shape[:2], 255, np.float32)])
    picture[..., :3] *= picture[..., 3:] / 255
    return picture


def lay(piece, corner, zoom, size):
    """A piece of a painting, its upper left corner at a place of a picture so large. -> the picture, where the piece is"""
    turn = np.float32([[zoom, 0, corner[0]], [0, zoom, corner[1]]])
    fine = cv2.GaussianBlur(piece, (0, 0), .36 / zoom) if zoom < .9 else piece
    there = cv2.warpAffine(np.ones(piece.shape[:2], np.float32), turn, size, flags=cv2.INTER_LINEAR)
    return cv2.warpAffine(fine, turn, size, flags=cv2.INTER_LINEAR), there > .999


def seam(price):
    """The cheapest way from top to bottom, one step to the side at most. -> a column for every row"""
    sums = price.copy()
    for y in range(1, len(sums)):
        above = np.pad(sums[y - 1], 1, constant_values=1e18)
        sums[y] += np.minimum(np.minimum(above[:-2], above[1:-1]), above[2:])
    way = [int(sums[-1].argmin())]
    for y in range(len(sums) - 2, -1, -1):
        low = max(0, way[-1] - 1)
        way.append(low + int(sums[y, low:way[-1] + 2].argmin()))
    return np.array(way[::-1])


def closed(piece, box, opening):
    """What else is open in the piece becomes a dark crack in the rock."""
    left, top = box[:2]
    count, marks, stats, _ = cv2.connectedComponentsWithStats((piece[..., 3] < 250).astype(np.uint8))
    piece = piece.copy()
    for i in range(1, count):
        x, wide = stats[i][0] + left, stats[i][2]
        if opening and x < opening[1] and x + wide > opening[0]: continue
        hole = marks == i
        piece[hole] = np.float32((38, 30, 28, 255)) * (1 - piece[hole][:, 3:] / 255) + piece[hole]
        piece[hole, 3] = 255
    return piece


def wall(row, paintings):
    """-> the wall (premultiplied), how much of it is there, its openings in units of the sheet"""
    wide, high = round(2 * REACH * PX), round((TALL + FOOT) * PX)
    made, have, last, doors = np.zeros((high, wide, 4), np.float32), np.zeros((high, wide), bool), None, []
    columns, zoom = np.arange(wide)[None, :], ZOOM * PX
    for name, at in row:
        source, box, opening, threshold = WAYS[name]
        left, right, top = opening or ((box[0] + box[2]) / 2,) * 2 + (0,)
        middle, x = (left + right) / 2, (at - SHEET / 2 + REACH) * PX
        piece = closed(paintings[source][box[1]:box[3], box[0]:box[2]], box, opening)
        new, there = lay(piece, (x - (middle - box[0]) * zoom, TALL * PX - (threshold - box[1]) * zoom), zoom, (wide, high))
        if opening: doors.append({'at': at, 'half': round((right - left) * ZOOM / 2, 1), 'high': round((threshold - top) * ZOOM, 1)})
        first, end = x - (right - left) / 2 * zoom, x + (right - left) / 2 * zoom
        if last is None: take = there
        else:
            a, b = int(last + 3), int(first - 3)
            assert b > a, f'{name}: openings overlap'
            apart = ((made[..., :3] - new[..., :3]) ** 2).sum(2)
            price = np.where(have & there, apart, np.where(there, 4e3, np.where(have, 6e3, 2e4))).astype(np.float32)
            take = there & ((columns >= (a + seam(cv2.GaussianBlur(price[:, a:b], (0, 0), 2)))[:, None]) | ~have)
        share = np.where(have, cv2.GaussianBlur(take.astype(np.float32), (0, 0), 2.5) * there, take)[..., None]
        made, have, last = new * share + made * (1 - share), have | take, end
    return made, have, doors


def above(paintings, wide, high):
    """The rock above the ways in, as wide as the wall, from its upper edge down."""
    zoom, made, have = ZOOM * PX, np.zeros((high, wide, 4), np.float32), np.zeros((high, wide), bool)
    widths = [(box[2] - box[0]) * zoom for _, box in ABOVE]
    lap, x = (sum(widths) - wide) / (len(ABOVE) - 1) - 1, -.5
    for (name, box), span in zip(ABOVE, widths):
        piece = closed(paintings[name][box[1]:box[3], box[0]:box[2]], box, None)
        if name == 'home-right': piece[..., :3] = cooled(piece[..., :3], (.94, 1, 1.06), .5)  # it is much bluer than the others
        new, there = lay(piece, (x, -1), zoom, (wide, high))
        take = there
        if have.any():
            a, b = int(x + 4), int(x + lap - 4)
            apart = ((made[..., :3] - new[..., :3]) ** 2).sum(2)
            price = np.where(have & there, apart, np.where(there, 4e3, np.where(have, 6e3, 2e4))).astype(np.float32)
            take = there & ((np.arange(wide)[None, :] >= (a + seam(cv2.GaussianBlur(price[:, a:b], (0, 0), 2)))[:, None]) | ~have)
        share = np.where(have, cv2.GaussianBlur(take.astype(np.float32), (0, 0), 2.5) * there, take)[..., None]
        made, have, x = new * share + made * (1 - share), have | take, x + span - lap
    return made, have


def filled(made, have, rock, there):
    """The wall with rock above every piece; they meet where they differ least."""
    high, wide = have.shape
    rows, columns = np.arange(high)[:, None], np.flatnonzero(have.any(axis=0))
    reach = round(HOLD * PX)
    free = np.pad((~have & (rows < TALL * PX * .8)).astype(np.uint8), ((reach, 0), (0, 0)), constant_values=1)  # above it all there is nothing either
    near = cv2.dilate(free, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * reach + 1,) * 2))[reach:] > 0
    open_from = np.where((have & (made[..., 3] < 250)).any(axis=0), np.argmax(have & (made[..., 3] < 250), axis=0), high)
    open_from = cv2.erode(open_from.astype(np.float32)[None, :], np.ones((1, 21)))[0]
    there = there & near & (rows < (open_from - 6)[None, :])
    there[:, :columns[0]] = there[:, columns[-1] + 1:] = False
    masks = [np.where(m, 255, 0).astype(np.uint8) for m in (have, there)]
    found = cv2.detail_GraphCutSeamFinder('COST_COLOR').find([made[..., :3].astype(np.float32), rock[..., :3].astype(np.float32)], [(0, 0), (0, 0)], masks)
    new = (np.asarray(found[1].get() if hasattr(found[1], 'get') else found[1]) > 0) & there | (there & ~have)
    share = np.where(have, cv2.GaussianBlur(new.astype(np.float32), (0, 0), 2) * there, new)[..., None]
    return rock * share + made * (1 - share), have | new


def run_out(made, have):
    """Above, the wall gets darker and is lost in the dark of the hall; below, it runs out into the ground. No straight edge anywhere."""
    high, wide = have.shape
    chance, soft = np.random.default_rng(5), lambda share: share * share * (3 - 2 * share)
    def cloud(size):
        grain = cv2.GaussianBlur(chance.random((high, wide)).astype(np.float32), (0, 0), size * PX)
        return (grain - grain.mean()) / grain.std() * PX
    rows = np.arange(high, dtype=np.float32)[:, None]
    up = rows + cloud(14) * 7 + cloud(4) * 2
    over, light = np.clip(up / (SOFT * PX), 0, 1), .3 + .7 * soft(np.clip((up - 8 * PX) / (72 * PX), 0, 1))
    first, last = np.flatnonzero(have.any(axis=0))[[0, -1]]
    sides = np.clip(np.minimum(np.arange(wide) - first, last - np.arange(wide)) / (22 * PX), 0, 1)[None, :]
    foot = np.clip(((TALL + FOOT - 3) * PX - rows + cloud(3) * 2.2) / (7 * PX), 0, 1)
    made[..., :3] *= (light * (.55 + .45 * soft(sides)))[..., None] * DIM
    return made * (soft(over) * soft(sides) * soft(foot) * have)[..., None]


def cooled(picture, tone, much):
    grey = picture.mean(2, keepdims=True)
    return (grey + (picture - grey) * (1 - much)) * np.float32(tone)


def behind(source):
    """The rock behind the wall, up into the dark: large calm slabs of the desert cavern without their sand colour."""
    wide, high = round(2 * REACH * PX), round(RISE * PX)
    zoom, middle, ground = .36 * PX, wide / 2, 830
    left, there = lay(source[:860, :640], (middle + 16 * PX - 640 * zoom, high - ground * zoom), zoom, (wide, high))
    right, too = lay(source[:860, 1410:], (middle - 16 * PX, high - ground * zoom), zoom, (wide, high))
    run = np.clip((np.arange(wide)[None, :] - (middle - 16 * PX)) / (32 * PX), 0, 1)[..., None]
    return cooled((right * run + left * (1 - run))[..., :3], (.92, .84, .74), .7)


def side(source, box, corner):
    """A wall that comes towards the child, soft at its inner edge and where the ground begins."""
    piece = source[box[1]:box[3], box[0]:box[2], :3] * 1.18
    high, wide = piece.shape[:2]
    inner = np.linspace(0, 1, wide)[None, :] if corner == 'right' else np.linspace(1, 0, wide)[None, :]
    soft = lambda share: share * share * (3 - 2 * share)
    share = soft(np.clip(inner / .3, 0, 1)) * soft(np.clip((1 - inner) / .1, 0, 1)) * soft(np.clip((high - np.arange(high)[:, None]) / (.2 * high), 0, 1)) * soft(np.clip(np.arange(high)[:, None] / (.12 * high), 0, 1))
    return np.dstack([piece * share[..., None], share * 255]).astype(np.float32)


def save(name, picture, quality=80):
    if picture.shape[2] == 4: picture[..., :3] /= np.maximum(picture[..., 3:] / 255, 1 / 255)
    ok, data = cv2.imencode('.webp', picture.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, quality])
    assert ok
    (OUT / f'{name}.webp').write_bytes(data.tobytes())
    print(name, *picture.shape[1::-1], len(data) // 1024, 'KB')


def main():
    OUT.mkdir(exist_ok=True)
    paintings = {name: painting(f'deep/{name}') for name in ('home', 'home-left', 'home-right')}
    doors = {}
    for many, row in WALLS.items():
        made, have, doors[many] = wall(row, paintings)
        save(f'wall-{many}', run_out(*filled(made, have, *above(paintings, *have.shape[::-1]))))
    save('behind', cv2.resize(behind(painting('deep/cave-desert-wide-behind')), None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
    walls = painting('deep/cave-mountain-wide-behind')
    for corner, box in (('left', (0, 0, 650, 1344)), ('right', (1400, 0, 2048, 1344))): save(f'side-{corner}', side(walls, box, corner), 78)
    plain = lambda value: json.dumps(value).replace('"', '')
    lines = [f'    {many}: {plain(row)},' for many, row in doors.items()]
    text = '\n'.join(['// Made by scripts/build-maze.py: the ways in of the painted walls of "Rechenhöhle" (public/art/maze/wall-<how many>.webp), in units of the sheet of',
        '// src/games/maze/layout.js. at: middle; half: half its width; high: from the threshold up. The wall reaches so far to both sides of the middle, up and down.',
        f'export const WALL = {plain({"reach": REACH, "tall": TALL, "foot": FOOT, "rise": RISE})};', 'export const WAYS_IN = {', *lines, '};', ''])
    (ROOT / 'src/data/mazeWalls.js').write_text(text, encoding='utf-8', newline='\n')


if __name__ == '__main__': main()
