"""The star map of the story, public/art/adventure/star-map.webp: the island of the adventures (public/art/deep/island.webp) drawn in gold on
night-blue paper, under a sky with stars; a star over each place, a dotted way from one to the next and up to the large star over the summit.
Where it is torn is not in the picture: src/data/starMap.js.

Usage: python scripts/draw-star-map.py
"""
import base64
import json
import re
import cv2
import numpy as np
from PIL import Image
from joinery import ART, noise

WIDE, HIGH, SKY = 900, 600, 94  # px; SKY: so much night over the painting's upper edge
GOLD, PALE = np.array((226, 190, 118), np.float32), np.array((196, 208, 222), np.float32)
SEA, SHADE, LAND, SNOW = (np.array(c, np.float32) for c in ((38, 55, 90), (47, 66, 98), (78, 101, 128), (128, 150, 172)))
NIGHT = np.array((27, 37, 70), np.float32)
UP = 34  # px a place's star stands over its place
HOME = (0.4955, 0.085)  # the star over the summit, shares of the map


def smooth(v): v = np.clip(v, 0, 1); return v * v * (3 - 2 * v)


def places():
    text = (ART.parents[1] / 'src/data/island.js').read_text(encoding='utf8'); island = json.loads(re.search(r'ISLAND = (\{.*\});', text, re.S)[1])
    (wide, high), away = island['unit'], island['away']

    def seen(at): x, y, z = at; k = away / (away - z); return np.array(((0.5 + x * k / wide) * WIDE, SKY + (0.5 - y * k / high) * (HIGH - SKY)))
    return {name: seen(one['at']) for name, one in island['places'].items()}, [seen(at) for at in island['path']]


def star(paper, x, y, r, colour, light):
    yy, xx = np.indices(paper.shape[:2]).astype(np.float32); far = np.hypot(xx - x, yy - y); turn = np.arctan2(yy - y, xx - x) + np.pi / 2
    part = np.abs(((turn / (2 * np.pi / 5)) % 1) - 0.5) * 2; edge = r * (0.46 + 0.54 * part ** 1.5)
    for share, colours in ((light * np.exp(-(far / (r * 2.1)) ** 2), colour), (np.clip((edge + 1.6 - far), 0, 1) * 0.55, NIGHT), (np.clip(edge - far + 0.5, 0, 1), colour * 1.04 + 8)):
        paper += (colours - paper) * share[..., None]


def main():
    source = Image.open(ART / 'deep/island.webp').convert('RGB'); rng = np.random.default_rng(12)
    big = np.asarray(source.resize((WIDE * 2, (HIGH - SKY) * 2), Image.LANCZOS)); lab = cv2.cvtColor(big, cv2.COLOR_RGB2LAB).astype(np.float32); light = lab[..., 0]
    # what is land: its relief knows it roughly (in every row the sea is what is farthest away), the painting's colours find the edge
    relief = json.loads((ART / 'deep/island.json').read_text()); far = np.frombuffer(base64.b64decode(relief['far']), '<u2').reshape(relief['rows'] + 1, relief['columns'] + 1).astype(np.float32) / relief['scale']
    spots, way = places(); h, w = light.shape
    rough = cv2.resize((far < far.max(1, keepdims=True) * 0.985).astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR); cut = np.where(rough > 0.5, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    cut[cv2.erode((rough > 0.5).astype(np.uint8), np.ones((25, 25))) > 0] = cv2.GC_FGD; cut[cv2.dilate((rough > 0.5).astype(np.uint8), np.ones((31, 31))) == 0] = cv2.GC_BGD
    cv2.grabCut(big[..., ::-1].copy(), cut, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK); land = np.isin(cut, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    count, names, stats, _ = cv2.connectedComponentsWithStats(land); land = (names == 1 + stats[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)
    land = cv2.morphologyEx(cv2.morphologyEx(land, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # its lines in gold, its light and shade in three flat tones of blue
    calm = cv2.bilateralFilter(light, 9, 30, 9); lines = smooth((cv2.morphologyEx(cv2.GaussianBlur(light, (0, 0), 0.8), cv2.MORPH_BLACKHAT, np.ones((9, 9), np.uint8)) - 9) / 34) * land
    rim = cv2.GaussianBlur(cv2.morphologyEx(land, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.0) * 1.5
    tone = cv2.GaussianBlur(calm, (0, 0), 3) / 255; steps = np.clip((tone - 0.30) / 0.42, 0, 1); steps = 0.35 * steps + 0.65 * np.round(steps * 3) / 3; white = smooth((tone - 0.82) / 0.08)
    small = lambda a: cv2.resize(a.astype(np.float32), (WIDE, HIGH - SKY), interpolation=cv2.INTER_AREA)
    land, lines, steps, white = small(land), np.clip(small(np.maximum(lines, rim)), 0, 1), small(steps), small(white)
    shore = smooth(1 - np.clip(cv2.distanceTransform((land < 0.5).astype(np.uint8), cv2.DIST_L2, 5), 0, 60) / 60)
    y, x = np.indices((HIGH, WIDE)).astype(np.float32); sea = smooth((y - SKY - 0.196 * (HIGH - SKY)) / 5)[..., None]
    paper = NIGHT * (1 + 0.32 * y / HIGH)[..., None]; paper += (SEA * (1 + 0.10 * noise(rng, HIGH, WIDE, 5, 90))[..., None] - paper) * sea
    lower = paper[SKY:]; lower += (LAND - 14 - lower) * (0.34 * shore * (1 - land))[..., None]
    ring = np.exp(-((cv2.distanceTransform((land < 0.5).astype(np.uint8), cv2.DIST_L2, 5) - 13 - 3 * noise(rng, HIGH - SKY, WIDE, 20, 40)) / 1.1) ** 2) * (land < 0.5) * smooth((y[SKY:] - SKY - 190) / 90); lower += (PALE - lower) * (0.42 * ring)[..., None]
    body = SHADE + (LAND - SHADE) * steps[..., None]; body = body + (SNOW - body) * white[..., None]; lower += (body - lower) * land[..., None]; lower += (GOLD - lower) * (0.86 * lines)[..., None]
    for _ in range(120):  # small stars
        sx, sy = rng.uniform(4, WIDE - 4), rng.uniform(4, SKY + 0.17 * (HIGH - SKY)) ; r = rng.choice((0.8, 1.1, 1.6), p=(0.5, 0.35, 0.15)); far = (x - sx) ** 2 + (y - sy) ** 2; paper += (PALE - paper) * (np.exp(-far / (2 * r * r)) * rng.uniform(0.35, 0.9))[..., None]
    order = ['four-stones', 'sea', 'cavern', 'crystal', 'forest', 'snow']; stars = [spots[name] - (0, UP) for name in order]; home = np.array(HOME) * (WIDE, HIGH)
    for a, b, side in zip(stars, [*stars[1:], home], (1, 1, -1, 1, 1, 1)):  # the way from star to star
        long = np.hypot(*(b - a)); bend = np.array((-(b - a)[1], (b - a)[0])) / long * side * min(26, long * 0.13)
        for t in np.arange(22 / long, 1 - 20 / long, 10.5 / long):
            px, py = a + (b - a) * t + bend * 4 * t * (1 - t); far = np.hypot(x - px, y - py); paper += (GOLD * 1.08 - paper) * np.clip(2.7 - far, 0, 1)[..., None]
    for at in stars: star(paper, *at, 12, GOLD, 0.35)
    star(paper, *home, 25, np.array((244, 214, 140), np.float32), 0.6)
    # old paper: worn, two folds, a little brown towards the outside
    paper *= (1 + 0.035 * noise(rng, HIGH, WIDE, 40, 60) + 0.022 * noise(rng, HIGH, WIDE, 2, 2))[..., None]
    for off in (x - WIDE / 3, x - WIDE * 2 / 3, y - HIGH / 2): paper *= (1 + 0.075 * np.exp(-((off + 1.6) / 1.5) ** 2) - 0.11 * np.exp(-((off - 1.2) / 1.7) ** 2))[..., None]
    out = np.minimum(np.minimum(x, WIDE - x), np.minimum(y, HIGH - y)); paper += (np.array((92, 78, 74), np.float32) - paper) * (0.22 * smooth(1 - out / 40) * (0.8 + 0.3 * noise(rng, HIGH, WIDE, 14, 14)))[..., None].clip(0, 1)
    Image.fromarray(paper.clip(0, 255).astype(np.uint8)).save(ART / 'adventure/star-map.webp', quality=82, method=6)
    print({name: [round(v, 4) for v in np.divide(at, (WIDE, HIGH))] for name, at in zip(order, stars)}, round((ART / 'adventure/star-map.webp').stat().st_size / 1024, 1), 'KB')


if __name__ == '__main__': main()
