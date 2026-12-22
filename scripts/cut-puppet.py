"""Cuts a painted dragon into the parts of a puppet: body, four legs, wing.

    python scripts/cut-puppet.py <species> <folder with <stage>.png and <stage>-nowings.png>

The pictures stand on plain green. Where to cut and where the joints are is written in scripts/puppets/<species>.json.
Writes public/art/puppets/<species>-<stage>.webp (the parts side by side) and src/data/puppets/<species>.json.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FEATHER = 16  # px over which the top of a near leg melts into the body
INK = (52, 32, 24)
GAP = 4


def without_crumbs(alpha):
    """Only the largest piece: no specks, no claw of the neighbouring paw."""
    _, labels, stats, _ = cv2.connectedComponentsWithStats((alpha > 0.4).astype(np.uint8))
    largest = labels == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    return alpha * cv2.dilate(largest.astype(np.uint8), np.ones((5, 5)))


def keyed(path):
    """The dragon without its green ground: straight colours, soft alpha."""
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    green = rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2])
    ground = np.median(green[:40, :40])
    alpha = np.clip(1.15 - green / (ground * 0.8), 0, 1)
    alpha[green < ground * 0.12] = 1
    rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]))  # no green light on the edges
    return rgb, without_crumbs(alpha)


def polygon(points, shape):
    mask = np.zeros(shape, np.uint8)
    cv2.fillPoly(mask, [np.array(points, np.int32)], 255, cv2.LINE_AA)
    return mask.astype(np.float32) / 255


def above(line, shape):
    (x0, y0), (x1, y1) = line
    ys, xs = np.mgrid[0:shape[0], 0:shape[1]]
    return ys < y0 + (xs - x0) * (y1 - y0) / (x1 - x0)


def skin_over(rgb, alpha, hidden):
    """Paints the hidden part with the skin around it, blurred, without the dark lines."""
    light = rgb.max(axis=2)
    known = ((alpha > 0.95) & (hidden == 0) & (light > 130)).astype(np.float32)
    weight = cv2.GaussianBlur(known, (0, 0), 28) + 1e-4
    skin = cv2.GaussianBlur(rgb * known[..., None], (0, 0), 28) / weight[..., None]
    soft = cv2.GaussianBlur(hidden.astype(np.float32), (0, 0), 3)[..., None]
    return rgb * (1 - soft) + skin * soft


def parts_of(rig, folder, stage):
    full, full_alpha = keyed(folder / f"{stage}.png")
    rgb, alpha = keyed(folder / f"{stage}-nowings.png")
    shape = alpha.shape
    body, body_alpha = rgb.copy(), alpha.copy()
    parts = {}
    for name, leg in rig["legs"].items():
        cut = polygon(leg["cut"], shape)
        if name.startswith("near"):
            up = above(leg["belly"], shape)
            distance = cv2.distanceTransform((cut > 0.5).astype(np.uint8), cv2.DIST_L2, 5)
            soft = np.where(up, np.clip(distance / FEATHER, 0, 1), cut)
            parts[name] = (rgb, alpha * soft)
            # the body goes on behind the leg: skin without the leg's lines, closed by the belly's line
            hidden = ((cut > 0.3) & up & (alpha > 0.5)).astype(np.uint8)
            body = skin_over(body, body_alpha, hidden)
            body_alpha *= 1 - cut * ~up
            line = np.zeros(shape, np.uint8)
            cv2.line(line, *[tuple(point) for point in leg["belly"]], 255, 5, cv2.LINE_AA)
            line = line.astype(np.float32) / 255 * cut * (alpha > 0.5)
            body = body * (1 - line[..., None]) + np.array(INK, np.float32) * line[..., None]
            body_alpha = np.maximum(body_alpha, line)
        else:
            picture, soft = rgb.copy(), alpha * cut
            # it hangs from a hip behind the body
            hip = np.zeros(shape, np.uint8)
            joint, knee = leg["joints"][0], leg["joints"][1]
            cv2.line(hip, tuple(joint), tuple(knee), 255, 44, cv2.LINE_AA)
            hip = hip.astype(np.float32) / 255 * (np.mgrid[0:shape[0], 0:shape[1]][0] < min(point[1] for point in leg["cut"]) + 30)
            tone = np.median(rgb[(cut > 0.9) & (alpha > 0.9)], axis=0)
            picture = np.where((soft < 0.5)[..., None], tone, picture)
            if "behind" in leg:  # what the near leg hides of it
                hip = np.maximum(hip, polygon(leg["behind"], shape))
            parts[name] = (picture, np.maximum(soft, hip))
            body_alpha *= 1 - cut
    # slivers of the legs that hang on to the belly
    around = np.zeros(shape, np.uint8)
    for leg in rig["legs"].values():
        around |= (polygon(leg["cut"], shape) > 0.02).astype(np.uint8)
    around = cv2.dilate(around, np.ones((61, 61))) * (np.mgrid[0:shape[0], 0:shape[1]][0] > min(point[1] for point in rig["legs"]["nearFront"]["belly"]) - 60)
    whole = cv2.morphologyEx((body_alpha > 0.4).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
    body_alpha *= 1 - around * (1 - cv2.dilate(whole, np.ones((3, 3))))
    parts["body"] = (body, body_alpha)
    parts["wing"] = (full, full_alpha * polygon(rig["wing"]["cut"], shape))
    return {name: (picture, without_crumbs(soft)) for name, (picture, soft) in parts.items()}


def pack(parts):
    """-> one picture and { part: { at: [x, y] in the painting, from: [u, v, width, height] in px } }"""
    crops = {}
    for name, (rgb, alpha) in parts.items():
        ys, xs = np.nonzero(alpha > 0.02)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        crops[name] = (np.dstack([rgb, alpha * 255])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8), [int(x0), int(y0)])
    small = [name for name in crops if name not in ("body", "wing")]
    width = crops["body"][0].shape[1]
    places, y = {}, 0
    for row in (["body"], ["wing"], small):
        x = 0
        for name in row:
            places[name] = (x, y)
            x += crops[name][0].shape[1] + GAP
        width = max(width, x)
        y += max(crops[name][0].shape[0] for name in row) + GAP
    sheet = np.zeros((y, width, 4), np.uint8)
    out = {}
    for name, (picture, at) in crops.items():
        x, y = places[name]
        sheet[y:y + picture.shape[0], x:x + picture.shape[1]] = picture
        out[name] = {"at": at, "from": [x, y, picture.shape[1], picture.shape[0]]}
    return Image.fromarray(sheet), out


def straightened(tail):
    """How far each tail bone has to turn, on top of the one before, for the tail to stream out straight behind."""
    angles = [np.arctan2(b[1] - a[1], b[0] - a[0]) for a, b in zip(tail, tail[1:])]
    turns, before = [], 0.0
    for angle in angles:
        turn = (np.pi * 0.98 - angle + np.pi) % (2 * np.pi) - np.pi
        turns.append(round(float(turn - before), 3))
        before = turn
    return turns


def main():
    species, folder = sys.argv[1], Path(sys.argv[2])
    rigs = json.loads((ROOT / "scripts/puppets" / f"{species}.json").read_text(encoding="utf-8"))
    data = {}
    (ROOT / "src/data/puppets").mkdir(parents=True, exist_ok=True)
    for stage, rig in rigs.items():
        sheet, parts = pack(parts_of(rig, folder, stage))
        target = ROOT / "public/art/puppets" / f"{species}-{stage}.webp"
        sheet.save(target, quality=86, method=6)
        data[stage] = {
            "size": list(sheet.size), "parts": parts,
            "legs": {name: leg["joints"] for name, leg in rig["legs"].items()},
            "neck": rig["neck"], "head": rig["head"], "crown": rig["crown"], "tail": rig["tail"], "straight": straightened(rig["tail"]),
            "wing": {key: rig["wing"][key] for key in ("root", "wrist", "far")},
        }
        print(stage, sheet.size, f"{target.stat().st_size // 1024} kB")
    (ROOT / "src/data/puppets" / f"{species}.json").write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
