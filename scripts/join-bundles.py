"""What is counted at the market and read at the station: public/art/market/{planks-1,-2,-5,-10,-20,rope-1,rope-5,ticket,hand-hour,hand-minute,hand-hour-large,
hand-minute-large}.webp. By code, like
join-marketplace.py.

Usage: python scripts/join-bundles.py [part ...]     parts: planks ropes ticket hands
Planks and ropes have one scale, 1.5 times the one of the stalls. The boards are seen from their ends, lying a little to the right: five in a row, two rows are ten, and a
stick lies between the two tens of twenty. PLACES: where the game writes on the ticket; where the hands turn, for the dial of the clock at the station (radius 66) and, large, for clock-face (radius 300).
"""
import sys

import cv2
import numpy as np

from joinery import ART, FINE, OAK, PALE, noise, rope, wood
from smithy import AGED, INK, PLATE, TAR, TEAK, Bench, along, box, coil, disc, metal, outline

FACE, BACK, STICK = (38, 14), (74, -40), 7  # the end of a board, how it runs to the back, the stick between two tens
PLACES = {'ticket': {'size': (260, 130), 'writing': (74, 22, 222, 108)}, 'hand-hour': {'size': (24, 56), 'turns': (12, 44)}, 'hand-minute': {'size': (20, 76), 'turns': (10, 64)},
          'hand-hour-large': {'size': (64, 250), 'turns': (32, 196)}, 'hand-minute-large': {'size': (48, 340), 'turns': (24, 280)}}


def plank(p, x, y, seed):
    """One board: its end at x, y (upper left corner), its top and its right side."""
    rng, (wide, high), (dx, dy) = np.random.default_rng(seed), FACE, BACK
    x, y = x + rng.uniform(-1.2, 1.2), y + rng.uniform(-0.5, 0.5)
    here = p.part(x, y + dy, x + wide + dx, y + high)
    x, y = x - here.at[0], y - here.at[1]
    here.at = (0, 0)
    gx, gy = here.grid(); tone = np.array(OAK if seed % 3 else PALE, np.float32) * rng.uniform(0.94, 1.07)
    back = np.clip((gy - y) / dy, 0, 1); across = np.clip((gx - x - back * dx) / wide, 0, 1)
    grain = cv2.remap(wood, (back * 150 + rng.uniform(0, 38)).astype(np.float32), (across * 52 + rng.uniform(0, 120)).astype(np.float32), cv2.INTER_LINEAR)
    quad = lambda *points: outline(here, points) * FINE
    here.shape(quad((x + wide, y), (x + wide + dx, y + dy), (x + wide + dx, y + high + dy), (x + wide, y + high)), tone * 0.6 * (1 + (grain - 1) * 0.8), 0.25, line=0.6, round_=2, strength=0)
    here.shape(quad((x, y), (x + dx, y + dy), (x + wide + dx, y + dy), (x + wide, y)), tone * (1 + (grain - 1) * 1.1) * (1.08 - 0.14 * back)[..., None], 0, line=0.6, round_=2, strength=0.15)
    cx, cy = x + wide * rng.uniform(0.2, 0.8), y + high * rng.choice((-0.7, 1.9))
    rings = np.cos(np.hypot(gx - cx, (gy - cy) * 1.25) * 2 * np.pi / 3.4 + noise(rng, *gx.shape, 9 * FINE, 9 * FINE) * 0.7)
    here.shape(box(here, x, y, x + wide, y + high, 2) * FINE, np.array(PALE, np.float32) * rng.uniform(1.0, 1.1) * (1 - 0.11 * np.clip(rings, 0, 1))[..., None], 0, line=0.75, round_=2, strength=0.2)


def planks():
    out = {}
    for many in (1, 2, 5, 10, 20):
        row, rows = min(many, 5), (many + 4) // 5
        wide, tall = row * FACE[0], rows * FACE[1] + (STICK if rows == 4 else 0)
        p = Bench(wide + BACK[0] + 12, tall - BACK[1] + 12); left, top = 6, 5 - BACK[1]
        height = lambda k: top + tall - (k + 1) * FACE[1] - (STICK if k > 1 else 0)
        for k in range(rows):
            if k == 2:
                p.lay(TAR, (left + 3, height(1) - STICK / 2), (left + wide - 3, height(1) - STICK / 2), STICK, 3, shade=0.2, light=0.3)
                p.lay(TAR, (left + wide + 14, height(1) - STICK / 2 - 8), (left + wide + 66, height(1) - STICK / 2 - 36), STICK, 4, shade=0.2, light=0.3)
            for i in range(row): plank(p, left + i * FACE[0], height(k), many * 40 + k * 7 + i)
        if many > 1:
            for v in (0.26, 0.74):
                x, y, right = left + v * BACK[0], top + v * BACK[1], left + wide + v * BACK[0]
                rope(p, [(x + 1, y + 1), (x + wide / 2, y - 1.5), (right - 1, y - 0.5), (right + 1.5, y + 3), (right + 1, y + tall - 1)], 4.6, many)
        out[f'planks-{many}'] = p.done()
    return out


def hank(p, x, y, seed):
    coil(p, x, y, 56, 92, 5, seed, 6)
    for k in range(4): rope(p.part(x - 14, y + 30, x + 14, y + 52), [(x - 8 + k * 5.2, y + 34), (x - 7 + k * 5.2, y + 48)], 5.4, seed + k, 0.25)


def ropes():
    """One hank, and five on the hooks of a board."""
    one = Bench(72, 110); hank(one, 34, 54, 1)
    five = Bench(326, 136)
    five.lay(TEAK, (6, 18), (318, 18), 22, 9, shade=0.3, light=0.7)
    for i in range(5):
        x = 38 + i * 62
        metal(five, along(five, [(x, 16), (x, 34), (x + 4, 38)], 2.6), PLATE, i, round_=2.6)
        hank(five, x, 80, 20 + i)
        metal(five, disc(five, x, 16, 4.2), AGED, i, line=0.6, round_=4)
    return {'rope-1': one.done(), 'rope-5': five.done()}


def ticket():
    """Of thick paper, torn off on the right; stamped with a wheel."""
    wide, high = PLACES['ticket']['size']; p = Bench(wide, high); rng, (gx, gy) = np.random.default_rng(6), p.grid()
    torn = wide - 10 + np.interp(gy[:, 0], np.linspace(0, high, 40), rng.uniform(-3.2, 3.2, 40)) + 0.8 * rng.standard_normal(gy.shape[0]).cumsum() * 0.02
    inside = np.minimum(box(p, 5, 5, wide + 40, high - 7, 5), torn[:, None] - gx)
    paper = np.array((226, 208, 170), np.float32) * (1 + 0.03 * noise(rng, *gx.shape, 22 * FINE, 30 * FINE) + 0.018 * noise(rng, *gx.shape, 2 * FINE, 3 * FINE))[..., None]
    paper *= (1 - 0.1 * np.clip(1 - np.minimum(inside, gy * 0 + 40) / 9, 0, 1))[..., None]
    paper = paper + (np.array((246, 236, 212)) - paper) * np.clip(1 - (torn[:, None] - gx) / 4.5, 0, 1)[..., None]  # the fibres where it was torn
    ink = lambda field, tone, much: paper + (np.array(tone, np.float32) - paper) * (np.clip(field * FINE / 1.4 + 0.5, 0, 1) * much * (1 + 0.16 * np.clip(noise(rng, *gx.shape, 4 * FINE, 4 * FINE), -2, 1)))[..., None]
    frame = 0.7 - np.abs(box(p, 14, 14, wide - 22, high - 16, 6)); paper = ink(frame, (120, 78, 58), 0.6)
    paper = ink(np.where(gy % 6 < 3.4, 0.7 - np.abs(gx - 66), -1), (120, 78, 58), 0.6)
    far, turn = np.hypot(gx - 40, gy - 64), np.arctan2(gy - 64, gx - 40)
    spokes = 1.1 - np.abs(np.sin(turn * 4)) / 4 * far
    paper = ink(np.maximum.reduce([1.5 - np.abs(far - 16.5), np.where(far < 16, spokes, -1), 3.8 - far]), (138, 74, 56), 0.72)
    p.shape(inside * FINE, paper, 0, line=0.6, round_=2, strength=0.1, tone=INK)
    return {'ticket': p.done()}


def hands():
    """Of the clock, pointing to the twelve; they turn round the middle of their hub."""
    out = {}
    shapes = (('hand-hour', [(0, 40), (5.5, 27), (2.4, 20), (2.4, -8), (-2.4, -8), (-2.4, 20), (-5.5, 27)], 5.4), ('hand-minute', [(0, 58), (2.6, 44), (1.9, -9), (-1.9, -9), (-2.6, 44)], 4.2))
    for size, reach, thick in (('', (1, 1), 1), ('-large', (4.1, 4.5), 3.6)):
        for (shape, points, hub), long in zip(shapes, reach):
            name = shape + size; p = Bench(*PLACES[name]['size']); x, y = PLACES[name]['turns']
            p.shape(np.maximum(outline(p, [(x + a * thick, y - b * long) for a, b in points]), disc(p, x, y, hub * thick)) * FINE, np.array((62, 52, 48)), 0, line=0.4, round_=2.5, strength=0.35, tone=INK)
            if shape == 'hand-minute': metal(p, disc(p, x, y, 2.6 * thick), AGED, 2, line=0.4, round_=2.6 * thick)
            out[name] = p.done()
    return out


PARTS = {'planks': planks, 'ropes': ropes, 'ticket': ticket, 'hands': hands}

if __name__ == '__main__':
    for part in sys.argv[1:] or PARTS:
        for name, picture in PARTS[part]().items(): picture.save(ART / 'market' / f'{name}.webp', quality=88, method=6)
