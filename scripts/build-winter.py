"""What the building site of "Brückenbauer" needs beside the wagon, public/art/builder/: winter.webp, the mountains with snow on their meadows for the
ice dragons, and the iron joints that planks and struts are fastened to: joint.webp (held by the bank) and joint-loose.webp (hangs free, of wood and rope).

Usage: python scripts/build-winter.py
"""
import cv2
import numpy as np
from PIL import Image
from joinery import ART, noise
from tone import to_lab, to_rgb


def winter():
    w, h = 1600, 1050; land = np.asarray(Image.open(ART / 'deep/mountain-wide-behind.webp').convert('RGB').resize((w, h), Image.LANCZOS)).astype(np.float32)
    lab = to_lab(land / 255).astype(np.float32) * 100; l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]; y = np.arange(h, dtype=np.float32)[:, None] / h; rng = np.random.default_rng(9)
    green = np.clip((b - 4.6 - 0.6 * a) / 2, 0, 1) * np.clip((y - 0.40) / 0.03, 0, 1); near = (cv2.GaussianBlur(green, (0, 0), 7) > 0.42).astype(np.float32); near = cv2.GaussianBlur(cv2.morphologyEx(near, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))), (0, 0), 1.6)
    drift = 0.672 + 0.012 * noise(rng, h, w, h, 150)[:1]; deep = np.clip((y - drift) / 0.004, 0, 1); near = np.maximum(near, deep)  # further down the snow covers flowers and stones
    soft = cv2.GaussianBlur(l, (0, 0), 9); ink = np.clip((soft - l - 7) / 16, 0, 1) * np.clip((0.66 - y) / 0.05, 0, 1); low, high = np.percentile(soft[near > 0.9], (4, 92)); lit = np.clip((soft - low) / (high - low), 0, 1)
    dunes = 0.62 + 0.20 * noise(rng, h, w, 34, 260) - 0.5 * np.clip(y - 0.7, 0, 1); lit = lit * (1 - deep) + np.clip(dunes, 0, 1) * deep; ink = ink * (1 - deep)
    snow = np.array((168, 188, 216)) * (1 - lit[..., None]) + np.array((246, 247, 246)) * lit[..., None]; snow *= (1 + 0.018 * noise(rng, h, w, 9, 60))[..., None]; snow = snow * (1 - 0.55 * ink[..., None]) + np.array((86, 98, 122)) * 0.55 * ink[..., None]
    grey = 0.75 - 0.65 * np.clip((b - 2) / 2, 0, 1) * np.clip(-a - 0.6, 0, 1) * np.clip((y - 0.42) / 0.05, 0, 1)  # what is left of the grass loses its green
    cold = to_rgb(np.dstack([l + 1, a * grey, b * grey - 1.4]) / 100) * 255; ledge = np.clip((cv2.GaussianBlur(l, (0, 0), 2) - 72) / 8, 0, 1) * np.clip((y - 0.12) / 0.1, 0, 1) * np.clip((86 - cv2.GaussianBlur(l, (0, 0), 6)) / 6, 0, 1) * np.clip((b + 1.5) / 2, 0, 1)  # light faces of the rock carry snow
    out = cold * (1 - 0.5 * ledge[..., None]) + np.array((240, 244, 249)) * 0.5 * ledge[..., None]; out = out * (1 - near[..., None]) + snow * near[..., None]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8)).crop((0, 0, w, 840))  # below that the building site covers it


def joint(iron=True):
    """96 px across: an iron ring with a bolt, or a wooden knob bound with rope; light from the upper left."""
    n = 96 * 4; y, x = np.indices((n, n)).astype(np.float32); u, v = (x - n / 2 + 0.5) / 4, (y - n / 2 + 0.5) / 4; r = np.hypot(u, v); rng = np.random.default_rng(2 if iron else 5); rough = noise(rng, n, n, 26, 34)
    r = r + 0.5 * rough; tall = np.where(r < 14, 9 * np.sqrt(np.clip(1 - (r / 14) ** 2, 0, 1)) + 1, np.where(r > 22, 7 * np.sqrt(np.clip(1 - ((r - 32) / 10) ** 2, 0, 1)), 0)) if iron else 15 * np.sqrt(np.clip(1 - (r / 41) ** 2, 0, 1))
    gy, gx = np.gradient(cv2.GaussianBlur(tall.astype(np.float32), (0, 0), 3)); light = np.clip(-(gx * 0.6 + gy * 0.8) * 3.4, -1, 1); light = 0.5 * light + 0.5 * np.round(light * 3) / 3
    grain = noise(rng, n, n, 9, 90) if not iron else noise(rng, n, n, 30, 30); base = np.array((146, 142, 140) if iron else (188, 136, 82), np.float32) * (1 + 0.06 * grain)[..., None]
    out = base * (1 + np.where(light > 0, 0.5, 0.5) * light)[..., None]
    if iron: out = np.where(((r > 14) & (r < 22))[..., None], np.array((92, 85, 84), np.float32), out); rust = np.clip((rough - 0.8) / 0.5, 0, 1)[..., None] * 0.35; out = out * (1 - rust) + np.array((158, 116, 90)) * rust
    else:
        for turn in (0.6, -0.6):  # the rope, crossed over it
            across = np.abs(u * np.cos(turn) + v * np.sin(turn)); along = -u * np.sin(turn) + v * np.cos(turn); rope = np.clip((6 - across) * 2, 0, 1)[..., None]; twist = 0.86 + 0.14 * np.sin(along * 1.1 + across * 0.7)
            out = out * (1 - rope) + (np.array((214, 184, 132)) * (twist * (1 - 0.35 * (across / 6) ** 2 * (across > 3.4)) * (1 + 0.25 * light))[..., None]) * rope
    edge = 42; line = np.exp(-((r - edge + 1.4) / 1.5) ** 2)[..., None] * (0.6 if iron else 0.85)
    if iron: line = np.maximum(line, 0.6 * np.exp(-((np.minimum(np.abs(r - 14), np.abs(r - 22))) / 1.1) ** 2)[..., None])
    out = out * (1 - line) + np.array((46, 38, 38)) * line; alpha = np.clip((edge - r) * 2 + 0.5, 0, 1)
    return Image.fromarray(np.dstack([out.clip(0, 255), alpha * 255]).astype(np.uint8)).resize((96, 96), Image.LANCZOS)


if __name__ == '__main__':
    out = ART / 'builder'; out.mkdir(exist_ok=True); winter().save(out / 'winter.webp', quality=82, method=6); joint().save(out / 'joint.webp', quality=90, method=6); joint(False).save(out / 'joint-loose.webp', quality=90, method=6)
