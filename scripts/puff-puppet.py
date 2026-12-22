"""Turns the side view of a dragon into a body with thickness: one net per part, thick in the middle, thin at its outline.

    python scripts/puff-puppet.py <species> <folder with <stage>.png and <stage>-nowings.png>

Cuts with scripts/cut-puppet.py. Writes public/art/puppets/<species>-<stage>-skin.webp (at most 1024 x 1024) and
src/data/puppets/<species>-skin.json. Both sides of a dragon come from the same picture, so only the near limbs are kept.
"""
import importlib.util
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("cut_puppet", Path(__file__).with_name("cut-puppet.py"))
cutter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cutter)

PARTS = ("body", "wing", "nearHind", "nearFront")
SHEET = 1024
GAP = 6  # px between two parts on the sheet
COARSE = 8
LIGHT = 2.15  # how much wider the net for dragons seen small is


def nearest(mask):
    """For every pixel the nearest pixel [x, y] of the mask."""
    _, labels = cv2.distanceTransformWithLabels((~mask).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(mask)
    spots = np.zeros((labels.max() + 1, 2), int)
    spots[labels[ys, xs]] = np.c_[xs, ys]
    return spots[labels]


def net_over(solid, thick, step):
    """-> points [x, y, thickness] and triangles"""
    height, width = solid.shape
    ys, xs = np.nonzero(solid)
    left, top = max(0, xs.min() - 2), max(0, ys.min() - 2)
    edge = nearest(solid)
    points, triangles, known = [], [], {}

    def point(i, j):
        if (i, j) not in known:
            x, y = min(width - 1, left + i * step), min(height - 1, top + j * step)
            if not solid[y, x]:
                x, y = edge[y, x]  # the rim of the net lies on the outline
            known[i, j] = len(points)
            points.append([int(x), int(y), int(round(float(thick[y, x])))])
        return known[i, j]

    for j in range((ys.max() - top) // step + 1):
        for i in range((xs.max() - left) // step + 1):
            if solid[top + j * step:top + (j + 1) * step + 1, left + i * step:left + (i + 1) * step + 1].any():
                a, b, c, d = point(i, j), point(i + 1, j), point(i, j + 1), point(i + 1, j + 1)
                triangles += [a, b, c, b, d, c]
    return points, triangles


def puffed(rgb, alpha, step, cap, share, rim):
    """rim: px of painted outline that skin replaces; the outline is drawn by the renderer.
    -> skin without outline, its alpha, the net over it, and a light net with fewer points."""
    solid = alpha > 0.5
    deep = cv2.distanceTransform(np.pad(solid, 1).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1]
    inner = deep > rim
    source = nearest(inner)
    far = cv2.distanceTransform((~inner).astype(np.uint8), cv2.DIST_L2, 5)
    skin = np.where((~inner & (far < 26))[..., None], rgb[source[..., 1], source[..., 0]], rgb)
    round_ = np.minimum(deep, cap)
    thick = cv2.GaussianBlur(np.sqrt(round_ * (2 * cap - round_)) * share, (0, 0), 7) * np.clip(deep / 6, 0, 1)
    return skin, cv2.dilate(alpha, np.ones((5, 5))), net_over(solid, thick, step), net_over(solid, thick, round(step * LIGHT))


def places(masks, scale):
    """Lays the parts into the sheet, each into the first free spot that fits its shape. -> { part: (x, y) } or None"""
    taken = np.zeros((SHEET // COARSE, SHEET // COARSE), np.float32)
    out = {}
    for name in PARTS:
        mask = masks[name]
        size = (int(np.ceil(mask.shape[1] * scale / COARSE)) + 1, int(np.ceil(mask.shape[0] * scale / COARSE)) + 1)
        small = (cv2.resize(mask.astype(np.float32), size, interpolation=cv2.INTER_AREA) > 0).astype(np.uint8)
        small = cv2.dilate(small, np.ones((3, 3))).astype(np.float32)
        if small.shape[0] > taken.shape[0] or small.shape[1] > taken.shape[1]:
            return None
        free = np.argwhere(cv2.matchTemplate(taken, small, cv2.TM_CCORR) < 0.5)
        if not len(free):
            return None
        y, x = free[0]
        taken[y:y + small.shape[0], x:x + small.shape[1]] += small
        out[name] = (int(x) * COARSE + GAP // 2, int(y) * COARSE + GAP // 2)
    return out


def main():
    species, folder = sys.argv[1], Path(sys.argv[2])
    rigs = json.loads((ROOT / "scripts/puppets" / f"{species}.json").read_text(encoding="utf-8"))
    data = {}
    for stage, rig in rigs.items():
        cut, build = cutter.parts_of(rig, folder, stage), rig["build"]
        skins, crops, masks = {}, {}, {}
        for name in PARTS:
            skins[name] = puffed(*cut[name], build["step"], build["thick"], 0 if name == "wing" else build["round"], build["ink"] // (2 if name == "wing" else 1))
            ys, xs = np.nonzero(skins[name][1] > 0.02)
            crops[name] = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            x0, y0, x1, y1 = crops[name]
            masks[name] = skins[name][1][y0:y1, x0:x1] > 0.02
        scale = next(s for s in np.arange(1.2, 0.3, -0.01) if places(masks, s))
        spots, sheet, parts = places(masks, scale), np.zeros((SHEET, SHEET, 4), np.uint8), {}
        for name in PARTS:
            skin, alpha, (points, triangles), (few, wide) = skins[name]
            x0, y0, x1, y1 = crops[name]
            picture = np.dstack([skin, np.full_like(alpha, 255)])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)
            size = (int(round((x1 - x0) * scale)), int(round((y1 - y0) * scale)))
            picture = cv2.resize(picture, size, interpolation=cv2.INTER_AREA)
            keep = cv2.resize(masks[name].astype(np.uint8), size, interpolation=cv2.INTER_NEAREST) > 0
            x, y = spots[name]
            sheet[y:y + size[1], x:x + size[0]][keep] = picture[keep]
            parts[name] = {"points": points, "triangles": triangles, "light": {"points": few, "triangles": wide}, "on": [round(x - float(x0) * scale, 1), round(y - float(y0) * scale, 1)]}
        target = ROOT / "public/art/puppets" / f"{species}-{stage}-skin.webp"
        Image.fromarray(sheet).save(target, quality=88, method=6)
        data[stage] = {
            "sheet": SHEET, "scale": round(float(scale), 2), "parts": parts, "apart": build["apart"],
            "legs": {name: rig["legs"][name]["joints"] for name in ("nearHind", "nearFront")},
            "neck": rig["neck"], "head": rig["head"], "crown": rig["crown"], "tail": rig["tail"],
            "straight": cutter.straightened(rig["tail"]), "wing": {key: rig["wing"][key] for key in ("root", "wrist")},
        }
        print(stage, f"scale {scale:.2f}", sum(len(part["points"]) for part in parts.values()), "points, light", sum(len(part["light"]["points"]) for part in parts.values()), f"{target.stat().st_size // 1024} kB")
    out = ROOT / "src/data/puppets" / f"{species}-skin.json"
    out.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{out.stat().st_size // 1024} kB of numbers")


if __name__ == "__main__":
    main()
