"""The backdrops of the mini-games by day, out of their night paintings: the night sky is cut out, the sky of the title picture hangs behind,
and what stands in front loses the blue of the night and the light of its lamps.

  python scripts/by-day.py <folder> [name ...]     writes game-<name>.webp there, and front-<name>.webp: what stands in front, cut out
  python scripts/by-day.py public/art <name ...>   puts them into the game, without the cut-out; one-tone.py then leaves them alone
The night paintings are taken from the commit NIGHT.
"""
import hashlib, io, json, subprocess, sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

from tone import to_lab, to_rgb

ART, NIGHT = Path(__file__).resolve().parent.parent / 'public' / 'art', 'f66932f7'
# sky: a rough outline (shares of width and height), the exact edge is found; reach: so far from it, share of the width; low: where the horizon of the sky lies;
# fade: from here to there it goes over into the haze that is painted; lamps: middle and radius; lift: lighter the smaller; cast: how much of the blue goes; glow: how much of the lamplight goes;
# gaps: boxes (left, top, right, bottom) where the night sky also shows between leaves and poles; sure: an outline that is sky for certain; hearth: a room by firelight, warm by how light a spot is
SCENES = {
    'clock': dict(sky=[(.18, .159), (.31, .071), (.70, .071), (.846, .155), (.846, .74), (.18, .74)], reach=.012, low=.76, lamps=[(.0, .72, .16), (.98, .72, .16)], lift=.58),
    'bridge': dict(sky=[(.147, 0), (.165, .19), (.227, .274), (.227, .40), (.293, .47), (.293, .525), (.238, .546), (.275, .71), (.385, .86), (.68, .86), (.77, .755), (.86, .567), (.70, .525), (.70, .47), (.835, .42),
                        (.835, .25), (.897, .13), (.916, 0)], reach=.05, low=.80, fade=(.70, .84), lift=.58, gaps=[(0, 0, .22, .12)]),
    'pyramid': dict(sky=[(0, 0), (1, 0), (1, .56), (.84, .57), (.84, .72), (.83, .775), (.19, .775), (.19, .72), (.16, .70), (.19, .65), (.19, .565), (0, .56)], reach=.03, low=.80, lamps=[(.50, .87, .10)], lift=.58),
    'compare': dict(sky=[(0, 0), (1, 0), (1, .57), (.93, .60), (.93, .65), (.635, .655), (.65, .69), (.70, .70), (.72, .745), (.36, .745), (.28, .72), (.28, .64), (.22, .61), (.21, .50), (.29, .495), (.29, .46),
                         (.22, .425), (.05, .32), (0, .30)], reach=.03, low=.76, lamps=[(.96, .63, .08), (.95, .755, .05), (.05, .49, .1)], lift=.58),
    'articles': dict(sky=[(.49, 0), (.58, 0), (.60, .06), (.66, .10), (.73, .13), (.80, .17), (.86, .22), (.91, .27), (.91, .63), (.86, .62), (.80, .60), (.64, .625), (.64, .70), (.76, .70), (.77, .80), (.60, .84),
                          (.42, .84), (.28, .78), (.28, .70), (.39, .695), (.39, .63), (.26, .61), (.12, .62), (.10, .28), (.20, .20), (.33, .12), (.42, .09), (.48, .06)], reach=.04, low=.80, fade=(.90, .95), lift=.58),
    'sentence': dict(sky=[(0, 0), (1, 0), (1, .30), (.95, .32), (.85, .34), (.84, .44), (.76, .45), (.76, .50), (.70, .51), (.70, .66), (.61, .68), (.61, .72), (.40, .73), (.37, .66), (.30, .60), (.30, .42), (.22, .38),
                          (.11, .29), (.03, .26), (0, .26)], reach=.05, low=.74, lamps=[(.03, .56, .12)], lift=.58, gaps=[(.08, .24, .29, .42), (.72, .30, 1, .56)], sure=[(.305, .45), (.42, .45), (.42, .72), (.385, .69), (.365, .655), (.305, .615)]),
    'ride': dict(sky=[(0, 0), (1, 0), (1, .40), (.97, .38), (.93, .45), (.80, .48), (.70, .53), (.66, .60), (.56, .64), (.43, .61), (.36, .60), (.34, .55), (.28, .51), (.20, .46), (.13, .45), (.09, .42), (.05, .36), (0, .38)],
                 reach=.03, low=.66, lift=.52, cast=.55, gaps=[(0, .28, .2, .45), (.86, .28, 1, .45)]),
    'lovers': dict(sky=[(0, 0), (1, 0), (1, .23), (.92, .23), (.80, .29), (.70, .30), (.69, .42), (.75, .47), (.92, .47), (.95, .60), (.97, .80), (.86, .80), (.77, .86), (.20, .86), (.15, .80), (.05, .66), (.04, .60),
                        (.10, .50), (.20, .45), (.30, .49), (.36, .43), (.33, .32), (.22, .26), (.10, .24), (0, .25)], reach=.05, low=.86, fade=(.92, .96), lamps=[(.06, .50, .09), (.95, .50, .09)], lift=.60),
    'path': dict(lift=.58, cast=.22, glow=.3, pond=True),  # seen from above, no sky
    'pairs': dict(lift=.80, cast=.8, glow=.5, hearth=True),
}
# Three skies, all out of the title picture. Towers: a piece above its towers, left edge, height (shares), the other way round or not.
TOWERS = {'bridge': (.03, .27, 0), 'compare': (.63, .34, 0)}
# Else its clear middle, with flat streaks of cloud in it: middle (shares of the backdrop), length, thickness, both in shares of the width.
STREAKS = {
    'clock': [(.62, .52, .5, .035)],
    'pyramid': [(.70, .55, .62, .045), (.30, .60, .34, .022)],
    'articles': [(.40, .60, .6, .04)],
    'sentence': [(.62, .30, .7, .05), (.38, .46, .5, .03), (.60, .55, .4, .02)],
    'ride': [(.30, .20, .75, .055), (.72, .31, .5, .032), (.42, .41, .42, .022)],
    'lovers': [(.55, .30, .55, .045), (.40, .62, .75, .04), (.68, .70, .4, .02)],
}
# What the lamps of the evening lit, in shares: the glass itself (middle, half width, half height), and the warm pools round it, which lie in even sunlight by day.
GLASS = {
    'clock': [(.01, .72, .09, .06), (.99, .72, .09, .06)],
    'pyramid': [(.505, .865, .09, .055)],
    'compare': [(.97, .62, .09, .05), (.955, .755, .06, .035), (.08, .525, .05, .025)],
    'lovers': [(.065, .51, .08, .045), (.955, .505, .08, .045)],
}
POOLS = {
    'clock': [(0, .70, .34, .22), (1, .70, .34, .22)],
    'pyramid': [(.5, .87, .75, .2), (0, .72, .3, .2), (1, .72, .3, .2)],
    'compare': [(.55, .90, .85, .2), (.95, .68, .4, .1), (.05, .82, .35, .13), (.06, .5, .14, .06)],
    'lovers': [(.06, .56, .2, .2), (.95, .56, .2, .2), (.12, .94, .25, .05), (.88, .94, .25, .05)],
    'articles': [(.08, .76, .2, .12), (.92, .76, .2, .12), (.04, .55, .16, .25), (.97, .55, .16, .25), (.48, .91, .42, .1)],
    'sentence': [(.45, .86, .75, .2), (.05, .6, .35, .2)],
}

# the two clouds of the title picture, px: their shadow sides are as blue as the sky there and would look like holes
CLOUDS = [[(0, 45), (45, 50), (85, 85), (105, 130), (103, 180), (128, 205), (150, 180), (190, 168), (235, 190), (262, 240), (268, 305), (300, 320), (316, 370), (305, 430), (310, 460), (345, 470), (370, 510), (374, 560), (0, 560)],
          [(1185, 0), (1165, 40), (1160, 75), (1120, 95), (1100, 150), (1098, 200), (1115, 240), (1150, 258), (1158, 285), (1155, 315), (1100, 315), (1060, 350), (1042, 400), (1045, 440), (1055, 462), (1010, 458), (970, 480),
           (958, 530), (962, 560), (925, 562), (895, 590), (880, 605), (830, 622), (795, 631), (925, 612), (1000, 600), (1040, 590), (1200, 575), (1344, 560), (1344, 0)]]
CLOUD_SHADE = np.array([0.885, 0.002, 0.016])  # OKLab


def closed_clouds(title):
    """The title picture with clouds one cannot look through: the blue in them becomes a light shade of their own colour."""
    drawn = Image.new('L', title.size)
    for corners in CLOUDS: ImageDraw.Draw(drawn).polygon(corners, fill=255)
    inside = np.clip(ndi.gaussian_filter(ndi.binary_erosion(np.asarray(drawn) > 0, iterations=4, border_value=1).astype(float), 1.5), 0, 1)
    lab = to_lab(np.asarray(title, float) / 255)
    blue = np.clip((0.035 - lab[..., 2]) / 0.03, 0, 1) * inside
    shade = np.broadcast_to(CLOUD_SHADE, lab.shape).copy()
    shade[..., 0] += 0.45 * (lab[..., 0] - 0.80)
    shade[..., 2] += 0.12 * (lab[..., 2] + 0.03)
    return Image.fromarray((to_rgb(lab + (shade - lab) * blue[..., None]) * 255 + 0.5).astype(np.uint8))


def sky_of(picture, outline, reach, gaps, sure):
    """How much of every spot is sky, 0 ... 1."""
    wide, high = picture.size
    def inside(corners):
        drawn = Image.new('L', picture.size)
        if corners: ImageDraw.Draw(drawn).polygon([(x * wide, y * high) for x, y in corners], fill=255)
        return np.asarray(drawn) > 0
    rough = inside(outline)
    far, deep = ndi.distance_transform_edt(~rough), ndi.distance_transform_edt(np.pad(rough, 1, mode='edge'))[1:-1, 1:-1]
    known = np.full(rough.shape, cv2.GC_BGD, np.uint8)
    known[far <= reach * wide], known[rough], known[deep > reach * wide] = cv2.GC_PR_BGD, cv2.GC_PR_FGD, cv2.GC_FGD
    cv2.setRNGSeed(1)
    cv2.grabCut(cv2.medianBlur(cv2.cvtColor(np.asarray(picture), cv2.COLOR_RGB2BGR), 5), known, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    sky = ndi.binary_opening((known == cv2.GC_FGD) | (known == cv2.GC_PR_FGD), iterations=1)
    lab = to_lab(np.asarray(picture, float) / 255)
    near = ndi.distance_transform_edt(~ndi.binary_erosion(sky, iterations=6), return_distances=False, return_indices=True)
    alike = np.linalg.norm(lab - ndi.gaussian_filter(lab, (5, 5, 0))[tuple(near)], axis=-1) < 0.055
    for left, top, right, bottom in gaps:
        box = np.s_[round(top * high):round(bottom * high), round(left * wide):round(right * wide)]
        sky[box] |= ndi.binary_opening(alike[box], iterations=2)
    sky |= inside(sure)
    for state in (False, True):  # no specks, neither of sky nor of things
        pieces, _ = ndi.label(sky == state)
        sky[(np.bincount(pieces.ravel()) < 60)[pieces] & (sky == state)] = not state
    return np.clip(ndi.gaussian_filter(sky.astype(float), 1.0) * 1.5 - 0.1, 0, 1)


def daylight(lab, front, lamps, lift, cast, glow, hearth):
    """What stands in front, without the colour of the night and the lamplight; shapes and own colours stay."""
    high, wide = front.shape
    held = front + 1e-3
    around = ndi.gaussian_filter(lab * held[..., None], (wide * 0.16, wide * 0.16, 0)) / ndi.gaussian_filter(held, wide * 0.16)[..., None]
    middle = np.array([np.average(around[..., k], weights=held) for k in range(3)])
    out = lab.copy()
    out[..., 0] -= glow * (around[..., 0] - middle[0])
    out[..., 1:] -= glow * (around[..., 1:] - middle[1:]) + np.array([middle[1], min(middle[2], 0)]) * cast
    down, across = np.mgrid[:high, :wide] / wide
    for x, y, radius in lamps:
        near = np.clip(1.6 - np.hypot(across - x, down - y * high / wide) / radius, 0, 1) * np.clip((lab[..., 0] - 0.6) / 0.15, 0, 1)
        out += ([0.62, 0.0, 0.03] - out) * (0.75 * near)[..., None]
    out[..., 0] = np.clip(np.clip(out[..., 0], 0, 1) ** lift, 0, 0.95)
    if hearth:
        own = out[..., 1:] - ndi.gaussian_filter(out[..., 1:], (wide * 0.05, wide * 0.05, 0))
        light = np.clip((out[..., 0] - 0.2) / 0.6, 0, 1)[..., None]
        out[..., 1:] = [0.010, 0.018] + light * [0.010, 0.044] + own * 0.7
        out[..., 0] = 0.52 + (out[..., 0] - 0.52) * 1.15
        return out
    out[..., 1:] = out[..., 1:] * 1.3 + [0.0, 0.012]
    pale = np.hypot(out[..., 1], out[..., 2])
    violet = np.clip(out[..., 1] / 0.012, 0, 1) * np.clip((0.012 - out[..., 2]) / 0.012, 0, 1) * np.clip((0.1 - pale) / 0.03, 0, 1)
    out[..., 1:] += ([-0.006, -0.018] - out[..., 1:]) * (0.85 * violet)[..., None]  # what is left of the violet night becomes blue haze
    out[..., 1] *= 1 - 0.9 * np.clip((out[..., 0] - 0.72) / 0.1, 0, 1) * (out[..., 1] < 0)  # snow is not green
    return out


def without_fireflies(night):
    """The night picture with its yellow lights painted over by what lies round them."""
    lab = ndi.gaussian_filter(to_lab(np.asarray(night, float) / 255), (2, 2, 0))
    around = ndi.gaussian_filter(lab, (40, 40, 0))
    lights = ndi.binary_dilation(lab[..., 2] - around[..., 2] > 0.028, iterations=9)
    return Image.fromarray(cv2.inpaint(np.asarray(night), lights.astype(np.uint8), 7, cv2.INPAINT_TELEA))


def stones_of_a_pond(day):
    """The blue stones round the pond in the grey of the stones one steps on, the grass between them greener."""
    lab = to_lab(day)
    calm = ndi.gaussian_filter(lab, (2, 2, 0))
    high, wide = calm.shape[:2]
    down, across = np.mgrid[:high, :wide] / [[[high]], [[wide]]]
    stone = (calm[..., 1] > -0.0245) & (calm[..., 2] < -0.045) & (down > 0.06)
    round_ = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))
    stone = np.pad(ndi.binary_closing(np.pad(stone, 40, mode='edge'), iterations=4)[40:-40, 40:-40], 40, mode='edge').astype(np.uint8)
    stone = cv2.morphologyEx(stone, cv2.MORPH_OPEN, round_)[40:-40, 40:-40] > 0
    pieces, _ = ndi.label(stone)
    stone = ndi.binary_fill_holes(stone & (np.bincount(pieces.ravel()) > 2500)[pieces])
    held = np.clip(ndi.gaussian_filter(stone.astype(float), 2.0), 0, 1)[..., None]
    grey = lab * [1, 0.2, 0.12] + [0.03, 0.006, 0.030]
    wobble = 0.030 * np.sin(across * 21 + 3 * np.sin(down * 9)) + 0.022 * np.sin(down * 37 + 2 * np.sin(across * 13))
    shore = ((np.abs(across - 0.5) / 0.40) ** 3 + (np.abs(down - 0.44) / 0.38) ** 3) ** (1 / 3) + wobble  # 1 where the water ends
    bloom = np.clip((lab[..., 0] - 0.78) / 0.08, 0, 1) * np.clip((lab[..., 1] + 0.02) / 0.02, 0, 1)
    free = (1 - held) * (1 - bloom[..., None])
    grass = np.clip((shore - 1.0) / 0.012, 0, 1)[..., None] * free
    water = np.clip((1.0 - shore) / 0.012, 0, 1)[..., None] * free
    green = lab * [1, 0.5, 0.25] + [0.01, -0.030, 0.062]
    ink = np.clip((ndi.gaussian_filter(lab[..., 0], 12) - lab[..., 0] - 0.03) / 0.08, 0, 1)[..., None]  # blades of grass stay drawn
    deep = np.clip((1.0 - shore) / 0.45, 0, 1)[..., None]
    pool = np.array([0.735, -0.030, -0.042]) + deep * np.array([-0.075, 0.004, -0.018])
    sheen = np.zeros((high, wide))  # the sky in flat pale strips, near the shore only: the stones with the numbers lie in the middle
    for x, y, length, thick in ((.36, .115, .34, .006), (.62, .14, .22, .004), (.25, .60, .14, .004), (.76, .30, .13, .004), (.66, .715, .34, .006), (.40, .745, .26, .005), (.50, .69, .16, .003)):
        along = np.abs(across - x) / (length / 2)
        sheen = np.maximum(sheen, np.clip((thick * np.sqrt(np.clip(1 - along ** 2, 0, 1)) - np.abs(down - y - 0.0015 * np.sin(across * 60))) / 0.0012, 0, 1))
    pool = pool + (np.array([0.86, -0.018, -0.026]) - pool) * (0.7 * sheen * np.clip((1.0 - shore) / 0.06, 0, 1))[..., None]
    rim = np.exp(-((shore - 0.955) / 0.009) ** 2)[..., None]  # a thin bright line where the water touches the shore
    bank = np.exp(-((shore - 1.004) / 0.012) ** 2)[..., None]  # and the damp earth above it
    out = lab + (grey - lab) * held + (green - lab) * grass
    wet = pool + rim * ([0.10, 0.004, 0.02])
    out += (wet - out) * water * (1 - 0.8 * ink)
    out += (np.array([0.50, 0.004, 0.030]) - out) * (0.6 * bank) * free
    return to_rgb(out)


def lamps_out(front, name):
    """No lamplight by day: warm pools become evenly lit ground, the glass is pale and shows no flame."""
    lab = to_lab(front)
    high, wide = lab.shape[:2]
    down, across = np.mgrid[:high, :wide] / [[[high]], [[wide]]]
    def near(spots, edge):
        far = [np.hypot((across - x) / rx, (down - y) / ry) for x, y, rx, ry in spots]
        return np.clip((1 - np.min(far, axis=0)) / edge, 0, 1) if far else np.zeros((high, wide))
    pool = near(POOLS.get(name, []), 0.5)
    if pool.any():
        warm = pool * np.clip((lab[..., 2] - 0.005) / 0.02, 0, 1) * np.clip((lab[..., 1] + 0.03) / 0.03, 0, 1) * np.clip((0.115 - lab[..., 1]) / 0.03, 0, 1)
        broad = ndi.gaussian_filter(lab, (wide * 0.07, wide * 0.07, 0))
        lab[..., 0] -= pool * 0.55 * (broad[..., 0] - np.average(broad[..., 0], weights=pool))
        lab[..., 1:] += (lab[..., 1:] * [0.42, 0.42] + [0.0, 0.006] - lab[..., 1:]) * (0.9 * warm)[..., None]
    glass = near(GLASS.get(name, []), 0.25) * np.clip((lab[..., 0] - 0.62) / 0.06, 0, 1)
    pale = np.stack([0.74 + 0.45 * (lab[..., 0] - 0.82), np.full((high, wide), -0.008), np.full((high, wide), 0.004)], -1)
    return to_rgb(lab + (pale - lab) * glass[..., None])


def streak(across, down, x, y, length, thick, seed):
    """One flat cloud: how much of every spot it covers, and how much of that lies in its own shade. It rises a little to the right, as those of the title do."""
    along = (across - x) / (length / 2)
    up = (y - down - 0.05 * (across - x)) / thick  # shares of its thickness above its foot
    slim = np.clip(1 - np.abs(along) ** 1.6, 0, 1)
    waves = sum(np.abs(np.sin(along * k + seed * s)) * a for k, s, a in ((4.1, 1.3, .42), (7.3, 2.1, .26), (13.0, 0.7, .10)))
    top, foot = slim * (0.35 + waves), -0.10 * slim * (1 + np.sin(along * 9 + seed))
    soft = 0.0016 / thick
    cover = np.clip((top - up) / soft, 0, 1) * np.clip((up - foot) / soft, 0, 1) * (slim > 0)
    return cover, cover * np.clip((top * 0.42 + 0.06 * np.sin(along * 11 + seed) - up) / (soft * 3), 0, 1)


def flat_sky(name, scene, wide, high):
    """The clear middle of the title picture's sky and a few streaks of its clouds."""
    low = round(scene['low'] * high)
    title = Image.open(ART / 'start.webp').convert('RGB').crop((450, 0, 450 + round(570 * wide / low), 570)).resize((wide, low), Image.LANCZOS)
    behind = title.crop((0, low - 1, wide, low)).resize((wide, high))
    behind.paste(title, (0, 0))
    lab = to_lab(np.asarray(behind, float) / 255)
    down, across = np.mgrid[:high, :wide] / wide
    for seed, (x, y, length, thick) in enumerate(STREAKS[name], len(name)):
        cover, shade = streak(across, down, x, y * high / wide, length, thick, seed * 1.7)
        lab += ([0.955, 0.0, 0.042] - lab) * (0.94 * cover)[..., None]
        lab += (CLOUD_SHADE - lab) * (0.8 * shade)[..., None]
    return to_rgb(lab)


def daysky(name, scene, wide, high):
    """The sky of the title picture, as large as the backdrop; below its horizon it goes on in its last colour."""
    title = closed_clouds(Image.open(ART / 'start.webp').convert('RGB'))
    low = round(scene['low'] * high)
    left, tall, turned = TOWERS[name]
    share = tall * title.height * wide / low / title.width  # as wide as it must be to keep its proportions
    left = min(left, 1 - share)
    title = title.crop([round(at) for at in (left * title.width, 0, (left + share) * title.width, tall * title.height)]).resize((wide, low), Image.LANCZOS)
    if turned: title = title.transpose(Image.FLIP_LEFT_RIGHT)
    behind = title.crop((0, title.height - 1, wide, title.height)).resize((wide, high))
    behind.paste(title, (0, 0))
    return np.asarray(behind, float) / 255


def job(task):
    folder, name = task
    scene = {'sky': None, 'gaps': [], 'sure': [], 'hearth': False, 'fade': None, 'pond': False, 'lamps': [], 'cast': 0.9, 'glow': 0.6, **SCENES[name]}
    night = Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{NIGHT}:public/art/game-{name}.webp'], cwd=ART, capture_output=True, check=True).stdout)).convert('RGB')
    if scene['pond']: night = without_fireflies(night)
    (wide, high), lab = night.size, to_lab(np.asarray(night, float) / 255)
    sky = sky_of(night, scene['sky'], scene['reach'], scene['gaps'], scene['sure']) if scene['sky'] else np.zeros((high, wide))
    if scene['fade']: sky *= np.clip((scene['fade'][1] - np.arange(high) / high) / (scene['fade'][1] - scene['fade'][0]), 0, 1)[:, None]
    front = to_rgb(daylight(lab, 1 - sky, scene['lamps'], scene['lift'], scene['cast'], scene['glow'], scene['hearth']))
    if scene['pond']: front = stones_of_a_pond(np.clip(front, 0, 1))
    if name in POOLS: front = lamps_out(np.clip(front, 0, 1), name)
    behind = (daysky if name in TOWERS else flat_sky)(name, scene, wide, high) if scene['sky'] else None
    day = front + (behind - front) * sky[..., None] if scene['sky'] else front
    Image.fromarray((np.clip(day, 0, 1) * 255 + 0.5).astype(np.uint8)).save(Path(folder) / f'game-{name}.webp', quality=88, method=6)
    if scene['sky'] and folder.resolve() != ART: Image.fromarray((np.clip(np.dstack([front, 1 - sky]), 0, 1) * 255 + 0.5).astype(np.uint8)).save(Path(folder) / f'front-{name}.webp', quality=88, method=6)
    return name


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    folder.mkdir(parents=True, exist_ok=True)
    with Pool(4) as pool: print(*pool.map(job, [(folder, name) for name in sys.argv[2:] or SCENES], chunksize=1))
    if folder.resolve() == ART:
        notes = Path(__file__).resolve().parent / 'one-tone.json'
        known = json.loads(notes.read_text())
        known.update({f'game-{name}': hashlib.sha1((ART / f'game-{name}.webp').read_bytes()).hexdigest() for name in sys.argv[2:]})
        notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
