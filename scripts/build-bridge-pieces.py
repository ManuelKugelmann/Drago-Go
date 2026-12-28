"""The single pieces of Brückenbauer (src/games/builder/painted.js) that go with the painted land (scripts/build-builder-lands.py): for every land one sheet,
public/art/builder/land-<land>.webp, with the near shore, the rock in the water, the standing stone and the two ledges that carry bolts.

  python scripts/build-bridge-pieces.py <land> [rocks.png]      without rocks.png only the ledges are cut anew, out of the rock on the sheet

rocks.png: rock and stone of that land before a plain ground, painted over a rough model (local image model, see CREDITS.md); 1280x1024, the rock 280 px a cell of the
building grid, its flat top at y 330 and its foot at 820; the stone 260 px a cell, from y 60 to 970. The ledges are cut out of the rock's face on the sheet. The near shore is a strip of one of our own places; the adventure
places have patches of sun since, so theirs are read from git as they were before (WAS).
"""
import io
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from tone import to_lab, to_rgb

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
WIDE, HIGH, DOWN = 1456, 584, 174   # px of the sheet, and where the pieces begin under the shore
CELL = 112                          # px of a cell for the pieces: twice as fine as the shore
ROCK, STONE = (40, 280, 840, 560, 280), (940, 40, 290, 945, 260)  # x, y, wide, high, px of a cell in rocks.png
MIRROR = 114                        # px under the rock's foot in which it mirrors itself
SAG = 26                            # px the water's edge lies lower in the middle of the rock than at its sides: one sees its top from above
BANDS = {'desert': (74, 118, 172)}  # px down to the joints between level layers of stone
MEND = {'sky': 11}
WAS = {'oasis', 'sea', 'snow'}, '9c8467481~1'
LEDGE, LEDGES, FREE = (190, 96), (520, 730), 54  # px: a ledge, where the two lie on the sheet, how much of one stands out into the gap
BANK, BOLT = 756, 903  # px in the picture of a bank (56 a cell): from its outer end to the gap, and down to a bolt three cells under the road (landscape.js)
CALM = {'fire': 0.7}; ELSE = 0.88    # how much of their colour stays, as in build-builder-lands.py

# the near shore: place, its upper edge as points, pebbles: with the stones of the river's shore; wet: a darker rim; paint: [light by, light, red, yellow]
PEBBLES = ('river-wide-behind', [(1190, 852), (1300, 851), (1420, 863), (1560, 877), (1650, 880), (1800, 875), (1950, 870), (2100, 866), (2300, 856), (2500, 845), (2700, 836), (2940, 824)])
SHORES = {
    'forest': (*PEBBLES, {}), 'water': ('meadow-wide-behind', [(0, 905), (2944, 905)], dict(pebbles=520)),
    'ice': ('snow', [(884, 1196), (1530, 1196)], dict(wet=0.10)), 'desert': ('oasis', [(100, 1520), (2440, 1520)], dict(wet=0.16)),
    'fire': ('sea', [(420, 1300), (1980, 1300)], dict(wet=0.08, paint=[1, 0, 0.012, 0.01])), 'mountain': ('mountain-wide-behind', [(0, 1030), (2048, 1030)], dict(pebbles=900)),
    'sky': ('encounter-sky-wide', [(0, 1120), (400, 1100), (1000, 1138), (1700, 1140), (2048, 1115)], {}),
}


def painting(place):
    file = next(file for file in (ART / f'deep/place-{place}.webp', ART / f'deep/{place}.webp', ART / f'{place}.webp') if file.exists())
    if place in WAS[0]: file = io.BytesIO(subprocess.run(['git', 'show', f'{WAS[1]}:public/art/{file.relative_to(ART).as_posix()}'], cwd=ART, capture_output=True, check=True).stdout)
    return to_lab(np.asarray(Image.open(file).convert('RGB')).astype(np.float32) / 255).astype(np.float32)
def along(points, at): return np.interp(at, [p[0] for p in points], [p[1] for p in points])
def taken(lab, xs, ys): return np.stack([cv2.remap(lab[..., k], xs.astype(np.float32), ys.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT) for k in range(3)], -1)
def tinted(lab, tint): return lab * np.float32([tint[0], 1, 1]) + np.float32(tint[1:])
def wobble(n, seed, much): return ndi.gaussian_filter1d(np.random.default_rng(seed).normal(0, 1, n + 60), 7)[30:-30] * much * 4


def near_shore(land):
    """The shore before the water, its edge level but for a slow swing."""
    place, line, more = SHORES[land]; x0, x1 = line[0][0], line[-1][0]; by = (x1 - x0) / WIDE; ys, xs = np.mgrid[0:170, 0:WIDE].astype(np.float32); sx = x0 + xs * by
    swing = 10 + 5 * np.sin(xs / 210) + 2.5 * np.sin(xs / 77); lab = taken(painting(place), sx, along(line, sx) + (ys - swing) * by); cover = np.clip(ys - swing + 1.5, 0, 1)
    if 'wet' in more: lab = lab - np.stack([more['wet'] * np.clip(1 - (ys - swing) / 11, 0, 1), 0 * ys, 0 * ys], -1)
    if 'pebbles' in more:  # the stones of the river's shore, from another place on
        place, line = PEBBLES; at = (xs + more['pebbles']) % WIDE; x0, x1 = line[0][0], line[-1][0]; sx = x0 + at * (x1 - x0) / WIDE; stones = taken(painting(place), sx, along(line, sx) + (ys - swing) * (x1 - x0) / WIDE)
        lab = lab + (stones - lab) * np.clip((29 - (ys - swing)) / 9, 0, 1)[..., None]
    return tinted(lab, more.get('paint', [1, 0, 0, 0])), cover * np.clip((170 - ys) / 50, 0, 1)


def cut_out(file, mend=0):
    """-> lab, cover of the whole picture: rock and stone without the plain ground behind them, their rims in the colour of what lies inside.
    mend: px of a gap in the rock's face to close, where the rock is nearly as pale as the ground."""
    lab = to_lab(np.asarray(Image.open(file).convert('RGB')).astype(np.float32) / 255).astype(np.float32); ground = np.median(np.concatenate([lab[:40].reshape(-1, 3), lab[-30:].reshape(-1, 3)]), 0)
    there = np.sqrt((((lab - ground) * [1, 1.6, 1.6]) ** 2).sum(-1)) > 0.045
    if mend: there[400:] |= ndi.binary_closing(there, iterations=mend)[400:]
    there = ndi.binary_opening(ndi.binary_fill_holes(ndi.binary_closing(there, iterations=3)), iterations=4)
    marks, many = ndi.label(there); sizes = ndi.sum(there, marks, range(1, many + 1)); there = np.isin(marks, 1 + np.argsort(sizes)[-2:]); inside = ndi.binary_erosion(there, iterations=3)
    nearest = ndi.distance_transform_edt(~inside, return_distances=False, return_indices=True); lab = lab[nearest[0], nearest[1]]
    return lab, ndi.gaussian_filter(ndi.binary_erosion(there).astype(np.float32), 1.1)


def scaled(lab, cover, box):
    x, y, wide, high, cell = box; size = (round(wide * CELL / cell), round(high * CELL / cell)); part = (slice(y, y + high), slice(x, x + wide))
    return cv2.resize(lab[part], size, interpolation=cv2.INTER_AREA), cv2.resize(cover[part], size, interpolation=cv2.INTER_AREA)


def layered(lab, cover, joints):
    """Level layers of stone in the upright grain: at every joint the grain steps aside a little and changes its tone; the joints are dark, lit along their upper lip, and close up in places."""
    high, wide = cover.shape; ys, xs = np.mgrid[0:high, 0:wide].astype(np.float32); u = xs / wide * 2 - 1; aside, out, tone, line, lip = np.zeros_like(ys), np.ones_like(ys), np.zeros_like(ys), np.zeros_like(ys), np.zeros_like(ys)
    for k, down in enumerate(joints):
        rng = np.random.default_rng(60 + k); steps = ndi.gaussian_filter1d(np.repeat(rng.uniform(-6, 6, 12), wide // 12 + 1)[:wide], 2.2); far = ys - (down + 7 * (1 - u ** 2) + (steps + wobble(wide, 70 + k, 0.5))[None]); below = np.clip(far + 0.5, 0, 1)
        aside += below * ((9, -7, 12)[k] - aside); out += below * ((0.985, 1.0, 0.985)[k] - out); tone += below * ((-0.045, 0.02, -0.03)[k] - tone)
        open_ = np.clip(1.1 * np.sin(xs / 37 + k * 2.1) + 0.8 * np.sin(xs / 15 + k) + 0.9, 0, 1.6); line = np.maximum(line, np.clip(open_ * 2.2 - far, 0, 1) * np.clip(far + 1, 0, 1) * np.clip(open_ * 2, 0.25, 1)); lip = np.maximum(lip, np.clip(1 - np.abs(far + 2) / 1.8, 0, 1) * np.clip(open_, 0, 1))
    side = lambda one, where: cv2.remap(one, where.astype(np.float32), ys, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); mid = wide / 2
    lab = np.dstack([side(lab[..., k], xs + aside) for k in range(3)]); lab[..., 0] += tone + 0.06 * lip - 0.20 * line; lab[..., 1] += 0.01 * line; return lab, side(cover, mid + (xs - mid) / out)


def dry_top(lab, cover):
    """Sand on the flat top, and dry grass at its back and its sides; the middle of the front stays free for the bolt."""
    high, wide = cover.shape; ys, xs = np.mgrid[0:high, 0:wide].astype(np.float32); flat = np.clip((lab[..., 0] - 0.80) / 0.05, 0, 1) * (ys < 44); lab = lab + ndi.gaussian_filter(flat, 0.8)[..., None] * (np.float32([0.80, 0.030, 0.085]) - lab) * 0.6
    rng = np.random.default_rng(8)
    for x, y, many, tall in ((92, 22, 18, 14), (214, 19, 10, 9), (240, 23, 20, 16), (62, 30, 30, 19), (272, 31, 32, 21)):  # from the back to the front
        lab[..., 0] -= 0.13 * np.exp(-((xs - x - 4) / 12) ** 2 - ((ys - y - 1) / 2.6) ** 2) * (cover > 0.9)
        for _ in range(many):
            off = rng.normal(0, 0.5); foot, low, tip = x + off * 9, y + rng.uniform(-3, 2), tall * rng.uniform(0.5, 1) * (1 - 0.3 * min(abs(off), 1)); bend = off * 0.7 + rng.normal(0, 0.15)
            up = np.clip((low - ys) / tip, 0, 1); blade = np.clip(1.4 * (1 - up) + 0.3 - np.abs(xs - foot - bend * tip * up ** 1.7), 0, 1) * np.clip(low - ys + 1, 0, 1) * (low - ys < tip)
            tint = np.float32(((0.66, 0.0, 0.082), (0.55, -0.012, 0.07), (0.76, 0.008, 0.088), (0.48, -0.006, 0.055))[rng.integers(4)]); lab = lab + (tint - lab) * blade[..., None]; cover = np.maximum(cover, blade)
    return lab, cover


def rock(lab, cover, joints=None):
    """The rock in the water, its foot lower in the middle: it mirrors itself there, broken into strokes, and a few pale ripples run along the water's edge."""
    lab, cover = scaled(lab, cover, ROCK); wide = cover.shape[1]; foot = round((820 - ROCK[1]) * CELL / ROCK[4]); high = foot + MIRROR; lab, cover = lab[:foot], cover[:foot]
    if joints: lab, cover = dry_top(*layered(lab, cover, joints))
    ys, xs = np.mgrid[0:high, 0:wide].astype(np.float32); sag = SAG * (0.5 - np.abs(xs / wide * 2 - 1) ** 2.3) + wobble(wide, 9, 0.6)[None]; edge = foot + sag  # the water's edge
    deep = np.clip(ys - edge, 0, None); room = high - edge; waves = 1.6 + 5 * deep / MIRROR; sway = waves * (np.sin(deep / 2.3 + 0.7) + 0.6 * np.sin(deep / 5.1 + xs / 60)); dry = ys < edge
    up = np.where(dry, ys, edge - 2 - deep * 1.5); t = np.clip((up - 50) / (edge - 50), 0, 1); up = np.minimum(up - sag * t * t * (3 - 2 * t), foot - 1).astype(np.float32); side = np.where(dry, xs, xs + sway).astype(np.float32)
    warp = lambda one: cv2.remap(one, side, up, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); under = np.clip(ys - edge + 0.5, 0, 1); strokes = 0.72 + 0.28 * np.sin(deep / 1.9 + np.sin(xs / 23) * 1.3); lab = np.dstack([warp(lab[..., k]) for k in range(3)])
    lab = lab + (lab * np.float32([0.62, 0.7, 0.55]) + np.float32([0.14, -0.012, -0.018]) - lab) * under[..., None]; lab[..., 0] -= 0.12 * np.clip(1 - np.abs(ys - edge + 4) / 9, 0, 1) * (1 - under)  # wet above the water
    cover = warp(cover) * (1 - under + under * 0.62 * strokes * np.clip(1 - deep / room, 0, 1) ** 0.8); pale = np.zeros_like(cover)
    for at, long, down, thick in ((0.2, 60, 1, 2.6), (0.47, 74, 2, 3.0), (0.74, 66, 1, 2.6), (0.34, 40, 12, 1.8), (0.63, 46, 17, 1.8), (0.45, 30, 34, 1.5)): pale = np.maximum(pale, np.clip(1.4 - ((xs - at * wide) / long) ** 2 * 1.4 - np.abs(ys - edge - down - wobble(wide, 5, 0.5)[None]) / thick, 0, 1))
    pale = pale[..., None] * 0.7; back = cover[..., None]; now = pale + back * (1 - pale); lab = (np.float32([0.93, -0.012, -0.012]) * pale + lab * back * (1 - pale)) / np.maximum(now, 1e-4); return lab, now[..., 0]


def stone(lab, cover):
    """The standing stone that holds a rope, its foot in blades of the ground it stands in."""
    lab, cover = scaled(lab, cover, STONE); high, wide = cover.shape; rng = np.random.default_rng(3); up = np.zeros(wide); foot = round((970 - STONE[1]) * CELL / STONE[4])
    for _ in range(wide // 3): up = np.maximum(up, rng.uniform(4, 20) * np.clip(1 - np.abs(np.arange(wide) - rng.uniform(0, wide)) / rng.uniform(3, 6), 0, 1))
    return lab, cover * np.clip(foot - up[None] - np.arange(high)[:, None] + 0.5, 0, 1)


def beside(land, side):
    """The colour of the cliff where the bolt sits, of both banks that may stand there: OKLab, and how much its light changes."""
    seen = []
    for bend in 'lr':
        bank = np.asarray(Image.open(ART / 'builder' / f'bank-{land}-{bend}-{"left" if side < 0 else "right"}.webp').convert('RGBA')).astype(np.float32) / 255; edge = BANK if side < 0 else bank.shape[1] - BANK
        part = bank[BOLT - 10:BOLT + 45, edge - 65:edge + 5] if side < 0 else bank[BOLT - 10:BOLT + 45, edge - 5:edge + 65]; seen.append(to_lab(part[part[..., 3] > 0.95][:, :3]))
    return np.concatenate(seen).mean(0)


def ledge(sheet, land, side):
    """A bracket of rock that stands out of the bank into the gap, cut out of the face of the rock on the sheet, in the tone of the bank: a worn top, lit; under it the stone runs back to the cliff and,
    on the left, where the cliff stands behind it, throws a little shade on it. Its root reaches far into the bank and dissolves there: on the left over half its length, on the right later, for there the
    painted cliff often begins further back."""
    wide, high = LEDGE; x0, y0 = 66 if side < 0 else 96, DOWN + 64; part = to_lab(sheet[y0:y0 + high, x0:x0 + wide, :3]).astype(np.float32); soft = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
    part = beside(land, side) + (part - part.reshape(-1, 3).mean(0)) * np.float32([0.8, 0.7, 0.7]) + np.float32([0.03, 0, 0])
    rows, cols = np.mgrid[0:high, 0:wide].astype(np.float32); near = cols if side < 0 else wide - 1 - cols  # from the root to the nose
    top = 6 + wobble(wide, 41 + side, 1.7)[None] + 0.0011 * np.clip(near - 120, 0, None) ** 2 + 9 * (1 - soft((near - 20) / 70)); under = 80 - 23 * np.clip((near - 62) / 118, 0, 1) ** 1.6 + wobble(wide, 51 + side, 2.2)[None]; nose = wide - 8 + wobble(high, 31 + side, 1.6)[:, None]
    round_ = np.clip(near - (wide - 26), 0, None) ** 2 / 38; cover = np.clip(rows - top - round_ * 0.5 + 0.5, 0, 1) * np.clip(under - round_ - rows + 0.5, 0, 1) * np.clip(nose - near + 0.5, 0, 1)
    root = soft((near - 8 - 0.5 * np.clip(rows - 20, 0, None)) / 96) if side < 0 else soft((near - 2) / 44); cover = cover * root
    face = np.clip((rows - top - 9 - wobble(wide, 61 + side, 0.8)[None]) / 1.5, 0, 1)  # the top is seen a little from above
    part[..., 0] = part[..., 0] + (1 - face) * (0.10 * root + 0.25 * (part[..., 0].mean() - part[..., 0])) - face * 0.13 * soft((rows - 24) / np.clip(under - 24, 12, None))
    shade = (side < 0) * 0.42 * np.clip(1 - np.abs(rows - under - 2) / 15, 0, 1) * soft((near - 30) / 40) * soft((132 - near) / 30) * (rows > under - 4)  # on the cliff only: the gap begins at 136
    whole = cover + shade * (1 - cover); dark = beside(land, side) * np.float32([0.5, 1, 1]); return (part * cover[..., None] + dark * (shade * (1 - cover))[..., None]) / np.maximum(whole, 1e-4)[..., None], whole


def picture(lab, cover): return Image.fromarray((np.clip(np.dstack([to_rgb(lab), cover]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    land = sys.argv[1]; out = ART / 'builder' / f'land-{land}.webp'
    if sys.argv[2:]:
        whole = cut_out(sys.argv[2], MEND.get(land, 0)); whole[0][..., 1:] *= CALM.get(land, ELSE); sheet, x = Image.new('RGBA', (WIDE, HIGH)), 0; sheet.paste(picture(*near_shore(land)), (0, 0))
        for piece in (rock(*whole, BANDS.get(land)), stone(*whole)): cut = picture(*piece); sheet.paste(cut, (x, DOWN)); print(cut.size, 'at', (x, DOWN)); x += cut.size[0] + 20
    else: sheet = Image.open(out).convert('RGBA')
    face = np.asarray(sheet).astype(np.float32) / 255
    for side, x in zip((-1, 1), LEDGES): sheet.paste(picture(*ledge(face, land, side)), (x, DOWN + 110))
    sheet.save(out, quality=78, alpha_quality=80, method=6); print(out.name, sheet.size, out.stat().st_size)
