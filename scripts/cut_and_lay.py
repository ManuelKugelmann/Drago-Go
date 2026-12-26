"""Things cut out of our own paintings and laid down again somewhere else: for build-den.py, build-pond.py and widen-grounds.py."""
import cv2
import numpy as np


def polygon(shape, outline, soft=1.0):
    """-> how much of each point lies inside the outline (px), its corners a little round."""
    k = 4; mask = np.zeros((shape[0] * k, shape[1] * k), np.uint8)
    cv2.fillPoly(mask, [np.array(outline) * k + k // 2], 255, cv2.LINE_AA)
    mask = cv2.GaussianBlur(np.pad(mask, 40, mode='edge').astype(np.float32) / 255, (0, 0), 2.2 * k)[40:-40, 40:-40]  # round corners
    return cv2.resize(np.clip((mask - 0.5) * 6 / soft + 0.5, 0, 1), shape[1::-1], interpolation=cv2.INTER_AREA)


def found(painting, outline):
    """The same, but the edge is looked for in the painting (uint8) near the outline."""
    near = (polygon(painting.shape, outline) > 0.5).astype(np.uint8)
    grown, inside = cv2.dilate(near, np.ones((13, 13))), cv2.erode(np.pad(near, 9, mode='edge'), np.ones((15, 15)))[9:-9, 9:-9]
    mask = np.where(inside > 0, cv2.GC_FGD, np.where(near > 0, cv2.GC_PR_FGD, np.where(grown > 0, cv2.GC_PR_BGD, cv2.GC_BGD))).astype(np.uint8)
    x, y, w, h = cv2.boundingRect(grown); part = np.s_[max(0, y - 30):y + h + 30, max(0, x - 30):x + w + 30]
    small = mask[part].copy()
    cv2.grabCut(np.ascontiguousarray(painting[part]), small, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    solid = np.zeros_like(near); solid[part] = np.isin(small, (cv2.GC_FGD, cv2.GC_PR_FGD))
    solid = cv2.morphologyEx(cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((5, 5))), cv2.MORPH_CLOSE, np.ones((7, 7)))
    _, parts, stats, _ = cv2.connectedComponentsWithStats(solid)
    solid = (parts == 1 + stats[1:, cv2.CC_STAT_AREA].argmax()).astype(np.float32)
    return np.clip((cv2.GaussianBlur(np.pad(solid, 9, mode='edge'), (0, 0), 1.6)[9:-9, 9:-9] - 0.5) * 3 + 0.5, 0, 1)


ROOM = 420  # px around the picture into which a thing may reach


def put(picture, thing, x, y, turn=0, shadow=1.0, bright=1.0):
    """Lays a thing down, its left upper corner at x, y; turn: quarter turns. Its shadow lies close at its edge and soft beyond."""
    thing = np.rot90(thing, turn); high, wide = picture.shape[:2]; h, w = thing.shape[:2]
    mask = np.zeros((high + 2 * ROOM, wide + 2 * ROOM), np.float32); colour = np.zeros((*mask.shape, 3), np.float32); there = np.s_[y + ROOM:y + ROOM + h, x + ROOM:x + ROOM + w]
    mask[there] = thing[..., 3]; colour[there] = thing[..., :3]
    inner = np.s_[ROOM:-ROOM, ROOM:-ROOM]
    close, soft = (cv2.GaussianBlur(np.roll(mask, (dy, dx), (0, 1)), (0, 0), s)[inner] for dx, dy, s in ((3, 4, 4), (9, 12, 16)))
    dark = (1 - 0.34 * shadow * close) * (1 - 0.30 * shadow * soft); a = mask[inner][..., None]
    picture[:] = picture * (dark[..., None] ** np.array([1, 0.97, 0.90], np.float32)) * (1 - a) + colour[inner] * bright * a


def spread(patch, lap, seed, high, wide):
    """Parts of one piece of the painting laid over a larger ground, each another part, every other one turned round, all fading into each other."""
    luck = np.random.default_rng(seed); h, w = (size * 3 // 4 for size in patch.shape[:2]); out = np.zeros((high, wide, 3), np.float32); weight = np.zeros((high, wide, 1), np.float32)
    ramp = lambda n: np.clip(np.minimum(np.arange(n) + 1, n - np.arange(n)) / lap, 0, 1)
    fade = (ramp(h)[:, None] * ramp(w)[None]).astype(np.float32)[..., None]; fade = fade * fade * (3 - 2 * fade)
    turned = 0
    for x in range(-int(w * 0.3), wide, w - lap):
        for y in range(-int(luck.integers(lap, h - lap)), high, h - lap):
            i, k = luck.integers(0, patch.shape[0] - h), luck.integers(0, patch.shape[1] - w); piece = patch[i:i + h, k:k + w]
            piece = piece[::-1, ::-1] if turned % 2 else piece; turned += 1
            a, b, c, d = max(0, y), min(high, y + h), max(0, x), min(wide, x + w)
            out[a:b, c:d] += piece[a - y:b - y, c - x:d - x] * fade[a - y:b - y, c - x:d - x]; weight[a:b, c:d] += fade[a - y:b - y, c - x:d - x]
    return out / np.maximum(weight, 1e-4)
