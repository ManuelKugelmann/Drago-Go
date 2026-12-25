"""Boards, ropes and other bodies with the grain of our own painted wood, thin brown lines, light from the upper left: for join-wagon.py and join-supplies.py."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
FINE = 3  # worked on larger, then made small
OAK, PALE, DARK, SHADE = (176, 128, 80), (198, 152, 98), (128, 88, 56), (74, 50, 36)
LINE, IRON, ROPE, LEATHER = (74, 46, 30), (112, 108, 104), (190, 158, 108), (128, 78, 48)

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

    def solid(self, mask, colour, shade=0.3, line=1.0, tone=LINE):
        """A body given as a mask, with its colours worked out by the caller; it only gets its line."""
        inside = cv2.distanceTransform(np.uint8(mask), cv2.DIST_L2, 5) - 0.8
        rimline = np.clip((1.5 * FINE * line - inside) / (0.8 * FINE) + 0.5, 0, 1)[..., None] * 0.8
        colour = np.broadcast_to(np.asarray(colour, np.float32), (*mask.shape, 3))
        self.over(colour * (1 - rimline) + np.array(tone, np.float32) * rimline, np.clip(inside / 1.5 + 0.5, 0, 1), shade)
        return self

    def paste(self, name, x, foot, wide, turn=0, tone=1, shade=0.4, box=None):
        """One of our painted things, its middle at x, its foot at foot."""
        piece = Image.open(ART / f'{name}.webp').convert('RGBA')
        if box: piece = piece.crop(box)
        piece = piece.resize((round(wide * FINE), round(wide * FINE * piece.height / piece.width)), Image.LANCZOS).rotate(turn, Image.BICUBIC, expand=True)
        whole = Image.new('RGBA', self.alpha.shape[::-1]); whole.paste(piece, (round(x * FINE - piece.width / 2), round(foot * FINE - piece.height)))
        data = np.asarray(whole).astype(np.float32)
        self.over(np.clip(data[..., :3] * np.array(tone, np.float32), 0, 255), data[..., 3] / 255, shade)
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
