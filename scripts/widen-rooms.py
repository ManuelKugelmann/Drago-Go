"""Kitchen and library go on to both sides: public/art/deep/<room>-wide-<left|right>.webp, each laid over the edge of the painting that is there (<room>-wide-behind.webp),
which stays as it is. No image model: the rooms at the sides are out of our other painting of the same place, which nobody has seen. Between two rooms stands a pillar of rock,
in front of both; the cut follows its line of ink.

  python scripts/widen-rooms.py <folder with the paintings> [room-side ...]     (<folder>: devlog/tools/depth/out)
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART

HIGH, WIDE = 1344, 2048
soft = lambda v, by: cv2.GaussianBlur(np.asarray(v, np.float32), (0, 0), by)
grey = lambda c: c @ np.array((0.3, 0.59, 0.11), np.float32)

# source: the other painting (turned: its left side seen in a mirror, the light of the fire comes from the other side there); was: ours before its light was set (what became of it there becomes of the other one); at: which column of the other painting lies on the edge of ours; edge: the line of ink where the pillar ends, x in the other painting and y, from top to bottom; over: how far it reaches over ours;
# lit: the pillar's edge the fire shone on, which has no fire here: from x to x; floor: from which y on the ground is seen before the pillar, where it ends there, and how far over the two grounds may meet;
# before: what of ours stands before the pillar, x and y in our painting;
# lamp: x, y, how far it shines; band: how far from those points the line is looked for; things: what stands before the joint or in the room: picture, middle, foot, how large, how bright. All x of a room at the right are counted from the right edge of the paintings
ROOMS = {
    'cave-pantry-left': dict(source='cave-pantry-wide-22', was='cave-pantry-wide-21', at=655, over=240, lit=(606, 850), edge=[(752, 0), (748, 110), (738, 160), (742, 222), (712, 262), (692, 318), (670, 430), (669, 700), (671, 850), (706, 890), (724, 960), (745, 1050), (735, 1068)],
                             floor=(1068, 735, 840), things=[('supply-flour', 716, 1222, 1.22), ('supply-pumpkin', 640, 1236, 0.55)]),
    'cave-pantry-right': dict(source='cave-pantry-wide-22', was='cave-pantry-wide-21', at=655, over=240, lit=(606, 850), edge=[(690, 0), (690, 250), (692, 330), (672, 420), (667, 500), (667, 660), (677, 770), (702, 870), (727, 960), (732, 1050), (732, 1068)],
                              floor=(1068, 732, 840), things=[('supply-hay', 533, 1290, 1.25), ('supply-apples', 551, 1112, 1.18)],
                              before=[(1890, 814), (1900, 780), (1945, 758), (1990, 764), (2018, 792), (2028, 826), (2021, 850), (2034, 900), (2037, 918), (2048, 916), (2048, 1274), (1800, 1274), (1790, 1000), (1815, 830)]),
    'library-left': dict(source='library-wide-32', was='library-home-1', at=568, over=240, band=3, lit=(552, 850), edge=[(574, 0), (574, 330), (573, 700), (574, 1250)], floor=(1250, 572, 588), lamp=(214, 960, 300), things=[('lantern', 214, 1052, 0.95, 1.0), ('room-books', 330, 1030, 0.84, 0.85)]),
    'library-right': dict(source='library-wide-31', turned=True, was='library-home-1', at=552, over=240, band=2, lit=(532, 850), edge=[(585, 0), (585, 330), (556, 400), (557, 500), (558, 690), (560, 860), (562, 1220), (562, 1240)], floor=(1240, 560, 576), things=[]),
}


def inked(dark, edge, band=9):
    """The way down the picture along the line of ink that lies near these points. -> x for every y"""
    rough = np.interp(np.arange(HIGH), [y for _, y in edge], [x for x, _ in edge]); steps = np.arange(-band, band + 1); cost = np.zeros((HIGH, len(steps)))
    for y in range(HIGH): cost[y] = dark[y, np.clip(np.round(rough[y] + steps).astype(int), 0, dark.shape[1] - 1)] + 0.6 * np.abs(steps)
    best, back = cost.copy(), np.zeros_like(cost, int)
    for y in range(1, HIGH):
        for k in range(len(steps)): near = slice(max(0, k - 2), k + 3); j = int(np.argmin(best[y - 1, near])) + max(0, k - 2); back[y, k] = j; best[y, k] += best[y - 1, j]
    k = int(np.argmin(best[-1])); out = np.zeros(HIGH)
    for y in range(HIGH - 1, -1, -1): out[y] = rough[y] + steps[k]; k = back[y, k]
    return out


def meeting(a, b, low, high, spread=150):
    """The way down along which two grounds look most alike. a, b: the same place in both -> x for every y"""
    cost = soft(np.abs(a - b).mean(-1), 1.0) + 0.02 * np.abs(np.arange(a.shape[1]) - a.shape[1] / 2)[None]; rows, x = np.mgrid[0:len(cost), 0:a.shape[1]]; cost[(x < low) | (x > np.interp(rows, (0, spread), (low + 8, high)))] = 1e4; best, back = cost.copy(), np.zeros(cost.shape, int)
    for y in range(1, len(cost)):
        near = np.stack([np.roll(best[y - 1], k) for k in range(-3, 4)]); back[y] = np.argmin(near, 0) - 3; best[y] += near.min(0)
    x = int(np.argmin(best[-1])); way = np.zeros(len(cost))
    for y in range(len(cost) - 1, -1, -1): way[y] = x; x = int(np.clip(x - back[y, x], 0, a.shape[1] - 1))
    return way


def stands(out, cover, name, middle, foot, large, dim):
    """A thing of ours on the ground of this room, in its light, with the shade under it."""
    thing = Image.open(ART / f'things/{name}.webp').convert('RGBA'); thing = np.asarray(thing.resize([round(v * large) for v in thing.size], Image.LANCZOS)).astype(np.float32); high, wide = thing.shape[:2]
    y, x = np.mgrid[0:HIGH, 0:out.shape[1]].astype(np.float32); shade = 0.62 * np.exp(-np.maximum(np.hypot((x - middle - 8) / (wide * 0.56), (y - foot + 6) / (high * 0.10)), 0) ** 4); under = shade * (1 - cover)
    out = out * (1 - shade[..., None] * cover[..., None]); cover = cover + under  # on our ground the shade is dark paint, half through
    t, l = round(foot - high * 0.975), round(middle - wide / 2); part, on = thing[..., :3], thing[..., 3:] / 255; c = np.linspace(0, 1, wide)[None, :, None]; lit = part * dim * (1.06 - 0.30 * c) * (1.05 - 0.22 * np.linspace(0, 1, high)[:, None, None])
    out[t:t + high, l:l + wide] = out[t:t + high, l:l + wide] * (1 - on) + lit * on; cover[t:t + high, l:l + wide] = np.maximum(cover[t:t + high, l:l + wide], on[..., 0]); return out, cover


def left(ours, was, other, at, over, edge, lit, floor, band=9):
    """The room at the left of ours. -> its colour and how much of it is there; its last `over` columns lie over ours"""
    wide = at + over; part = other[:, :wide].astype(np.float32); x = np.arange(wide, dtype=np.float32)[None]; y = np.arange(HIGH, dtype=np.float32)[:, None]
    # the light of our room at its edge goes on: as dark above and below as it is there, a little lighter in the middle of the wing
    beside = (soft(ours, 60) / np.maximum(soft(was, 60), 1))[:, :60].mean(1, keepdims=True)
    share = beside * (1.04 + 0.20 * np.exp(-(((x - at * 0.5) / (at * 0.36)) ** 2 + ((y - 640) / 420) ** 2)))[..., None]; out = part * share
    # what the fire shone on
    g = grey(out)[..., None]; hot = np.clip((x - lit[0]) / 8, 0, 1)[..., None] * np.clip((lit[1] - x) / 8, 0, 1)[..., None]; calm = g + (out - g) * 0.62; calm = calm * np.where(calm > 0, (np.minimum(g, 62 + (g - 62) * 0.42)) / np.maximum(g, 1), 1)
    out = out + (calm - out) * hot
    line = inked(grey(soft(part, 0.8)), edge, band); top, low, high = floor
    # the ground: both run on beside each other, they meet where they look most alike; towards that line the tone becomes that of ours
    a, b = out[top:, at:], ours[top:, :over]; away = soft(b, 34) - soft(a, 34); line[top:] = at + meeting(a + away, b, low - at, high - at); near = np.clip(1 - (line[top:, None] - x) / 330, 0, 1) ** 1.5
    rows = np.arange(HIGH - top); step = soft(away[rows, np.clip(line[top:] - at, 0, over - 1).astype(int)][:, None].repeat(3, 1), 24)[:, 1:2]; out[top:] = out[top:] + step * near[..., None] * np.clip((y[top:] - top) / 30, 0, 1)[..., None]
    line = line[:, None]; out = out * (1 - 0.72 * np.exp(-((line - 1.2 - x) / 1.7) ** 2) * np.clip((y - 150) / 120, 0, 1) * np.clip((top + 10 - y) / 10, 0, 1))[..., None]  # what stands in front has its line of ink
    cover = np.clip((line - x) / 1.6 + 0.5, 0, 1); gentle = np.clip((line - x) / 26 + 0.5, 0, 1); cover = cover + (gentle - cover) * np.clip((250 - y) / 90, 0, 1)
    return out, cover


def shone_on(out, x0, y0, reach):
    """The light of a lamp on what is round it: warm, strongest where the stone is not dark already."""
    y, x = np.mgrid[0:HIGH, 0:out.shape[1]].astype(np.float32); near = np.exp(-(np.hypot(x - x0, (y - y0) * 1.1) / reach) ** 1.6)[..., None]
    return out * (1 + near * np.array((1.0, 0.80, 0.46), np.float32)) + near * np.array((12, 8, 3), np.float32)


def main(folder, names):
    for name in names or ROOMS:
        room, side = name.rsplit('-', 1); it = dict(ROOMS[name]); ours = np.asarray(Image.open(ART / f'deep/{room}-wide-behind.webp').convert('RGB')).astype(np.float32); was, other = (np.asarray(Image.open(folder / f'{it.pop(which)}.png').convert('RGB')).astype(np.float32) for which in ('was', 'source'))
        things, before, lamp, turned = it.pop('things'), it.pop('before', None), it.pop('lamp', None), (lambda v: v[:, ::-1]) if side == 'right' else (lambda v: v)
        if it.pop('turned', False): other = other[:, ::-1]
        colour, cover = (turned(v).copy() for v in left(*(turned(v) for v in (ours, was, other)), **it))
        if before: near = np.zeros(cover.shape, np.uint8); cv2.fillPoly(near, [np.int32([(x + it['at'] if side == 'left' else x - WIDE + it['over'], y) for x, y in before])], 255); cover = cover * (1 - soft(near / 255, 0.8))
        if lamp: colour = shone_on(colour, *lamp)
        for what, middle, foot, large, *light in things: colour, cover = stands(colour, cover, what, middle if side == 'left' else colour.shape[1] - middle, foot, large, *(light or (0.62,)))
        sheet = Image.fromarray(np.dstack([colour, cover * 255]).clip(0, 255).round().astype(np.uint8)); sheet.save(ART / f'deep/{room}-wide-{side}.webp', quality=80, alpha_quality=85, method=6)
        print(name, sheet.size, (ART / f'deep/{room}-wide-{side}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__': main(Path(sys.argv[1]), sys.argv[2:])
