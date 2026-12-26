"""Rain as it is drawn in a picture book: soft slanting strokes, 256 px that go on in every direction. public/art/things/drawn-rain.webp.

Usage: python scripts/draw-rain.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SIZE, FINE, SLANT = 256, 4, 0.2


def rain():
    rng = np.random.default_rng(7); n = SIZE * FINE; sheet = Image.new('L', (n, n), 0)
    for _ in range(64):
        x, y = rng.uniform(0, n, 2); long = rng.uniform(16, 44) * FINE; near = long / (44 * FINE); one = Image.new('L', (n, n), 0); draw = ImageDraw.Draw(one)
        for dx in (-n, 0, n):
            for dy in (-n, 0, n): draw.line((x + dx, y + dy, x + dx - long * SLANT, y + dy + long), fill=int(70 + 130 * near), width=round((0.8 + 1.1 * near) * FINE))
        sheet = Image.fromarray(np.maximum(np.asarray(sheet), np.asarray(one)))
    wide = Image.new('L', (n * 3, n * 3))
    for i in range(9): wide.paste(sheet, (i % 3 * n, i // 3 * n))
    alpha = wide.filter(ImageFilter.GaussianBlur(FINE * 0.35)).crop((n, n, 2 * n, 2 * n)).resize((SIZE, SIZE), Image.LANCZOS)
    out = Image.new('RGBA', (SIZE, SIZE), (232, 240, 246, 0)); out.putalpha(alpha)
    return out


if __name__ == '__main__': rain().save(Path(__file__).resolve().parent.parent / 'public/art/things/drawn-rain.webp', quality=80, method=6)
