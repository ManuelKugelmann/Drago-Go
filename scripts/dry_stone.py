"""Old walls of field stones without mortar, by code, for everything in the garden that is held by one (paint-farm-wall.py, paint-lawn.py, lay-land-wall.py).

built():   lays them as a mason does: always into the lowest gap, each on those under it. So there are courses that are none, large ones beside small ones, and an upper edge that rises and sinks.
tumbled(): stones that have fallen out of such a wall.
tuft():    grass that grows up at its foot.
painted(): light from the upper left on what looks up, shade under what stands out, and the weather: dark runs under the crown, a damp foot, moss where water stays, lichen on the dry faces.
All of it goes on without a seam from side to side.
"""
import cv2
import numpy as np

FINE = 2  # drawn so much larger
JOINT = 1.5  # px between two stones, to each side
# what the stones are made of, and how often each kind is found; RGB
KINDS = np.float32([(158, 150, 136), (146, 146, 144), (172, 160, 138), (132, 134, 138), (150, 132, 112), (184, 176, 160)])
OFTEN = np.array([0.3, 0.24, 0.18, 0.13, 0.08, 0.07])
INK, EARTH = np.float32((58, 48, 46)), np.float32((78, 68, 60))
MOSS = np.float32([(62, 76, 44), (96, 112, 58), (142, 152, 84)])  # from its shade to its light
LICHEN = np.float32([(192, 192, 170), (186, 164, 96)])
SUN, SHADE = np.float32((255, 244, 214)), np.float32((70, 66, 82))


def smooth(v):
    v = np.clip(v, 0, 1)
    return v * v * (3 - 2 * v)


def blurred(field, across, down=None):
    """field goes on from side to side, not from top to bottom."""
    pad = min(int(across * 3) + 2, field.shape[1])
    wide = np.concatenate([field[:, -pad:], field, field[:, :pad]], 1).astype(np.float32)
    return cv2.GaussianBlur(wide, (0, 0), sigmaX=across, sigmaY=across if down is None else down, borderType=cv2.BORDER_REPLICATE)[:, pad:pad + field.shape[1]]


def noise(rng, shape, across, down=None):
    """Patches of so many px, mostly between -2 and 2. Large patches are made small and enlarged."""
    high, wide = shape
    step_x, step_y = (max(1, int(one / 3)) for one in (across, across if down is None else down))
    small = (max(4, -(-high // step_y)), max(8, round(wide / step_x)))
    field = blurred(rng.standard_normal(small, np.float32), across * small[1] / wide, (across if down is None else down) / step_y)
    if small != shape:
        pad = 3
        field = np.concatenate([field[:, -pad:], field, field[:, :pad]], 1)
        field = cv2.resize(field, (round(wide * (1 + 2 * pad / small[1])), high), interpolation=cv2.INTER_CUBIC)
        left = (field.shape[1] - wide) // 2
        field = field[:, left:left + wide]
    return field / field.std()


def built(wide, high, crown, rng, small=1.0):
    """-> which stone every point belongs to (-1: none), and of every stone: middle x, middle y, half its width, half its height, its kind, how far it stands out, 0..1.
    crown: how high the wall is at every px across, px from below. small: size of the stones."""
    lies, own, stones = np.zeros(wide), np.full((high, wide), -1, np.int32), []

    def put(columns, low, top, stone):
        for column, a, b in zip(columns, low, top):
            own[max(0, high - int(round(b))):max(0, high - int(round(a))), column] = len(stones)
        stones.append(stone)

    while (crown > lies).any():
        x = int(np.where(crown > lies, lies, 1e9).argmin())
        level, left, right = lies[x], 0, 0
        while left < 260 * small and lies[(x - left - 1) % wide] <= level + 13 * small:  # how far the ground is about as low, to both sides
            left += 1
        while right < 260 * small and lies[(x + right + 1) % wide] <= level + 13 * small:
            right += 1
        room, low = left + right + 1, level < 26 * small
        full = min(lies[(x - left - 1) % wide], lies[(x + right + 1) % wide]) if room < wide else 0
        if room < 22 * small and full - level < 15 * small:  # too small for a stone of its own: earth fills it up to its neighbours, but for the uppermost
            at = np.arange(x - left, x + right + 1) % wide
            inner = at if level < crown[x] - 16 * small else at[:0]
            put(inner, lies[inner], np.full(len(inner), full), (x + (right - left) / 2, high - (level + full) / 2, room / 2, max(2, (full - level) / 2), 0, 0.1))
            lies[at] = np.maximum(lies[at], full + 0.5)
            continue
        want = rng.gamma(5, 15 if low else 11.5) * small + 14 * small
        tall = np.clip(rng.gamma(9, 3.9), 19, 62) * small * (1.25 if low else 1)
        if room < 22 * small:  # a narrow one between two large ones
            want, tall = room, min(tall, (full - level) * rng.uniform(0.5, 1) + 4)
        elif room - want < 26 * small:
            want = room if room < 150 * small else room / 2
        want = int(min(want, room))
        tall = min(tall, want * 0.95 + 8 * small, max(20 * small, crown[x] - level + 5 * small))
        start = x - left if rng.random() < 0.5 else x + right - want + 1
        at, t = np.arange(start, start + want) % wide, np.linspace(-1, 1, want)
        ends = np.maximum(np.abs(t) - rng.uniform(0.5, 0.8), 0) / 0.4
        lean = rng.normal(0, 0.07) * tall
        top = level + tall - ends ** 2 * tall * rng.uniform(0.12, 0.3) + lean * t + rng.normal(0, 0.05) * tall * np.sin(t * 3 + rng.uniform(0, 6))
        top = np.maximum(top, lies[at] + 5 * small)
        put(at, lies[at], top, (start + want / 2, high - (level + tall / 2), want / 2, tall / 2, rng.choice(len(KINDS), p=OFTEN), rng.random()))
        lies[at] = top
    return own, np.array(stones)


def tumbled(wide, high, rng, small=1.0):
    """A few stones beside each other, every one tilted its own way, one or two on top. -> as built()"""
    own, stones, spots, x = np.full((high, wide), -1, np.int32), [], [], 10 * small
    while x < wide - 44 * small:  # along the ground, some nearer than others
        half = rng.uniform(13, 30) * small
        tall = half * rng.uniform(0.5, 0.82)
        spots.append((x + half, high - tall * 0.86 - rng.uniform(0, 9) * small, half, tall))
        x += half * 2 * rng.choice((0.72, 0.95, 1.5))
    for left, right in zip(spots, spots[1:]):  # and in some of the hollows between two of them
        if rng.random() < 0.6 and right[0] - left[0] < (left[2] + right[2]) * 1.02:
            tall = rng.uniform(9, 13) * small
            spots.insert(0, ((left[0] + right[0]) / 2, high - min(left[3], right[3]) * 1.6 - tall * 0.8, rng.uniform(14, 22) * small, tall))
    spots.sort(key=lambda spot: spot[1] + spot[3])  # the nearest last
    for cx, cy, half, tall in spots:
        turn, count = rng.normal(0, 0.26), rng.integers(5, 8)
        angles = (np.arange(count) + rng.uniform(-0.28, 0.28, count)) / count * 2 * np.pi
        square = lambda v: np.sign(v) * np.abs(v) ** 0.6
        around = np.stack([square(np.cos(angles)) * half, square(np.sin(angles)) * tall], 1) * rng.uniform(0.92, 1.16, (count, 1))
        around = around @ np.float32([(np.cos(turn), np.sin(turn)), (-np.sin(turn), np.cos(turn))]) + (cx, cy)
        cv2.fillPoly(own, [around.round().astype(np.int32)], len(stones))
        stones.append((cx, cy, half, tall, rng.choice(len(KINDS), p=OFTEN), rng.random()))
    return own, np.array(stones)


def parted(own, count, rng, small):
    """Each stone a little smaller than its place, with round and uneven corners. -> which one is seen, how far inside of it every point is, px"""
    high, wide = own.shape
    deep, seen, pad, corner = np.zeros((high, wide), np.float32), np.full(own.shape, -1, np.int32), min(170, wide), 4.2 * small * FINE
    whole = np.concatenate([own[:, -pad:], own, own[:, :pad]], 1)
    rough = 0.9 * noise(rng, whole.shape, 9 * small * FINE) + 0.5 * noise(rng, whole.shape, 2.5 * FINE)
    for i in range(count):
        ys, xs = np.nonzero(whole == i)
        if not len(xs):
            continue
        if xs.max() - xs.min() > wide * 0.8:  # it is there twice, at both ends: the one that is whole
            half = xs > whole.shape[1] / 2
            half = half if half.sum() * 2 >= len(xs) else ~half
            xs, ys = xs[half], ys[half]
        x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5
        mask = np.zeros((y1 - y0, x1 - x0), np.float32)
        mask[ys - y0, xs - x0] = 1
        mask = cv2.GaussianBlur(mask, (0, 0), corner, borderType=cv2.BORDER_CONSTANT)
        a, b, c, d = max(0, y0), min(high, y1), max(0, x0), min(whole.shape[1], x1)
        inside = (mask[a - y0:b - y0, c - x0:d - x0] - 0.5) * 2.5 * corner - JOINT * FINE + rough[a:b, c:d]
        inside[whole[a:b, c:d] != i] = -1
        here = np.ix_(np.arange(a, b), (np.arange(c, d) - pad) % wide)
        part, name = deep[here], seen[here]
        more = inside > np.maximum(part, 0)
        part[more], name[more] = inside[more], i
        deep[here], seen[here] = part, name
    around = (np.concatenate([seen[:, -pad:], seen, seen[:, :pad]], 1) >= 0).astype(np.uint8)
    away = cv2.distanceTransform(around, cv2.DIST_L2, 5)[:, pad:pad + wide]
    return seen, np.minimum(np.maximum(deep, 0), away + 1)


def tuft(picture, middle, foot, size, green, rng, fine):
    """Blades that lean apart, into picture (RGBA, 0..255, `fine` times as large as the px of all the rest). foot(x): the row they grow at; green(light 0..1, x) -> RGB"""
    for n in range(22):
        t, x, long = np.linspace(0, 1, 7)[:, None], middle + rng.normal(0, 11) * size, rng.uniform(12, 38) * size
        lean = (x - middle) / 11 / size * 0.42 + rng.normal(0, 0.16)
        line = np.float32((x, foot(x) + rng.uniform(1, 6))) + t * np.float32((0, -long)) + t ** 2 * np.float32((lean * long, 0.16 * abs(lean) * long))
        aside = np.float32((rng.uniform(0.9, 1.9) * (0.6 + 0.4 * size), 0)) * (1 - t ** 1.6)
        blade = (np.concatenate([line - aside, (line + aside)[::-1]]) * fine * 16).round().astype(np.int32)
        cv2.fillPoly(picture, [blade], [*map(float, green(0.1 + 0.75 * n / 22 + rng.uniform(-0.1, 0.1), x)), 255.0], cv2.LINE_AA, 4)


def cracks(stones, shape, rng, size, small):
    lines = np.zeros(shape, np.float32)
    for i in rng.choice(len(stones), len(stones) // 3, replace=False):
        x, y, half, tall = stones[i][:4]
        turn = rng.uniform(0.6, 2.5) * rng.choice((-1, 1))
        px, py = x + rng.uniform(-0.6, 0.6) * half, y - np.sign(np.sin(turn)) * tall
        for n in range(rng.integers(3, 6)):
            turn += rng.normal(0, 0.35)
            nx, ny = px + np.cos(turn) * 5 * size, py + np.sin(turn) * 4 * size
            cv2.line(lines, (round(px), round(py)), (round(nx), round(ny)), 1.0, max(1, round((2.2 - 0.4 * n) * small)), cv2.LINE_AA)
            px, py = nx, ny
    return lines


def lichened(colour, stones, there, light, hand, fine, rng, size):
    """Pale rounds with a paler rim, on dry faces; into colour."""
    H, W = there.shape
    for _ in range(len(stones) // 2):
        x, y, half, tall = stones[rng.integers(len(stones))][:4]
        r = rng.uniform(2, 6.5) * size
        cx, cy, tone = x + rng.uniform(-0.6, 0.6) * half, y + rng.uniform(-0.6, 0.3) * tall, LICHEN[int(rng.random() < 0.25)]
        rows, across = np.arange(max(0, int(cy - 2 * r)), min(H, int(cy + 2 * r) + 1)), np.arange(int(cx - 2 * r), int(cx + 2 * r) + 1)
        here = np.ix_(rows, across % W)
        d = np.hypot(across[None] - cx, (rows[:, None] - cy) * 1.15) / r + 0.22 * fine[here] + 0.16 * hand[here]
        share = (smooth((1 - d) * 5) * (0.36 + 0.3 * smooth((d - 0.6) * 5)) * there[here])[..., None]
        colour[here] = colour[here] * (1 - share) + tone * (1 + 0.5 * np.clip(light[here], -0.6, 0.3)) * share


def painted(wide, high, crown, seed, small=1.0, damp=34, green=1.0, loose=False):
    """-> RGBA, 0..255, px as asked for; see-through over the crown. crown: px from below at every px across; damp: so high its foot is wet, px; green: how much moss.
    loose: no wall, stones that have fallen out of one (crown: how high they may lie)"""
    rng, W, H, size = np.random.default_rng(seed), wide * FINE, high * FINE, small * FINE
    edge_of = np.interp(np.arange(W) / FINE, np.arange(wide), crown) * FINE
    own, stones = tumbled(W, H, rng, size) if loose else built(W, H, edge_of, rng, size)
    seen, deep = parted(own, len(stones), rng, small)
    there = seen >= 0
    name = np.where(there, seen, 0)
    y, x = np.indices((H, W)).astype(np.float32)
    mx, my, half, tall, kind, out = (column[name].astype(np.float32) for column in stones.T)
    s, t = ((x - mx + W / 2) % W - W / 2) / half, (y - my) / tall  # where on its stone a point lies, -1..1
    of = lambda low, most: rng.uniform(low, most, len(stones)).astype(np.float32)[name]  # one number for every stone
    hand, fine, broad = noise(rng, (H, W), 7 * size, 2.6 * size), noise(rng, (H, W), 2.6 * FINE, 1.1 * FINE), noise(rng, (H, W), 26 * size, 15 * size)

    # its form in planes with broken edges: what looks up, the face, what looks down; some are broken at one side
    up = of(-0.62, -0.2) + of(-0.3, 0.3) * s + 0.13 * hand + 0.05 * fine
    down = of(0.42, 0.85) + of(-0.35, 0.3) * s + 0.14 * hand + 0.05 * fine
    side = of(0.45, 1.5) + of(-0.4, 0.4) * t + 0.12 * hand
    bright = of(-1.6, -0.6) + of(-0.3, 0.3) * t + 0.1 * hand
    sharp = 28 / size
    look = 0.05 * hand + 0.3 * smooth((up - t) * sharp) - 0.34 * smooth((t - down) * sharp) - 0.2 * smooth((s - side) * sharp) + 0.12 * smooth((bright - s) * sharp)
    edge = np.clip(deep / (5 * size), 0, 1)
    gy, gx = np.gradient(blurred(edge, 1.1 * size))
    look += np.clip((gx * 0.55 + gy) * 3.4 * size, -0.3, 0.34) * (1 - edge) * 1.5
    # shade that one stone throws on those below and beside it
    stands = np.where(there, 0.35 + 0.65 * out, 0) * smooth(deep / (3.5 * size))
    over = np.maximum.reduce([np.roll(np.pad(stands, ((n * FINE, 0), (0, 0)))[:H], n * FINE // 2, 1) for n in (3, 6, 9)])
    fallen = blurred(np.clip(over - stands, 0, 1), 1.6 * FINE)

    colour = KINDS[kind.astype(int)] * of(0.86, 1.13)[..., None] * (1 + of(-1, 1)[..., None] * np.float32((0.035, 0, -0.045)))
    colour = colour * (1 + 0.05 * np.round(broad * 1.6)[..., None] / 1.6 + 0.028 * fine[..., None])
    light = np.where(look > 0, look * 0.95, look * 1.05)[..., None]
    colour = np.where(light > 0, colour + (SUN - colour) * light, colour + (SHADE - colour) * -light)
    lines = cracks(stones, (H, W), rng, size, small) * there
    colour = colour * (1 - 0.5 * lines[..., None]) + (np.roll(lines, FINE, 0) * (1 - lines) * there)[..., None] * 16
    lichened(colour, stones, there, light, hand, fine, rng, size)

    # joints: earth in the shade, an uneven line of ink round every stone; under a stone there is no sky
    begins = np.where((own >= 0).any(0), (own >= 0).argmax(0), H)
    covered = np.maximum.accumulate(blurred(there.astype(np.float32), 2 * FINE, 0.1) > 0.3, 0) | ((own >= 0) & (y > begins + 9 * size))
    colour = np.where(there[..., None], colour, EARTH * (0.92 + 0.12 * hand[..., None]))
    thick = np.clip(1.1 + 0.5 * hand + 0.5 * smooth(-look * 3), 0.5, 2.3) * FINE
    line = np.exp(-(np.maximum(deep - 0.4 * FINE, 0) / thick) ** 2)[..., None] * 0.66
    colour = colour * (1 - line) + INK * line

    # the weather: down from the crown it runs, at the foot it is damp
    from_top, from_foot = y - (H - edge_of)[None], (H - y) / FINE
    runs = smooth(noise(rng, (H, W), 5 * size, 60 * size) * 0.5 - 0.1) * smooth(1 - from_top / (H * 0.62)) * 0.3
    wet = smooth((damp + 9 * noise(rng, (H, W), 22 * size, 6 * size) - from_foot) / (damp * 0.9))
    for much, takes in ((runs, (0.95, 0.9, 0.82)), (fallen, (0.62, 0.6, 0.5)), (wet, (0.42, 0.36, 0.4))):
        colour = colour * (1 - much[..., None] * np.float32(takes))

    # moss: cushions on what looks up and in the joints under it, most at the crown and at the foot, in some places none
    place = noise(rng, (H, W), 60 * size, 30 * size) * 0.5 + 0.75 * smooth(1 - from_top / (26 * size)) + 0.65 * wet - 0.16
    ledge = np.maximum(smooth((-0.35 - t) * 2.2) * there, blurred((~there & covered).astype(np.float32), 3 * size) * 0.9)
    rag = noise(rng, (H, W), 3.4 * size, 2.4 * size) * 0.6 + fine * 0.16
    cushion = blurred(np.clip((place * green + ledge * 1.25 + rag * 0.42 - 1.42) * 2.4, 0, 1) * (blurred(covered.astype(np.float32), 2.5 * FINE) > 0.22), 0.7 * FINE)
    share = smooth((cushion - 0.22) * 5)[..., None]
    gy, gx = np.gradient(blurred(cushion, 1.8 * size))
    lit = np.clip(0.5 + (gx * 0.5 + gy) * 5.5 * size + 0.13 * rag, 0, 1)
    lit = (np.round(lit * 4) / 4 * 0.7 + lit * 0.3)[..., None]
    tone = np.where(lit < 0.5, MOSS[0] + (MOSS[1] - MOSS[0]) * lit * 2, MOSS[1] + (MOSS[2] - MOSS[1]) * (lit * 2 - 1)) * (1 - 0.25 * wet[..., None])
    under = blurred((np.roll(share, 3 * FINE, 0) * (1 - share))[..., 0], FINE)
    colour = colour * (1 - 0.4 * under[..., None]) * (1 - share) + tone * share

    alpha = blurred(np.maximum(there if loose else there | covered, share[..., 0] > 0.4).astype(np.float32), 0.55 * FINE)
    done = np.dstack([colour.clip(0, 255) * alpha[..., None], alpha * 255]).astype(np.float32)
    done = cv2.resize(done, (wide, high), interpolation=cv2.INTER_AREA)
    done[..., :3] /= np.maximum(done[..., 3:] / 255, 1e-3)
    return done.clip(0, 255)
