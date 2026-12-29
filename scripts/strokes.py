"""A picture painted once more with a brush: strokes laid one over the other, broad ones first, finer ones only where the broad ones miss the form.

Every stroke follows the form (along), takes the tone it finds under its middle, a little lighter or darker than its neighbours, and shows the bristles
of the brush where it runs dry. Used by draw-fruit.py, draw-goods.py and join-supplies.py.
"""
import cv2
import numpy as np
from PIL import Image


def along_form(value, by):
    """The way strokes run when nothing else is said: along the shapes of light and shade, not across them. -> angle of every spot"""
    value = cv2.GaussianBlur(np.asarray(value, np.float32), (0, 0), by / 3); gx, gy = cv2.Sobel(value, cv2.CV_32F, 1, 0), cv2.Sobel(value, cv2.CV_32F, 0, 1)
    xx, yy, xy = (cv2.GaussianBlur(v, (0, 0), by) for v in (gx * gx, gy * gy, gx * gy))
    return 0.5 * np.arctan2(2 * xy, xx - yy) + np.pi / 2


def stroke(half, long, turn, bend, rng, dry):
    """One stroke of the brush as a small picture of how much paint it leaves, 0 to 1."""
    reach = int(np.ceil(np.hypot(half, long) + abs(bend) * long + 2)); y, x = np.mgrid[-reach:reach + 1, -reach:reach + 1].astype(np.float32); c, s = np.cos(turn), np.sin(turn)
    u, v = (x * c + y * s) / long, (-x * s + y * c); v = (v - bend * long * (u * u - 0.33)) / half
    hairs = np.interp(v, np.linspace(-1, 1, 15), rng.uniform(0, 1, 15)); end = 1 - 0.22 * hairs - 0.16 * np.abs(v)  # every bristle ends somewhere else
    slim = np.sqrt(np.clip(1 - np.abs(np.clip(u * 0.98, -1, 1)) ** 2.6, 0, 1)) * (0.88 - 0.22 * u)  # pressed on at its beginning, lifted off at its end
    body = np.clip((slim - np.abs(v)) * half * 0.6, 0, 1) * np.clip((end - u) * long * 0.22, 0, 1)
    return body * (1 - dry * np.clip(u * 0.5 + 0.5, 0, 1) * (hairs > 0.55)), reach


def stroked(colour, on, along, widths=(34, 18, 9), seed=1, lively=0.05, miss=7.0, dry=0.5, long=2.6, keep=None):
    """colour: the picture to be painted (0 to 255), on: where it is, along: angle of the strokes. widths: of the brushes, px, broad ones first.
    lively: how much the tones of neighbours differ; miss: how far off a tone may stay before a finer brush goes over it;
    keep: what is still so far off in the end is drawn as it was (pips, seams)."""
    rng = np.random.default_rng(seed); high, wide = on.shape; colour = np.asarray(colour, np.float32); inside = (on > 0.5).astype(np.uint8); out = colour.copy(); first = True
    for w in widths:
        half, share = w / 2, cv2.GaussianBlur(on.astype(np.float32), (0, 0), w * 0.22); aim = cv2.GaussianBlur(colour * on[..., None], (0, 0), w * 0.22) / np.maximum(share, 1e-3)[..., None]
        step = w * 0.55; places = np.stack(np.meshgrid(np.arange(0, wide, step), np.arange(0, high, step)), -1).reshape(-1, 2); places = places + rng.uniform(-0.5, 0.5, places.shape) * step
        off = cv2.GaussianBlur(np.abs(out - aim).max(-1), (0, 0), w * 0.3)
        for px, py in rng.permutation(places):
            i, j = int(np.clip(py, 0, high - 1)), int(np.clip(px, 0, wide - 1))
            if not inside[i, j] or (not first and off[i, j] < miss): continue
            tone = aim[i, j] * (1 + rng.normal(0, lively)) * (1 + rng.normal(0, lively * 0.35, 3)); bend = rng.normal(0, 0.10)
            mark, reach = stroke(half * rng.uniform(0.75, 1.15), w * long / 2 * rng.uniform(0.7, 1.25), along[i, j] + rng.normal(0, 0.10) + (np.pi if rng.random() < 0.5 else 0), bend, rng, dry)
            t, l = max(0, i - reach), max(0, j - reach); b, r = min(high, i + reach + 1), min(wide, j + reach + 1); part = mark[t - i + reach:b - i + reach, l - j + reach:r - j + reach, None] * 0.92
            out[t:b, l:r] += (tone - out[t:b, l:r]) * part
        first = False
    if keep is None: return out
    lost = cv2.GaussianBlur(np.clip((np.abs(out - colour).max(-1) - keep) / 14, 0, 1), (0, 0), 0.8)[..., None]
    return out + (colour - out) * lost


def repainted(picture, widths=(20, 11, 5), seed=1, fine=3, lively=0.045, miss=12, keep=26):
    """A finished picture of one thing (RGBA) painted with the brush: strokes along its forms, its lines and small marks stay as they are. widths: px of the picture"""
    wide, high = picture.size; sheet = np.asarray(picture.resize((wide * fine, high * fine), Image.LANCZOS)).astype(np.float32); on = sheet[..., 3] / 255
    near = cv2.GaussianBlur(sheet[..., :3] * on[..., None], (0, 0), 2) / np.maximum(cv2.GaussianBlur(on, (0, 0), 2), 1e-3)[..., None]; colour = np.where(on[..., None] > 0.9, sheet[..., :3], near)
    grey = colour @ np.array((0.3, 0.59, 0.11), np.float32); round_ = lambda px: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (px * fine | 1,) * 2)
    dark = cv2.morphologyEx(grey, cv2.MORPH_CLOSE, round_(4)) - grey; rim = on - cv2.erode(on, round_(3)); line = cv2.GaussianBlur(np.clip((dark - 9) / 16, 0, 1) + rim * np.clip((cv2.GaussianBlur(grey, (0, 0), 4 * fine) - grey) / 9, 0, 1), (0, 0), 0.8)
    plain = cv2.inpaint(colour.clip(0, 255).astype(np.uint8), ((line > 0.15) & (on > 0.1)).astype(np.uint8), 3, cv2.INPAINT_TELEA).astype(np.float32)  # the brush does not dip into the ink
    out = stroked(plain, on, along_form(plain @ np.array((0.3, 0.59, 0.11), np.float32), widths[1] * fine * 0.6), tuple(w * fine for w in widths), seed, lively, miss, long=2.4, keep=keep)
    out = out + (colour - out) * np.clip(line, 0, 1)[..., None]
    done = cv2.resize(out * on[..., None], (wide, high), interpolation=cv2.INTER_AREA); cover = cv2.resize(on, (wide, high), interpolation=cv2.INTER_AREA)
    return Image.fromarray(np.dstack([(done / np.maximum(cover, 1e-3)[..., None]).clip(0, 255), cover * 255]).round().astype(np.uint8))
