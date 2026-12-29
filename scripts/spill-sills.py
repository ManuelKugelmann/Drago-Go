"""Lets the ground of a cavern run out over the sill of its opening in the main cavern, where the painting has bare rock and the picture behind it would end at a straight line.

    python scripts/spill-sills.py [<folder for look.png>]   -> public/art/deep/things/spill-<id>.webp, src/data/hollowSpills.js

Nothing is painted anew: the ground comes out of the cavern's own painting (public/art/deep/<id>-wide-behind.webp) and takes the light of the ledge it lies on (public/art/deep/home.webp).
Run it again when one of the two is painted anew. Needs numpy, opencv, scipy, Pillow."""
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from hollow_picture import ART, HOLLOW as hollow, ROOT

FINE = 3                        # times as large while it is worked on
ABOVE = 5                       # px of the painting it reaches over the edge of the opening
INK = np.array([34., 31., 38.]) # the lines of the painting
# ground: a piece of floor() without anything on it, px: left, top, right, bottom; deep: how far it runs out, px of the painting; middle: where most of it does, share of the sill;
# light: its colour against its view, so that no edge is seen where it goes on from it; crumbs: how many lie before it; embers: how many of them still glow; across: the part of the sill without plants before it
SPILLS = {
    'cave-desert': dict(ground=(402, 440, 580, 504), deep=140, middle=.42, light=(.745, .675, .62), crumbs=22, embers=0, seed=5, across=(0, 1)),
    'cave-fire': dict(ground=(440, 392, 524, 486), deep=124, middle=.5, light=(.74, .68, .665), crumbs=30, embers=9, seed=11, across=(0, 1)),
    'cave-water': dict(ground=(392, 420, 560, 505), deep=84, middle=.45, light=(.73, .68, .625), crumbs=16, embers=0, seed=4, across=(.03, .8)),
}


def floor(name):
    """What lies before the painter in that cavern: the lower part of its painting."""
    whole = Image.open(ART / f'deep/{name}-wide-behind.webp').convert('RGBA'); whole.alpha_composite(Image.open(ART / f'deep/{name}-wide-near.webp').convert('RGBA')); wide, high = whole.size
    return whole.convert('RGB').crop((round(.04 * wide), round(.22 * high), round(.96 * wide), round(.96 * high))).resize((960, 506), Image.LANCZOS)


def waves(rng, n, length, parts):
    """A line that goes up and down by itself, -1 .. 1; length: px of one wave."""
    x = np.arange(n); line = sum(np.sin(x / length * 2 * np.pi * f + rng.uniform(0, 6.28)) * a for f, a in parts)
    return line / sum(a for _, a in parts)


def sill(home, box, across):
    """The lower edge of an opening, column by column. -> first column, [row]"""
    high, wide = home.shape[:2]; left, top, right, bottom = box
    c0, c1, r0, r1 = int(left * wide), int(right * wide), int((top + bottom) / 2 * high), int((bottom + .012) * high)
    places, _ = ndi.label(home[r0:r1, c0:c1, 3] < 128); open_ = places == np.bincount(places[places > 0]).argmax(); rows = np.where(open_.any(0), r1 - r0 - 1 - np.argmax(open_[::-1], 0), -1).astype(float)
    known = rows > (r1 - r0) * .35; first, last = np.flatnonzero(known)[[0, -1]]
    first, last = first + int(across[0] * (last - first)), first + int(across[1] * (last - first))
    rows = np.interp(np.arange(first, last + 1), np.flatnonzero(known), rows[known]); return c0 + first, r0 + ndi.median_filter(rows, 9) + 1


def spill(home, name, plan):
    """-> the piece, and the px of the painting it covers"""
    rng = np.random.default_rng(plan['seed']); start, edge = sill(home, hollow['doors'][name]['box'], plan['across']); n = len(edge)
    pad, top = 14, int(edge.min()) - ABOVE - 2; bottom = int(edge.max() + plan['deep'] + 26); left, right = start - pad, start + n + pad
    F = FINE; high, wide = (bottom - top) * F, (right - left) * F
    x = np.arange(wide); share = np.clip((x / F - pad) / n, 0, 1); line = (np.interp(x / F - pad, np.arange(n), edge) - top) * F
    # it runs out in flat tongues, most of it where the way comes out
    hill = np.exp(-(((share - plan['middle']) / .3) ** 2)); ends = np.clip(np.minimum(share, 1 - share) / .16, 0, 1) ** .7
    deep = plan['deep'] * F * ends * (.22 + .78 * hill) * (.76 + .24 * waves(rng, wide, 170 * F, [(1, 1), (2.2, .45)])) + 1.3 * F * ends * waves(rng, wide, 46 * F, [(1, 1), (2.7, .4)])
    y = np.arange(high)[:, None]; past = y - line[None]; up = past + ABOVE * F; reach = np.maximum(deep, 1)[None]
    # it thins out into streaks and grains, as what a wind has carried there: along the sill, so the field of streaks leans as that does
    lean = lambda field: ndi.map_coordinates(field, [np.clip(past + 40 * F, 0, high + 80 * F - 1), np.broadcast_to(x[None], past.shape)], order=1)
    def streaks(wave, flat):
        rough = ndi.gaussian_filter(rng.normal(0, 1, ((high + 80 * F) // F, wide // F)), (wave * flat, wave)); rough /= rough.std(); return lean(cv2.resize(rough.astype(np.float32), (wide, high + 80 * F)))
    field = .62 * streaks(26, .16) + .3 * streaks(8, .22) + .2 * streaks(2.2, .4)
    cover = 1 - np.clip(past, 0, None) / reach; body = np.clip((cover * 3.1 - 1.25 + field * .62) / .3 + .5, 0, 1) * (deep[None] > 2 * F) * (cover > 0) * np.clip(cover * 9, 0, 1)
    body = np.maximum(body, (past < 7 * F) * ends[None]) * np.clip(up / (ABOVE * F), 0, 1)
    # the ground, drawn out sideways as ground is that one sees from low down
    a, b, c, d = plan['ground']; view = np.asarray(floor(name)).astype(np.float32)[b:d, a:c]
    ground = cv2.resize(view, (wide, high), interpolation=cv2.INTER_CUBIC); soft = cv2.GaussianBlur(ground, (0, 0), 5 * F); ground = soft + (ground - soft) * 1.5
    grain = ndi.zoom(rng.normal(0, 1, (high // (2 * F) + 2, wide // (4 * F) + 2)), (2 * F, 4 * F), order=1)[:high, :wide]; ground = ground + grain[..., None] * 3.2
    # the light of the ledge
    ledge = home[top:bottom, left:right].astype(np.float32); solid = (ledge[..., 3] > 200).astype(np.float32); lum = ledge[..., :3] @ np.array([.3, .59, .11], np.float32)
    light = cv2.GaussianBlur(lum * solid, (0, 0), 14) / np.maximum(cv2.GaussianBlur(solid, (0, 0), 14), .02); near = np.median(light[solid > 0]); light = cv2.resize(np.clip(light / near, .7, 1.5) ** .7, (wide, high))
    colour = ground * np.array(plan['light']) * light[..., None]
    edge_ = np.clip((cv2.GaussianBlur(body.astype(np.float32), (0, 0), 2.4 * F) - np.roll(cv2.GaussianBlur(body.astype(np.float32), (0, 0), 2.4 * F), -3 * F, 0)) * 3, 0, 1); colour = colour * (1 - .3 * edge_[..., None])
    alpha = body.copy()
    def over(shape, tint, much=1.):
        nonlocal colour, alpha
        s = np.clip(shape, 0, 1) * much; new = s + alpha * (1 - s)
        colour = np.where(new[..., None] > 1e-4, (np.asarray(tint) * s[..., None] + colour * (alpha * (1 - s))[..., None]) / np.maximum(new, 1e-4)[..., None], colour); alpha = new
    # the little shadow it throws on the rock
    fall = np.roll(cv2.GaussianBlur(body.astype(np.float32), (0, 0), 1.6 * F), 2 * F, 0) * .3 * ends[None]; new = body + fall * (1 - body)
    colour = np.where(new[..., None] > 1e-4, (colour * body[..., None] + INK * (fall * (1 - body))[..., None]) / np.maximum(new, 1e-4)[..., None], colour); alpha = new
    yy, xx = np.mgrid[:high, :wide]
    def crumb(cx, cy, r, tint, glow=False):
        q = np.hypot((xx - cx) / r, (yy - cy) / (r * .62))
        if glow: over(np.exp(-(q / 2.6) ** 2), (255, 122, 38), .5)
        over(np.exp(-np.clip(np.hypot((xx - cx - r * .4) / (r * 1.3), (yy - cy - r * .5) / (r * .5)), 0, 9) ** 2), INK, .3)
        over((1.02 - q) * r / 1.2 + .5, INK, .85); over((.74 - q) * r / 1.2 + .5, tint); over((.36 - np.hypot((xx - cx + r * .2) / r, (yy - cy + r * .2) / (r * .62))) * r + .5, np.clip(np.asarray(tint) * 1.3 + 12, 0, 255), .8)
    mean = np.median(ground.reshape(-1, 3), 0) * np.array(plan['light'])
    for i in range(plan['crumbs']):
        at = np.clip(rng.normal(plan['middle'], .24), .06, .94); column = int((pad + at * n) * F); far = rng.uniform(-.55, .3) * deep[column] / F
        cy = line[column] + deep[column] * .8 + far * F; r = rng.uniform(1.3, 3.6) * F * (1.15 if rng.random() < .15 else .8); glow = i < plan['embers']
        if cy + r < high and deep[column] > 6 * F: crumb(column, cy, r, (255, 158, 60) if glow else mean * rng.uniform(.62, 1.0), glow)
    small = lambda one: cv2.resize(one.astype(np.float32), (wide // F, high // F), interpolation=cv2.INTER_AREA)
    a = small(alpha); rgb = small(colour * alpha[..., None]) / np.maximum(a, 1e-3)[..., None]
    return np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8), (left, top, right, bottom)


def main():
    home = np.asarray(Image.open(ART / 'deep/home.webp').convert('RGBA')); high, wide = home.shape[:2]; lines, looks = '', []
    for name, plan in SPILLS.items():
        piece, (left, top, right, bottom) = spill(home, name, plan); Image.fromarray(piece).save(ART / f'deep/things/spill-{name}.webp', quality=84, method=6, alpha_quality=88)
        lines += f"    '{name}': [{left / wide:.5f}, {top / high:.5f}, {right / wide:.5f}, {bottom / high:.5f}],\n"
        back = Image.fromarray(home[top - 120:bottom + 60, left - 20:right + 20]); flat = Image.new('RGBA', back.size, (120, 96, 72, 255)); flat.alpha_composite(back); flat.alpha_composite(Image.fromarray(piece), (20, 120)); looks.append(flat)
    (ROOT / 'src/data/hollowSpills.js').write_text(
        '// Made by scripts/spill-sills.py: the ground of a cavern that has run out over the sill of its opening in the main cavern (public/art/deep/things/spill-<id>.webp),\n'
        f'// where the painting has bare rock there: the part of the painting it covers, left, top, right, bottom, in shares.\nexport const SPILLS = {{\n{lines}}};\n', encoding='utf-8')
    if len(sys.argv) > 1:
        look = Image.new('RGB', (max(one.width for one in looks), sum(one.height + 8 for one in looks))); y = 0
        for one in looks: look.paste(one.convert('RGB'), (0, y)); y += one.height + 8
        look.save(f'{sys.argv[1]}/look.png')


main()
