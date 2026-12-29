"""The two ends of a painted land joined so that it goes round (for build-builder-lands.py): the sky has one colour at both, and in the strip they share the clouds of the right end lie before the
mountains of the left one, along an edge of their own; under them the land of the right end goes behind that of the left one. Faded into each other, half a mountain would end in the blue.
"""
import cv2
import numpy as np

SKY, BEGIN = 300, 215          # rows: so far down there is plain sky at both ends; from here on something may stand before it
LOBES = (58, 34, 92, 26, 64, 40, 80, 30)  # rows of one bulge of a cloud after the other
# cloud: rows in which clouds of the right end lie in front; edge: [row, column] under them, where its land goes behind the left one's, rough: px how much that wavers; till: from this row on both
# fade into each other; carve: a line [column, row] from a summit down, left of which the mountain has come to its end; above: a cloud of the left end begins in the sky here;
# rock: [first row, last row, column], a cliff of the left end stands there before the right end's
JOINS = {
    'desert': dict(cloud=(235, 560), edge=[(560, 66), (568, 40), (584, 20), (604, 12), (622, 24)], rough=1.6, till=622),
    'fire': dict(cloud=(285, 540), carve=((52, 254), (0, 345)), till=520),
    'forest': dict(cloud=(225, 466), edge=[(466, 40), (474, 46), (492, 64), (530, 84), (560, 100), (600, 110)], rough=2.4, till=596),
    'ice': dict(cloud=(235, 520), till=500, rock=(893, 1112, 40)),
    'mountain': dict(cloud=(235, 466), edge=[(466, 88), (480, 68), (494, 50), (500, 47), (540, 36), (541, 41), (566, 29), (567, 34), (600, 18)], rough=0.7, till=596),
    'sky': dict(cloud=(228, 474), edge=[(474, 84), (490, 66), (530, 20), (550, 8)], rough=0.8, till=535),
    'water': dict(cloud=(236, 404), edge=[(404, 88), (440, 64), (480, 38), (525, 10)], rough=2.2, till=510, above=True),
}


def step(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def wavers(shape, soft, seed): a = cv2.GaussianBlur(np.random.default_rng(seed).normal(size=shape).astype(np.float32), (0, 0), soft); return a / a.std()


def plain_sky(a):
    """The colour of the sky without its clouds, as a gentle surface. -> at(columns, rows)"""
    high, wide = a.shape[:2]; y, x = np.mgrid[0:SKY:6, 0:wide:6].astype(np.float32); seen = a[0:SKY:6, 0:wide:6].reshape(-1, 3); keep = np.ones(len(seen), bool)
    terms = lambda x, y: np.stack([np.ones_like(x), x / wide, (x / wide) ** 2, y / high, x * y / wide / high], -1); all_terms = terms(x, y).reshape(-1, 5)
    for _ in range(12):  # clouds are lighter, mountains darker
        fit = np.linalg.lstsq(all_terms[keep], seen[keep], rcond=None)[0].astype(np.float32); off = (seen - all_terms @ fit) @ np.float32([0.6, 0.3, 0.1]); keep = (off < 0.03) & (off > -0.1)
    return lambda columns, rows: terms(np.asarray(columns, np.float32), np.asarray(rows, np.float32)) @ fit


def evened(a):
    """The same blue at both ends: what they differ by is taken away little by little over the whole width; nothing of it is left where the land begins."""
    high, wide = a.shape[:2]; at = plain_sky(a); rows = np.arange(high, dtype=np.float32); upper = np.minimum(rows, SKY)
    apart = (at(np.zeros(high), upper) - at(np.full(high, wide), upper)) * (1 - step((rows - SKY) / 320))[:, None]
    return a + apart[:, None] * np.linspace(-0.5, 0.5, wide, dtype=np.float32)[None, :, None]


def stands_out(a, at, first):
    """How much every spot of a strip is no plain sky; under a cloud or a summit nothing is sky any more. first: the strip's first column in the painting."""
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; off = cv2.GaussianBlur((a - at(x + first, np.minimum(y, 330))) @ np.float32([0.5, 0.3, 0.2]), (0, 0), 1)
    out = step((np.abs(off) - 0.025) / 0.05); out[BEGIN:] = np.maximum.accumulate(out[BEGIN:], 0); return out


def bulges(rows, begin, lobe=0):
    """How far the edge of a cloud bulges out in every row, px: arcs of uneven size, one under the other."""
    out = np.zeros(len(rows), np.float32); y = begin
    while y < rows[-1]: long = LOBES[lobe % len(LOBES)]; t = (rows - y) / long; out = np.maximum(out, 0.36 * long * np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1))); y += long * 0.86; lobe += 1
    return out


def joined(a, land, lap):
    """a: the painting, 0..1. lap: px both ends share. -> it goes round, `lap` px narrower"""
    a = evened(a); how = JOINS[land]; high, wide = a.shape[:2]; at = plain_sky(a); left, right = a[:, :lap], a[:, -lap:]; y, x = np.mgrid[0:high, 0:lap].astype(np.float32); rows = y[:, 0]
    fade = step(x / (lap - 1)); rough = wavers((high, lap), 2.2, 1) + wavers((high, lap), 8, 2) * 1.8; top, foot = how['cloud']
    summit = stands_out(left, at, 0); own = summit + (1 - summit) * fade  # sky goes over into sky, a mountain stands
    if 'carve' in how: (x1, y1), (x0, y0) = how['carve']; line = y1 + (x1 - x) / (x1 - x0) * (y0 - y1) + rough; own *= 1 - step((line - y) / 2 + 0.5) * (x < x1 + 6) * (y > BEGIN)
    if how.get('above'):
        cloud = step((x - (np.interp(rows, [0, BEGIN + 30], [104, 62]) - 0.8 * bulges(rows, -20, 2))[:, None] + rough) / 12 + 0.5)
        own = np.where(y < BEGIN + 14, cloud, np.where(y < BEGIN + 30, np.maximum(cloud, summit * step((x - 30) / 20)), own))
    reach = (np.interp(rows, [top, top + 60, foot], [80, 76, 66]) + bulges(rows, top - 14))[:, None] + rough * np.interp(y, [top, foot], [0.8, 3])
    before = step((reach - x) / np.interp(y, [top, top + 80, top + 170, foot], [2.4, 7, 24, 44]) + 0.5) * step((lap - 2 - x) / 16)  # sharp above, further down it dissolves like mist
    share = np.where(y < BEGIN, own if how.get('above') else fade, (1 - before * stands_out(right, at, wide - lap)) * own)
    if 'edge' in how:
        at_row, column = np.float32(how['edge']).T; begun = step((y - at_row[0] + 2) / 6)
        share = np.where(y < at_row[0], share, step((x - np.interp(y, at_row, column) - rough * how['rough']) / 2.5 + 0.5) * begun + share * (1 - begun))
    low = step((y - how['till']) / 30); share = share * (1 - low) + fade * low
    if 'rock' in how:
        first, last, column = how['rock']; there = step((y - first) / 8 + 0.5) * step((last - y) / 8 + 0.5); share = share * (1 - there) + step((x - column - rough * 1.6 - 7 * np.sin(y / 31) - (y - first) * 0.05) / 2.5 + 0.5) * there
    share = share[..., None]
    out = a[:, :-lap].copy(); out[:, :lap] = left * share + right * (1 - share); return out
