"""Carries the wide painting of a meeting place on to both sides, so that no window sees past it: a strip from the other side of the same painting,
turned around and seen from nearer, is joined on along the line where it shows least. So a street leads to the middle and the light comes from there on
both sides, and nobody sees the same house twice. Both layers, their shapes and their depths are cut along that same line.

  python scripts/carry_by_seam.py <folder> <place ...>     writes <place>-wide* there, 2944 px wide instead of 2048
The paintings themselves are taken from the commit BEFORE.
"""
import base64, hashlib, io, json, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART

BEFORE = 'a17ba43f2'
CELL = 16  # px of the painting to one cell of its depths
SIDE, OVER = 448, 256  # px it goes on to each side; px in which the joining line may run
APART = 700  # px: a strip comes from at least so far away, or one would see a thing beside its own mirror image
NEARER = 1.35  # so many times as large as in the painting is what stands in a strip
SHORE = {'water': (0.515, 0.5395)}  # share of the height where the water begins, for the left and the right strip: it stays where it is, everywhere else the horizon does
BESIDE, FADES = 14, 380  # px beside the joining line where its tone is taken; px over which the strip goes back to its own
PLAIN = ('desert',)  # wide plain grounds, where a step in tone would show; where much is drawn it would leave stains
BEHIND = {'water': (1616, 2048, 304)}  # what stands near was cut off by the old edge of the painting: these columns of it, px, stand behind it, from this column of the wide one on
QUALITY = 80


def kept(name):
    """A file as it was before, or None."""
    found = subprocess.run(['git', 'show', f'{BEFORE}:public/art/deep/{name}'], cwd=ART, capture_output=True)
    return found.stdout if found.returncode == 0 else None


def picture(name):
    data = kept(name)
    return None if data is None else np.asarray(Image.open(io.BytesIO(data)).convert('RGBA')).astype(np.float32)


def turned(data, still, near=None):
    """The painting turned around and seen from nearer: NEARER times as large around the row that stays (still: share of its height). near: data are distances at the corners of cells, 0: none there; this is how near the ground is in that row."""
    knots = near is not None; s = NEARER; h, w = data.shape[:2]; last, off, row = (w - 1, 0, still * (h - 1)) if knots else (w, 0.5, still * h - 0.5)
    move = np.float32([[-s, 0, s * last - off * (1 + s)], [0, s, row * (1 - s)]]); size = round(last * s) + (1 if knots else 0), h
    warp = lambda one, how: cv2.warpAffine(one, move, size, flags=how, borderMode=cv2.BORDER_REPLICATE)
    if not knots: return warp(data, cv2.INTER_CUBIC).clip(0, 255)
    there = (data > 0).astype(np.float32); share = warp(there, cv2.INTER_LINEAR)
    return np.where(share > 0.5, warp(data.astype(np.float32), cv2.INTER_LINEAR) / np.maximum(share, 1e-3) * s - (s - 1) * near, 0).round().clip(0, 255).astype(np.uint8)  # what is seen larger is as much nearer, so that the ground goes on


def seam(cost):
    """The cheapest way from top to bottom through a cost. -> its column in every row, what it costs"""
    total = cost.copy()
    for y in range(1, len(total)):
        before = np.pad(total[y - 1], 1, constant_values=np.inf)
        total[y] += np.minimum.reduce([before[:-2], before[1:-1], before[2:]])
    way = [int(np.argmin(total[-1]))]
    for y in range(len(total) - 2, -1, -1):
        x = way[-1]; low = max(0, x - 1); way.append(low + int(np.argmin(total[y, low:x + 2])))
    return np.array(way[::-1]), float(total[-1].min())


def looks(layers, depths):
    """What decides where a joining line shows: the colours of both layers, what stands near, and how near it is; a quarter of the size."""
    h, w = layers[0].shape[:2]; small = lambda a: cv2.resize(a, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    seen = layers[0][..., :3]
    for layer in layers[1:]: a = layer[..., 3:] / 255; seen = seen * (1 - a) + layer[..., :3] * a
    parts = [small(seen)] + [small(np.repeat(layer[..., 3:], 3, 2)) * 1.2 for layer in layers[1:]]
    parts += [cv2.resize(depth.astype(np.float32), (w // 4, h // 4))[..., None] * 2.5 for depth in depths]
    line = np.abs(cv2.Laplacian(cv2.cvtColor(small(seen) / 255, cv2.COLOR_RGB2GRAY), cv2.CV_32F))  # better through a plain place than through a drawn line
    return np.dstack(parts), line


def best(whole, line, other, drawn, left):
    """other, drawn: looks of the turned painting. -> where the strip begins in it, px, and the column of the joining line in every row (quarter size, in the part both share)"""
    w, side, over = whole.shape[1], SIDE // 4, OVER // 4; found = None
    for start in range(0, other.shape[1] - side - over + 1, CELL // 4):
        ours, theirs = (slice(0, over), slice(start + side, start + side + over)) if left else (slice(w - over, w), slice(start, start + over))
        if abs(ours.start + ours.stop - 2 * w + (theirs.start + theirs.stop) / NEARER) * 2 < APART: continue
        cost = np.abs(whole[:, ours] - other[:, theirs]).sum(2) / 255 + 0.6 * (line[:, ours] + drawn[:, theirs])
        way, price = seam(cost + 0.02)
        if found is None or price < found[2]: found = start * 4, way, price
    return found


def toned(strip, ours, at, left, side):
    """The strip with the tone that the painting has at the joining line; away from it, it goes over into its own."""
    h, wide = strip.shape[:2]; x = np.arange(wide)[None]; line = (side + at if left else at)[:, None]; here = np.exp(-((x - line) / BESIDE) ** 2)[..., None]
    if left: here[:, :side] = 0  # there is only the strip
    else: here[:, wide - side:] = 0
    solid = here * np.minimum(ours[..., 3:], strip[..., 3:]) / 255
    step = ((ours - strip)[..., :3] * solid).sum(1), solid.sum(1); step = [cv2.GaussianBlur(one.astype(np.float32).reshape(h, -1), (1, 61), 14) for one in step]
    step = step[0] / np.maximum(step[1].reshape(h, 1), 1); away = np.clip(1 - np.abs(x - line) / FADES, 0, 1)[..., None]; away = away * away * (3 - 2 * away)
    out = strip.copy(); out[..., :3] = (out[..., :3] + step[:, None] * away * strip[..., 3:] / 255).clip(0, 255); return out


def joined(data, other, plans, scale=1, hard=False, tone=False):
    """data: high x wide (x parts) of the painting; other: the same turned, for the left and the right; scale: its px to one of the painting; tone: it is a painting, whose tones have to fit."""
    side, over, h, w = round(SIDE * scale), round(OVER * scale), *data.shape[:2]; odd = w % 2 if hard else 0
    out = np.concatenate([data[:, :1].repeat(side, 1), data, data[:, -1:].repeat(side, 1)], 1); flat = data.ndim == 2
    for left, turn, (start, way, _) in zip((True, False), other, plans):
        start = round(start * scale); wide = side + over + odd; strip = turn[:, start:start + wide]
        at = np.interp(np.linspace(0, 1, h), np.linspace(0, 1, len(way)), cv2.GaussianBlur(way.astype(np.float32)[:, None], (1, 5), 0)[:, 0]) * 4 * scale
        x = np.arange(wide)[None]; soft = 1e-3 if hard else 2.5 * scale
        mask = np.clip((side + at[:, None] - x) / soft + 0.5, 0, 1) if left else np.clip((x - at[:, None]) / soft + 0.5, 0, 1)
        if not flat: mask = mask[..., None]
        x0 = 0 if left else side + w - over - odd; part = out[:, x0:x0 + wide]
        if tone: strip = toned(strip, part, at, left, side)
        out[:, x0:x0 + wide] = np.where(mask > 0.5, strip, part) if hard else part * (1 - mask) + strip * mask
    return out


def closed(out, data, place, scale=1):
    """The near layer with a piece of itself behind what the old edge had cut off."""
    if place not in BEHIND: return out
    start, end, to = (round(one * scale) for one in BEHIND[place]); piece, there = data[:, start:end], out[:, to:to + end - start]
    out[:, to:to + end - start] = np.where(there > 0, there, piece) if out.ndim == 2 else there + piece * (1 - there[..., 3:] / 255); return out


def carry(place, folder):
    names = ['behind'] + (['near'] if kept(f'{place}-wide-near.webp') else [])
    numbers = json.loads(kept(f'{place}-wide.json')); columns, rows = numbers['columns'], numbers['rows']
    depths = [np.frombuffer(base64.b64decode(numbers[name]), np.uint8).reshape(rows + 1, columns + 1) for name in names]
    horizon = numbers['horizon']; stills = SHORE.get(place, (horizon, horizon)); far = [[turned(depth, still, 255 * numbers['slope'] * (still - horizon)) for still in stills] for depth in depths]
    layers = [picture(f'{place}-wide-{name}.webp') for name in names]; whole, line = looks(layers, depths)
    plans = [best(whole, line, *looks([turned(layer, still) for layer in layers], [depth[side] for depth in far]), side == 0) for side, still in enumerate(stills)]; print(place, [(start, round(price)) for start, _, price in plans])
    for name, layer in zip(names, layers):
        for kind, data in ((name, layer), (f'{name}-shape', picture(f'{place}-wide-{name}-shape.webp'))):
            if data is None: continue
            solid = data[..., 3:] / 255; data = np.dstack([data[..., :3] * solid, data[..., 3:]]); back = [turned(data, still) for still in stills]
            for one in back if kind != name else (): one[..., 0] = one[..., 3] - one[..., 0]  # a shape says in red how far a spot faces to the side: now to the other one
            out = joined(data, back, plans, data.shape[1] / layers[0].shape[1], tone=kind == name and place in PLAIN)
            if name == 'near': out = closed(out, data, place, data.shape[1] / layers[0].shape[1])
            out[..., :3] /= np.maximum(out[..., 3:] / 255, 1e-3); file = Image.fromarray(out.clip(0, 255).round().astype(np.uint8)); clear = out[..., 3].min() < 250
            (file if clear else file.convert('RGB')).save(folder / f'{place}-wide-{kind}.webp', quality=QUALITY, method=6)
    for name, depth, back in zip(names, depths, far):
        out = joined(depth, back, plans, 1 / CELL, hard=True); numbers[name] = base64.b64encode((closed(out, depth, place, 1 / CELL) if name == 'near' else out).tobytes()).decode()
    numbers['columns'] = columns + 2 * SIDE // CELL; (folder / f'{place}-wide.json').write_text(json.dumps(numbers))
    return [f'{place}-wide-{name}' for name in names]


if __name__ == '__main__':
    folder, places = Path(sys.argv[1]), sys.argv[2:]
    with ProcessPoolExecutor(3) as pool: made = [name for names in pool.map(carry, places, [folder] * len(places)) for name in names]
    if folder.resolve() == (ART / 'deep').resolve():
        notes = Path(__file__).resolve().parent / 'one-tone.json'; known = json.loads(notes.read_text())
        known.update({f'deep/{name}': hashlib.sha1((folder / f'{name}.webp').read_bytes()).hexdigest() for name in made}); notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
