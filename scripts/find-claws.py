"""Finds the painted claws of the hind feet in the paintings (public/art/dragons/, turns/): small patches with a dark line round them, in a colour that is not that of the skin.
Writes src/data/dragonClawPlaces.js, for other claws that are laid over them (src/dragons/painted/claws/). The hands keep the painted ones: they are not seen in every picture.
Run from the root of the project: python scripts/find-claws.py [check.png]"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import cv2

CELL, VIEW, SOLID, INK = 448, 320, 140, 62
CELLS = {'stand': 0, 'sit': 2, 'sleep': 3, 'hungry': 4}
LOW = {'stand': .15, 'sit': .24, 'sleep': .42, 'hungry': .17, 'front': .13}  # so far up from the ground claws are looked for, share of the height
WEIGHTS = np.array([.45, 1, 1])  # light says less than hue about what belongs together
NEXT_FOOT = 27  # px: claws further apart are on different feet
TOGETHER = {('blattwedel', 'sleep'): 1, ('duenenhuepfer', 'hungry'): 3, ('glitzerfirn', 'sit'): 2, ('plitschling', 'sit'): 2, ('sonnenschuppe', 'hungry'): 3}  # two feet close together: so many claws are on the first
SHORTEST = 9  # px: a claw of which less is found is half hidden
OWN_WAY = .45  # how much of its own direction a claw keeps, the rest is that of its foot
ART = 'public/art/dragons/'
# which of the patches found (check.png numbers them) are claws of the hind feet
KEPT = {
    'blattwedel': dict(stand=[0, 1, 2, 3, 5], sleep=[0, 2, 5], hungry=[1, 2, 4, 5], front=[0, 2, 4, 6]),
    'duenenhuepfer': dict(stand=[0, 1, 2, 3, 4, 5], sit=[1, 2, 3], sleep=[0, 1, 2], hungry=[0, 1, 2, 3, 4], front=[0, 2, 3, 5]),
    'echohorn': dict(stand=[1, 2, 4, 5, 6, 8], sit=[0, 1], sleep=[0, 3, 5], hungry=[1, 2, 3, 4, 6], front=[0, 2, 3, 5, 7]),
    'farnfluegel': dict(stand=[0, 1, 2, 3, 4], sit=[1, 2], sleep=[0, 1, 2, 3, 4], hungry=[0, 1, 2], front=[0, 1, 3, 4, 5]),
    'felsenpurzel': dict(stand=[1, 2, 3, 4], sit=[0, 1], hungry=[0, 1, 2], front=[0, 1, 2, 3]),
    'flackerschweif': dict(stand=[0, 1, 2, 3, 4, 5], sit=[0, 1], sleep=[0, 1, 2], hungry=[0, 1, 2, 3], front=[1, 2, 3, 4]),
    'frostling': dict(stand=[0, 1, 2, 3, 4, 5], sit=[0, 1, 2], sleep=[0, 2, 3], hungry=[0, 1, 2, 3, 4]),
    'funkenfloh': dict(stand=[1, 2, 3, 4, 5, 6, 7], sit=[0, 1, 3], sleep=[0, 1], hungry=[0, 3, 4], front=[0, 2, 3, 6]),
    'gipfelgucker': dict(stand=[0, 1, 2, 3], sit=[0, 1, 2], sleep=[0], hungry=[0, 1, 2, 3], front=[0, 1, 2, 3]),
    'glitzerfirn': dict(stand=[0, 2, 3, 4, 5, 6], sit=[1, 3, 4, 5], sleep=[0, 2], hungry=[1, 2, 4, 6]),
    'glutnase': dict(stand=[0, 2, 3, 4, 5], sit=[1, 4, 5], hungry=[0, 1, 2, 3, 5, 6], front=[4, 6]),
    'kaktuskralle': dict(stand=[0, 2, 3], sit=[2, 5], sleep=[0, 1], hungry=[0, 1, 2, 3], front=[0, 2, 4, 6]),
    'kohlebauch': dict(stand=[0, 1, 2], sit=[0, 1, 2], sleep=[0, 1, 2], hungry=[0, 1, 2, 3, 4], front=[0, 1, 2, 3, 4, 5]),
    'moosruecken': dict(stand=[3, 4, 5, 6, 7], sit=[0], hungry=[1, 2, 3, 5, 6], front=[0, 1, 3, 4, 5, 7]),
    'perlenauge': dict(stand=[0, 1, 2, 3, 4], sit=[0, 1], sleep=[0, 1, 2], hungry=[0, 1, 2, 3]),
    'pilzhuetchen': dict(stand=[0, 1, 2, 3, 4], sit=[0, 1], hungry=[0, 1, 4], front=[0, 1, 2, 4]),
    'plitschling': dict(stand=[0, 1, 2, 3, 4], sit=[0, 1, 2, 3], sleep=[0, 1, 2], hungry=[0, 1, 2, 3], front=[0, 1, 2, 3, 4]),
    'sandschnauz': dict(stand=[2, 3, 4, 5], sit=[1, 2, 4, 6], sleep=[0, 1, 2, 4], hungry=[0, 3, 4], front=[0, 1]),
    'schneeflitz': dict(stand=[0, 1, 2, 3, 4], sit=[0, 2, 3, 5], sleep=[0, 3], hungry=[1, 2, 3, 5]),
    'seerosenschweif': dict(stand=[0, 1, 3, 5, 6, 7], sit=[3, 4], sleep=[1, 2, 3, 4], hungry=[0, 1, 2]),
    'sonnenschuppe': dict(stand=[0, 1, 2, 3, 4, 5, 6], sit=[0, 2, 3], sleep=[1, 2, 3], hungry=[0, 1, 2, 3, 4, 5], front=[0, 1, 2]),
    'wellenwusel': dict(stand=[0, 1, 2, 3, 4], sit=[0, 1, 2], sleep=[0], hungry=[0, 1, 2], front=[0, 1, 2, 4]),
    'zapfenzahn': dict(sit=[1], sleep=[1], hungry=[0, 1]),
}
# what was not found, by hand: x, y of the root, x, y of the tip, how wide; px of a cell
ADDED = {
    ('kaktuskralle', 'stand'): [(196, 398, 203, 411, 12), (213, 398, 222, 411, 10)],
    ('felsenpurzel', 'sleep'): [(90.5, 378.5, 94.5, 388, 8), (102.5, 377, 106.5, 388, 9)],
    ('pilzhuetchen', 'sleep'): [(69.5, 384, 74.5, 393, 7), (81, 382.5, 83.5, 391, 7)],
    ('kohlebauch', 'stand'): [(197, 396, 204, 413, 11), (215.5, 396, 222, 413, 10)],
    ('frostling', 'front'): [(160.5, 380, 155, 389, 11), (182, 383, 181, 393, 10), (274, 383, 276, 393, 10), (294, 379.5, 300, 388, 11)],
    ('glitzerfirn', 'front'): [(162, 374, 155, 389, 10), (179, 378, 175, 393, 9), (273.7, 378, 281.6, 393, 9), (293, 374, 302, 387, 10)],
    ('schneeflitz', 'front'): [(164, 378, 158, 390, 9), (177, 381, 174, 394, 9), (276, 380, 281.6, 394, 9), (291, 377, 297.5, 389, 9)],
    ('seerosenschweif', 'front'): [(160, 376.5, 152.5, 388, 9), (168, 380, 164, 391, 7), (182, 380.5, 180, 392.5, 9), (271, 380.5, 277, 392, 9), (288, 379, 291, 392, 7), (300, 375, 305.6, 386, 9)],
    ('perlenauge', 'front'): [(162, 376, 153.6, 389, 11), (176, 379, 169, 393, 13), (272.7, 380, 282.5, 393, 13), (290, 376, 299, 389, 11)],
    ('zapfenzahn', 'stand'): [(189, 401, 194.5, 412.5, 10), (210.5, 401, 216, 411, 9), (217, 396, 223.5, 408, 9), (297, 391, 303, 399, 9), (308, 385.5, 316.8, 396, 9)],
    ('zapfenzahn', 'front'): [(159, 378, 153.4, 389, 9), (177, 381, 173, 393, 9), (280, 381, 284.6, 393, 9), (297, 377.5, 301.6, 388, 9)],
}
MIRRORED = ['glutnase', 'sandschnauz', 'sonnenschuppe']  # from the front only the claws of one foot are found; the other has them the other way round


def pictures(name):
    sheet, turns = (Image.open(f'{ART}{folder}{name}.webp').convert('RGBA') for folder in ('', 'turns/'))
    cells = {cell: sheet.crop((i % 3 * CELL, i // 3 * CELL, i % 3 * CELL + CELL, i // 3 * CELL + CELL)) for cell, i in CELLS.items()}
    return {**cells, 'front': turns.crop((0, 0, VIEW, VIEW)).resize((CELL, CELL), 3)}


def seen(picture):
    pixels = np.asarray(picture).astype(np.float32)
    rgb, solid = pixels[..., :3], pixels[..., 3] > SOLID
    lab = cv2.cvtColor((rgb / 255).astype(np.float32), cv2.COLOR_RGB2LAB)
    return dict(rgb=rgb, solid=solid, lab=lab, deep=ndi.distance_transform_edt(np.pad(solid, 1))[1:-1, 1:-1], ink=rgb.max(2) < INK)


def lowest(solid, share):
    ys = np.nonzero(solid)[0]
    return int(ys.max() - (ys.max() - ys.min()) * share)


def apart(lab, colour):
    return np.linalg.norm((lab - colour) * WEIGHTS, axis=-1)


def skin_of(view):
    """The five main colours of the body."""
    inner = view['lab'][view['solid'] & ~view['ink'] & (view['deep'] > 8)]
    return cv2.kmeans(inner[::7], 5, None, (3, 30, .5), 3, cv2.KMEANS_PP_CENTERS)[2]


def claw_colour(views, skin):
    """Of all small patches at the feet the colour that most of them share and the skin has least."""
    found = []
    for name in ('stand', 'sit', 'hungry'):
        view = views[name]
        patches = view['solid'] & ~view['ink']
        patches[:lowest(view['solid'], LOW[name])] = False
        labels, _ = ndi.label(patches)
        for i, box in enumerate(ndi.find_objects(labels)):
            patch = labels[box] == i + 1
            if 12 <= patch.sum() <= 170 and view['deep'][box][patch].min() <= 6 and view['deep'][box][patch].max() < 17:
                found.append(np.median(view['lab'][box][patch], 0))
    found, wide = np.array(found), np.array([.5, 1, 1])
    near = lambda colour: np.linalg.norm((found - colour) * wide, axis=1) < 13
    best = max(found, key=lambda colour: near(colour).sum() + .2 * min(20, np.linalg.norm((skin - colour) * wide, axis=1).min()))
    return np.median(found[near(best)], 0)


def shape(x, y, deep):
    """-> (x, y of the root, x, y of the tip, how wide), how long. The tip is the end that lies nearer to the outside, further ahead and further down."""
    points = np.stack([x, y], 1).astype(float)
    middle = points.mean(0)
    axes = np.linalg.eigh(np.cov(points.T) + np.eye(2) * .01)[1]
    low, high = np.percentile((points - middle) @ axes[:, 1], [2, 98])
    wide = np.ptp(np.percentile((points - middle) @ axes[:, 0], [4, 96])) + 1
    ends = [middle + axes[:, 1] * low, middle + axes[:, 1] * high]
    inside = [deep[int(np.clip(round(end[1]), 0, CELL - 1)), int(np.clip(round(end[0]), 0, CELL - 1))] for end in ends]
    root, tip = ends if inside[0] - inside[1] + .5 * ((ends[1] - ends[0]) @ np.array([.45, .9])) > 0 else ends[::-1]
    return (*root, *tip, wide), high - low


def patches_in(view, picture, claw, skin):
    lab, solid, deep, ink = (view[key] for key in ('lab', 'solid', 'deep', 'ink'))
    off = apart(lab, claw)
    like = (off < np.min([apart(lab, colour) for colour in skin], 0)) & (off < 34)
    top, taken, found = lowest(solid, LOW[picture]), np.zeros_like(solid), []

    def take(patches, least):
        patches = patches & ~taken
        patches[:top] = False
        labels, _ = ndi.label(patches)
        for i, box in enumerate(ndi.find_objects(labels)):
            patch = ndi.binary_fill_holes(np.pad(labels[box] == i + 1, 1))
            if not 14 <= patch.sum() <= 340 or ndi.distance_transform_edt(patch).max() < 1.9:
                continue
            y, x = np.nonzero(patch)
            x, y = x + box[1].start - 1, y + box[0].start - 1
            if deep[y, x].min() > 7 or like[y, x].mean() < least:
                continue
            place, long = shape(x, y, deep)
            if long <= 27 and place[4] <= 19 and long <= 4.5 * place[4]:
                taken[y, x] = True
                found.append(place)

    bright = view['rgb'].max(2)
    for line in (62, 78, 95):  # between dark lines, which are drawn more or less firmly
        take(solid & (bright >= line), .3)
    take(ndi.binary_closing(like & solid & ~ink) & solid & ~ink, .6)  # by its colour alone
    return sorted(found, key=lambda place: place[0])


def feet_of(name, picture, claws):
    claws, feet = sorted(claws, key=lambda claw: claw[0]), []
    if picture == 'front':  # one on either side
        middle = (claws[0][0] + claws[-1][0]) / 2
        return [[claw for claw in claws if (claw[0] < middle) == left] for left in (True, False)]
    if (name, picture) in TOGETHER:
        first = TOGETHER[name, picture]
        return [claws[:first], claws[first:]]
    for claw in claws:
        if feet and np.hypot(feet[-1][-1][0] - claw[0], feet[-1][-1][1] - claw[1]) < NEXT_FOOT:
            feet[-1].append(claw)
        else:
            feet.append([claw])
    return feet


def evened(foot):
    """The claws of a foot point nearly the same way and are nearly as long: one that was read wrong follows the others."""
    roots, tips = np.array([claw[:2] for claw in foot]), np.array([claw[2:4] for claw in foot])
    longs = np.linalg.norm(tips - roots, axis=1)
    ways = (tips - roots) / longs[:, None]
    ways = OWN_WAY * ways + (1 - OWN_WAY) * np.median(ways, 0)
    middle, typical = (roots + tips) / 2, np.median(longs)
    halves = ways / np.linalg.norm(ways, axis=1)[:, None] * np.maximum(SHORTEST, np.clip(longs, .8 * typical, 1.2 * typical))[:, None] / 2
    wides = np.clip([claw[4] for claw in foot], 0, 1.25 * np.median([claw[4] for claw in foot]))
    return [(*at - half, *at + half, wide) for at, half, wide in zip(middle, halves, wides)]


def oklab(lab):
    rgb = np.clip(cv2.cvtColor(lab[None, None].astype(np.float32), cv2.COLOR_LAB2RGB)[0, 0], 0, 1)
    linear = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    cones = np.cbrt(np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]) @ linear)
    return np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]]) @ cones


def claws_of(name):
    cv2.setRNGSeed(3)
    views = {key: seen(picture) for key, picture in pictures(name).items()}
    skin = skin_of(views['stand'])
    claw, found = claw_colour(views, skin), {}
    for picture, view in views.items():
        patches = patches_in(view, picture, claw, skin)
        kept = [(*patches[i][:4], max(5, patches[i][4] + 2)) for i in KEPT[name].get(picture, [])] + ADDED.get((name, picture), [])
        if picture == 'front' and name in MIRRORED:
            xs = np.nonzero(view['solid'][lowest(view['solid'], .08):])[1]
            both = xs.min() + xs.max()
            kept += [(both - a, b, both - c, d, wide) for a, b, c, d, wide in kept]
        if kept:
            found[picture] = [evened(foot) for foot in feet_of(name, picture, kept)]
    return claw, found


def checked(all_claws, file):
    high, wide = 190, 470
    sheet = Image.new('RGB', (5 * wide, len(all_claws) * high), (125, 138, 128))
    draw = ImageDraw.Draw(sheet)
    for row, (name, (_, found)) in enumerate(all_claws.items()):
        for column, (picture, painting) in enumerate(pictures(name).items()):
            left, top, right, bottom = painting.getbbox()
            top = int(bottom - (bottom - top) * (LOW[picture] + .02))
            zoom = min((wide - 5) / (right - left), (high - 15) / (bottom - top + 8))
            part = painting.crop((left, top, right, bottom + 8))
            part = part.resize((int(part.width * zoom), int(part.height * zoom)), 3)
            sheet.paste(part, (column * wide, row * high + 13), part)
            at = lambda x, y: ((x - left) * zoom + column * wide, (y - top) * zoom + row * high + 13)
            for foot, colour in zip(found.get(picture, []), ['magenta', 'cyan', 'orange']):
                for a, b, c, d, _ in foot:
                    draw.line((*at(a, b), *at(c, d)), fill=colour, width=2)
                    x, y = at(c, d)
                    draw.ellipse((x - 2, y - 2, x + 2, y + 2), fill='yellow')
        draw.text((4, row * high), name, fill='white')
    sheet.save(file)


def main():
    found = {name: claws_of(name) for name in KEPT}
    listed = lambda values: '[' + ', '.join(f'{value / CELL:.3f}' for value in values) + ']'
    foot_text = lambda foot: '[' + ', '.join(listed(claw) for claw in foot) + ']'
    places = [f"    {name}: {{ {', '.join(f'{picture}: [' + ', '.join(foot_text(foot) for foot in feet) + ']' for picture, feet in pics.items())} }}," for name, (_, pics) in found.items()]
    colours = [f"    {name}: [{', '.join(f'{value:.3f}' for value in oklab(claw))}]," for name, (claw, _) in found.items()]
    with open('src/data/dragonClawPlaces.js', 'w', newline='\n') as file:
        file.write('// Where the painted claws of a dragon\'s hind feet are: for every picture its feet, for every foot its claws [x, y of the root, x, y of the tip, how wide], shares of the picture. Made by scripts/find-claws.py.\n'
                   'export const CLAW_PLACES = {\n' + '\n'.join(places) + '\n};\n\n/** What colour they are painted in. OKLab. */\nexport const CLAW_COLOURS = {\n' + '\n'.join(colours) + '\n};\n')
    if len(sys.argv) > 1:
        checked(found, sys.argv[1])


main()
