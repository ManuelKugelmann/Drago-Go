"""Whole painted firs, cut out of our own painted landscapes: for scripts/cut-tree-cards.py and scripts/stand-trees.py."""
import cv2
import numpy as np
from PIL import Image

# painting, round the tree, its stem's middle and its foot, x and y in px
FIRS = {
    'fir': ('mountain', [(1585, 786), (1600, 830), (1612, 880), (1622, 905), (1638, 946), (1637, 954), (1622, 962), (1628, 972), (1636, 982), (1645, 986), (1652, 1000), (1656, 1020), (1640, 1048), (1600, 1052), (1596, 1068), (1566, 1068), (1572, 1052), (1524, 1048), (1512, 1030), (1512, 1000), (1522, 960), (1530, 915), (1552, 850), (1572, 800)], (1583, 1062)),
    'spruce': ('mountain', [(657, 799), (664, 822), (677, 842), (686, 851), (680, 862), (693, 880), (708, 898), (702, 912), (713, 936), (702, 950), (711, 978), (725, 1012), (700, 1021), (665, 1021), (665, 1040), (644, 1040), (646, 1021), (600, 1021), (585, 1011), (597, 985), (591, 972), (603, 958), (599, 945), (610, 940), (605, 918), (622, 896), (625, 882), (637, 870), (626, 858), (641, 838), (650, 815)], (654, 1038)),
}


def fir(folder, name, wide):
    """-> its picture, 0 .. 1, and how much of a pixel it covers: a square, so many px wide, from the foot of the tree to its tip. What lies behind it is gone, also from its rim"""
    painting, around, (stem, foot) = FIRS[name]
    im, around = Image.open(folder / f'land-{painting}.png').convert('RGB'), np.array(around)
    high = foot - around[:, 1].min() + 2
    left, top = round(stem - high / 2), foot - high
    fine = np.asarray(im.crop((left, top, left + high, foot)).resize((wide, wide), Image.LANCZOS))
    # what is surely outside, and what is surely a fir: well inside and dark
    mask = np.zeros((wide, wide), np.uint8)
    cv2.fillPoly(mask, [np.round((around - (left, top)) * wide / high).astype(np.int32)], cv2.GC_PR_FGD)
    tone = fine @ np.array([.35, .6, .05]) / 255
    mask[(mask == cv2.GC_PR_FGD) & (cv2.erode((mask > 0).astype(np.uint8), np.ones((wide // 19,) * 2)) > 0) & (tone < .42)] = cv2.GC_FGD
    cv2.grabCut(fine[..., ::-1].copy(), mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    solid = cv2.morphologyEx(((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3)))
    _, parts, sizes, _ = cv2.connectedComponentsWithStats(solid)
    solid = (parts == 1 + np.argmax(sizes[1:, 4])).astype(np.float32)
    inner = cv2.erode(solid, np.ones((7, 7)))[..., None]
    spread = cv2.GaussianBlur(fine / 255. * inner, (0, 0), 5) / np.maximum(cv2.GaussianBlur(inner, (0, 0), 5), 1e-3)[..., None]
    return (fine / 255. * inner + spread * (1 - inner)).astype(np.float32), np.clip((cv2.GaussianBlur(solid, (0, 0), 2) - .55) * 3 + .5, 0, 1)
