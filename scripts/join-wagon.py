"""The wagon of the Brückenbauer and what belongs to it, put together board by board from our painted wood: public/art/things/wagon*.webp.

Usage: python scripts/join-wagon.py [folder for a picture of all parts]
Seen exactly from the side, driving to the right, light from the upper left; the wheel is lit evenly because it turns.
The grain is that of public/art/kit/board.webp. Places (wheels, end of the drawbar, floor) are in PLACES, in px of wagon.webp.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
FINE = 3  # worked on larger, then made small
OAK, PALE, DARK, SHADE = (176, 128, 80), (198, 152, 98), (128, 88, 56), (74, 50, 36)
LINE, IRON, ROPE, LEATHER = (74, 46, 30), (112, 108, 104), (190, 158, 108), (128, 78, 48)
PLACES = {'wheels': [(92, 230), (332, 230)], 'radius': 72, 'floor': 176, 'top': 88, 'drawbar': (497, 199)}  # the wheel's picture is 160 px, 151 of them its tyre

wood = np.asarray(Image.open(ART / 'kit/board.webp').convert('RGB')).astype(np.float32)[24:206, 24:216]
wood = wood / wood.mean((0, 1))


def noise(rng, high, wide, across, along):
    """soft noise, longer along the grain"""
    small = rng.standard_normal((max(2, int(high / across) + 2), max(2, int(wide / along) + 2))).astype(np.float32)
    big = cv2.resize(small, (int(small.shape[1] * along), int(small.shape[0] * across)), interpolation=cv2.INTER_CUBIC)
    return big[:high, :wide]


def board(wide, high, tone, seed, light=1.0, line=1.0, round_=4):
    """One board lying flat, wide along the grain, as RGBA (0..255, alpha 0..1). A rim of 6 px around it is empty."""
    w, h, rim, rng = int(wide * FINE), int(high * FINE), 6 * FINE, np.random.default_rng(seed)
    grain = cv2.resize(wood[rng.integers(0, 60):][:max(40, int(high * 1.6))], (max(w, 200 * FINE), h), interpolation=cv2.INTER_CUBIC)[:, :w]
    face = np.array(tone, np.float32) * (1 + (grain - 1) * 1.1)
    face *= 1 + 0.05 * noise(rng, h, w, 9 * FINE, 70 * FINE)[..., None] + 0.035 * noise(rng, h, w, 1.5 * FINE, 60 * FINE)[..., None]
    fibre = noise(rng, h, w, 3.2 * FINE, 46 * FINE)
    face *= 1 - 0.3 * np.clip(1 - np.abs(fibre - 1.15) / 0.12, 0, 1)[..., None]  # a few darker fibres
    y = np.linspace(0, 1, h)[:, None, None]
    face *= 1 + light * (0.16 * np.clip(1 - y / 0.22, 0, 1) - 0.24 * np.clip((y - 0.62) / 0.38, 0, 1) ** 1.3)
    big = np.zeros((h + 2 * rim, w + 2 * rim, 3), np.float32) + np.array(tone, np.float32) * 0.6
    big[rim:-rim, rim:-rim] = face
    yy, xx = np.indices(big.shape[:2]).astype(np.float32)
    r = round_ * FINE  # how far inside its edge a point lies; the edge is cut by hand, not by a machine
    dx, dy = np.abs(xx - big.shape[1] / 2) - w / 2 + r, np.abs(yy - big.shape[0] / 2) - h / 2 + r
    inside = r - np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - np.minimum(np.maximum(dx, dy), 0)
    inside += (0.8 * noise(rng, *big.shape[:2], 14 * FINE, 14 * FINE)) * FINE * 0.55
    alpha = np.clip(inside / 1.5 + 0.5, 0, 1)
    thick = (1.5 + 0.35 * noise(rng, *big.shape[:2], 20 * FINE, 20 * FINE)) * FINE * line
    rimline = np.clip((thick - inside) / (0.8 * FINE) + 0.5, 0, 1)[..., None] * 0.8
    return np.dstack([(big * (1 - rimline) + np.array(LINE, np.float32) * rimline).clip(0, 255), alpha])


class Picture:
    def __init__(self, wide, high):
        self.size = wide, high
        self.rgb, self.alpha = np.zeros((high * FINE, wide * FINE, 3), np.float32), np.zeros((high * FINE, wide * FINE), np.float32)

    def over(self, rgb, alpha, shade=0.0, off=(2.2, 3.2)):
        """shade: how dark its soft shadow falls on what is there already"""
        if shade:
            cast = cv2.warpAffine(alpha, np.float32([[1, 0, off[0] * FINE], [0, 1, off[1] * FINE]]), alpha.shape[::-1])
            self.rgb *= (1 - shade * cv2.GaussianBlur(cast, (0, 0), 1.8 * FINE))[..., None]
        out = alpha + self.alpha * (1 - alpha)
        self.rgb = (rgb * alpha[..., None] + self.rgb * (self.alpha * (1 - alpha))[..., None]) / np.maximum(out, 1e-4)[..., None]
        self.alpha = out

    def lay(self, tone, a, b, high, seed, shade=0.35, **look):
        """A board whose middle line runs from a to b."""
        long, turn = np.hypot(b[0] - a[0], b[1] - a[1]), np.arctan2(b[1] - a[1], b[0] - a[0])
        piece = board(long, high, tone, seed, **look)
        c, s = np.cos(turn), np.sin(turn); ox, oy = 6 * FINE, piece.shape[0] / 2
        move = np.float32([[c, -s, a[0] * FINE - c * ox + s * oy], [s, c, a[1] * FINE - s * ox - c * oy]])
        piece[..., :3] *= piece[..., 3:]
        there = cv2.warpAffine(piece, move, (self.size[0] * FINE, self.size[1] * FINE), flags=cv2.INTER_LINEAR)
        self.over(there[..., :3] / np.maximum(there[..., 3:], 1e-3), there[..., 3], shade)
        return self

    def shape(self, inside, colour, shade=0.3, line=1.0, round_=5, light=(-0.6, -0.8), strength=0.3, tone=LINE):
        """A smooth body. inside: px from its edge inwards for every point, worked out by the caller. round_: how wide its edge bends away."""
        slope = np.clip(inside / (round_ * FINE), 0, 1); bend = np.sqrt(np.clip(1 - (1 - slope) ** 2, 0, 1))
        gy, gx = np.gradient(cv2.GaussianBlur(bend, (0, 0), 1.2 * FINE)); lit = -(gx * light[0] + gy * light[1]) * round_ * FINE * 0.7
        lit = lit * -1
        rgb = np.array(colour, np.float32) * (1 + strength * np.clip(lit, -1, 1))[..., None] if np.ndim(colour) == 1 else colour * (1 + strength * np.clip(lit, -1, 1))[..., None]
        rimline = np.clip((1.4 * FINE * line - inside) / (0.8 * FINE) + 0.5, 0, 1)[..., None] * 0.8
        self.over(rgb * (1 - rimline) + np.array(tone, np.float32) * rimline, np.clip(inside / 1.5 + 0.5, 0, 1), shade)
        return self

    def grid(self):
        y, x = np.indices(self.alpha.shape).astype(np.float32)
        return x / FINE, y / FINE

    def nail(self, x, y, r=2.6):
        gx, gy = self.grid()
        return self.shape((r - np.hypot(gx - x, gy - y)) * FINE, IRON, 0.25, line=0.45, round_=r)

    def done(self):
        rgb = cv2.resize(self.rgb * self.alpha[..., None], self.size, interpolation=cv2.INTER_AREA)
        alpha = cv2.resize(self.alpha, self.size, interpolation=cv2.INTER_AREA)
        return Image.fromarray(np.dstack([(rgb / np.maximum(alpha, 1e-3)[..., None]).clip(0, 255), alpha * 255]).round().astype(np.uint8))


def rope(picture, points, thick, seed=1, shade=0.3):
    """A twisted rope along points (px)."""
    gx, gy = picture.grid(); near, along = np.full(gx.shape, 1e6, np.float32), np.zeros(gx.shape, np.float32); side, gone = near.copy(), 0
    for (ax, ay), (bx, by) in zip(points, points[1:]):
        long = np.hypot(bx - ax, by - ay); t = np.clip(((gx - ax) * (bx - ax) + (gy - ay) * (by - ay)) / long ** 2, 0, 1)
        d = np.hypot(gx - ax - t * (bx - ax), gy - ay - t * (by - ay)); mine = d < near
        cross = ((gx - ax) * (by - ay) - (gy - ay) * (bx - ax)) / long
        near, along, side, gone = np.where(mine, d, near), np.where(mine, gone + t * long, along), np.where(mine, cross, side), gone + long
    twist = np.cos((along + side * 0.9) * 2 * np.pi / (thick * 1.05))
    colour = np.array(ROPE, np.float32) * (1 - 0.3 * np.clip(-twist - 0.35, 0, 1) / 0.65)[..., None]
    picture.shape((thick / 2 - near) * FINE, colour, shade, line=0.6, round_=thick / 2)


def wagon():
    p = Picture(512, 250); rng = np.random.default_rng(4)
    p.lay(DARK, (366, 217), (494, 199), 13, 31, shade=0)  # the drawbar
    p.lay(SHADE, (44, 132), (384, 132), 84, 5, shade=0, light=0.3)  # the inside, seen through the gaps
    for i, (y, half, tone) in enumerate(((103, 183, PALE), (133, 177, OAK), (163, 171, OAK))):
        tilt = rng.uniform(-1.2, 1.2)
        p.lay(np.array(tone) * rng.uniform(0.95, 1.05), (212 - half + rng.uniform(-3, 3), y - tilt), (212 + half + rng.uniform(-3, 3), y + tilt), 28, 11 + i, shade=0.4)
    p.lay(DARK, (34, 189), (396, 189), 19, 21, shade=0.2)  # the beam under the floor
    for x in PLACES['wheels']: p.lay(DARK, (x[0] - 26, 212), (x[0] + 26, 212), 26, 41 + x[0], shade=0.3)
    for i, (top, foot) in enumerate(((31, 47), (148, 152), (276, 272), (393, 377))):
        p.lay(PALE, (top, 76), (foot, 195), 19, 51 + i, shade=0.45, light=0.7)
        for y in (103, 133, 163): p.nail(top + (foot - top) * (y - 76) / 119, y)
    gx, gy = p.grid(); (x, y) = PLACES['drawbar']
    p.shape((3.2 - np.abs(np.hypot(gx - x, gy - y) - 9)) * FINE, IRON, 0.3, line=0.6, round_=3)
    return p.done()


def wheel():
    """160 px across. No light from one side: it turns."""
    size = 160; p = Picture(size, size); gx, gy = p.grid(); m = size / 2; far = np.hypot(gx - m, gy - m); even = dict(light=(0, 0))
    for i in range(4):
        a = np.pi * i / 4 + 0.2; dx, dy = np.cos(a) * 58, np.sin(a) * 58
        p.lay(OAK, (m - dx, m - dy), (m + dx, m + dy), 11, 60 + i, shade=0.2, light=0)
    turn = np.arctan2(gy - m, gx - m); grain = np.random.default_rng(8).standard_normal(16).astype(np.float32)
    part = ((turn / (2 * np.pi)) % 1 * 6); joint = np.abs(part - np.round(part)) * 2 * np.pi * 63 / 6
    tone = 1 + 0.05 * grain[part.astype(int) % 16] + 0.05 * np.sin(far * 1.3 + 2.0 * np.sin(turn * 3)) - 0.35 * np.clip(1.6 - joint, 0, 1)
    p.shape((10 - np.abs(far - 64)) * FINE, np.array(PALE, np.float32) * tone[..., None], 0.25, strength=0, round_=6)
    p.shape((2.6 - np.abs(far - 75.5)) * FINE, IRON, 0, line=0.55, strength=0)
    p.shape((15 - far) * FINE, np.array(OAK, np.float32) * (1.12 - 0.012 * far)[..., None], 0.3, strength=0)
    p.shape((6 - far) * FINE, IRON, 0.25, line=0.7, strength=0)
    return p.done()


def crate():
    p = Picture(150, 124)
    p.lay(SHADE, (12, 64), (138, 64), 100, 3, shade=0, light=0.2)
    for i, y in enumerate((29, 63, 97)): p.lay(OAK if i else PALE, (9, y), (141, y), 32, 71 + i, shade=0.35)
    p.lay(OAK, (24, 101), (126, 25), 17, 81, shade=0.4)
    for i, x in enumerate((18, 132)):
        p.lay(PALE, (x, 10), (x, 116), 20, 83 + i, shade=0.4, light=0.7)
        for y in (29, 63, 97): p.nail(x, y)
    return p.done()


def bundle():
    """Planks for the bridge, tied up."""
    p = Picture(256, 84)
    for i, (x0, x1, y, tone) in enumerate(((14, 236, 68, OAK), (6, 244, 48, PALE), (20, 246, 28, OAK))): p.lay(tone, (x0, y), (x1, y - 1), 20, 91 + i, shade=0.4)
    for x in (66, 190): rope(p, [(x - 1, 14), (x + 2, 46), (x, 80)], 8)
    return p.done()


def collar():
    """The half of a padded collar that is seen from the side: a band over the neck from the nape (upper left) down to the chest, with the ring for the rope at its back."""
    p = Picture(120, 84); gx, gy = p.grid(); near, along = np.full(gx.shape, 1e6, np.float32), np.zeros(gx.shape, np.float32)
    t = np.linspace(0, 1, 60); xs, ys = 12 + 96 * t, 16 + 24 * t + 118 * t * (1 - t) * (0.55 + 0.45 * t)
    for x, y, one in zip(xs, ys, t):
        d = np.hypot(gx - x, gy - y); mine = d < near; near, along = np.where(mine, d, near), np.where(mine, one, along)
    seam = 1 - 0.3 * np.clip(np.cos(along * 2 * np.pi * 9) - 0.7, 0, 1) / 0.3
    p.shape((9.5 - near) * FINE, np.array(LEATHER, np.float32) * seam[..., None], 0, round_=9, strength=0.45)
    p.shape((2.4 - near) * FINE, np.array(ROPE, np.float32) * 0.9, 0.2, line=0.5, round_=2.4)
    p.shape((2.8 - np.abs(np.hypot(gx - 34, gy - 48) - 8)) * FINE, IRON, 0.35, line=0.6, round_=3)
    return p.done()


def rope_piece():
    p = Picture(256, 40); x = np.linspace(8, 248, 25)
    rope(p, [(a, 10 + 18 * (1 - ((a - 128) / 120) ** 2)) for a in x], 9, shade=0)
    return p.done()


if __name__ == '__main__':
    parts = {'wagon': wagon(), 'wagon-wheel': wheel(), 'wagon-crate': crate(), 'wagon-planks': bundle(), 'wagon-collar': collar(), 'wagon-rope': rope_piece()}
    for name, picture in parts.items(): picture.save(ART / 'things' / f'{name}.webp', quality=88, method=6)
    if len(sys.argv) > 1:
        sheet = Image.new('RGBA', (1240, 640), (120, 140, 115, 255))
        for box, size in (((20, 20), 512), ((560, 60), 256), ((840, 60), 120)):
            w = Image.new('RGBA', (512, 310)); w.alpha_composite(parts['wagon'])
            for x, y in PLACES['wheels']: w.alpha_composite(parts['wagon-wheel'].resize((144, 144), Image.LANCZOS), (x - 72, y - 72))
            sheet.alpha_composite(w.resize((size, size * 310 // 512), Image.LANCZOS), box)
        for name, at in (('wagon-wheel', (20, 360)), ('wagon-crate', (200, 370)), ('wagon-planks', (370, 390)), ('wagon-collar', (650, 350)), ('wagon-rope', (790, 410))): sheet.alpha_composite(parts[name], at)
        sheet.save(Path(sys.argv[1]) / 'wagon-parts.png')
