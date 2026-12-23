"""An open book seen from above, as the ground of the word games: public/art/ground-book.webp, 768 x 1344, and -wide.webp, 1600 x 900.

  python scripts/paint-page.py
The page is empty and calm between 11 % and 91 % of the width and from 3 % to 94 % of the height. At the left the fold and a strip of the
other page, at the right and below the edges of the pages under it and the desk.
The wide picture shows both pages, with the fold in the middle; the calm part of each is 43 % of the width, from 4 % to 46 % and from 54 % to 96 %.
school/page.webp, 507 x 652, is one page by itself without lines, a border picture: slices 60 60 60 80 (top, right, bottom, left).
"""
from importlib import import_module
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art'
patches = import_module('paint-stones').patches
FINE, TOP = 2, 22  # drawn so much larger; px to the upper edge of the page
PAPER, INK = np.array([238, 226, 196], np.float32), np.array([64, 44, 30], np.float32)


def drawn(paint, how, blur=0.0):
    """Lays a drawing (made twice as large) over the picture. how(pen) gives nothing back."""
    high, wide = paint.shape[:2]
    big = Image.new('RGBA', (wide * FINE, high * FINE))
    how(ImageDraw.Draw(big))
    if blur: big = big.filter(ImageFilter.GaussianBlur(blur * FINE))
    over = np.asarray(big.resize((wide, high), Image.LANCZOS), np.float32)
    share = over[..., 3:] / 255
    return paint * (1 - share) + over[..., :3] * share


def page(wide, high, fold, seed, things=True, ruled=True, bow=1.0):
    """The right page of the book; fold: px from the left edge to its fold. things: with ribbon and leaf; ruled: with lines;
    bow: how far from the fold the page lies flat."""
    right, low = wide - 56, high - 60  # the edges of the uppermost page
    rng, size = np.random.default_rng(seed), (wide, high)
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32) + 0.5
    # the desk: dark boards that run across
    grain = np.sin((y * 0.16 + 9 * patches(rng, size, 3, 2.2) + 0.012 * x) * 1.1) * 0.5 + patches(rng, size, 5, 9) * 0.6
    paint = np.array([96, 68, 48], np.float32) * (1 + 0.1 * (np.round(grain * 3) / 3)[..., None] + 0.03 * patches(rng, size, 60)[..., None])
    # the shadow of the book on it
    book = np.zeros((high, wide), np.float32)
    book[TOP - 4:low + 22, 0:right + 24] = 1
    paint *= 1 - 0.55 * ndimage.shift(ndimage.gaussian_filter(book, 13, mode='nearest'), (12, 9), order=1, mode='nearest')[..., None]
    paint = drawn(paint, lambda pen: pen.rounded_rectangle([-60, (TOP - 7) * FINE, (right + 26) * FINE, (low + 25) * FINE], 18, fill=(104, 44, 38, 255), outline=(*INK.astype(int), 255), width=5))  # its cover
    for k in range(9, -1, -1):  # the pages below, each a little further out
        by, tone = k * 1.9, 1 - 0.022 * k - 0.05 * (k % 2)
        colour = tuple(int(c * tone) for c in PAPER)
        uneven = rng.uniform(-1, 1)
        paint = drawn(paint, lambda pen: pen.rounded_rectangle([-60, (TOP + by * 0.1) * FINE, (right + by + uneven) * FINE, (low + by + uneven) * FINE], 14, fill=(*colour, 255), outline=(150, 124, 88, 255) if k else (*INK.astype(int), 255), width=2 if k else 4))
    # the uppermost page: paper with a soft grain, faint lines to write on, bent down towards the fold
    top = ndimage.gaussian_filter(((x < right - 1) & (y > TOP + 1) & (y < low - 1)).astype(np.float32), 0.7)[..., None]
    tone = 0.016 * patches(rng, size, 5) + 0.014 * patches(rng, size, 17) + 0.012 * patches(rng, size, 90) + 0.014 * (rng.random((high, wide)) - 0.5)
    sheet = PAPER * (1 + tone[..., None])
    worn = np.clip(1 - np.minimum(np.minimum(right - x, y - TOP), low - y) / (46 + 26 * patches(rng, size, 11)), 0, 1)[..., None]
    sheet *= 1 - worn * np.array([0.05, 0.085, 0.15], np.float32)
    lines = np.exp(-(((y - 96 + 46) % 46 - 23) / 0.9) ** 2) * (y > 84) * (y < low - 70) * (x > fold + 34) * (x < right - 30)
    if ruled: sheet = sheet * (1 - 0.13 * lines[..., None] * np.array([1, 0.8, 0.55], np.float32))
    far = (x - fold) / bow
    bend = np.where(far > 0, np.exp(-far / 30) * 0.42 + np.exp(-far / 95) * 0.13, np.exp(far / 16) * 0.3 + 0.03)
    sheet *= (1 - bend)[..., None] * np.array([1, 0.985, 0.95], np.float32) ** (bend * 3)[..., None]
    lift = np.exp(-((far - 118) / 46) ** 2)[..., None]  # where the page bends up it catches the light
    sheet += (255 - sheet) * 0.2 * lift
    light = np.clip(1.05 - np.hypot(x / wide, y / high * 1.2) * 0.75, 0, 1)[..., None]
    sheet = sheet * (0.955 + 0.06 * light)
    paint = paint * (1 - top) + sheet * top
    paint = drawn(paint, lambda pen: pen.line([((fold + 1.5 * math.sin(t / 90)) * FINE, t * FINE) for t in range(TOP, low, 8)], fill=(*INK.astype(int), 170), width=3))

    if not things: return Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8))
    # a ribbon over the upper edge and a pressed leaf in the lower corner, outside of the calm middle
    ribbon = [(right + a, b) for a, b in ((-44, 0), (-22, 0), (-18, 60), (-22, 112), (-32, 101), (-44, 114), (-40, 60))]
    paint = drawn(paint, lambda pen: pen.polygon([((a + 4) * FINE, (b + 5) * FINE) for a, b in ribbon], fill=(60, 40, 26, 110)), 3)
    paint = drawn(paint, lambda pen: (pen.polygon([(a * FINE, b * FINE) for a, b in ribbon], fill=(142, 56, 48, 255), outline=(*INK.astype(int), 255), width=4), pen.line([((right - 37) * FINE, 4), ((right - 33) * FINE, 60 * FINE), ((right - 37) * FINE, 100 * FINE)], fill=(176, 88, 74, 255), width=6)))

    def leaf(pen, off=0.0, shade=False):
        side = lambda sign: [(t, sign * 25 * math.sin(math.pi * t ** 0.8) * (1 - 0.25 * t)) for t in np.linspace(0, 1, 30)]
        turn, long, at = -0.95, 104, (right - 84 + off, low - 22 + off)
        put = lambda t, s: ((at[0] + math.cos(turn) * t * long - math.sin(turn) * s) * FINE, (at[1] + math.sin(turn) * t * long + math.cos(turn) * s) * FINE)
        edge = [put(*p) for p in side(1)] + [put(*p) for p in side(-1)[::-1]]
        if shade: return pen.polygon(edge, fill=(70, 46, 28, 105))
        pen.polygon(edge, fill=(176, 122, 66, 255), outline=(*INK.astype(int), 255), width=4)
        pen.line([put(-0.17, 0), put(0.95, 0)], fill=(*INK.astype(int), 255), width=4)
        for t in (0.2, 0.36, 0.52, 0.68):
            for sign in (1, -1): pen.line([put(t, 0), put(t + 0.16, sign * 17 * math.sin(math.pi * (t + 0.1) ** 0.8))], fill=(120, 78, 42, 255), width=3)
    paint = drawn(paint, lambda pen: leaf(pen, 4, True), 2.5)
    paint = drawn(paint, leaf)
    return Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8))


def spread():
    """Both pages: the left one is the right one of another book, turned over."""
    both = Image.new('RGB', (1600, 900))
    both.paste(page(800, 900, 0, 7, things=False).transpose(Image.Transpose.FLIP_LEFT_RIGHT), (0, 0))
    both.paste(page(800, 900, 0, 8), (800, 0))
    return both


def single():
    """One page by itself, a border picture: its cover and nothing around it, without lines."""
    whole = page(536, 700, 0, 9, things=False, ruled=False, bow=0.42).crop((0, 14, 507, 666))
    cover = Image.new('L', (whole.width * 4, whole.height * 4))
    ImageDraw.Draw(cover).rounded_rectangle([0, 3, whole.width * 4 - 5, whole.height * 4 - 5], 40, fill=255)
    pen = ImageDraw.Draw(whole)
    pen.line([(1, 8), (1, whole.height - 9)], fill=tuple(INK.astype(int)), width=3)
    whole.putalpha(cover.resize(whole.size, Image.LANCZOS))
    return whole


if __name__ == '__main__':
    for name, picture in (('ground-book', page(768, 1344, 58, 6)), ('ground-book-wide', spread()), ('school/page', single())):
        picture.save(OUT / f'{name}.webp', quality=84, method=6)
        print(name, picture.size, round((OUT / f'{name}.webp').stat().st_size / 1024, 1), 'KB')
