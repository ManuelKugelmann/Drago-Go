"""Signpost, gate and spring of the hollow world (src/data/wayside.js): public/art/wayside/{sign,gate,spring}.webp, cut out of the samples the owner chose on 2026-12-29.

Usage: python scripts/cut-wayside.py <folder with inplace-way.png, inplace-gate.png, thing-spring-4.png>
Sign and gate are cut out of the places they were painted in, so they keep their moss and the grass at their feet. The spring was painted on plain grey only: it gets the dull bronze and the stone of the gate.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

FROM, TO = Path(sys.argv[1]), Path('public/art/wayside')
HIGH = {'sign': 420, 'gate': 460, 'spring': 460}
BGD, FGD, MAYBE = cv2.GC_BGD, cv2.GC_FGD, cv2.GC_PR_FGD


def polygon(mask, points, value): cv2.fillPoly(mask, [np.round(np.array(points)).astype(np.int32)], value)


def solved(image, mask, rounds):
    """What belongs to the thing: one piece."""
    cv2.grabCut(image, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), rounds, cv2.GC_INIT_WITH_MASK)
    _, parts, sizes, _ = cv2.connectedComponentsWithStats(((mask == FGD) | (mask == MAYBE)).astype(np.uint8))
    return (parts == 1 + np.argmax(sizes[1:, 4])).astype(np.uint8)


def soft(mask): return cv2.GaussianBlur(cv2.erode(mask, np.ones((2, 2), np.uint8)).astype(np.float32), (0, 0), 0.8)


def sign():
    image = cv2.imread(str(FROM / 'inplace-way.png'))[20:1024, 847:1129]; high, wide = image.shape[:2]; mask = np.full((high, wide), BGD, np.uint8); at = lambda points: np.array(points) * [wide, high]
    polygon(mask, at([(.18, .14), (.36, .105), (.5, .10), (.66, .11), (.82, .18), (.62, .24), (.7, .6), (.72, .74), (.86, .755), (.84, .85), (.7, .88), (.14, .88), (.12, .82), (.1, .76), (.22, .74), (.24, .6), (.3, .24)]), MAYBE)
    for sure in ([(.30, .24), (.60, .24), (.66, .6), (.66, .76), (.25, .76), (.27, .6)], [(.24, .16), (.48, .11), (.76, .18), (.56, .225), (.48, .225)], [(.2, .8), (.7, .8), (.7, .84), (.2, .84)]): polygon(mask, at(sure), FGD)
    blue, green, red = np.moveaxis(image.astype(int), -1, 0); mask[(blue > red + 6) & (green > 150)] = BGD  # the sky beside it
    grey = image.mean(-1, keepdims=True); stone = np.clip((image * .74 + grey * .26) * [.9, .86, .89], 0, 255).astype(np.uint8)  # it stood in evening sun: as pale as the gate
    return stone, soft(solved(image, mask, 6))


def gate():
    image = cv2.imread(str(FROM / 'inplace-gate.png'))[:, 674:1348]; mask = np.full(image.shape[:2], BGD, np.uint8)
    cv2.circle(mask, (280, 349), 251, MAYBE, -1); polygon(mask, [(76, 500), (484, 500), (425, 640), (462, 655), (466, 650), (510, 690), (512, 742), (50, 742), (50, 690), (95, 650), (95, 615), (130, 612)], MAYBE)
    cv2.circle(mask, (280, 349), 240, FGD, -1)
    for sure in ([(96, 500), (464, 500), (405, 625), (150, 625)], [(106, 625), (450, 625), (452, 668), (104, 668)], [(66, 690), (498, 690), (500, 718), (64, 718)]): polygon(mask, sure, FGD)
    whole = solved(image, mask, 4); cv2.circle(whole, (281, 356), 172, 0, -1); return image, soft(whole)


def spring():
    image = cv2.imread(str(FROM / 'thing-spring-4.png')); high, wide = image.shape[:2]; k = high / 848; at = lambda points: (np.array(points) - [674, 0]) * k
    apart = np.abs(image.astype(np.float32) - np.median(image[:60].reshape(-1, 3), 0)).max(-1)  # from the plain grey
    def oval(x, y, rx, ry): out = np.zeros((high, wide), np.uint8); cv2.ellipse(out, tuple(np.round(at((x, y))).astype(int).tolist()), (round(rx * k), round(ry * k)), 0, 0, 360, 1, -1); return out
    rings = cv2.morphologyEx(((apart > 34) & ((oval(981, 157, 180, 46) | oval(982, 313, 190, 52)) > 0)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    clasp, water, body = (np.zeros((high, wide), np.uint8) for _ in range(3)); polygon(clasp, at([(960, 110), (998, 110), (998, 140), (960, 140)]), 1); rings |= ((apart > 26) & (clasp > 0)).astype(np.uint8)
    polygon(water, at([(958, 174), (1010, 174), (1004, 190), (995, 205), (991, 260), (990, 328), (1008, 334), (1006, 350), (992, 356), (987, 420), (985, 540), (972, 540), (973, 420), (968, 356), (951, 350), (950, 334), (974, 328), (976, 260), (972, 205), (962, 190)]), 1)
    polygon(body, at([(785, 512), (790, 540), (806, 580), (835, 622), (880, 652), (930, 664), (934, 672), (930, 682), (885, 700), (872, 716), (876, 728), (920, 743), (985, 748), (1050, 743), (1090, 728), (1094, 714), (1080, 700), (1035, 682), (1030, 672), (1036, 664), (1090, 650), (1130, 620), (1155, 580), (1170, 540), (1174, 512)]), 1); body |= oval(980, 511, 196, 49)
    mask = np.full((high, wide), BGD, np.uint8); mask[cv2.dilate(body, np.ones((9, 9))) > 0] = MAYBE; mask[cv2.erode(body, np.ones((15, 15))) > 0] = FGD; body = solved(image, mask, 4)
    old = image.astype(np.float32) / 255; light = old @ np.array([.11, .59, .3], np.float32); new = np.clip(((light[..., None] * .35 + old * .65) * np.array([.76, .84, .90], np.float32) - .5) * 1.05 + .44, 0, 1)
    clear = (cv2.GaussianBlur(water.astype(np.float32), (0, 0), 1) * (apart < 60))[..., None] * .7; new = new * (1 - clear) + np.clip(old * np.array([1.03, 1, .93]), 0, 1) * clear
    return np.clip(new * 255, 0, 255).astype(np.uint8), cv2.GaussianBlur(((rings | water | body) > 0).astype(np.float32), (0, 0), .9)


TO.mkdir(exist_ok=True)
for name, made in (('sign', sign), ('gate', gate), ('spring', spring)):
    colours, alpha = made(); whole = Image.fromarray(np.dstack([colours[..., ::-1], np.round(alpha * 255).astype(np.uint8)])); whole = whole.crop(whole.getchannel('A').point(lambda a: 255 * (a > 20)).getbbox())
    whole = whole.convert('RGBa').resize((round(whole.width * HIGH[name] / whole.height), HIGH[name]), Image.LANCZOS).convert('RGBA'); path = TO / f'{name}.webp'; whole.save(path, quality=86, method=6, alpha_quality=92); print(name, whole.size, path.stat().st_size // 1024, 'KB')
