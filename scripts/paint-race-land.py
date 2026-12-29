"""The ground of the "Drachenflug" seen from above, one land after the other: public/art/race/<land>-way.webp, its way with the banks, and
<land>-ground.webp, its ground without a way. Both are 22 m wide and 24 m deep, go on over their ends and fit side by side (games/race/painted-ground.js).
No image model: the ground is sewn together (quilt.py) from the open places of our own painting of that land, the way is drawn into it (race_way.py):
earth, a stream, or a valley of mist among the clouds.

  python scripts/paint-race-land.py [land ...]
"""
import os, sys
import cv2, numpy as np
from PIL import Image
from quilt import quilt
from race_way import stream_through, valley_through, way_through

ART, SIDE, SMALLER = os.path.join(os.path.dirname(__file__), '..', 'public', 'art'), 1024, 512  # px: the way; the ground beside it is only seen from afar
HALF = SIDE / 22 * 6  # px: half of the way, 6 m
LANDS = {
    'forest': {
        'from': 'deep/place-forest', 'scale': 0.75, 'seed': 5,
        # roots and stones of the painting, and how far away the grass lies that is laid over them
        'away': [((985, 1395, 1070, 1490), (0, -92)), ((495, 1070, 575, 1160), (0, -110)), ((770, 1020, 850, 1072), (0, -62)), ((1465, 1390, 1575, 1475), (0, -92)), ((1845, 1415, 1990, 1525), (-235, 85)), ((2095, 1455, 2200, 1522), (0, 72)), ((1450, 1475, 1545, 1545), (0, 74)), ((2085, 1270, 2175, 1322), (0, -62)), ((1580, 780, 1725, 885), (0, -115)), ((895, 685, 985, 722), (0, -45)), ((1910, 1535, 1975, 1590), (60, 0)), ((890, 1420, 965, 1482), (-100, 0)), ((1995, 1225, 2060, 1275), (0, -60)), ((835, 1345, 985, 1465), (-160, -20))],
        'meadows': ((400, 905, 600, 1150), (400, 1150, 545, 1330), (740, 905, 965, 1130), (650, 1240, 890, 1400), (700, 1310, 1090, 1500), (1400, 1320, 1690, 1640), (1890, 1430, 2195, 1650), (1900, 1130, 2190, 1310), (1490, 640, 1790, 895), (1720, 752, 2055, 895), (410, 600, 590, 730), (800, 580, 1040, 755)),
        'tone': (66.5, -16, 37), 'keeps': (0.92, 0.95, 0.85),  # its colour (CIELAB), as the meadow of the far painting; so much of its own differences stays
        'earth': ((226, 200, 152), (205, 171, 122), (172, 136, 96), (146, 114, 84)),
    },
    # where a land says no meadows by hand: all that lies within a box and has a colour like this (CIELAB, from .. to)
    'mountain': {
        'from': 'deep/place-four-stones', 'scale': 0.8, 'seed': 11, 'within': (300, 520, 2150, 1850), 'like': ((42, 100), (-60, -8), (22, 90)),
        'tone': (68, -13, 38), 'keeps': (1.0, 0.95, 0.85), 'earth': ((222, 208, 178), (196, 178, 146), (160, 142, 114), (128, 114, 96)), 'stones': 60,
    },
    'desert': {
        'from': 'deep/place-oasis', 'scale': 0.8, 'seed': 4, 'within': (0, 1300, 2560, 1920), 'like': ((62, 100), (-2, 16), (16, 60)),
        'tone': (74, 9, 34), 'keeps': (1.0, 0.8, 0.8), 'earth': ((232, 190, 138), (212, 164, 112), (182, 130, 88), (156, 106, 74)), 'creeping': 0, 'grows': False,
    },
    'ice': {
        'from': 'deep/place-snow', 'scale': 0.8, 'seed': 6, 'within': (300, 480, 2200, 1850), 'like': ((78, 100), (-20, 6), (-40, 14)),
        'tone': (90, -1.5, -5), 'keeps': (0.45, 0.5, 0.4), 'earth': ((214, 234, 244), (178, 211, 229), (136, 180, 209), (104, 150, 187)), 'creeping': 0, 'stones': 0, 'grows': False,
    },
    'fire': {
        'from': 'deep/place-sea', 'scale': 0.8, 'seed': 9, 'within': (300, 1050, 1560, 1750), 'like': ((30, 62), (-12, 14), (2, 26)),
        'tone': (37, 7, 8), 'keeps': (0.8, 0.3, 0.35), 'earth': ((160, 98, 76), (126, 74, 61), (92, 55, 52), (70, 42, 45)), 'creeping': 0, 'grows': False,
    },
    'water': {
        'from': 'deep/place-four-stones', 'scale': 0.8, 'seed': 23, 'within': (300, 520, 2150, 1850), 'like': ((42, 100), (-60, -8), (22, 90)),
        'tone': (64, -15, 33), 'keeps': (1.0, 0.95, 0.85),
        'stream': {
            'from': 'deep/water-wide-behind', 'scale': 0.55, 'seed': 2, 'within': (0, 760, 2944, 1344), 'like': ((30, 70), (-22, 2), (-30, 0)), 'tone': (57, -11, -8), 'keeps': (0.62, 0.7, 0.6),
            'sand': ((214, 198, 158), (122, 108, 80), (232, 244, 240)),
        },
    },
    'sky': {  # a sea of clouds; the way is a valley of mist in it
        'from': 'encounter-sky-wide', 'scale': 0.7, 'seed': 7, 'within': (0, 870, 2048, 1200), 'like': ((60, 100), (-20, 20), (-30, 30)), 'tone': (90, 1.5, 0), 'keeps': (0.75, 0.8, 0.7),
        'valley': {
            'from': 'encounter-sky-wide', 'scale': 0.7, 'seed': 3, 'within': (0, 1110, 2048, 1344), 'like': ((50, 100), (-20, 20), (-40, 10)), 'tone': (79, 5, -14), 'keeps': (0.35, 0.6, 0.45),
            'cloud': ((255, 251, 242), (176, 180, 216)),
        },
    },
}


def cleared(picture, away):
    for (x0, y0, x1, y1), (dx, dy) in away:
        wide, high = x1 - x0, y1 - y0
        mask = np.zeros((high, wide), np.uint8)
        cv2.rectangle(mask, (4, 4), (wide - 5, high - 5), 255, -1)
        picture = cv2.seamlessClone(picture[y0 + dy:y1 + dy, x0 + dx:x1 + dx].copy(), picture, mask, ((x0 + x1) // 2, (y0 + y1) // 2), cv2.NORMAL_CLONE)
    return picture


def toned(ground, tone, keeps):
    lab = cv2.cvtColor(np.clip(ground, 0, 1).astype(np.float32), cv2.COLOR_RGB2Lab)
    lab[..., 1] -= np.clip((lab[..., 1] + 2) / 18, 0, 1) * (lab[..., 1] + 8) * 0.55  # its rust is calmer
    lab = (lab - lab.reshape(-1, 3).mean(0)) * np.array(keeps, np.float32) + np.array(tone, np.float32)
    return np.clip(cv2.cvtColor(lab.astype(np.float32), cv2.COLOR_Lab2RGB), 0, 1)


def good_in(picture, one):
    """Where the painting shows nothing but ground: 0 or 1."""
    good = np.zeros(picture.shape[:2], np.uint8)
    for x0, y0, x1, y1 in one.get('meadows', ()):
        good[y0:y1, x0:x1] = 1
    if 'like' in one:
        x0, y0, x1, y1 = one['within']
        lab = cv2.GaussianBlur(cv2.cvtColor(picture.astype(np.float32) / 255, cv2.COLOR_RGB2Lab), (0, 0), 3)[y0:y1, x0:x1]
        good[y0:y1, x0:x1] = np.logical_and.reduce([(lab[..., n] > low) & (lab[..., n] < high) for n, (low, high) in enumerate(one['like'])])
        good = cv2.morphologyEx(good, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))  # a flower or a blade is ground, too
    return good


def ground_of(one):
    picture = cleared(np.asarray(Image.open(os.path.join(ART, one['from'] + '.webp')).convert('RGB')).copy(), one.get('away', ()))
    good = good_in(picture, one)
    small = cv2.resize(picture, None, fx=one['scale'], fy=one['scale'], interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return toned(quilt(small, cv2.resize(good, small.shape[1::-1], interpolation=cv2.INTER_NEAREST) > 0, (SIDE, SIDE), one['seed']), one['tone'], one['keeps'])


def paint(land):
    one = LANDS[land]
    ground = ground_of(one)
    if 'stream' in one: way = stream_through(ground, HALF, ground_of(one['stream']), one['stream']['sand'])
    elif 'valley' in one: way = valley_through(ground, HALF, ground_of(one['valley']), one['valley']['cloud'])
    else: way = way_through(ground, HALF, one['earth'], **{name: one[name] for name in ('stones', 'creeping', 'grows') if name in one})
    eight = lambda values: Image.fromarray((np.clip(values, 0, 1) * 255 + 0.5).astype(np.uint8))
    out = os.path.join(ART, 'race')
    os.makedirs(out, exist_ok=True)
    eight(way).save(os.path.join(out, land + '-way.webp'), quality=84, method=6)
    eight(ground).resize((SMALLER, SMALLER), Image.LANCZOS).save(os.path.join(out, land + '-ground.webp'), quality=86, method=6)


if __name__ == '__main__':
    for land in sys.argv[1:] or LANDS:
        paint(land)
