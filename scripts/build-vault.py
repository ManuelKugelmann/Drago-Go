"""The vault of the hollow world, for meetings there: where a painting of public/art/deep shows the sky, rock with a wide opening stands far away in the mist.

  python scripts/build-vault.py [vault | <place> ...]      without anything: all of it

Writes public/art/encounter/vault.webp, its opening cut out of our
painted crystal cave (deep/place-crystal.webp), the rock hanging above it out of the wings of the dragons' home (deep/home-left.webp, home-right.webp), in the tones the vault has on
the map (VAULTLIGHT in src/map/three/daylight.js), and public/art/encounter/sky-<place>.webp: only alpha, how much of each spot is sky, from the
painting's upper edge down to `low`. src/encounter/vault.js lays the two over the painting, src/data/vault.js says which part of the vault is seen where.
"""
import base64, json, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi

ART = Path(__file__).parent.parent / 'public' / 'art'
# low: rows of the painting that are looked at, the sky ends above; land: what is so pale and far that its depth says sky, as corners [column, row]; holes: a spot in each piece of sky that is seen through something;
# pale: between these corners (left, top, right, bottom) all that is pale is sky, between leaves
PLACES = {
    'meadow': dict(low=520), 'meadow-wide': dict(low=520),
    'town': dict(low=400), 'town-wide': dict(low=400, holes=[(2140, 60), (2155, 170), (2410, 6)], pale=(2070, 0, 2215, 135)),
    'mountain': dict(low=640), 'mountain-wide': dict(low=720, land=[(980, 660), (1040, 612), (1090, 590), (1130, 584), (1165, 600), (1215, 622), (1215, 720), (980, 720)]),
    'fire': dict(low=700), 'fire-wide': dict(low=700, holes=[(4, 340), (4, 356), (24, 352), (50, 360)]),
    'desert': dict(low=680, holes=[(115, 540), (218, 530)]), 'desert-wide': dict(low=680, holes=[(1205, 570), (1304, 602), (965, 566), (2300, 560), (2350, 572)]),
}
BAND = 26  # px on both sides of the edge of the depth, whose knots stand 16 px apart: there the colours decide


def nearness(place, wide, high):
    """What the net of the painting says about its distances, 0 .. 255; the farthest of all is the sky"""
    net = json.loads((ART / f'deep/{place}.json').read_text())
    knots = np.frombuffer(base64.b64decode(net['behind']), np.uint8).reshape(net['rows'] + 1, net['columns'] + 1)
    return cv2.resize(knots.astype(np.float32), (wide, high), interpolation=cv2.INTER_LINEAR)


def away(flags, px): return ndi.distance_transform_edt(~flags) > px


def nearest(colours, known):
    """For every spot the colour of the nearest one that is known"""
    rows, columns = ndi.distance_transform_edt(~known, return_distances=False, return_indices=True)
    return cv2.GaussianBlur(colours, (0, 0), 1.2)[rows, columns]


def sky(place):
    """How much of each spot is sky, 0 .. 1"""
    low, land = PLACES[place]['low'], PLACES[place].get('land')
    rgb = np.asarray(Image.open(ART / f'deep/{place}-behind.webp').convert('RGB')); high, wide = rgb.shape[:2]
    near = nearness(place, wide, high); far = (near <= near.min() + 0.01)[:low]; rgb = rgb[:low]
    if land: cut = np.zeros(far.shape, np.uint8); cv2.fillPoly(cut, [np.array(land)], 1); cut = cut > 0
    guess = np.where(far, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    guess[away(~far, BAND) & far] = cv2.GC_FGD; guess[away(far, BAND)] = cv2.GC_BGD
    if land: guess[cut] = cv2.GC_PR_BGD; guess[ndi.binary_erosion(cut, iterations=14)] = cv2.GC_BGD
    small = guess[::2, ::2].copy(); cv2.grabCut(rgb[::2, ::2].copy(), small, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    is_sky = cv2.resize(np.isin(small, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.float32), (wide, low), interpolation=cv2.INTER_LINEAR) > 0.5
    parts, count = ndi.label(is_sky); keep = np.unique(parts[:3]); is_sky = np.isin(parts, keep[keep > 0]) | (is_sky & (ndi.sum(is_sky, parts, range(count + 1))[parts] > 160))  # a hole in a rock is sky, a light spot is not
    colours = rgb.astype(np.float32)
    # what the depth took for land but has the colour of the sky beside it, with no line between them
    like = (np.abs(colours - nearest(colours, away(~is_sky, 5) & is_sky)).max(2) < 16) & ~away(is_sky, 70)
    if 'desert' not in place: like &= colours[..., 1] < colours[..., 2] + 14  # leaves are not
    parts, _ = ndi.label(like | is_sky); is_sky = np.isin(parts, np.unique(parts[is_sky]))
    for spot in PLACES[place].get('holes', []):
        filled = np.zeros((low + 2, wide + 2), np.uint8); cv2.floodFill(rgb.copy(), filled, spot, 0, (3, 3, 3), (3, 3, 3), 4 | cv2.FLOODFILL_MASK_ONLY | (1 << 8)); is_sky |= filled[1:-1, 1:-1] > 0
    if 'pale' in PLACES[place]: left, top, right, bottom = PLACES[place]['pale']; is_sky[top:bottom, left:right] |= rgb[top:bottom, left:right].min(2) > 172
    parts, count = ndi.label(~is_sky); hold = np.unique(np.concatenate([parts[-1], parts[:, 0], parts[:, -1], parts[0]])); is_sky |= ~np.isin(parts, hold)  # what hangs free in the sky is a cloud
    is_sky = ~ndi.binary_opening(~is_sky, iterations=1)
    # along the edge every spot is so much sky as its colour lies between the sky and what stands before it
    above, below = nearest(colours, away(~is_sky, 4) & is_sky), nearest(colours, away(is_sky, 2.5) & ~is_sky)
    between = above - below; share = ((colours - below) * between).sum(2) / np.maximum((between ** 2).sum(2), 400)
    edge = ~away(is_sky, 4) & ~away(~is_sky, 4)
    return np.clip(np.where(edge, share * 1.5 - 0.1, is_sky), 0, 1)  # a light rim of the old sky would stay otherwise


def write_sky(place):
    share = sky(place); out = np.zeros((*share.shape, 4), np.uint8); out[..., 3] = share * 255
    path = ART / f'encounter/sky-{place}.webp'; Image.fromarray(out).save(path, quality=60, alpha_quality=70, method=6)
    return f'{path.name} {share.shape[1]}x{share.shape[0]} {path.stat().st_size} bytes'


WIDE, HIGH = 1840, 560
# The cave there is one hall, seen near; here it is a land: its opening becomes smaller and stands lower, the rock beside and above it larger.
# A window sees little of a painting's uppermost quarter: the hanging rock comes down as far as the middle.
# Where a share of the picture comes from in the painting, across and down: pairs (here, there).
ACROSS, DOWN = [(0, 0), (0.445, 0.335), (0.55, 0.62), (1, 1)], [(0, 0), (0.52, 0.13), (0.94, 0.72), (1, 1)]
# stone in the shade, stone in the light, the mist it fades into further down, the light in its openings
SHADE, STONE, MIST, LIGHT = (np.array(tone, np.float32) for tone in ([88, 113, 110], [150, 171, 158], [172, 200, 180], [246, 242, 212]))


def ceiling():
    """The hanging rock over the whole width, the two wings side by side, one going over into the other -> grey 0 .. 1, how much of it is there 0 .. 1"""
    out, weight, there = (np.zeros((HIGH, WIDE), np.float32) for _ in range(3))
    for name, (left, right), rows in (('home-left', (0, 0.53), 420), ('home-right', (0.47, 1), 520)):
        a, b = round(left * WIDE), round(right * WIDE); wing = cv2.cvtColor(np.asarray(Image.open(ART / f'deep/{name}.webp').convert('RGB'))[:rows], cv2.COLOR_RGB2GRAY)
        high = round(rows * (b - a) / wing.shape[1]); wing = cv2.resize(wing, (b - a, high), interpolation=cv2.INTER_AREA).astype(np.float32)
        low, top = np.percentile(wing, [6, 97]); soft = np.clip(np.minimum(np.arange(b - a) + 1 + (a == 0) * WIDE, b - a - np.arange(b - a) + (b == WIDE) * WIDE) / (0.06 * WIDE), 0, 1)
        out[:high, a:b] += np.clip((wing - low) / (top - low), 0, 1) * soft; weight[:high, a:b] += soft
        there[:high, a:b] += soft * np.clip((high - np.arange(high)) / (0.24 * HIGH), 0, 1)[:, None]  # it goes out in the mist where its picture ends
    return out / np.maximum(weight, 1e-3), there / np.maximum(weight, 1e-3)


def vault():
    cave = np.asarray(Image.open(ART / 'deep/place-crystal.webp').convert('RGB'))[:470]
    grey = cv2.cvtColor(cave, cv2.COLOR_RGB2GRAY).astype(np.float32)
    # the darkest things hang close to the eye there and end cut off; far away there is none of them
    hangs = ndi.binary_dilation(ndi.binary_opening(grey < 46, iterations=3), iterations=7); hangs[330:] = False
    rock = cv2.inpaint(cave, hangs.astype(np.uint8), 5, cv2.INPAINT_TELEA)
    x, y = (ndi.gaussian_filter1d(np.interp(np.linspace(0, 1, size), *zip(*pairs)), size / 30, mode='nearest') * (span - 1) for size, pairs, span in ((WIDE, ACROSS, rock.shape[1]), (HIGH, DOWN, rock.shape[0])))
    rock = cv2.remap(cv2.GaussianBlur(rock, (0, 0), 0.8), *np.meshgrid(x.astype(np.float32), y.astype(np.float32)), cv2.INTER_AREA)
    grey = cv2.cvtColor(rock, cv2.COLOR_RGB2GRAY).astype(np.float32)
    open_ = np.clip((cv2.GaussianBlur(grey, (0, 0), 2) - 168) / 40, 0, 1)[..., None]
    light = np.clip((grey - 40) / 110, 0, 1)[..., None]
    out = SHADE + (STONE - SHADE) * light
    out = out * (1 - open_) + (LIGHT * (0.72 + 0.28 * np.clip((grey[..., None] - 190) / 60, 0, 1))) * open_
    # the hanging rock is nearer; it fades out where it comes down to the light
    down = np.linspace(0, 1, HIGH)[:, None, None]; hanging, there = ceiling()
    over = np.clip((0.74 - down) / 0.26, 0, 1) * there[..., None] * (1 - cv2.GaussianBlur(open_[..., 0], (0, 0), 14)[..., None])
    out = out + (SHADE + (STONE + 8 - SHADE) * hanging[..., None] - out) * over
    mist = 0.16 + 0.84 * np.clip((down - 0.5) / 0.4, 0, 1) ** 1.2
    glow = cv2.GaussianBlur(open_[..., 0], (0, 0), 70)[..., None]
    veil = MIST + (LIGHT - MIST) * np.clip(glow * 1.1, 0, 0.8)
    out = out + (veil - out) * np.clip(mist * (1 - 0.5 * open_) + 0.35 * glow, 0, 1)
    path = ART / 'encounter/vault.webp'; Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(path, quality=80, method=6)
    return f'{path.name} {path.stat().st_size} bytes'


if __name__ == '__main__':
    asked = sys.argv[1:] or ['vault', *PLACES]
    with ProcessPoolExecutor(4) as several:
        for line in several.map(write_sky, [one for one in asked if one != 'vault']): print(line)
    if 'vault' in asked: print(vault())
