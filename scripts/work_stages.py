"""What the painter left standing in the earlier pictures of a building in a valley, or put there in the wrong number, set right (cut-works.py): each function gets and gives the three pictures of one building,
as it is after its first, second and last step. All measures are points of the paintings, 1024 wide and high.
"""
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

# the stones of the painted sundial, where their feet stand; the four with a crystal go to 12, 3, 6 and 9
CRYSTALS, PLAIN = [(680, 330), (855, 602), (497, 790), (255, 378)], [(797, 398), (861, 494), (609, 782), (393, 780), (266, 718), (187, 621), (175, 498), (524, 295)]
LANTERN, POSTS = (212, 276, 278, 354), [(381, 326), (499, 355), (762, 368)]  # of the ice slide: left, top, right, foot of the one that is painted, and the posts that carry one more each: the middle of their tops
RING, STONE = (517, 548, 345, 243), (52, 100, 22)  # its middle and half its width and height; a stone reaches so far to the sides, up and down from its foot
POINTER, SHADOW, FOOT = [(636, 188), (664, 192), (548, 496), (520, 512), (468, 514), (468, 484)], [(510, 495), (548, 490), (784, 600), (780, 628), (500, 522)], (503, 500)
LOW = 0.42  # it was painted almost from above, but on the map it is seen from low over the ground: so high is the floor then, for its painted height
HUB = (480, 325)  # of the windmill
UPPER_RIGHT, BESIDE = [(470, 311), (548, 228), (695, 45), (718, 42), (770, 76), (760, 98), (577, 256), (493, 321)], [(500, 20), (800, 20), (800, 345), (505, 345), (470, 311)]  # its arm there, and all the room the cloth takes beside it
UPPER_LEFT, UNDER = [(254, 144), (300, 82), (318, 88), (490, 294), (469, 316), (434, 272), (382, 296)], [(370, 250), (470, 315), (455, 335), (400, 335)]
LOWER_LEFT = [(415, 355), (468, 392), (362, 590), (300, 660), (215, 560)]
FLIPPED = (1.12, 1.3)  # the lower left arm is the upper left one turned over: so much wider and higher
SAIL = [(488, 150), (560, 130), (690, 440), (700, 474), (674, 480), (674, 556), (320, 556)]  # the room for the sail, without the lantern and the ropes to both sides of it
MAST = (505, 538)  # from its left side to its right
TOWER, BASE = 402, 556  # where the lighthouse ends after its second step, and after its first
HALO = (0, 150, 442, 270)  # beside its lamp: painted light, which would be a grey patch once it is cut out
HEARTH, WARM = (505, 760, 95, 80), (520, 720, 270, 230)  # the fire of the smithy, and how far its light reaches: middle, half width and height


def lab(paint): return cv2.cvtColor(np.float32(paint) / 255, cv2.COLOR_RGB2LAB)


def inside(polygon, like):
    room = Image.new('L', like.shape[1::-1])
    ImageDraw.Draw(room).polygon(polygon, fill=255)
    return np.asarray(room) > 0


def laid(under, over, mask, soft=0.8):
    share = ndi.gaussian_filter(mask.astype(np.float32), soft)[..., None]
    return under * (1 - share) + over * share


def bare_arms(states):
    """The windmill has its arms, but no cloth on them yet."""
    tower, _, last = states
    seen = lab(last)
    cloth = ndi.binary_dilation((seen[..., 0] > 72) & (seen[..., 2] > 5.5), iterations=2) & ~(seen[..., 0] < 46)
    arm = inside(UPPER_LEFT, last) & (np.abs(seen - lab(tower)).sum(-1) > 9)
    gone = (inside(BESIDE, last) & ~inside(UPPER_RIGHT, last)) | (inside(UPPER_RIGHT, last) & cloth) | (inside(UNDER, last) & ~inside(UPPER_LEFT, last)) | inside(LOWER_LEFT, last)
    bare = laid(last, tower, gone, 0.6)
    (x, y), (wide, high) = HUB, FLIPPED
    turned = np.float32([[wide, 0, x - wide * x], [0, -high, y + high * y]])
    size = last.shape[1::-1]
    bare = laid(bare, cv2.warpAffine(last, turned, size, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), cv2.warpAffine(arm.astype(np.float32), turned, size) > 0.5, 0.6)
    return [tower, bare, last]


def without_sail(states):
    """The boat has its mast, but no sail yet."""
    hull, mast, last = states
    seen, ground = lab(mast), np.median(lab(mast)[:12].reshape(-1, 3), 0)
    columns = np.arange(mast.shape[1])[None, :]
    rope = (np.hypot(seen[..., 1] - ground[1], seen[..., 2] - ground[2]) > 11) | (seen[..., 0] < ground[0] - 30)
    gone = inside(SAIL, mast) & ~((columns > MAST[0]) & (columns < MAST[1])) & ~rope
    return [hull, laid(mast, np.full_like(mast, np.median(mast[:12].reshape(-1, 3), 0)), gone, 0.6), last]


def ending(tower, mask, y):
    """A round tower that ends at the height y, open at the top. -> its picture, and what of it is no ground"""
    columns = np.where(mask[y])[0]
    left, right = columns[0], columns[-1]
    x, wide, high, rim = (left + right) / 2, (right - left) / 2, (right - left) * 0.085, 0.8
    four = 4
    size = (tower.shape[1] * four, tower.shape[0] * four)
    oval = lambda by: [(x - wide * by) * four, (y - high * by * (1 if by == 1 else 0.92)) * four, (x + wide * by) * four, (y + high * by * (1 if by == 1 else 0.92)) * four]
    top = Image.new('L', size)
    ImageDraw.Draw(top).ellipse(oval(1), fill=255)
    top = np.asarray(top.resize(tower.shape[1::-1], Image.LANCZOS)).astype(np.float32)[..., None] / 255
    stone = np.roll(tower, -round(high * 2.2), 0)  # the rim is of the same stone as the wall under it, in the light from above
    lines = Image.new('RGBA', size)
    pen = ImageDraw.Draw(lines)
    pen.ellipse(oval(1), outline=(58, 48, 50, 255), width=2 * four)
    pen.ellipse(oval(rim), fill=(84, 78, 84, 255), outline=(58, 48, 50, 255), width=2 * four)
    pen.chord(oval(rim * 0.98), 200, 340, fill=(110, 103, 106, 255))
    for i in range(14):
        a = 0.2 + i * 2 * np.pi / 14
        pen.line([((x + wide * k * np.cos(a)) * four, (y + high * k * np.sin(a)) * four) for k in (rim, 0.99)], fill=(74, 63, 64, 230), width=round(1.4 * four))
    lines = np.asarray(lines.resize(tower.shape[1::-1], Image.LANCZOS)).astype(np.float32)
    ground = np.median(tower[:12].reshape(-1, 3), 0)
    ended = tower.copy()
    ended[:y] = ground
    ended = ended * (1 - top) + np.clip(stone * 1.06, 0, 255) * top
    share = lines[..., 3:] / 255
    below = mask.copy()
    below[:y] = False
    return ended * (1 - share) + lines[..., :3] * share, below | (top[..., 0] > 0.5)


def lighthouse(last, mask):
    """Only its last picture is painted: a round tower is easily ended lower. -> the three pictures, and what of each is no ground"""
    last = last.copy()
    left, top, right, foot = HALO
    last[top:foot, left:right] = np.median(last[:12].reshape(-1, 3), 0)
    whole = mask.copy()
    whole[top:foot, left:right] = False
    return zip(ending(last, mask, BASE), ending(last, mask, TOWER), (last, whole))


def cold_hearth(states):
    """The fire is lit with the last step; until then there are only dark coals."""
    rows, columns = np.mgrid[:1024, :1024]
    near = lambda x, y, wide, high: np.clip(1.6 - 1.6 * np.hypot((columns - x) / wide, (rows - y) / high), 0, 1)[..., None]
    fire, warm = near(*HEARTH), near(*WARM)
    cold = []
    for state in states[:2]:
        grey = state.mean(-1, keepdims=True)
        burning = np.maximum(fire * np.clip((state[..., :1] - state[..., 2:] - 40) / 60, 0, 1), np.clip(fire * 2, 0, 1) * np.clip((grey - 150) / 40, 0, 1))
        dark = state * (1 - warm * 0.75) + (grey * np.float32([0.92, 0.94, 1.0])) * warm * 0.75
        cold.append(dark * (1 - burning) + (30 + grey * 0.18) * burning)
    return [*cold, states[2]]


def body(mask, near):
    """The largest firm piece of a mask with what is so near to it, without what hangs on it by a thread."""
    parts, count = ndi.label(ndi.binary_opening(mask, iterations=3))
    return mask & ndi.binary_dilation(parts == 1 + np.argmax(ndi.sum(mask, parts, range(1, count + 1))), iterations=near)


def sundial(floor, stands, last):
    """A stone for each hour, no more and no less: the twelve stones and the pointer are taken out of the painting and set round the empty floor. stands: the same with its stones, but without the pointer."""
    unlike = lambda one, by: ndi.gaussian_filter(np.abs(lab(last) - lab(one)).sum(-1), 1.2) > by
    other = ndi.binary_opening(unlike(floor, 26), iterations=1)
    x0, y0, rx, ry = RING
    rows, columns = np.mgrid[:floor.shape[0], :floor.shape[1]]
    pieces = []
    for i, (x, y) in enumerate(CRYSTALS + PLAIN):
        side, up, down = STONE
        near = (abs(columns - x) < side) & (rows > y - up) & (rows < y + down)
        parts, _ = ndi.label(other & near)
        found = [parts[r, c] for r in range(y - 60, y - 10, 6) for c in range(x - 14, x + 15, 7) if parts[r, c]]
        pieces.append(((x, y), body(ndi.binary_fill_holes(parts == max(set(found), key=found.count)), 9)))
    hours = {0: 0, 3: 1, 6: 2, 9: 3}
    free = [h for h in range(12) if h not in hours]
    at = lambda h: (x0 + rx * np.sin(h * np.pi / 6), y0 - ry * LOW * np.cos(h * np.pi / 6))
    rest = set(range(4, 12))
    for h in free:  # each takes the stone that stood nearest, for light and size
        hours[h] = min(rest, key=lambda n: np.hypot(pieces[n][0][0] - at(h)[0], (pieces[n][0][1] - y0) * LOW + y0 - at(h)[1]))
        rest.discard(hours[h])
    flat = lambda paint: cv2.warpAffine(np.float32(paint), np.float32([[1, 0, 0], [0, LOW, y0 * (1 - LOW)]]), floor.shape[1::-1], flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
    floor = flat(floor)
    stones = floor.copy()
    for h in sorted(hours, key=lambda h: at(h)[1]):
        (x, y), mask = pieces[hours[h]]
        dx, dy = round(at(h)[0] - x), round(at(h)[1] - y)
        soft = np.roll(ndi.gaussian_filter(mask.astype(np.float32), 0.8), (dy, dx), (0, 1))[..., None]
        stones = stones * (1 - soft) + np.roll(last, (dy, dx), (0, 1)) * soft
    new = unlike(stands, 9)
    shade = laid(stones, flat(last), flat(new & inside(SHADOW, last)) > 0.5)
    down = round((FOOT[1] - y0) * LOW + y0 - FOOT[1])
    pointer = np.roll(body(ndi.binary_fill_holes(new & inside(POINTER, last)), 3), down, 0)
    return [floor, stones, laid(shade, np.roll(last, down, 0), pointer)]


def lanterns(states):
    """The slide gets its lanterns last, and one on each post in front."""
    first, second, last = states
    left, top, right, foot = LANTERN
    first[top:foot, left:right] = second[top:foot, left:right]
    changed = ndi.gaussian_filter(np.abs(lab(last) - lab(second)).sum(-1), 0.8)[top:foot, left:right] > 8
    parts, count = ndi.label(changed)
    mask = ndi.binary_fill_holes(parts == 1 + np.argmax(ndi.sum(changed, parts, range(1, count + 1))))
    rows, columns = np.where(mask.any(1))[0], np.where(mask.any(0))[0]
    mask, one = mask[:rows[-1] + 1, columns[0]:columns[-1] + 1], last[top:foot, left:right][:rows[-1] + 1, columns[0]:columns[-1] + 1].copy()
    soft = ndi.gaussian_filter(mask.astype(np.float32), 0.7)[..., None]
    for x, y in POSTS:
        at = np.s_[y - one.shape[0] + 6:y + 6, x - one.shape[1] // 2:x - one.shape[1] // 2 + one.shape[1]]
        last[at] = last[at] * (1 - soft) + one * soft
    return states
