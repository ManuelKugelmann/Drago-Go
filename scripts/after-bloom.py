"""What stands where the flowers of the meeting places have faded: grass and leaves out of the same painting, as a picture that lies over it from autumn on.
python scripts/after-bloom.py [name ...] [--look folder]   ->  public/art/deep/<name>-bare.webp (a name with a folder in it: there), clear wherever nothing is covered (src/data/meetings.js: BARE)
Every blossom is found by its colour, the roses of the town by a list. Over it goes the piece of the painting near by, without a blossom in it, whose rim fits best round it."""
import sys
import cv2
import numpy as np
from PIL import Image

ART = 'public/art/'
cv2.setNumThreads(2)


def around(paint):
    """What a point has round it: the middle colour of a window wider than any blossom."""
    small = cv2.resize(paint, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.medianBlur(small, 61), paint.shape[1::-1], interpolation=cv2.INTER_LINEAR).astype(np.float32)


def meadow(paint, base, rises, white, cream, stones=False):
    """Petals stand out from the grass round them and are more red than green, or lighter than it and pale, yellow or blue. rises: so much lighter; white: so light is a pale petal at least, stones are darker; cream: a yellow one; stones: there are bluish ones."""
    red, green, blue = [paint[..., n] for n in range(3)]
    light, stands = paint.max(axis=2), np.abs(paint - base).max(axis=2) > 34
    lighter = light > base.max(axis=2) + rises
    return stands & (((red > green + 14) & (light > 80)) | (lighter & (blue > green * .76) & (light > white)) | (lighter & (red > green + 1) & (light > cream)) | ((blue > green + 8) & (light > 105) & (lighter | (not stones)) & (red > green * .68)))


# The roses of the town, told by eye: x, y and half as wide as each is. By their colour they cannot be told from beams, doors and pots.
ROSES = {
    'wide': """0,1183,23 0,1216,9 9,641,17 17,1182,11 31,852,16 39,1162,14 45,443,16 45,552,23 54,887,16 55,1140,16 60,730,14 61,733,11 99,835,16 105,778,23 110,594,16 117,786,11 118,467,23 118,716,16 124,527,22
126,605,11 132,702,14 132,867,16 140,468,14 145,865,13 152,1170,11 172,532,23 185,675,11 187,448,16 188,670,14 206,448,12 235,468,11 253,512,16 275,554,16 280,501,11 298,653,14 320,630,11
322,584,16 345,536,16 393,1009,16 399,592,16 404,661,11 428,639,11 444,558,11 455,615,11 474,850,16 481,755,16 487,597,11 499,699,11 500,581,11 515,893,11 523,778,11 524,740,11 551,811,11
560,687,12 687,534,12 697,566,11 720,613,16 771,458,11 771,630,16 777,1012,11 785,986,13 789,748,9 792,596,11 795,681,12 801,972,12 805,1009,11 820,1002,11 824,943,13 835,983,11 858,955,11
858,977,13 881,771,12 891,824,11 897,895,11 900,752,10 902,676,10 904,752,11 913,572,11 922,778,11 924,701,16 928,887,10 934,977,11 937,936,10 938,872,11 944,561,11 945,747,11 952,792,11
954,579,11 955,710,11 964,623,16 964,948,9 991,655,11 1011,592,11 1041,627,11 1055,605,11 1071,664,11 1074,629,8 1084,894,6 1093,643,11 1098,763,11 1102,904,11 1108,659,11 1111,741,11 1112,590,7
1116,803,11 1119,623,11 1126,716,11 1131,683,11 1132,754,11 1132,867,11 1133,583,11 1139,770,11 1151,715,11 1157,588,11 1158,612,11 1176,338,11 1185,658,11 1197,610,11 1213,585,16 1218,635,11
1231,619,11 1247,502,5 1247,731,7 1252,848,11 1256,714,11 1257,766,11 1260,652,11 1270,732,11 1272,699,11 1272,759,11 1296,848,11 1318,578,11 1320,610,11 1337,582,11 1355,721,6 1360,690,6
1375,715,6 1392,675,6 1537,572,6 1636,618,6 1646,586,6 1646,666,6 1649,637,7 1649,696,7 1650,556,6 1652,778,6 1656,679,7 1656,726,6 1657,505,6 1660,709,6 1663,697,6 1675,535,7 1675,614,8
1682,702,8 1685,674,6 1705,514,7 1705,805,7 1706,600,8 1716,551,6 1716,635,6 1731,500,11 1732,589,6 1736,522,7 1736,611,8 1737,632,6 1738,545,7 1747,502,6 1748,595,11 1754,577,11 1755,475,7
1765,519,7 1775,517,11 1783,492,5 1784,607,11 1784,655,8 1797,733,11 1806,675,11 1808,488,9 1808,583,9 1809,624,11 1810,490,11 1810,510,7 1810,605,7 1810,701,11 1817,850,7 1830,679,11 1831,496,6
1831,508,6 1832,735,11 1835,842,8 1838,614,9 1847,854,7 1858,649,9 1875,865,16 1892,582,11 2059,683,11 2065,773,11 2083,724,11 2085,749,11 2091,837,11 2100,607,11 2104,691,11 2110,617,11
2115,733,11 2120,804,11 2135,631,11 2155,647,11 2172,666,11 2176,613,11 2182,922,11 2216,572,16 2234,606,11 2235,643,11 2265,546,11 2268,582,11 2284,554,11 2290,648,11 2292,509,11 2317,568,11
2321,604,16 2325,1041,8 2336,726,11 2338,542,16 2340,833,11 2349,774,16 2352,521,11 2357,1033,11 2363,942,11 2363,1083,16 2376,961,11 2379,709,23 2381,817,16 2391,537,16 2404,780,11 2406,676,10
2413,972,13 2421,876,16 2435,803,16 2465,1053,11 2467,1078,12 2498,1090,13 2512,1036,14 2518,1116,11 2539,1125,11 2544,1076,15 2551,682,16 2555,568,16 2560,772,12 2561,853,9 2565,1094,15
2575,1130,13 2584,381,16 2586,614,16 2649,591,23 2682,528,16 2697,483,11 2710,545,16 2738,643,16 2739,488,11 2758,469,16 2759,581,11 2773,532,11 2775,581,23 2792,579,11 2819,888,18 2821,506,11
2827,903,16 2832,807,23 2837,1281,12 2841,719,14 2854,480,23 2854,1071,20 2854,1237,14 2864,452,12 2872,1308,19 2879,741,23 2881,887,23 2881,887,27 2886,466,11 2919,833,23 2934,1146,20 2936,704,14
2939,976,14""",
    'upright': """3,766,7 51,771,7 172,736,6 184,632,5 186,593,4 188,666,8 193,735,7 200,620,6 215,711,6 226,721,5 280,638,3 297,637,4 558,585,7 562,555,7 562,615,8 567,695,6 568,596,7 569,641,7 570,502,6 573,626,5
576,613,6 579,674,6 587,533,7 593,546,6 595,618,8 597,638,5 599,591,7 616,719,6 618,512,8 629,550,7 645,498,8 649,520,7 651,544,6 661,502,7 669,474,8 693,587,5 696,491,5 697,511,9 698,565,7
706,589,4 711,642,9 718,585,8 722,488,8 723,511,8 723,538,9 723,611,9 731,754,7 742,588,8 743,736,6 744,646,7 750,522,9 750,747,7 762,756,9 766,554,8""",
}


def roses(which):
    def spots(paint, _):
        there = np.zeros(paint.shape[:2], np.uint8)
        for x, y, far in (map(int, rose.split(',')) for rose in ROSES[which].split()): cv2.circle(there, (x, y), far, 1, -1)
        return there > 0
    return spots


def poppies(paint, _):
    return (paint[..., 0] > paint[..., 1] + 62) & (paint[..., 0] > paint[..., 2] + 62)


# spot: which points are blossoms. top: none above this row, or above this line [(x, y) ...]. ways: boxes in which nothing is one (a path, roofs). stones: boxes in which only what is much redder or lighter than a stone in the sun is one. large: a spot of more points is none. grow: so many px round it go with it. reach: so far to the sides and up or down a piece is looked for
def trodden(paint):
    """The ways of trodden earth, told by their colour: a piece of it larger than a petal of that colour."""
    red, green, blue = [paint[..., n].astype(np.int16) for n in range(3)]
    earth = (red > green + 3) & (red < green + 52) & (green > blue + 10) & (red < blue + 95) & (red > 120)
    earth = cv2.morphologyEx(earth.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    many, of, about, _ = cv2.connectedComponentsWithStats(earth)
    return cv2.dilate(np.isin(of, [n for n in range(1, many) if about[n, cv2.CC_STAT_AREA] > 260]).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0


PLACES = {
    'meadow-wide-behind': {'spot': lambda *of: meadow(*of, 20, 150, 158), 'top': 742, 'ways': [(1300, 700, 1620, 960)], 'least': 5, 'large': 9000, 'grow': 6, 'reach': (330, 44)},
    'mountain-wide-behind': {'spot': lambda *of: meadow(*of, 40, 150, 122, True), 'top': 760, 'ways': [(420, 700, 1420, 905), (1200, 700, 2048, 815)], 'least': 5, 'large': 9000, 'grow': 7, 'reach': (330, 60),
                      'stones': [(200, 880, 365, 1015), (270, 1045, 505, 1155), (560, 1055, 745, 1150), (615, 940, 715, 1015), (1040, 950, 1145, 1000), (1190, 1165, 1260, 1225), (1030, 1300, 1110, 1344)]},
    'river-wide-behind': {'spot': lambda *of: meadow(*of, 20, 150, 158), 'top': [(0, 1325), (240, 1265), (680, 1145), (940, 1030), (1210, 910), (1300, 890), (2944, 875)], 'ways': [], 'least': 5, 'large': 9000, 'grow': 6, 'reach': (330, 44)},
    'town-wide-behind': {'spot': roses('wide'), 'top': 300, 'ways': [], 'least': 1, 'large': 99999, 'grow': 3, 'rim': 12, 'part': 46, 'reach': (240, 150)},
    'town-behind': {'spot': roses('upright'), 'top': 300, 'ways': [], 'least': 1, 'large': 99999, 'grow': 2, 'rim': 9, 'part': 30, 'reach': (120, 90)},
    'field-wide-behind': {'spot': poppies, 'top': 760, 'ways': [], 'least': 5, 'large': 9000, 'grow': 6, 'reach': (120, 60)},
    'field-behind': {'spot': poppies, 'top': 760, 'ways': [], 'least': 3, 'large': 9000, 'grow': 4, 'reach': (80, 40)},
    'sort/meadow': {'spot': lambda *of: meadow(*of, 20, 150, 158), 'top': 800, 'ways': [], 'trodden': True, 'least': 4, 'large': 9000, 'grow': 4, 'reach': (160, 30)},
    'sort/meadow-wide': {'spot': lambda *of: meadow(*of, 20, 150, 158), 'top': 560, 'ways': [(440, 560, 960, 642)], 'trodden': True, 'least': 4, 'large': 9000, 'grow': 4, 'reach': (200, 30)},
}
PART, RIM, SOFT, FLOWS = 72, 7, 1.6, 11  # px: a larger group is covered in parts; as wide a rim has to fit (rim of a place: there it is wider, as beams have to meet); how softly a piece goes over into the painting; how far the shade of the rim reaches into it


def found(paint, place):
    spots = place['spot'](paint.astype(np.float32), around(paint))
    line = np.atleast_2d(place['top'] if np.iterable(place['top']) else (0, place['top']))
    spots[np.arange(len(spots))[:, None] < np.interp(np.arange(spots.shape[1]), *line.T)] = False
    for left, top, right, low in place['ways']: spots[top:low, left:right] = False
    if place.get('trodden'): spots[trodden(paint)] = False
    for left, top, right, low in place.get('stones', []):
        there = paint[top:low, left:right].astype(np.int16)
        spots[top:low, left:right] &= (there[..., 0] > there[..., 1] + 24) | (there.min(axis=2) > 196)
    spots = cv2.morphologyEx(spots.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    many, of, about, _ = cv2.connectedComponentsWithStats(spots)
    keep = np.isin(of, [n for n in range(1, many) if place['least'] <= about[n, cv2.CC_STAT_AREA] <= place['large']])
    disc = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * place['grow'] + 1,) * 2)
    return cv2.dilate(keep.astype(np.uint8), disc)


def parts(covered, part=PART):
    """Boxes [left, top, right, low] that hold all of it, small groups first: what covers them can then cover the larger ones."""
    many, of, about, _ = cv2.connectedComponentsWithStats(covered)
    for n in sorted(range(1, many), key=lambda n: about[n, cv2.CC_STAT_AREA]):
        x, y, wide, high = about[n, :4]
        for top in range(y, y + high, part):
            for left in range(x, x + wide, part):
                box = (left, top, min(left + part, x + wide), min(top + part, y + high))
                if (of[box[1]:box[3], box[0]:box[2]] == n).any(): yield box, n, of


def shade(off, rim):
    """By how much a piece is too dark or too light, told by the rim round it and going over softly from one side to the other: else it shows as a square on a smooth slope."""
    much = rim.astype(np.float32)
    near = cv2.GaussianBlur(off * much[..., None], (0, 0), FLOWS) / np.maximum(cv2.GaussianBlur(much, (0, 0), FLOWS), 1e-6)[..., None]
    whole = (off * much[..., None]).sum(axis=(0, 1)) / much.sum()
    known = np.minimum(1, cv2.GaussianBlur(much, (0, 0), FLOWS) / .02)[..., None]
    return np.clip(near * known + whole * (1 - known), -22, 22)


def bare(paint, place):
    covered, now = found(paint, place), paint.astype(np.float32).copy()
    open_, (high, wide) = covered.copy(), covered.shape
    (aside, along), edge = place['reach'], place.get('rim', RIM)
    for (left, top, right, low), n, of in parts(covered, place.get('part', PART)):
        x0, y0, x1, y1 = max(0, left - edge), max(0, top - edge), min(wide, right + edge), min(high, low + edge)
        hole = np.zeros((y1 - y0, x1 - x0), np.uint8)
        hole[top - y0:low - y0, left - x0:right - x0] = of[top:low, left:right] == n
        rim = cv2.dilate(hole, np.ones((2 * edge + 1,) * 2, np.uint8)) * (1 - open_[y0:y1, x0:x1])
        for far in (1, 2, 4):
            u0, v0, u1, v1 = max(0, x0 - aside * far), max(0, y0 - along * far), min(wide, x1 + aside * far), min(high, y1 + along * far)
            where, blooms = now[v0:v1, u0:u1], cv2.matchTemplate(open_[v0:v1, u0:u1].astype(np.float32), hole.astype(np.float32), cv2.TM_CCORR)
            if blooms.min() < .5: break
        fits = cv2.matchTemplate(where, now[y0:y1, x0:x1], cv2.TM_SQDIFF, mask=np.repeat(rim[..., None], 3, 2).astype(np.float32)) / max(1, rim.sum())
        v, u = np.unravel_index(np.argmin(fits + blooms * 1e4), fits.shape)
        piece = where[v:v + y1 - y0, u:u + x1 - x0].copy()
        if rim.any(): piece += shade(now[y0:y1, x0:x1] - piece, rim)
        soft = np.maximum(cv2.GaussianBlur(cv2.dilate(hole, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), SOFT), hole)[..., None]
        now[y0:y1, x0:x1] = now[y0:y1, x0:x1] * (1 - soft) + piece * soft
        open_[y0:y1, x0:x1][hole > 0] = 0
    over = np.maximum(cv2.GaussianBlur(cv2.dilate(covered, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), SOFT), covered)
    over[over < .02] = 0
    return np.clip(now, 0, 255).astype(np.uint8), (over * 255).astype(np.uint8)


if __name__ == '__main__':
    words = sys.argv[1:]
    look = words[words.index('--look') + 1] if '--look' in words else None
    for name in [word for word in words if word in PLACES] or PLACES:
        art = f"{ART}{'' if '/' in name else 'deep/'}{name}"
        paint = np.asarray(Image.open(f'{art}.webp').convert('RGB'))
        now, over = bare(paint, PLACES[name])
        now[over == 0] = 0
        file = f'{art}-bare.webp'
        Image.fromarray(np.dstack([now, over])).save(file, quality=78, alpha_quality=70, method=6)
        if look:
            marked = paint.copy(); marked[found(paint, PLACES[name]) > 0] = (255, 0, 255); Image.fromarray(marked).save(f'{look}/spots-{name.replace('/', '-')}.png')
            done = Image.open(file).convert('RGBA')
            seen = Image.fromarray(paint).convert('RGBA'); seen.alpha_composite(done); seen.convert('RGB').save(f'{look}/bare-{name.replace('/', '-')}.png')
        print(name, f'{(over > 127).mean():.3f} covered')
