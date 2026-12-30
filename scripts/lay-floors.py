"""What joins the main cavern to the cavern behind each of its openings, so that the view in there does not hang behind a hole cut with scissors:
the thickness of the rock along the rim, in its own colour and shade, and the ground of the ledge that runs on into the cavern until it is the ground there.

    python scripts/lay-floors.py [<opening> ...]   -> public/art/deep/things/way-in-<opening>.webp, src/data/hollowFloors.js

Nothing is painted by a model: tones come out of the rock before the opening (public/art/deep/home*.webp, with what spill-sills.py lays on it) and out of the view
(public/art/base/view-<world>.webp) and are laid on with strokes. Run it again when one of the two is painted anew. Needs numpy, opencv, scipy, Pillow."""
import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from hollow_picture import ART, HOLLOW, ROOT, whole
from strokes import stroked

SIDE = 2400       # px of the painting
FINE = 2          # times as large while it is worked on
PAD, UNDER = 12, 34  # px round an opening; and of the ledge below it, where its tones are taken from
HIDDEN = 7        # px that it reaches under the rock
THIN = 17         # px: what is slimmer hangs or grows before an opening
ROOM, SUNK = .2, .2  # as in vistaBehind(), src/base/hollow/relief.js
SHADE = .07       # so dark is, near the sill, what src/base/hollow/shade.js lays over a view
# view: what is seen in there; floor: how far in the ledge's ground goes, shares of the opening's height, by the share of its width from the left: low where something stands, farther where a way leads in;
# without it one looks out into the open; stone: so many cracks run through it
PLAN = {
    'pantry': dict(view='pantry', floor=[(0, .16)], stone=2), 'nook': dict(view='nook', floor=[(0, .11)], stone=1),
    'nest': dict(view='nests', floor=[(0, .09), (.5, .1), (.68, .36), (1, .34)], stone=2), 'nest2': dict(view='nests', floor=[(0, .1), (.5, .1), (.72, .3), (1, .2)], stone=1), 'nest3': dict(view='nests', floor=[(0, .1), (.25, .1), (.42, .42), (.6, .42), (.75, .1)], stone=0),
    'nest4': dict(view='nests', floor=[(0, .1), (.25, .1), (.42, .4), (.6, .4), (.75, .1)], stone=1), 'nest5': dict(view='nests', floor=[(0, .1), (.25, .1), (.42, .4), (.6, .4), (.75, .1)], stone=1),
    'play': dict(view='play', floor=[(0, .2), (.4, .34), (.65, .34), (1, .2)], stone=1), 'gate': dict(view='garden', floor=[(0, .2)], stone=0), 'station': dict(),
    'cave-fire': dict(view='cave-fire', floor=[(0, .12), (.3, .3), (.7, .3), (1, .12)], stone=1), 'cave-desert': dict(view='cave-desert', floor=[(0, .2), (.3, .3), (.5, .12), (1, .12)], stone=0),
    'cave-water': dict(view='cave-water', floor=[(0, .3), (.35, .3), (.5, .1), (1, .08)], stone=0), 'cave-forest': dict(view='cave-forest', floor=[(0, .06), (.45, .06), (.6, .24), (.75, .2), (.9, .06)], stone=0),
    'cave-mountain': dict(view='cave-mountain', floor=[(0, .05), (.25, .08), (.35, .2), (.45, .2), (.6, .07), (1, .05)], stone=0), 'cave-ice': dict(view='cave-ice', floor=[(0, .12), (.2, .26), (.42, .26), (.55, .07), (1, .07)], stone=1),
    'sea': dict(), 'sky': dict(), 'world': dict(),
}
smooth = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
blur = lambda field, across, down=None: cv2.GaussianBlur(np.asarray(field, np.float32), (0, 0), sigmaX=across, sigmaY=down or across)


def spread(colour, known, across, down=None):
    """The colours of what is known, softly carried on over everything."""
    out, near = np.zeros_like(colour), np.zeros(known.shape, np.float32)
    for wide in (1, 3, 9):  # first the nearest, then what is farther off
        share = blur(known, across * wide, (down or across) * wide); found = blur(colour * known[..., None], across * wide, (down or across) * wide) / np.maximum(share, 1e-5)[..., None]
        take = np.clip(share * 40, 0, 1) * (1 - near); out += found * take[..., None]; near += take
    return out / np.maximum(near, 1e-4)[..., None]


def view_in(name, view, frame):
    """The view as it hangs behind the opening for the eye at rest (vistaBehind), cut to the frame: px of the painting."""
    doors = HOLLOW['doors']; left, top, right, bottom = doors[name]['box']; over = ROOM * (right - left); ends = [left - over, right + over]
    for other, door in doors.items():
        a = door['box']
        if other == name or a[1] > bottom or a[3] < top: continue
        if a[0] + a[2] > left + right: ends[1] = min(ends[1], max((right + a[0]) / 2, right - over))
        else: ends[0] = max(ends[0], min((left + a[2]) / 2, left + over))
    across, down, middle, foot = (right - left) * (1 + 2 * ROOM), (bottom - top) * (1 + 1.4 * ROOM), (left + right) / 2, bottom + (bottom - top) * SUNK * ROOM
    picture = Image.open(ART / f'base/view-{view}.webp').convert('RGB'); aspect, shape = picture.width / picture.height, across / down; part, tall = min(1, shape / aspect), min(1, aspect / shape)
    at = lambda u: np.clip(.5 + (u - middle) / across * part, 0, 1) * picture.width; to_px = lambda u, v: (round(u * SIDE), round(v * SIDE))
    (x0, y0), (x1, y1) = to_px(ends[0], foot - down), to_px(ends[1], foot); hung = picture.resize((x1 - x0, y1 - y0), Image.LANCZOS, box=(at(ends[0]), picture.height * (1 - tall), at(ends[1]), picture.height))
    a, b, c, d = frame; hung = np.asarray(hung).astype(np.float32); rows, columns = np.clip(np.arange(b, d) - y0, 0, hung.shape[0] - 1), np.clip(np.arange(a, c) - x0, 0, hung.shape[1] - 1); return hung[rows][:, columns]


def ledge():
    """The rock with its wings and with the ground that has run out over its sills. -> picture, px before the middle painting"""
    rock, before = whole(SIDE); spills = re.findall(r"'([\w-]+)': (\[[\d., ]+\])", (ROOT / 'src/data/hollowSpills.js').read_text(encoding='utf-8'))
    for name, box in spills:
        left, top, right, bottom = json.loads(box); one = Image.open(ART / f'deep/things/spill-{name}.webp').convert('RGBA').resize((round((right - left) * SIDE), round((bottom - top) * SIDE)), Image.LANCZOS)
        solid = rock.getchannel('A'); rock.paste(one, (before + round(left * SIDE), round(top * SIDE)), one); rock.putalpha(solid)
    return rock, before


def way_in(name, plan, rock, before, seed):
    """-> the piece, and the part of the painting it covers in shares"""
    rng = np.random.default_rng(seed); left, top, right, bottom = HOLLOW['doors'][name]['box']; frame = (round(left * SIDE) - PAD, round(top * SIDE) - PAD, round(right * SIDE) + PAD, round(bottom * SIDE) + PAD + UNDER)
    here = np.asarray(rock.crop((before + frame[0], frame[1], before + frame[2], frame[3]))).astype(np.float32); high, wide = here.shape[:2]; big = (wide * FINE, high * FINE)
    places, _ = ndi.label(here[..., 3] < 185); hole = places == np.bincount(places[places > 0]).argmax()
    others = [box for other, door in HOLLOW['doors'].items() if other != name for box in [door['box']]]; more = np.zeros_like(hole)  # further openings of the same cavern: they have a rim, too
    for number, (row, column) in enumerate(ndi.center_of_mass(places > 0, places, range(1, places.max() + 1)), 1):
        u, v = (frame[0] + column) / SIDE, (frame[1] + row) / SIDE; one = places == number
        if one.sum() > 160 and left < u < right and top < v < bottom and not any(a < u < c and b < v < d for a, b, c, d in others): more |= one
    more &= ~hole
    known = cv2.erode((here[..., 3] > 250).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
    # the sill, column by column, and how the opening goes on without it: what is near rock then is wall or arch, not ground
    columns = np.flatnonzero(hole.any(0)); first, last = columns[[0, -1]]; low = high - 1 - np.argmax(hole[::-1], 0); tall = hole.sum(0).max()
    sill = ndi.gaussian_filter1d(ndi.median_filter(np.interp(np.arange(wide), columns, low[columns].astype(float)), 11), 2); y, x = np.mgrid[:high, :wide]; up = sill[None] - y
    open_ = (hole | more | ((up < 3) & (x > first + 2) & (x < last - 2))).astype(np.uint8); open_ = cv2.morphologyEx(cv2.copyMakeBorder(open_, 20, 20, 20, 20, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (THIN, THIN)))[20:-20, 20:-20]  # vines and grass are no rock
    wall = cv2.resize(cv2.distanceTransform(open_, cv2.DIST_L2, 5), big, interpolation=cv2.INTER_LINEAR)
    fine = lambda field: cv2.resize(np.asarray(field, np.float32), big, interpolation=cv2.INTER_LINEAR)
    rim = fine(spread(here[..., :3], known, 7)); up_, up = up, fine(up); share = np.clip((fine(x) - first) / max(1, last - first), 0, 1)
    waves = lambda across, down: (lambda n: n / n.std())(blur(rng.normal(0, 1, big[::-1]), across * FINE, down * FINE))
    colour, alpha = rim * .5, np.zeros(big[::-1], np.float32)
    if plan:
        lum = here[..., :3] @ np.float32((.3, .59, .11)); usual = blur(lum * known, 24) / np.maximum(blur(known, 24), 1e-3); below = known * ((y > sill[None] + 1) & (y < sill[None] + UNDER)) * (lum > usual * .62)  # no cracks, no holes
        near = spread(here[..., :3], below, 5, 5)[np.clip(np.round(sill).astype(int) + 4, 0, high - 1), np.arange(wide)]; near = ndi.gaussian_filter1d(near, 5, axis=0)
        wander = lambda length: (lambda n: n / n.std())(ndi.gaussian_filter1d(rng.normal(0, 1, wide + 40), length)[20:-20])
        goes = np.interp((np.arange(wide) - first) / (last - first), *zip(*plan['floor'])); goes = ndi.gaussian_filter1d(goes, 7) * tall * (1 + .1 * wander(9)); far = up / fine(np.broadcast_to(goes[None], (high, wide)))  # 0 at the sill, 1 where it ends
        band = slice(max(0, int((sill.min() - goes.max() * 1.6) * FINE)), high * FINE); f = far[band]; cut = lambda field: field[band]; shape = f.shape
        near = fine(np.broadcast_to(near[None], (high, wide, 3)).copy())[band]; there = fine(blur(view_in(name, plan['view'], frame), 11, 5))[band]
        tone = near + (there - near) * smooth(f * 1.02 - .04)[..., None]
        # the shadow that is painted into the opening lies over this ground: at the sill it is laid on so much brighter that the ledge goes on without a step
        inside = (hole & (up_ > 1)).astype(np.float32); veil = fine(blur(here[..., 3] / 255 * inside, 7) / np.maximum(blur(inside, 7), 1e-3))[band]; veil = np.clip(veil + SHADE, 0, .62) * (1 - smooth(f * .9))
        own = blur(cv2.dilate(((here[..., 3] > 60) & (lum > .5 * (near[0][::FINE] @ np.float32((.3, .59, .11)))) & (up_ < 9)).astype(np.float32), np.ones((2, 1), np.uint8)), .7); veil *= 1 - np.clip(fine(own)[band] * 1.3, 0, 1)  # where the edge has the ledge's own colour there is no shadow
        tone = tone / (1 - veil)[..., None]; tone = tone * (1 + .035 * cut(waves(22, 3)) + .02 * cut(waves(8, 1.6)))[..., None]
        for _ in range(plan['stone']):  # a crack between two slabs, on into the cavern
            middle = (first + (last - first) * rng.uniform(.25, .8)); t = np.linspace(0, 1, 9); foot, back = np.interp(middle, np.arange(wide), sill) + 8, np.interp(middle, np.arange(wide), goes)
            line = np.stack([middle + (wide / 2 - middle) * .3 * t + np.cumsum(rng.normal(0, .8, 9)), foot - (back * .8 + 8) * t], -1) * FINE - (0, band.start)
            crack = np.zeros(shape, np.uint8); cv2.polylines(crack, [np.round(line * 8).astype(np.int32)], False, 255, FINE, cv2.LINE_AA, 3); much = blur(crack, .5 * FINE) / 255 * np.clip(1.1 - f, 0, 1); tone = tone * (1 - .5 * much)[..., None]
        laid = stroked(np.clip(tone, 0, 255), (f < 1.7).astype(np.float32), .05 * cut(waves(30, 8)), tuple(w * FINE for w in (11, 6, 3)), seed, .025, 5, .4, 3.2)
        ends = np.clip((1. - f + .16 * cut(waves(9, 1.8)) + .1 * cut(waves(3, .8))) / .3, 0, 1); glaze = .34 * (1 - smooth((f - .3) / 1.1))
        colour[band], alpha[band] = laid, np.maximum(ends, glaze) * (cut(up) > -HIDDEN)
    # the rock is thick: along the rim one sees it go on inwards for a little, then its shade
    thick = 3.2 + 1.3 * waves(9, 9); inner = np.clip((thick - wall) / 1.4 + .5, 0, 1); shade = .62 * np.exp(-np.clip(wall - thick, 0, None) / 6) + .26 * np.exp(-wall / 22); above = np.where(fine(cv2.dilate(more.astype(np.uint8), np.ones((9, 9), np.uint8))) > .3, 1, np.clip(up / 12, 0, 1) if plan else np.clip(.35 + up / 14, 0, 1))
    def over(tint, much):
        nonlocal colour, alpha
        new = much + alpha * (1 - much); colour = np.where(new[..., None] > 1e-4, (tint * much[..., None] + colour * (alpha * (1 - much))[..., None]) / np.maximum(new, 1e-4)[..., None], colour); alpha = new
    over(rim * .3 + np.float32((6, 6, 10)), shade * above); over(rim * (.62 - .2 * np.clip(wall / thick, 0, 1))[..., None], inner * np.maximum(above, 0 if plan else .8))
    reach = cv2.distanceTransform(1 - fine(hole | more).round().astype(np.uint8), cv2.DIST_L2, 5); alpha = alpha * np.clip((HIDDEN * FINE - reach) / 3, 0, 1)
    small = lambda field: cv2.resize(np.asarray(field, np.float32), (wide, high), interpolation=cv2.INTER_AREA); cover = small(alpha); done = small(colour * alpha[..., None]) / np.maximum(cover, 1e-3)[..., None]
    rows = np.flatnonzero((cover > .01).any(1)); a, b = rows[0], rows[-1] + 1
    return np.dstack([np.clip(done, 0, 255), np.clip(cover, 0, 1) * 255]).round().astype(np.uint8)[a:b], [frame[0] / SIDE, (frame[1] + a) / SIDE, frame[2] / SIDE, (frame[1] + b) / SIDE]


def made(name):
    piece, box = way_in(name, PLAN[name], *ledge(), list(PLAN).index(name) + 3); path = ART / f'deep/things/way-in-{name}.webp'
    Image.fromarray(piece).save(path, quality=80, method=6, alpha_quality=80); print(name, *piece.shape[1::-1], path.stat().st_size // 1024, 'KB', flush=True)
    return name, '[' + ', '.join(f'{share:.5f}' for share in box) + ']'


def main():
    data = ROOT / 'src/data/hollowFloors.js'; boxes = dict(re.findall(r"'([\w-]+)': (\[[\d., -]+\])", data.read_text(encoding='utf-8'))) if data.exists() else {}
    with ProcessPoolExecutor(6) as at_once: boxes |= dict(at_once.map(made, sys.argv[1:] or list(PLAN)))
    lines = ''.join(f"    '{name}': {boxes[name]},\n" for name in PLAN if name in boxes)
    data.write_text('// Made by scripts/lay-floors.py: what joins an opening of the main cavern to the cavern behind it, the thickness of the rock and the ground that goes on in there\n'
                    f'// (public/art/deep/things/way-in-<id>.webp): the part of the painting it covers, left, top, right, bottom, in shares.\nexport const FLOORS = {{\n{lines}}};\n', encoding='utf-8', newline='\n')


if __name__ == '__main__': main()
