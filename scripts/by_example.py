"""New ground in the hand of a painting we have: a plan says where it is light and where it lies in shade, and pieces of the painting are laid over each other that look like it there.
Where two pieces meet, the seam runs freely round tufts and strokes along the way on which they differ least (a cut through a graph), so nothing of a grid is left.
Only the strokes are taken from the pieces, that is how each px differs from its neighbours; the tones are found afterwards, all at once, so that they follow the plan and no seam has a step.

Pictures are Lab x 100 (tone.py), float32. A source is (picture, taken: where it may be taken from, first: the row of the plan its first row belongs to).
"""
import cv2
import numpy as np
from scipy.fft import dctn, idctn
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import breadth_first_order, maximum_flow

SOFT = 5                     # px: the plan and the painting are compared without their strokes
SMALL = 3                    # pieces are looked for in pictures so much smaller; the last px are found beside what was found there
FIRM = 1 << 20


def unlike(old, new):
    """How far their strokes differ; whether one is lighter all over does not matter."""
    off = old - new
    return np.sqrt(((off - cv2.GaussianBlur(off, (0, 0), 12)) ** 2).sum(2))


def toned(right, below, plan, reach):
    """The picture whose px differ from their neighbours as they should, and which is like the plan at large. reach: px in which it may depart from it"""
    high, wide = plan.shape[:2]
    pull = 1 / reach ** 2
    change = np.zeros_like(plan)
    change[:, :-1] += right[:, :-1]
    change[:, 1:] -= right[:, :-1]
    change[:-1] += below[:-1]
    change[1:] -= below[:-1]
    waves = 4 - 2 * np.cos(np.pi * np.arange(high) / high)[:, None] - 2 * np.cos(np.pi * np.arange(wide) / wide)[None]
    return np.dstack([idctn(dctn(pull * plan[..., c] - change[..., c], norm='ortho') / (waves + pull), norm='ortho') for c in range(3)]).astype(np.float32)


def cut(old, new, must_old, must_new):
    """-> where the new piece is seen: True. Both agree best along the edge of that."""
    high, wide = old.shape[:2]
    apart, at = unlike(old, new), np.arange(high * wide).reshape(high, wide)
    ways = [(at[:, :-1], at[:, 1:], apart[:, :-1] + apart[:, 1:]), (at[:-1], at[1:], apart[:-1] + apart[1:])]
    a, b = [np.concatenate([way[n].ravel() for way in ways]) for n in (0, 1)]
    cost = np.concatenate([way[2].ravel() for way in ways]) * 16 + 2
    begin, end = high * wide, high * wide + 1
    olds, news = at[must_old], at[must_new]
    rows = np.concatenate([a, b, np.full(len(olds), begin), news])
    columns = np.concatenate([b, a, olds, np.full(len(news), end)])
    room = np.concatenate([cost, cost, np.full(len(olds) + len(news), FIRM)]).astype(np.int32)
    graph = coo_matrix((room, (rows, columns)), shape=(end + 1, end + 1)).tocsr()
    left = graph - maximum_flow(graph, begin, end).flow
    left.data[left.data < 0] = 0
    left.eliminate_zeros()
    reached = np.zeros(end + 1, bool)
    reached[breadth_first_order(left, begin, return_predecessors=False)] = True
    return ~reached[:-2].reshape(high, wide)


def painted(plan, sources, seed=1, piece=(150, 220), step=(84, 124), mends=26, follows=2.2, rows=50, reach=60, placed=()):
    """plan: the picture without strokes. follows: how closely it is kept to; rows: how far up or down from its own place a piece may be taken;
    reach: px, how freely the tones of the painting stay beside those of the plan; placed: pieces that belong to one place, [(picture, what of it must be seen, y, x)]."""
    rng, (high, wide), (tall, broad) = np.random.default_rng(seed), plan.shape[:2], piece
    soft = lambda picture: cv2.GaussianBlur(picture, (0, 0), SOFT)
    goal = np.pad(soft(plan.astype(np.float32)), ((0, tall), (0, broad), (0, 0)), 'edge')
    plan = plan.astype(np.float32).copy()
    out, there, seams = np.zeros(goal.shape, np.float32), np.zeros(goal.shape[:2], bool), np.zeros(goal.shape[:2], np.float32)
    sources = [(one[0].astype(np.float32), *one[1:]) for one in sources]
    less = lambda picture: cv2.resize(np.float32(picture), None, fx=1 / SMALL, fy=1 / SMALL, interpolation=cv2.INTER_AREA)
    lacks = [1 - np.float32(one[1]) for one in sources]
    tiny = [(less(one[0]), less(soft(one[0])), less(lack)) for one, lack in zip(sources, lacks)]
    used = [np.zeros(one[2].shape, np.float32) for one in tiny]

    right, below = np.zeros_like(out), np.zeros_like(out)

    def lay(y, x, heart):
        old, has = out[y:y + tall, x:x + broad], there[y:y + tall, x:x + broad]
        best, share, wanted = None, less(has), less(goal[y:y + tall, x:x + broad])
        known, open_ = np.float32(share > 0.99), np.float32(share <= 0.99)
        seen = less(old) * known[..., None]
        for n, (picture, calm, lack) in enumerate(tiny):
            price = follows * cv2.matchTemplate(calm, wanted, cv2.TM_SQDIFF) / known.size
            if known.any(): price += cv2.matchTemplate(picture, seen, cv2.TM_SQDIFF, mask=np.repeat(known[..., None], 3, 2)) / known.sum()
            if open_.any(): price += 1e4 * (cv2.matchTemplate(lack, open_, cv2.TM_CCORR) > 0.3)
            price += 40 * cv2.matchTemplate(lack, np.ones_like(known), cv2.TM_CCORR) / known.size
            away = np.abs(np.arange(price.shape[0])[:, None] * SMALL + sources[n][2] - y)
            price += (np.maximum(0, away - rows) / 10) ** 2 + used[n][:price.shape[0], :price.shape[1]] + rng.random(price.shape)
            spot = np.unravel_index(np.argmin(price), price.shape)
            if best is None or price[spot] < best[0]: best = (price[spot], n, spot)
        _, n, spot = best
        down, across = np.ogrid[:used[n].shape[0], :used[n].shape[1]]
        used[n][:] += 90 * np.exp(-((down - spot[0]) * SMALL / 45) ** 2 - ((across - spot[1]) * SMALL / 70) ** 2)      # the same piece is not seen twice side by side
        picture = sources[n][0]
        a, b = [min(spot[i] * SMALL, picture.shape[i] - piece[i]) for i in (0, 1)]
        if has.any():
            up, left = max(0, a - SMALL), max(0, b - SMALL)
            off = cv2.matchTemplate(picture[up:a + SMALL + tall, left:b + SMALL + broad], old, cv2.TM_SQDIFF, mask=np.repeat(np.float32(has)[..., None], 3, 2))
            by = np.unravel_index(np.argmin(off), off.shape)
            a, b = up + by[0], left + by[1]
        new, fits = sources[n][0][a:a + tall, b:b + broad], lacks[n][a:a + tall, b:b + broad] < 0.5
        join(y, x, new, ~has | (heart if heart is not None else False), ~fits)

    def join(y, x, new, must_new, must_old):
        size = new.shape[:2]
        at = (slice(y, y + size[0]), slice(x, x + size[1]))
        old, has, rim = out[at], there[at], np.zeros(size, bool)
        rim[:2] = rim[-2:] = rim[:, :2] = rim[:, -2:] = True
        must_old = has & (rim | must_old)
        must_new = must_new & ~must_old
        if not must_old.any(): shown = np.ones(size, bool)
        elif not must_new.any(): return
        else: shown = cut(old, new, must_old, must_new)
        share = np.where(has, cv2.GaussianBlur(np.float32(shown), (0, 0), 1.1), 1)[..., None]
        apart = unlike(old, new) * has
        across_, down_ = np.zeros_like(new), np.zeros_like(new)
        across_[:, :-1], down_[:-1] = np.diff(new, axis=1), np.diff(new, axis=0)
        for whole, own in ((right, across_), (below, down_)): whole[at][shown] = own[shown]
        edge = cv2.dilate(np.uint8(shown), np.ones((3, 3))) != cv2.erode(np.uint8(shown), np.ones((3, 3)))
        seams[at] = np.where(edge, apart, np.where(shown, 0, seams[at]))
        out[at], there[at] = old * (1 - share) + new * share, True
        return shown

    for y in range(0, high, step[0]):
        for x in range(0, wide, step[1]): lay(y, x, None)
    down, across = np.mgrid[:tall, :broad]
    heart = np.hypot((down - tall / 2) / (tall * 0.2), (across - broad / 2) / (broad * 0.2)) < 1
    for _ in range(mends):                                                                        # where a seam shows most, another piece is laid over it
        worst = cv2.boxFilter(seams[:high, :wide], -1, (61, 41), normalize=False)
        y, x = np.unravel_index(np.argmax(worst), worst.shape)
        y, x = min(max(0, y - tall // 2), high), min(max(0, x - broad // 2), wide)
        before = seams[y:y + tall, x:x + broad].copy()
        lay(y, x, heart)
        seams[y:y + tall, x:x + broad] = np.where(seams[y:y + tall, x:x + broad] >= before.max(), before * 0.5, seams[y:y + tall, x:x + broad] * 0.8)
    for picture, must, y, x in placed:
        shown = np.float32(join(y, x, picture.astype(np.float32), must, np.zeros(must.shape, bool)))[:high - y, :wide - x, None]
        own = plan[y:y + must.shape[0], x:x + must.shape[1]]
        own[:] = own * (1 - shown) + picture[:shown.shape[0], :shown.shape[1]] * shown
    return toned(right[:high, :wide], below[:high, :wide], plan, reach)
