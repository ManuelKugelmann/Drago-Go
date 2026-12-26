"""What the building site of "Brückenbauer" needs beside the wagon, public/art/builder/: winter.webp, the mountains with snow on their meadows for the
ice dragons, and the iron joints that planks and struts are fastened to: joint.webp (held by the bank) and joint-loose.webp (hangs free, of wood and rope).

Usage: python scripts/build-winter.py
"""
import cv2
import numpy as np
from PIL import Image
from joinery import ART, noise
from tone import to_lab, to_rgb


def on_the_peaks(out, near, rng):
    """Snow on the mountains, from their tops down along the lines of fall: white in the light, blue in the shade; their ink fades, because they stand far away."""
    h, w = out.shape[:2]; y, x = np.indices((h, w)).astype(np.float32); y /= h; lab = to_lab(out / 255).astype(np.float32) * 100; l, b = lab[..., 0], lab[..., 2]
    air = (((b < -1) & (l > 70) | (l > 90)) & (y < 0.62) & (near < 0.5)).astype(np.uint8); mark = cv2.connectedComponents(air)[1]; air = np.isin(mark, [m for m in np.unique(mark[0]) if m]).astype(np.uint8)
    rock = 1 - cv2.morphologyEx(air, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); count, mark, stats, _ = cv2.connectedComponentsWithStats(rock); rock = np.isin(mark, [m for m in range(1, count) if stats[m, 1] + stats[m, 3] > 0.55 * h]).astype(np.float32) * (1 - near)
    calm = cv2.medianBlur(l.clip(0, 100).astype(np.uint8), 11).astype(np.float32); lit = np.clip((cv2.GaussianBlur(calm, (0, 0), 1.2) - 64) / 8, 0, 1)
    fall = [cv2.warpAffine(noise(rng, 2 * h, 2 * w, 15, 130), cv2.getRotationMatrix2D((w, h), turn, 1), (2 * w, 2 * h))[h // 2:h // 2 + h, w // 2:w // 2 + w] for turn in (-58, 55)]  # the light faces fall to the right, the dark ones to the left
    streak = fall[0] * lit + fall[1] * (1 - lit); height = (0.60 - y) / 0.16 + 0.55 * streak + 0.35 * noise(rng, h, w, 60, 90) + 0.35 * (lit - 0.5)
    boulder = rock * (x > 0.68 * w) * (y > 0.462 + 0.12 * np.clip((0.93 - x / w) / 0.2, 0, 1)); roof = np.zeros((h, w), np.float32); high = 26 + 9 * noise(rng, h, w, h, 34)[:1] + 5 * noise(rng, h, w, h, 11)[:1]
    for up in range(1, 46): roof = np.maximum(roof, (np.roll(boulder, up, 0) < 0.5) * np.clip((high - up) / 2, 0, 1))  # so far below its upper edge a boulder has a cap of snow
    height = np.where(boulder > 0.5, 0.55 + 0.2 * roof * boulder + 0.75 * roof * lit, height); lit = np.maximum(lit, boulder * 0.8)
    white = np.clip((height - 0.55) * 5, 0, 1) * rock; soft = np.clip((height - 1.25) * 3, 0, 1); ink = np.clip((cv2.GaussianBlur(calm, (0, 0), 2) - l - 5) / 18, 0, 1)
    snow = (np.array((150, 172, 204)) * (1 - soft[..., None]) + np.array((176, 196, 222)) * soft[..., None]) * (1 - lit[..., None]) + (np.array((226, 233, 243)) * (1 - soft[..., None]) + np.array((247, 247, 245)) * soft[..., None]) * lit[..., None]
    snow = snow * (1 - 0.6 * ink[..., None]) + np.array((88, 104, 132)) * 0.6 * ink[..., None]; line = (ink * rock * 0.4)[..., None]; out = out * (1 - line) + np.array((128, 146, 168)) * line
    return out * (1 - white[..., None]) + snow * white[..., None]


def winter():
    w, h = 1600, 1050; land = np.asarray(Image.open(ART / 'deep/mountain-wide-behind.webp').convert('RGB').resize((w, h), Image.LANCZOS)).astype(np.float32)
    lab = to_lab(land / 255).astype(np.float32) * 100; l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]; y = np.arange(h, dtype=np.float32)[:, None] / h; rng = np.random.default_rng(9)
    green = np.clip((b - 4.6 - 0.6 * a) / 2, 0, 1) * np.clip((y - 0.40) / 0.03, 0, 1); near = (cv2.GaussianBlur(green, (0, 0), 7) > 0.42).astype(np.float32); near = cv2.GaussianBlur(cv2.morphologyEx(near, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))), (0, 0), 1.6)
    bank = np.clip((np.arange(w, dtype=np.float32)[None] / w - 0.80) / 0.16, 0, 1); drift = 0.672 + 0.012 * noise(rng, h, w, h, 150)[:1] - 0.082 * bank * bank * (3 - 2 * bank) - 0.022 * np.exp(-((np.arange(w, dtype=np.float32)[None] - 185) / 60) ** 2); deep = np.clip((y - drift) / 0.004, 0, 1); near = np.maximum(near, deep)  # further down the snow covers flowers and stones, highest at the right
    soft = cv2.GaussianBlur(l, (0, 0), 9); ink = np.clip((soft - l - 7) / 16, 0, 1) * np.clip((0.66 - y) / 0.05, 0, 1); low, high = np.percentile(soft[near > 0.9], (4, 92)); lit = np.clip((soft - low) / (high - low), 0, 1)
    dunes = 0.62 + 0.20 * noise(rng, h, w, 34, 260) - 0.5 * np.clip(y - 0.7, 0, 1); lit = lit * (1 - deep) + np.clip(dunes, 0, 1) * deep; ink = ink * (1 - deep)
    snow = np.array((168, 188, 216)) * (1 - lit[..., None]) + np.array((246, 247, 246)) * lit[..., None]; snow *= (1 + 0.018 * noise(rng, h, w, 9, 60))[..., None]; snow = snow * (1 - 0.55 * ink[..., None]) + np.array((86, 98, 122)) * 0.55 * ink[..., None]
    grey = 0.75 - 0.65 * np.clip((b - 2) / 2, 0, 1) * np.clip(-a - 0.6, 0, 1) * np.clip((y - 0.42) / 0.05, 0, 1)  # what is left of the grass loses its green
    cold = to_rgb(np.dstack([l + 1, a * grey, b * grey - 1.4]) / 100) * 255; ledge = np.clip((cv2.GaussianBlur(l, (0, 0), 2) - 72) / 8, 0, 1) * np.clip((y - 0.12) / 0.1, 0, 1) * np.clip((86 - cv2.GaussianBlur(l, (0, 0), 6)) / 6, 0, 1) * np.clip((b + 1.5) / 2, 0, 1)  # light faces of the rock carry snow
    out = cold * (1 - 0.5 * ledge[..., None]) + np.array((240, 244, 249)) * 0.5 * ledge[..., None]; out = out * (1 - near[..., None]) + snow * near[..., None]
    out = on_the_peaks(out, near, rng)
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
