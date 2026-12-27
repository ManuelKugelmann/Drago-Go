"""The banks of Brückenbauer (src/games/builder/backdrop.js) out of our own painted places (public/art/deep/place-*.webp): for every land one sheet,
public/art/builder/land-<land>.webp, with a left and a right bank, the ground on top of them, the far shore, the water and the near shore. By code, free.

A bank is a row of cliffs, no two of them alike. Each is cut out of a painting along its own edges, its upper rim and its foot are laid level (the wagon
rolls on it, the water ends at it), its rock is brought to the tone of the land, and the turf of the land with its hanging blades goes over all of them.

  python scripts/build-bridge-lands.py [land ...]
"""
import sys
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from bridge_lands import CAPS, CLIFFS, FOAMS, LANDS, PEBBLES, SPRAY
from tone import to_lab, to_rgb

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
CELL = 56                      # px of a cell of the building grid
LIP, DEEP = 0.3, 4.3           # cells: how far under the road the turf ends and the rock begins, and where the water lies
OVER, FOAM = 0.5, 0.4          # cells that are kept above the road (blades) and under the water line (foam)
WIDE = 26 * CELL
HIGH = round((OVER + DEEP + FOAM) * CELL)
ROAD, SHORE = round(OVER * CELL), round((OVER + DEEP) * CELL)
RIM = ROAD + round(LIP * CELL)
BLADES = {'four-stones': 38, 'forest': 38, 'crystal': 14, 'cavern': 14}  # px under the rim where the painting's own grass still hangs over the rock: left out where a land has none
PAST = 14                      # px kept free past the edge at the gap, for blades and foam


@lru_cache(None)
def painting(place):
    file = next(file for file in (ART / f'deep/place-{place}.webp', ART / f'deep/{place}.webp', ART / f'{place}.webp') if file.exists())
    return to_lab(np.asarray(Image.open(file).convert('RGB')).astype(np.float32) / 255).astype(np.float32)


def on_grass(land): return CAPS[LANDS[land]['cap']][0] == 'grass'
def along(points, at): return np.interp(at, [p[0] for p in points], [p[1] for p in points])
def down(points, at): return np.interp(at, [p[1] for p in points], [p[0] for p in points])


def taken(lab, xs, ys): return np.stack([cv2.remap(lab[..., k], xs.astype(np.float32), ys.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT) for k in range(3)], -1)


def cliff(land, name, edge=0):
    """-> lab, cover: as high as a bank, its rim and its foot level; the edges as they are painted, but the one at the gap (edge: on which side) upright."""
    place, rim, foot, left, right = CLIFFS[name]; rim = [(x, y + (BLADES.get(place, 8) if place not in BLADES or not on_grass(land) else 0)) for x, y in rim]; lab = painting(place); x0, x1 = rim[0][0], rim[-1][0]
    tall = np.median([along(foot, x) - along(rim, x) for x in np.linspace(x0, x1, 40)]); by = (SHORE - RIM) / tall
    wide = round((x1 - x0) * min(by, 1.22)); ys, xs = np.mgrid[0:HIGH, 0:wide].astype(np.float32); sx = x0 + (xs + 0.5) / wide * (x1 - x0)
    if edge < 0 and right: sx -= (x1 - down(right, (ys - RIM) / (SHORE - RIM) * (foot[-1][1] - rim[-1][1]) + rim[-1][1])) * np.clip(1 - (x1 - sx) / 170, 0, 1) * 0.94
    if edge > 0 and left: sx += (down(left, (ys - RIM) / (SHORE - RIM) * (foot[0][1] - rim[0][1]) + rim[0][1]) - x0) * np.clip(1 - (sx - x0) / 170, 0, 1) * 0.94
    top, low = along(rim, sx), along(foot, sx); share = (ys - RIM) / (SHORE - RIM); sy = np.where(share <= 1, top + share * (low - top), low + (ys - SHORE) / by)
    out = taken(lab, sx, sy); cover = np.ones((HIGH, wide), np.float32); soft = 1.2 * (x1 - x0) / wide
    if left: cover = np.minimum(cover, np.clip((sx - down(left, sy)) / soft + 0.5, 0, 1))
    if right: cover = np.minimum(cover, np.clip((down(right, sy) - sx) / soft + 0.5, 0, 1))
    return out, cover * np.clip((SHORE + 1.5 - ys) / 2, 0, 1)


def spray(name):
    """-> lab, cover: the foam along a water line, level: what is paler than the water there."""
    place, of = SPRAY[name]; lab = painting(place); foot = CLIFFS[of][2]; x0, x1 = foot[0][0], foot[-1][0]; ys, xs = np.mgrid[0:HIGH, 0:x1 - x0].astype(np.float32)
    out = taken(lab, xs + x0, along(foot, xs + x0) + ys - SHORE); near = np.clip((ys - SHORE + 9) / 4, 0, 1) * np.clip(1 - (ys - SHORE) / (FOAM * CELL), 0, 1)
    return out, np.clip((out[..., 0] - 0.66) / 0.14, 0, 1) * near


STEPS = np.linspace(0, 1, 33)


def rock_of(lab, cover):
    """The rock of a piece: how its light is spread, and the hue it has at every step of light."""
    here = lab[(cover > 0.95) & (np.mgrid[0:HIGH, 0:lab.shape[1]][0] > RIM + 46)]; order = np.argsort(here[:, 0]); parts = np.array_split(here[order], 24)
    return np.quantile(here[:, 0], STEPS), np.array([part.mean(0) for part in parts])


def like(lab, own, goal):
    """The rock in the tone of another: its light spread as there, and at every step of light the hue it has there; a little of its own stays."""
    (light, _), (goal_light, hues) = own, goal; now = np.interp(lab[..., 0], light, goal_light) * 0.8 + 0.2 * (lab[..., 0] - light[16] + goal_light[16])
    hue = lambda k: np.interp(now, hues[:, 0], hues[:, k]) + 0.25 * (lab[..., k] - np.median(lab[..., k]))
    return np.stack([now, hue(1), hue(2)], -1).astype(np.float32)


def is_cap(kind, lab):
    """How much a spot belongs to what lies on the rock."""
    light, red, yellow = lab[..., 0], lab[..., 1], lab[..., 2]
    if kind == 'grass': return np.clip((-red - 0.012) / 0.03, 0, 1) * np.clip((yellow - 0.02) / 0.03, 0, 1)
    if kind == 'snow': return np.clip((light - 0.74) / 0.06, 0, 1)
    return np.clip((light - 0.68) / 0.05, 0, 1)  # sand


def floor_of(look): return look.get('floor', look.get('paint', [1, 0, 0, 0]))
def tinted(lab, tint): return lab * np.float32([tint[0], 1, 1]) + np.float32(tint[1:])


def in_tone(land, name, own, seen):
    """A piece of a cliff in the tone of the land's rock."""
    look = LANDS[land]; toned = own if CLIFFS[name][0] == CLIFFS[look['rock']][0] else like(own, rock_of(*cliff(land, name)), rock_of(*cliff(land, look['rock'])))
    return tinted(toned, look.get('tint', [1, 0, 0, 0]))


def turf(name):
    """-> lab, cover: a strip of turf, snow or sand, its lower edge level at RIM; between hanging blades it is clear."""
    kind, place, x0, x1, y0, y1 = CAPS[name]; lab = painting(place)[y0 - 70:y1 + 20, x0:x1]
    green = is_cap(kind, lab); green = np.maximum(green, ndi.grey_closing(green, 3) * 0.9); sure = green[70:] > 0.5
    if kind == 'grass': edge = 70 + sure.sum(0)
    elif kind == 'sand': edge = 70 + np.where(sure.any(0), sure.shape[0] - np.argmax(sure[::-1], 0), 0)  # the lowest sand: bushes and stones lie in it
    else: edge = 70 + np.argmax(ndi.uniform_filter1d(sure.astype(np.float32), 12, axis=0, origin=-6, mode='nearest') < 0.15, 0)  # the first rock: under it there is foam
    if kind != 'grass': edge = ndi.median_filter(edge.astype(float), 25, mode='nearest'); rows = np.arange(len(green))[:, None]; green = np.where(rows < edge[None] - 3, 1, green * (rows < edge[None] + 2))
    edge = ndi.gaussian_filter1d(ndi.median_filter(edge.astype(float), 61, mode='nearest'), 14, mode='nearest') - (10 if kind == 'grass' else 13)
    wide, by = x1 - x0, 1.0; ys, xs = np.mgrid[0:HIGH, 0:wide].astype(np.float32); sy = edge[None] + (ys - RIM) / by
    out = np.stack([cv2.remap(lab[..., k], xs, sy.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) for k in range(3)], -1)
    cover = cv2.remap(green.astype(np.float32), xs, sy.astype(np.float32), cv2.INTER_LINEAR, borderValue=0); cover[sy >= lab.shape[0] - 1] = 0
    cover = np.where(ys < RIM - 8, 1, cover) * np.clip((RIM + 74 - ys) / 10, 0, 1)
    return out, cover


def jagged(wide, seed, land='forest'):
    """How far single blades stand up over the road, px, for every column; snow and sand only swell a little."""
    if not on_grass(land): return 1.5 + 1.2 * np.sin(np.arange(wide) / 37 + seed) + 0.8 * np.sin(np.arange(wide) / 13 + seed)
    rng = np.random.default_rng(seed); up = np.zeros(wide)
    for _ in range(wide // 5):
        at, high, half = rng.uniform(0, wide), rng.uniform(2, 9), rng.uniform(1.5, 3.2); up = np.maximum(up, high * np.clip(1 - np.abs(np.arange(wide) - at) / half, 0, 1))
    return up


def over(under, cover_under, lab, cover, at, side=0):
    """Lays a piece over the picture, its left edge at `at`, cut at the picture's edges. side: what lies behind it on that side is in its shade, with a dark crease along the edge."""
    a, b = max(0, at), min(under.shape[1], at + lab.shape[1])
    if a >= b: return
    if side:
        whole = np.zeros_like(cover_under); whole[:, a:b] = cover[:, a - at:b - at]; away = ndi.distance_transform_edt(whole < 0.5); wave = ndi.gaussian_filter1d(np.random.default_rng(at % 97).normal(0, 1, HIGH), 9)[:, None] * 9
        on = (cover_under > 0) & (away > 0); under[..., 0] *= 1 - on * (0.30 * np.exp(-away / (13 + wave)) + 0.45 * np.clip(1.6 - away + wave * 0.12, 0, 1))
    piece, c = lab[:, a - at:b - at], cover[:, a - at:b - at, None]; below = cover_under[:, a:b, None]; now = c + below * (1 - c)
    under[:, a:b] = (piece * c + under[:, a:b] * below * (1 - c)) / np.maximum(now, 1e-4); cover_under[:, a:b] = now[..., 0]


def bank(land, side):
    """side -1: the left bank, its edge at the gap on the right; 1: the right bank."""
    look = LANDS[land]; key = 'left' if side < 0 else 'right'
    lab, cover = np.zeros((HIGH, WIDE, 3), np.float32), np.zeros((HIGH, WIDE), np.float32)
    pieces, end = [], PAST
    for name, under in look[key]:
        cut = cliff(land, name, 0 if pieces else side); pieces.append((name, *cut, end - under)); end += cut[0].shape[1] - under
    for name, own, seen, at in reversed(pieces):  # the one at the gap lies over the next
        over(lab, cover, in_tone(land, name, own, seen), seen, at if side > 0 else WIDE - at - own.shape[1], side)

    def strips(names, of):
        strip, sure, at = np.zeros_like(lab), np.zeros_like(cover), 0
        for name in names:
            own, seen = of(name); fade = np.clip(np.arange(own.shape[1]) / 22, 0, 1); fade = fade if side > 0 else fade[::-1]
            over(strip, sure, own, seen * (fade if at else 1), at if side > 0 else WIDE - at - own.shape[1]); at += own.shape[1] - 22
        return strip, sure, at
    foam, white, _ = strips(FOAMS[key], spray); strip, sure, at = strips(look['caps'][key], lambda name: cap(land, name)); ys = np.mgrid[0:HIGH, 0:WIDE][0]; sure = sure * np.clip(ys - (ROAD - jagged(WIDE, 5 + side, land)[None]) + 0.5, 0, 1); cover[ys < ROAD + 4] = 0
    # turf and foam reach a little past the rock under them
    past = lambda row, more: np.minimum(1, ndi.maximum_filter1d(cover[row], 2 * more + 1))[None]
    over(lab, cover, foam, white * past(SHORE - 4, 11), 0); over(lab, cover, strip, sure * past(RIM + 4, 5), 0)
    print(land, key, f'rock ends after {end / CELL:.1f} cells, turf after {at / CELL:.1f}')
    return lab, cover


def ground(land):
    """The ground on top of a bank, as flat as the eye sees it; its far edge stands up in blades."""
    high = 34; lab, cover, at = np.zeros((high, WIDE, 3), np.float32), np.zeros((high, WIDE), np.float32), 0
    while at < WIDE:
        for place, (x0, y0, x1, y1) in LANDS[land]['top']:
            own = tinted(cv2.resize(painting(place)[y0:y1, x0:x1], (x1 - x0, high), interpolation=cv2.INTER_AREA), floor_of(LANDS[land])).astype(np.float32); fade = np.clip(np.arange(x1 - x0) / 40, 0, 1) if at else np.ones(x1 - x0)
            over(lab, cover, own, np.repeat(fade[None], high, 0).astype(np.float32), at); at += x1 - x0 - 40
    return lab, np.clip(np.mgrid[0:high, 0:WIDE][0] - (9 - jagged(WIDE, 3, land)[None]) + 0.5, 0, 1)


def lined(lab, cover):
    """A thin dark line inside the outline, as the paintings have it."""
    lab[..., 0] *= 1 - 0.62 * np.clip(2.1 - ndi.distance_transform_edt(np.pad(cover > 0.5, 1))[1:-1, 1:-1], 0, 1); return lab, cover


def wobble(n, seed, much): return ndi.gaussian_filter1d(np.random.default_rng(seed).normal(0, 1, n + 60), 7)[30:-30] * much * 4


def cap(land, name):
    """A strip of what lies on the rock, in the tone the land has it, its upper edge clear of stones and shadows."""
    look = LANDS[land]; kind = CAPS[name][0]; (own, seen), (goal, _) = turf(name), turf(look['cap']); part = slice(ROAD - 8, RIM - 4)
    there = lambda lab: (-lab[..., 1] > 0.02) & (lab[..., 2] > 0.03) if kind == 'grass' else is_cap(kind, lab) > 0.5
    tone = np.median(goal[part][there(goal[part])], axis=0); toned = own + (tone - np.median(own[part][there(own[part])], axis=0))
    if kind == 'grass': toned[..., 0] = np.minimum(toned[..., 0], np.quantile(goal[part][..., 0], 0.97)); toned[..., 2] = np.minimum(toned[..., 2], np.quantile(goal[part][..., 2], 0.97))
    odd = ndi.gaussian_filter((~there(own)).astype(np.float32), 1.5) * (np.clip((RIM + 8 - np.arange(HIGH)) / 6, 0, 1)[:, None] if kind == 'grass' else 1)  # under hanging blades the rock may show
    clean = goal[:, np.arange(own.shape[1]) % goal.shape[1]] if kind == 'grass' else np.broadcast_to(tone, own.shape)
    return tinted(toned + (clean - toned) * np.clip(odd * 2, 0, 1)[..., None], look.get('paint', [1, 0, 0, 0])).astype(np.float32), seen


def cut_out(lab, cover, sides, seed, much=1.6):
    """sides: how far in the outline lies at the left and right, px, for every row."""
    high, wide = cover.shape; xs = np.arange(wide)[None]; left, right = (sides[k] + wobble(high, seed + k, much) for k in (0, 1))
    return lab, cover * np.clip(xs - left[:, None] + 0.5, 0, 1) * np.clip(wide - right[:, None] - xs + 0.5, 0, 1)


def with_grass(land, lab, cover, at, much, start):
    """Lays the land's turf over the upper edge of a piece, so much of its height; at: px where the piece's edge is."""
    own, seen = cap(land, LANDS[land]['cap']); wide = lab.shape[1]; rows = np.arange(lab.shape[0]); source = np.clip(ROAD + (rows - at) / much, 0, HIGH - 1).astype(np.float32)
    ys, xs = np.repeat(source[:, None], wide, 1), np.repeat((start + np.arange(wide) / much)[None].astype(np.float32), lab.shape[0], 0)
    piece = taken(own, xs, ys); sure = cv2.remap(seen.astype(np.float32), xs, ys, cv2.INTER_LINEAR) * np.clip(rows[:, None] - at + jagged(wide, start, land)[None] * 0.7 + 0.5, 0, 1)
    under = ndi.maximum_filter1d(cover[min(at + 8, len(rows) - 1)], 5); over(lab, cover, piece, (sure * under[None]).astype(np.float32), 0); return lab, cover


def islet(land):
    """The rock in the water that carries the bridge: the lower part of a cliff, standing free, its flat top under the turf of the land."""
    look = LANDS[land]; name, x0 = look['islet']; lab, cover = cliff(land, name); lab = in_tone(land, name, lab, cover); wide, high = 156, round(1.75 * CELL); lab, cover = lab[SHORE - high:, x0:x0 + wide].copy(), cover[SHORE - high:, x0:x0 + wide].copy()
    share = np.clip(np.arange(len(cover)) / high, 0, 1); inwards = lambda top, power: 6 + top * (1 - share ** power)
    lab[..., 0] *= 1 - 0.28 * np.clip((np.arange(wide) / wide - 0.62) / 0.3, 0, 1)[None]  # light from the upper left
    lab, cover = np.pad(lab, ((8, 0), (0, 0), (0, 0)), mode='edge'), np.pad(cover, ((8, 0), (0, 0))); cover[:8] = 0
    lab[8:], cover[8:] = lined(*cut_out(lab[8:], cover[8:], (inwards(30, 0.8), inwards(38, 1.3)), 7))
    lab, cover = with_grass(land, lab, cover, 8, 0.6, 60); foam, white = spray('front'); rows = slice(SHORE - high - 8, HIGH)
    ends = np.clip(np.minimum(np.arange(wide), wide - 1 - np.arange(wide)) / 14, 0, 1); over(lab, cover, foam[rows, 60:60 + wide], (white[rows, 60:60 + wide] * ends[None]).astype(np.float32), 0); return lab, cover


def standing(land):
    """The standing stone on a bank that holds a rope: one column of a cliff."""
    look = LANDS[land]; name, x0 = look['column']; own, seen = cliff(land, name); wide = 52; own = in_tone(land, name, own, seen)
    lab, cover = own[RIM + 6:SHORE - 4, x0:x0 + wide].copy(), np.ones((SHORE - RIM - 10, wide), np.float32); high = len(lab); rows = np.arange(high)
    lab[..., 0] *= 1 - 0.3 * np.clip((np.arange(wide) / wide - 0.6) / 0.3, 0, 1)[None]
    head = 9 * np.clip(1 - rows / 12, 0, 1) ** 2; lab, cover = lined(*cut_out(lab, cover, (3 + head + 3 * (1 - rows / high), 3 + head * 1.4 + 4 * (1 - rows / high)), 21, 0.7))
    grass = np.max([jagged(wide, seed, land) for seed in (4, 5, 6)], 0) * 1.5 + 2; cover = cover * np.clip(high - grass[None] - rows[:, None] + 0.5, 0, 1).astype(np.float32); return lab, cover  # its foot stands in the grass


def ledge(land, side):
    """The ledge of a bank that carries a bolt under the road: a block of the same rock that stands out into the gap."""
    look = LANDS[land]; lab, cover = cliff(land, look['rock']); lab = in_tone(land, look['rock'], lab, cover); wide, high = 54, 44; x0, y0 = look['ledges'][0 if side < 0 else 1]; lab, cover = lab[y0:y0 + high, x0:x0 + wide].copy(), np.ones((high, wide), np.float32)
    rows, cols = np.mgrid[0:high, 0:wide].astype(np.float32); out = cols if side < 0 else wide - 1 - cols  # px from the bank outwards
    end = wide - 5 + wobble(high, 31 + side, 0.8)[:, None] - 0.030 * np.clip(rows - 12, 0, None) ** 2; cover *= np.clip(end - out + 0.5, 0, 1) * np.clip(rows - 1.5 - wobble(wide, 41 + side, 0.4)[None], 0, 1)
    lab[..., 0] = lab[..., 0] * (1 - 0.34 * np.clip((rows - 13) / 26, 0, 1)) + 0.05 * np.clip(1 - rows / 11, 0, 1); lab, cover = lined(lab, cover)
    return lab, cover * np.clip(out / 10, 0, 1)  # goes over into the cliff


def far_shore(land):
    """The low bank behind the water with the land over it, its water line level; upwards it goes over into the painting behind."""
    look = LANDS[land]; place, line = look['far']; x0, x1 = line[0][0], line[-1][0]; wide, up = 855, 150; by = (x1 - x0) / wide; ys, xs = np.mgrid[0:up + 10, 0:wide].astype(np.float32); sx = x0 + xs * by
    lab = taken(painting(place), sx, along(line, sx) + (ys - up) * by); lab = lab * [0.86, 0.86, 0.86] + [0.12, 0, 0]  # in the air of the distance
    if 'plain' in look:  # between these columns a piece of a path that leads nowhere: the ground beside it goes on over it, at the same height over the line of the rock
        a, b = look['plain']; rim = 58 + np.argmax(lab[58:, :, 0] < 0.45, axis=0); was = lab.copy()  # over row 58 only footprints are as dark as that line
        side = lambda x, over: np.mean([was[max(rim[n] - over, 0), n] for n in range(x, x + 8)], axis=0)
        for x in range(a, b):
            sure = min((x - a) / 12, (b - x) / 12, 1)
            for y in range(rim[x] - 2): lab[y, x] += sure * (side(a - 8, rim[x] - y) * (b - x) / (b - a) + side(b, rim[x] - y) * (x - a) / (b - a) - lab[y, x])
    return tinted(lab, floor_of(look)), np.clip(ys / 60, 0, 1) * np.clip((up + 8 - ys) / 6, 0, 1)


def near_shore(land):
    """The shore before the water, its edge level but for a slow swing."""
    look = LANDS[land]; place, line, more = look['near']; x0, x1 = line[0][0], line[-1][0]; by = (x1 - x0) / WIDE; ys, xs = np.mgrid[0:170, 0:WIDE].astype(np.float32); sx = x0 + xs * by
    swing = 10 + 5 * np.sin(xs / 210) + 2.5 * np.sin(xs / 77); lab = taken(painting(place), sx, along(line, sx) + (ys - swing) * by); cover = np.clip(ys - swing + 1.5, 0, 1)
    if 'wet' in more: lab = lab - np.stack([more['wet'] * np.clip(1 - (ys - swing) / 11, 0, 1), 0 * ys, 0 * ys], -1)
    if 'pebbles' in more:  # the stones of the river's shore, from another place on
        place, line = PEBBLES; at = (xs + more['pebbles']) % WIDE; x0, x1 = line[0][0], line[-1][0]; sx = x0 + at * (x1 - x0) / WIDE; stones = taken(painting(place), sx, along(line, sx) + (ys - swing) * (x1 - x0) / WIDE)
        sure = np.clip((29 - (ys - swing)) / 9, 0, 1)
        lab = lab + (stones - lab) * sure[..., None]
    return tinted(lab, more.get('paint', [1, 0, 0, 0])), cover * np.clip((170 - ys) / 50, 0, 1)


def water():
    """Painted strokes of water that go on over every edge, in grey: the land gives the colour. Shared by all lands."""
    lab = painting('four-stones')[1592:1900, 1770:2550]; light = lab[..., 0] - ndi.gaussian_filter(lab[..., 0], (30, 60)); high, wide = 256, 640
    big = cv2.resize(light, (780, 308)); tile = big[:high, :wide].copy()
    for n in range(780 - wide): tile[:, n] = big[:high, wide + n] * (1 - n / 140) + big[:high, n] * (n / 140)
    rows = np.zeros((high, wide), np.float32); rows[:] = tile
    for n in range(48): rows[n] = tile[n] * (n / 48) + np.roll(tile[(high - 48 + n)], 0) * (1 - n / 48)
    tile = rows[:high - 48]; grey = np.clip(0.5 + tile * 2.6, 0.12, 1)
    return Image.fromarray((grey * 255 + 0.5).astype(np.uint8), 'L').convert('RGB')


def picture(lab, cover): return Image.fromarray((np.clip(np.dstack([to_rgb(lab), cover]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    sea = water(); sea.save(ART / 'builder/water.webp', quality=72, method=6); print('water', sea.size, (ART / 'builder/water.webp').stat().st_size)
    for land in sys.argv[1:] or LANDS:
        rows, y = [[picture(*piece) for piece in row] for row in ([bank(land, -1)], [bank(land, 1)], [ground(land)], [far_shore(land), islet(land), standing(land), ledge(land, -1), ledge(land, 1)], [near_shore(land)])], 0
        sheet = Image.new('RGBA', (WIDE, sum(max(piece.size[1] for piece in row) + 4 for row in rows)))
        for row in rows:
            x = 0
            for piece in row: sheet.paste(piece, (x, y)); print(piece.size, 'at', (x, y)); x += piece.size[0] + 20
            y += max(piece.size[1] for piece in row) + 4
        out = ART / 'builder' / f'land-{land}.webp'; sheet.save(out, quality=66, alpha_quality=80, method=6); print(out.name, sheet.size, out.stat().st_size)
