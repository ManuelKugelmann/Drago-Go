"""Two crystals as they come out of the rock, by code and in one hand: public/art/things/material-crystal.webp, clear quartz for the purse, and public/art/hatch/ember-crystal.webp,
smoky and with an ember asleep in it; ember-crystal-glow.webp is the light of that ember, white, for the game to colour.  Usage: python scripts/draw-ember-crystal.py
"""
import cv2
import numpy as np

from carving import FINE, ROCK, Canvas, body, crystal_faces, faces
from joinery import ART, noise

QUARTZ = dict(dark=(98, 108, 134), mid=(158, 174, 198), light=(240, 246, 249), wash=(164, 158, 184), line=(74, 80, 104))
SMOKY = dict(dark=(48, 42, 50), mid=(96, 86, 92), light=(212, 206, 202), wash=(92, 74, 74), line=(42, 35, 41))
CHAR = dict(dark=(40, 28, 28), mid=(78, 54, 46), light=(150, 104, 76), wash=(70, 50, 46), line=(34, 22, 24))


def grown(size, tones, shards, rocks, seed):
    """Shards (x, y, half as wide, long, turn) that stand in a piece of rock. -> the canvas, and the last shard alone"""
    canvas, rng = Canvas(*size), np.random.default_rng(seed)
    for x, y, wide, high in rocks[:1]: body(canvas, faces(rng, wide, high, wide * 0.7), x, y, rng, ROCK, soft=1.6, line=0.9, wash=0.6, rough=0.7)
    for x, y, half, long, turn in shards:
        own = Canvas(*size); body(own, crystal_faces(half, long, 0.95), x, y, np.random.default_rng(seed + round(x)), tones, turn, soft=0.5, line=1.0, wash=0.42, clear=True, rough=0.22, contact=0)
        canvas.over(own.rgb, own.alpha, 0.35)
    return canvas, own, rng


def before(canvas, rng, rocks):
    for x, y, wide, high in rocks: body(canvas, faces(rng, wide, high, wide * 0.7, around=7, front=4), x, y, rng, ROCK, rng.uniform(-0.15, 0.15), soft=1.6, line=0.9, wash=0.6, rough=0.7)


def quartz():
    canvas, _, rng = grown((128, 128), QUARTZ, ((36, 108, 11, 58, -0.52), (92, 108, 12, 64, 0.46), (80, 112, 10, 78, 0.20), (61, 114, 19, 106, -0.04)), ((64, 113, 48, 15),), 3)
    before(canvas, rng, ((38, 117, 20, 10), (90, 116, 24, 11), (62, 120, 15, 7))); return canvas


def ember(rocks=True):
    """rocks: the broken pieces at its foot. -> the canvas of the crystal, and of its light"""
    size = (130, 170); canvas, main, rng = grown(size, SMOKY, ((40, 146, 11, 62, -0.48), (92, 146, 12, 66, 0.42), (84, 150, 13, 104, 0.17), (59, 154, 25, 144, -0.05)), ((64, 153, 50, 17),), 8)
    x, y = canvas.x, canvas.y; at = (62, 108); h, w = x.shape
    wave = 1 + 0.12 * noise(rng, h, w, 9 * FINE, 9 * FINE); d = np.hypot((x - at[0]) / 23, (y - at[1]) / 41) * wave
    heat = np.exp(-(d / 0.62) ** 2) * np.clip(main.alpha, 0, 1); deep = heat[..., None]
    lum = main.rgb.mean(-1, keepdims=True) / 130  # the faces lie before it
    warm = np.where(deep < 0.5, np.array((176, 72, 40)) + (np.array((232, 134, 66)) - np.array((176, 72, 40))) * deep * 2, np.array((232, 134, 66)) + (np.array((252, 208, 132)) - np.array((232, 134, 66))) * (deep * 2 - 1))
    through = (np.exp(-(np.hypot((x - at[0]) / 40, (y - at[1]) / 62) * wave) ** 2) * np.clip(canvas.alpha, 0, 1) * (0.35 + 0.65 * main.alpha))[..., None]  # its light goes through the whole crystal
    canvas.rgb[...] = canvas.rgb * (1 - 0.55 * through) + (np.array((206, 104, 58)) * np.clip(0.30 + 0.62 * lum, 0, 1.2)).clip(0, 255) * 0.55 * through
    canvas.rgb[...] = canvas.rgb * (1 - 0.92 * deep) + (warm * np.clip(0.74 + 0.30 * lum, 0, 1.12)).clip(0, 255) * 0.92 * deep
    # the ember itself: a charred piece, cracked, bright where it is
    lump = Canvas(*size); own = np.random.default_rng(5); body(lump, faces(own, 8.5, 10.5, 8, around=7, front=5), at[0], at[1] + 3, own, CHAR, 0.3, soft=0.8, line=0.5, wash=0, contact=0, rough=0.5)
    veins = np.clip(1 - np.abs(noise(own, h, w, 5 * FINE, 5 * FINE)) / 0.20, 0, 1)[..., None]; lump.rgb[...] = lump.rgb * (1 - veins * 0.85) + np.array((250, 176, 92)) * veins * 0.85
    canvas.over(lump.rgb, cv2.GaussianBlur(lump.alpha, (0, 0), 0.7 * FINE) * 0.62, 0)
    if rocks: before(canvas, rng, ((34, 158, 22, 11), (97, 157, 26, 12), (64, 163, 17, 7)))
    core = (heat ** 1.3 + 0.5 * veins[..., 0] * lump.alpha).astype(np.float32); a, b = (cv2.GaussianBlur(core, (0, 0), s * FINE) for s in (5, 15))
    room = np.clip(np.minimum.reduce([x, size[0] - x, y, size[1] - y]) / 14, 0, 1)
    glow = Canvas(*size); glow.over(np.full((h, w, 3), 255, np.float32), (np.clip(0.55 * core + 0.4 * a + 0.75 * b, 0, 1) * room).astype(np.float32), 0)
    return canvas, glow


if __name__ == '__main__':
    quartz().done().save(ART / 'things' / 'material-crystal.webp', quality=90, method=6); (ART / 'hatch').mkdir(exist_ok=True)
    for name, picture in zip(('ember-crystal', 'ember-crystal-glow'), ember()): picture.done().save(ART / 'hatch' / f'{name}.webp', quality=90, method=6)
