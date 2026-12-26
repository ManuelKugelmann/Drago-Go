"""The land above the clouds for wide windows, public/art/encounter-sky-wide.webp: by code out of our own upright painting (encounter-sky.webp) and the
painted clouds of the map (map/clouds.webp). Nothing of it is mirrored or stretched whole: the painting's two towers of cloud stand at the edges, new
clouds in its tones between them, the cloud floor is laid anew in three rows, sky, light and rainbow go on as they do in the painting.

  python scripts/build-sky-wide.py
"""
import cv2
import numpy as np
from PIL import Image

from joinery import ART

W, H = 2048, 1344
FOOT = 884  # px: where the floor begins, as high as in the upright painting
LARGER = 1.28  # the painting's own clouds beside its floor
P = np.asarray(Image.open(ART / 'encounter-sky.webp').convert('RGB')).astype(np.float32)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
KNOTS = np.array(((0, 520), (60, 478), (170, 485), (230, 560), (285, 660), (300, 700), (330, 665), (420, 655), (500, 680), (520, 640), (575, 645), (610, 600), (665, 560), (665, 480), (700, 410), (768, 395), (768, 900), (0, 900)))  # roughly round the painted clouds
# the painted edges of the floor's three rows, roughly: (px across, px down)
ROWS = (((0, 862), (90, 866), (300, 872), (390, 878), (480, 852), (580, 884), (690, 884), (767, 873)), ((0, 988), (65, 1003), (160, 980), (265, 985), (340, 952), (410, 979), (480, 950), (600, 947), (650, 925), (710, 914), (767, 921)), ((0, 1055), (150, 1060), (270, 1120), (465, 1156), (590, 1150), (735, 1180), (767, 1174)))
TONES = [(0, (163, 178, 212)), (0.28, (188, 196, 220)), (0.5, (213, 211, 222)), (0.68, (238, 225, 214)), (0.84, (255, 241, 214)), (1, (255, 249, 226))]  # shade … light of a cloud
# which cloud of the map's sheet, its left edge, its foot, size, how rosy, how far away it is
FAR = ((1, 560, 757, 0.62, 0.5, 0.45), (5, 820, 765, 0.55, 0.4, 0.5), (2, 1290, 778, 0.7, 0.5, 0.45), (4, 1080, 802, 0.6, 0.6, 0.42))
NEAR = ((3, 560, 868, 1.02, 0.7, 0.12), (0, 1180, 872, 1.06, 0.5, 0.1), (5, 1455, 874, 1.12, 0.5, 0.06), (4, 1575, 884, 0.92, 0.4, 0), (5, 860, 884, 0.98, 0.6, 0.02), (2, 490, 890, 0.84, 0.5, 0), (1, 1300, 898, 0.84, 0.6, 0))

ease = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
tones = lambda at, table: np.dstack([np.interp(at, [t for t, _ in table], [c[k] for _, c in table]) for k in range(3)])


def noise(rng, high, wide, down, across):
    n = cv2.GaussianBlur(rng.standard_normal((high // 4 + 2, wide // 4 + 2)).astype(np.float32), (0, 0), sigmaX=across / 4, sigmaY=down / 4)
    return cv2.resize((n - n.mean()) / n.std(), (wide, high), interpolation=cv2.INTER_CUBIC)


def free():
    """1 where the painting's clouds are, 0 where its sky is: a rough outline, the edge is searched in the picture."""
    rough = np.zeros(P.shape[:2], np.uint8); cv2.fillPoly(rough, [KNOTS], 1); mask = np.full(rough.shape, cv2.GC_PR_BGD, np.uint8); mask[rough > 0] = cv2.GC_PR_FGD
    mask[cv2.erode(rough, np.ones((41, 41), np.uint8), borderValue=1) > 0] = cv2.GC_FGD; mask[780:] = cv2.GC_FGD; mask[cv2.dilate(rough, np.ones((45, 45), np.uint8)) == 0] = cv2.GC_BGD
    green = P[..., 1] - (P[..., 0] + P[..., 2]) / 2 > 6; green[770:] = False; mask[green & (rough > 0)] = cv2.GC_PR_BGD
    cv2.setRNGSeed(1); cv2.grabCut(P[..., ::-1].astype(np.uint8), mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    found = np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8); _, parts, sizes, _ = cv2.connectedComponentsWithStats(found)
    return (parts == 1 + np.argmax(sizes[1:, 4])).astype(np.uint8)


def sky(clouds):
    """Its blue from above to the horizon as painted at the right, the light out of the upper left corner, the rainbow in its painted colours."""
    blue = [(0, (67, 107, 173)), (100, (69, 116, 179)), (200, (79, 131, 190)), (300, (101, 151, 206)), (380, (122, 174, 217)), (440, (146, 193, 221)), (520, (172, 206, 221)), (600, (188, 225, 217)), (660, (206, 228, 217))]
    out = cv2.GaussianBlur(tones(Y, blue).astype(np.float32), (0, 0), sigmaX=1, sigmaY=34, borderType=cv2.BORDER_REPLICATE)
    away, turn = np.hypot(X + 60, (Y + 190) * 1.15), np.degrees(np.arctan2(Y + 190, X + 60)); fan = cv2.GaussianBlur(np.random.default_rng(4).standard_normal(1440)[None].astype(np.float32), (0, 0), 19)[0]
    rays = (0.5 + 0.5 * np.tanh(1.3 * np.interp(turn, np.arange(1440) / 4 - 90, fan / fan.std()))) * np.exp(-(away / 1150) ** 2) * 0.62 * np.clip((turn - 14) / 26, 0, 1)
    glow = np.clip(np.exp(-(away / 760) ** 2) * 0.9 + 0.45 * np.exp(-((X + 40) / 420) ** 2) * np.exp(-((Y - 300) / 420) ** 2), 0, 0.95); light = np.clip(glow + rays * (1 - glow), 0, 0.92)[..., None]
    out = out * (1 - light) + np.array((248, 238, 212), np.float32) * light
    down, across = np.mgrid[0:P.shape[0], 0:P.shape[1]]; ring, turn = np.hypot(across - 270, down - 772), np.degrees(np.arctan2(772 - down, across - 270)); seen = (clouds == 0) & (turn > 50) & (turn < 80); radii = np.arange(250, 410)
    bow = np.array([np.median(P[seen & (np.abs(ring - r) < 1.5)], 0) for r in radii]); bow -= np.array([np.interp(radii, (258, 404), (bow[8][k], bow[-6][k])) for k in range(3)]).T; bow[:8] = 0; bow[-6:] = 0; bow = cv2.GaussianBlur(bow.astype(np.float32), (0, 0), sigmaX=0.01, sigmaY=2)
    ring = np.hypot(X - 1130, Y - 830) / 1.36; return out + np.dstack([np.interp(ring, radii, bow[:, k], left=0, right=0) for k in range(3)]) * 1.05 * np.clip(1.15 - 0.5 * np.clip((X - 1130) / 500, 0, 1), 0, 1)[..., None]


def bank(sheet, which, rosy, far, size, seed):
    """A painted cloud of the map in the tones of this sky, without its dark line. -> rgb times cover, cover"""
    left, top = which % 3 * 512, which // 3 * 320; cloud = sheet[top:top + 320, left:left + 512]; solid = cv2.morphologyEx((cloud[..., 3] > 128).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    inside = cv2.distanceTransform(cv2.copyMakeBorder(solid, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1]; line = ((inside < 10) & (inside > 0)).astype(np.uint8)
    light = cv2.inpaint(cloud[..., :3].clip(0, 255).astype(np.uint8), line, 5, cv2.INPAINT_TELEA).astype(np.float32) @ np.array((0.45, 0.4, 0.15), np.float32); low, high = np.percentile(light[inside > 10], (2, 98)); light = np.clip((light - low) / (high - low), 0, 1)
    light = cv2.morphologyEx(light, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); light = cv2.GaussianBlur(cv2.medianBlur(light.astype(np.float32), 5), (0, 0), 1.4)
    rng = np.random.default_rng(seed); rgb = tones(np.clip(light + 0.05 * noise(rng, 320, 512, 26, 34) + 0.1 * (0.55 - np.linspace(0, 1, 320)[:, None]), 0, 1), TONES)
    blush = (np.clip(0.5 + 0.5 * noise(rng, 320, 512, 44, 60), 0, 1) * rosy * 0.5)[..., None]; rgb = rgb * (1 - blush) + np.array((248, 214, 208)) * blush; rgb = rgb * (1 - far) + np.array((214, 222, 224)) * far
    cover = np.clip((cv2.GaussianBlur((inside > 8.5).astype(np.float32), (0, 0), 2) - 0.5) * 2.2 + 0.5, 0, 1)
    out = cv2.resize(np.dstack([rgb * cover[..., None], cover]), (round(512 * size), round(320 * size)), interpolation=cv2.INTER_CUBIC if size > 1 else cv2.INTER_AREA); out[..., 3] = out[..., 3].clip(0, 1); return out


def lay(out, piece, x, y):
    high, wide = piece.shape[:2]; a, b, c, d = max(x, 0), max(y, 0), min(x + wide, W), min(y + high, H); part = piece[b - y:d - y, a - x:c - x]; out[b:d, a:c] = out[b:d, a:c] * (1 - part[..., 3:]) + part[..., :3]


def edge(knots, reach=24):
    """The painted edge of a row of the floor near these points, one height for every column: where dark turns to light, on a smooth way."""
    light = cv2.GaussianBlur(P, (0, 0), 1) @ np.array((0.6, 0.4, 0), np.float32); wide = P.shape[1]; top = (np.interp(np.arange(wide), *zip(*knots)) - reach).astype(int); rows = np.arange(2 * reach)
    near = np.stack([light[t - 4:t + 2 * reach + 4, x] for x, t in enumerate(top)], 1); cost = near[:-8] - near[8:] + np.abs(rows - reach)[:, None] * 0.12; best, back = cost[:, 0], np.zeros(cost.shape, int)
    for x in range(1, wide):
        before = rows + top[x] - top[x - 1] - np.arange(-3, 4)[:, None]; ways = np.where((before >= 0) & (before < 2 * reach), best[before.clip(0, 2 * reach - 1)] + np.abs(np.arange(-3, 4))[:, None], 1e9)
        k = ways.argmin(0); back[:, x] = before[k, rows].clip(0, 2 * reach - 1); best = ways.min(0) + cost[:, x]
    row = int(best.argmin()); line = [row + top[-1]]
    for x in range(wide - 1, 0, -1): row = back[row, x]; line.append(row + top[x - 1])
    return cv2.GaussianBlur(np.array(line[::-1], np.float32)[None], (0, 0), 7, borderType=cv2.BORDER_REPLICATE)[0] + 2


def floor(out, knots, deep, humps, base, copies):
    """One row of cloud floor over the whole width, painted as the row between these knots. humps: (middle, half width, how high) over base(x);
    copies: (px of the painting it begins at, how much wider it gets), each for its share of the width, running into one another."""
    x = np.arange(W, dtype=np.float32); crest = np.broadcast_to(base(x), x.shape).astype(np.float32)
    for middle, half, up in humps: crest = np.minimum(crest, base(x) + 18 - (up + 18) * np.sqrt(np.clip(1 - ((x - middle) / half) ** 2, 0, 1)))
    crest = cv2.GaussianBlur(crest[None], (0, 0), 2.2)[0]; line, wide = edge(knots), P.shape[1]; below = np.arange(-3, deep, dtype=np.float32)[:, None]; bent = ease(below / 90)
    straight = cv2.remap(P, np.broadcast_to(np.arange(wide, dtype=np.float32), (len(below), wide)).copy(), (below + line * (1 - bent) + line.mean() * bent).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    share, whole, weight = W / len(copies), np.zeros((len(below), W, 3), np.float32), np.zeros((W, 1), np.float32); rows = np.broadcast_to(np.arange(len(below), dtype=np.float32)[:, None], (len(below), W)).copy()
    for k, (start, stretch) in enumerate(copies):
        here = ((ease((x - k * share + 130) / 260) if k else 1) * (1 - ease((x - (k + 1) * share + 130) / 260) if k < len(copies) - 1 else 1) * np.ones(W))[:, None]; at = np.abs(start + (x - k * share) / stretch); at = np.where(at > wide - 1, 2 * (wide - 1) - at, at).clip(0, wide - 1)
        whole += cv2.remap(straight, np.broadcast_to(at, rows.shape).astype(np.float32), rows, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) * here; weight += here
    under = Y - crest; bent = ease(under / 90); got = cv2.remap(whole / weight, X, (under + (crest - crest.mean()) * bent + 3).astype(np.float32).clip(0, len(below) - 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    rim = np.exp(-np.clip(under, 0, None) / 9)[..., None] * 0.75; got = got * (1 - rim) + np.array((255, 246, 222), np.float32) * rim; cover = np.clip(under / 1.6 + 0.5, 0, 1)[..., None]; return out * (1 - cover) + got * cover


def land():
    clouds = free(); out = sky(clouds); sheet = np.asarray(Image.open(ART / 'map/clouds.webp').convert('RGBA')).astype(np.float32); soft = cv2.GaussianBlur(cv2.erode(clouds, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1)

    def stand(rows):
        for seed, (which, x, foot, size, rosy, far) in enumerate(rows, len(rows)): cloud = bank(sheet, which, rosy, far, size, seed); lay(out, cloud, x, foot - int(np.where(cloud[..., 3].max(1) > 0.1)[0][-1]))

    def own(x0, x1, y0, cut):
        """A part of the painting's own clouds, larger; cut: how much of a spot (x, y) belongs to it."""
        cover = soft[y0:FOOT, x0:x1] * np.clip(cut(np.arange(x0, x1)[None], np.arange(y0, FOOT)[:, None]) / 2, 0, 1); return cv2.resize(np.dstack([P[y0:FOOT, x0:x1] * cover[..., None], cover]).astype(np.float32), None, fx=LARGER, fy=LARGER, interpolation=cv2.INTER_CUBIC).clip(0, 255)

    stand(FAR); haze = ease((Y - 770) / 90)[..., None] * 0.9; out = out * (1 - haze) + np.array((158, 174, 210), np.float32) * haze
    left = own(0, 560, 440, lambda x, y: np.where(y < 716, np.where(x < 400, 99, np.minimum(494 - x, 105 - np.hypot(x - 400, y - 750))), 494 + np.clip((y - 716) * 3, 0, 70) - x)); lay(out, left, 0, FOOT - left.shape[0])
    right = own(430, 768, 380, lambda x, y: x - 505 - np.clip((y - 660) * 0.9, 0, 40) + np.clip((y - 735) * 4, 0, 90)); lay(out, right, W - right.shape[1], FOOT - right.shape[0])
    stand(NEAR)
    out = floor(out, ROWS[0], 170, ((60, 150, 24), (250, 120, 20), (430, 110, 22), (600, 130, 16), (800, 170, 36), (1010, 130, 18), (1210, 150, 26), (1400, 120, 16), (1590, 170, 34), (1800, 140, 20), (1990, 140, 28)), lambda x: x * 0 + FOOT, ((60, 1.5), (300, 1.3), (20, 1.6)))
    out = floor(out, ROWS[1], 230, ((40, 210, 40), (330, 190, 34), (560, 120, 58), (820, 240, 48), (1130, 210, 66), (1420, 190, 40), (1660, 170, 62), (1930, 230, 74)), lambda x: x * 0 + 1000, ((0, 1.7), (250, 1.55)))
    return floor(out, ROWS[2], 250, ((180, 420, 60), (720, 360, 46), (1220, 380, 40), (1650, 330, 34), (2010, 260, 44)), lambda x: 1110 + 70 * np.sin((x - 500) / W * np.pi), ((0, 1.9), (180, 1.8)))


if __name__ == '__main__':
    picture = Image.fromarray(land().clip(0, 255).round().astype(np.uint8)); picture.save(ART / 'encounter-sky-wide.webp', quality=84, method=6); print(picture.size)
