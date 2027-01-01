"""What the painter left standing in the earlier pictures of a building in a valley, or put there in the wrong number, set right (cut-works.py): each function gets and gives the three pictures of one building,
as it is after its first, second and last step. All measures are points of the paintings, 1024 wide and high.
"""
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

# the stones of the painted sundial, along the outer side of their lines; the four with a crystal go to 12, 3, 6 and 9
CRYSTALS = [
    [(685, 257), (690, 259), (704, 274), (704, 325), (684, 337), (665, 330), (655, 321), (661, 269)],
    [(846, 533), (850, 528), (860, 526), (865, 528), (885, 548), (880, 566), (873, 598), (868, 607), (853, 610), (840, 605), (826, 597), (825, 586), (829, 570), (836, 552)],
    [(465, 740), (469, 735), (483, 735), (496, 730), (505, 732), (519, 735), (523, 740), (526, 765), (528, 785), (525, 792), (497, 795), (469, 793), (467, 780), (465, 755)],
    [(241, 299), (250, 304), (257, 309), (270, 316), (272, 322), (282, 357), (281, 367), (255, 386), (244, 381), (236, 375), (232, 355), (227, 333), (233, 322), (236, 307)],
]
PLAIN = [
    [(800, 328), (805, 330), (822, 344), (823, 350), (820, 392), (795, 404), (790, 403), (765, 385), (766, 376), (773, 339)],
    [(843, 430), (860, 426), (875, 423), (879, 427), (888, 450), (885, 465), (881, 492), (865, 497), (853, 499), (845, 493), (836, 485), (836, 462)],
    [(585, 719), (606, 713), (625, 712), (629, 717), (634, 742), (633, 760), (632, 783), (600, 788), (588, 788), (582, 781), (583, 750)],
    [(376, 706), (382, 704), (407, 712), (410, 721), (417, 752), (418, 769), (410, 786), (397, 786), (380, 785), (371, 780), (370, 745), (373, 722)],
    [(253, 640), (258, 640), (284, 655), (288, 661), (299, 704), (271, 726), (265, 724), (244, 707), (240, 690), (233, 664), (235, 656)],
    [(182, 548), (187, 550), (201, 559), (204, 564), (218, 600), (218, 606), (188, 627), (181, 623), (165, 611), (161, 590), (155, 567), (157, 563)],
    [(172, 425), (180, 427), (192, 435), (196, 455), (201, 489), (196, 493), (179, 506), (172, 502), (155, 493), (151, 475), (146, 452), (152, 437)],
    [(513, 227), (528, 226), (540, 231), (545, 235), (547, 255), (547, 285), (540, 293), (522, 300), (500, 289), (500, 249), (508, 237)],
]
LANTERN, POSTS = (212, 276, 278, 354), [(381, 326), (499, 355), (762, 368)]  # of the ice slide: left, top, right, foot of the one that is painted, and the posts that carry one more each: the middle of their tops
RING, RIM = (517, 548, 345, 243), 12  # its middle and half its width and height; how high its rim is seen from the front, once it lies flat
SHADE, THROWN = (0.60, 0.56, 0.60), (52, 9)  # the colour of a shadow on it, as a factor; how far a stone throws it, to the side and down
POINTER = [(651, 201), (655, 202), (656, 208), (645, 235), (620, 284), (600, 324), (575, 373), (550, 424), (524, 474), (533, 487), (532, 495), (515, 502), (500, 509), (490, 503), (480, 492), (490, 475), (530, 405), (560, 352), (600, 280), (620, 244), (645, 206)]
SHADOW, FOOT = [(500, 505), (530, 488), (784, 604), (772, 622)], (503, 500)
LOW = 0.42  # it was painted almost from above, but on the map it is seen from low over the ground: so high is the floor then, for its painted height
HUB, NAVE = (477, 322), 19  # of the windmill, and how large its hub is
ARM, TIP = [(297, 93), (301, 87), (311, 87), (360, 149), (430, 229), (470, 277), (484, 296), (466, 316), (447, 293), (421, 253), (391, 288), (387, 291), (384, 290), (380, 286), (376, 292), (372, 292), (355, 266), (327, 233), (290, 190), (258, 148), (258, 140), (262, 134), (277, 118)], (305, 88)  # its upper left arm, without the cloth that is seen behind it
LOWER_RIGHT = [(484, 318), (500, 318), (776, 598), (773, 607), (719, 673), (707, 666), (504, 434), (530, 394), (476, 336)]
FLIPPED, UPPER_RIGHT = (1.12, 1.3), (739, 100)  # the lower left arm is that one turned over: so much wider and higher; where the tip of the upper right one is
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
    """The windmill has its arms, but no cloth on them yet: two of them are painted without any, the others are the upper left one turned over and turned round."""
    tower, _, last = states
    arm = (inside(ARM, last) & (np.abs(lab(last) - lab(tower)).sum(-1) > 9)).astype(np.float32)
    size, (x, y) = last.shape[1::-1], HUB
    (ax, ay), (bx, by) = np.subtract(TIP, HUB), np.subtract(UPPER_RIGHT, HUB)
    along, across = (ax * bx + ay * by) / (ax ** 2 + ay ** 2), (ax * by - ay * bx) / (ax ** 2 + ay ** 2)
    wide, high = FLIPPED
    bare = tower
    for turned in ([[wide, 0], [0, -high]], [[along, -across], [across, along]], [[1, 0], [0, 1]]):
        turned = np.float32(turned)
        way = np.hstack([turned, (np.float32((x, y)) - turned @ np.float32((x, y)))[:, None]])
        bare = laid(bare, cv2.warpAffine(last, way, size, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), cv2.warpAffine(arm, way, size) > 0.5, 0.6)
    rows, columns = np.mgrid[:last.shape[0], :last.shape[1]]
    painted = np.abs(lab(last) - np.median(lab(last)[:12].reshape(-1, 3), 0)).sum(-1) > 9  # the ground of the two paintings is not quite the same grey
    return [tower, laid(bare, last, (inside(LOWER_RIGHT, last) & painted) | (np.hypot(columns - x, rows - y) < NAVE), 0.6), last]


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


def within(polygon, like, fine=4):
    """A polygon as a soft mask, 0 .. 1."""
    room = Image.new('L', (like.shape[1] * fine, like.shape[0] * fine))
    ImageDraw.Draw(room).polygon([(x * fine, y * fine) for x, y in polygon], fill=255)
    return np.asarray(room.resize(like.shape[1::-1], Image.BOX)).astype(np.float32) / 255


def sundial(floor, last):
    """A stone for each hour, no more and no less: the twelve stones and the pointer are cut out of the painting along their lines and set round the empty floor, the crystals at 12, 3, 6 and 9.
    -> the three pictures, and what of each is no ground"""
    x0, y0, rx, ry = RING
    at = lambda h: (x0 + rx * np.sin(h * np.pi / 6), y0 - ry * LOW * np.cos(h * np.pi / 6))
    foot = lambda stone: (np.mean([x for x, _ in stone]), max(y for _, y in stone) - 8)
    hours = {3 * i: stone for i, stone in enumerate(CRYSTALS)}
    rest = list(PLAIN)
    for h in [h for h in range(12) if h % 3]:  # each takes the stone that stood nearest, for light and size
        hours[h] = min(rest, key=lambda stone: np.hypot(foot(stone)[0] - at(h)[0], (foot(stone)[1] - y0) * LOW + y0 - at(h)[1]))
        rest.remove(hours[h])
    flat = lambda paint: cv2.warpAffine(np.float32(paint), np.float32([[1, 0, 0], [0, LOW, y0 * (1 - LOW)]]), floor.shape[1::-1], flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
    ground = np.median(floor[:12].reshape(-1, 3), 0)
    disc = ndi.binary_fill_holes(ndi.binary_opening(np.abs(lab(floor) - lab(np.full_like(floor, ground))).sum(-1) > 16, iterations=2))
    floor, disc = flat(floor), flat(disc) > 0.5
    upper = disc & np.roll(disc, -RIM, 0)  # its upper side, without the rim that is seen from the front

    def shaded(paint, outlines):
        """The shadows of what stands on the floor: all to the side to which the pointer throws its own, and only on the floor."""
        dark = np.max([within(outline, floor) for outline in outlines], 0)
        dark = np.clip(ndi.gaussian_filter(dark, 3.5) * 4 - 1.5, 0, 1) * upper  # without corners
        return paint * (1 - dark[..., None] * (1 - np.float32(SHADE)))

    def thrown(stone, dx, dy):
        low = max(y for _, y in stone) + dy
        left, right = min(x for x, y in stone if y + dy > low - 24) + dx, max(x for x, y in stone if y + dy > low - 24) + dx
        return [(left + 6, low - 9), (right, low - 20), (right + THROWN[0], low - 20 + THROWN[1]), (right + THROWN[0] + 5, low - 12 + THROWN[1]), (right + THROWN[0] - 8, low - 2 + THROWN[1]), ((left + right) / 2 + 4, low + 3)]
    places = []
    for h, stone in sorted(hours.items(), key=lambda one: at(one[0])[1]):
        (x, y), (to_x, to_y) = foot(stone), at(h)
        places.append((stone, round(to_x - x), round(to_y - y)))
    stones, whole = shaded(floor, [thrown(*place) for place in places]), disc.astype(np.float32)
    for stone, dx, dy in places:
        mask = np.roll(within(stone, floor), (dy, dx), (0, 1))
        stones = stones * (1 - mask[..., None]) + np.roll(last, (dy, dx), (0, 1)) * mask[..., None]
        whole = np.maximum(whole, mask)
    down = round((FOOT[1] - y0) * LOW + y0 - FOOT[1])
    pointer = np.roll(within(POINTER, floor), down, 0)
    both = shaded(stones, [[(x, (y - y0) * LOW + y0) for x, y in SHADOW]])
    return (floor, stones, both * (1 - pointer[..., None]) + np.roll(last, down, 0) * pointer[..., None]), (disc, whole > 0.5, (whole > 0.5) | (pointer > 0.5))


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
