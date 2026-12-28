"""A ground without end, sewn together from pieces of a painting: every piece is chosen to fit its neighbours and cut along the line where
the two differ least. It goes on over all four edges. What is light and what lies in shade follows a plan, so there are broad drifts."""
import cv2, numpy as np

STEP, OVER, SMALL = 64, 60, 4  # px: the pieces lie so far apart, reach so far over their neighbours, are compared so much smaller

def drifts(size, seed, cells=(3, 7), shares=(0.65, 0.35)):
    """Clouds that go on over the edges, -1..1. size: (height, width)."""
    rng, total = np.random.default_rng(seed), np.zeros(size, np.float32)
    for n, share in zip(cells, shares):
        small = rng.normal(size=(n, n)).astype(np.float32); big = cv2.copyMakeBorder(small, 3, 3, 3, 3, cv2.BORDER_WRAP)
        fy, fx = size[0] / n, size[1] / n
        y, x = np.mgrid[0:size[0], 0:size[1]].astype(np.float32); total += share * cv2.remap(big, (x + 0.5) / fx + 2.5, (y + 0.5) / fy + 2.5, cv2.INTER_CUBIC)
    return np.clip(total / (np.abs(total).max() + 1e-6) * 1.15, -1, 1)

def seam(cost):
    """Down through cost the cheapest way: for each row the column."""
    total = cost.copy()
    for y in range(1, len(total)):
        up = np.pad(total[y - 1], 1, constant_values=np.inf); total[y] += np.minimum(np.minimum(up[:-2], up[1:-1]), up[2:])
    way = [int(np.argmin(total[-1]))]
    for y in range(len(total) - 2, -1, -1):
        x = way[-1]; lo = max(0, x - 1); way.append(lo + int(np.argmin(total[y, lo:x + 2])))
    return np.array(way[::-1])

def quilt(source, good, size, seed, plan=0.7, repeat=0.05, calm=0.3):
    """source: float RGB. good: where it may be taken from. size: (height, width), whole numbers of STEP."""
    rng, side, (high, wide) = np.random.default_rng(seed), STEP + OVER, size
    looks, whole, spots = [], [], []
    for s, g in ((source, good),):
        full = cv2.boxFilter(g.astype(np.float32), -1, (side, side), anchor=(0, 0), normalize=True, borderType=cv2.BORDER_CONSTANT)
        for y in range(0, s.shape[0] - side, 4):
            for x in range(0, s.shape[1] - side, 4):
                if full[y, x] > 0.985: piece = s[y:y + side, x:x + side]; whole.append(piece); spots.append((x, y)); looks.append(cv2.resize(piece, None, fx=1 / SMALL, fy=1 / SMALL, interpolation=cv2.INTER_AREA))
    looks, spots = np.stack(looks), np.array(spots, np.float32); busy = np.array([np.abs(cv2.Laplacian(one, cv2.CV_32F)).mean() for one in looks]); busy = (busy - busy.mean()) / busy.std(); light = looks.mean((1, 2, 3)); light = (light - light.mean()) / light.std(); used = np.zeros(len(looks)); print(len(looks), 'pieces to choose from')
    out, there, goal, lively = np.zeros((high, wide, 3), np.float32), np.zeros((high, wide), bool), drifts(size, seed), drifts(size, seed + 1, (5, 11))
    for j in range(high // STEP):
        for i in range(wide // STEP):
            rows, columns = np.arange(j * STEP, j * STEP + side) % high, np.arange(i * STEP, i * STEP + side) % wide; at = np.ix_(rows, columns); old, has = out[at], there[at]
            o, h = cv2.resize(old, None, fx=1 / SMALL, fy=1 / SMALL, interpolation=cv2.INTER_AREA), cv2.resize(has.astype(np.float32), None, fx=1 / SMALL, fy=1 / SMALL, interpolation=cv2.INTER_AREA) > 0.99
            off = ((looks - o) ** 2 * h[..., None]).sum((1, 2, 3)) / max(1, h.sum()) if h.any() else np.zeros(len(looks))
            price = off * 100 + plan * 0.35 * (light - 1.3 * goal[at].mean()) ** 2 + calm * 0.35 * (busy - lively[at].mean() * 1.6 + 0.7) ** 2 + used * repeat * 20
            pick = rng.choice(np.argsort(price)[:4]); used *= 0.99; used += np.exp(-((spots - spots[pick]) ** 2).sum(1) / (2 * 26 ** 2)); piece = whole[pick]
            take = np.ones((side, side), np.float32); apart = ((piece - old) ** 2).sum(2)
            for turn, near in ((0, has[side // 2, 2]), (1, has[2, side // 2]), (2, has[side // 2, -3]), (3, has[-3, side // 2])):  # left, top, right, bottom
                if not near: continue
                cost = np.rot90(apart, turn)[:, :OVER].copy(); known = np.rot90(has, turn)[:, :OVER]
                cost[~known] = 0.3; way = seam(cost + 1e-3); keep = np.ones((side, side), np.float32)
                x = np.arange(side)[None]; keep = np.clip((x - way[:, None]) / 2.5 + 0.5, 0, 1).astype(np.float32); take = np.minimum(take, np.rot90(keep, -turn))
            take[~has] = 1; out[at] = old * (1 - take[..., None]) + piece * take[..., None]; there[at] = True
    return out
