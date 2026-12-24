// Hundreds of points of a painted dragon at once, as rows of numbers x, y, x, y …: what never changes is worked out once, and every
// picture fills the same rows again without making anything new. They go the ways of skin.js, pose.js and body.js. Pure.
import { swell } from '../body.js';

const FLAT = [0, 0];
const LOOSE = 0.06; // a bone that holds a point no more than this lets go of it: a trace of the neck in a cheek would pull at the face

/** The bones of one point, those that hardly hold it taken away, the shares of the others together 1. */
function heldBy(bones) {
    const kept = [];
    let sum = 0;
    for (let k = 0; k < bones.length; k += 2) if (bones[k + 1] > LOOSE) { kept.push(bones[k], bones[k + 1] - LOOSE); sum += bones[k + 1] - LOOSE; }
    return kept.map((value, k) => (k % 2 ? value / sum : value));
}

/**
 * points: [x, y] each. deep: how much each comes along when the face turns. follow: the bones of each, as in skin.js.
 * -> what the functions below take; its `row` is filled by each of them, so it holds until the next one.
 */
export function layOf(points, { deep = null, follow = null } = {}) {
    const held = follow?.map(heldBy), many = points.length, most = follow ? Math.max(...held.map((bones) => bones.length / 2)) : 0;
    const lay = { many, most, base: new Float64Array(many * 2), deep: deep && Float64Array.from(deep), bones: new Uint8Array(many * most), shares: new Float64Array(many * most), row: new Float32Array(many * 2) };
    points.forEach(([x, y], i) => { lay.base[i * 2] = x; lay.base[i * 2 + 1] = y; });
    held?.forEach((bones, i) => { for (let k = 0; k < bones.length / 2; k++) { lay.bones[i * most + k] = bones[k * 2]; lay.shares[i * most + k] = bones[k * 2 + 1]; } });
    return lay;
}

/** All of them with one bone. face: how far the middle of the face goes, right, down: how far all go before that. */
export function moveRow({ many, base, deep, row }, [a, b, c, d, e, f], face = FLAT, right = 0, down = 0) {
    const [fx, fy] = face;
    for (let i = 0; i < many; i++) {
        const much = deep ? deep[i] : 0, x = base[i * 2] + right + fx * much, y = base[i * 2 + 1] + down + fy * much;
        row[i * 2] = a * x + c * y + e;
        row[i * 2 + 1] = b * x + d * y + f;
    }
    return row;
}

/** Each with the bones it follows, [bone, share, bone, share, ...], the shares together 1. */
export function followRow({ many, most, base, deep, bones, shares, row }, moves, face = FLAT) {
    const [fx, fy] = face;
    for (let i = 0; i < many; i++) {
        const much = deep ? deep[i] : 0, x = base[i * 2] + fx * much, y = base[i * 2 + 1] + fy * much;
        let right = 0, down = 0;
        for (let k = i * most; k < (i + 1) * most; k++) {
            const share = shares[k];
            if (!share) continue;
            const move = moves[bones[k]];
            right += (move[0] * x + move[2] * y + move[4]) * share;
            down += (move[1] * x + move[3] * y + move[5]) * share;
        }
        row[i * 2] = right;
        row[i * 2 + 1] = down;
    }
    return row;
}

/** A wing, soft towards its tip: the points of a lay whose `deep` (bendOf in pose.js) says how much each turns on by `flex`, round its root. aside: px to the right in the end. */
export function wingRow({ many, base, deep, row }, [rootX, rootY], [a, b, c, d, e, f], flex, aside = 0) {
    for (let i = 0; i < many; i++) {
        const dx = base[i * 2] - rootX, dy = base[i * 2 + 1] - rootY, turn = flex * deep[i], cos = Math.cos(turn), sin = Math.sin(turn);
        const x = rootX + cos * dx - sin * dy, y = rootY + sin * dx + cos * dy;
        row[i * 2] = a * x + c * y + e + aside;
        row[i * 2 + 1] = b * x + d * y + f;
    }
    return row;
}

/** Swells a row where it lies, as swell (body.js) does one point. For the numbers that are needed here: what is only painted the graphics card swells (tool.js). */
export function swellRow(row, places) {
    for (let i = 0; i < row.length; i += 2) [row[i], row[i + 1]] = swell([row[i], row[i + 1]], places);
    return row;
}

/** Takes a row [right, down] back, each point as much as `parts` says. to: where the numbers go */
export function slideRow(row, parts, [right, down], to) {
    for (let i = 0; i < parts.length; i++) {
        to[i * 2] = row[i * 2] - right * parts[i];
        to[i * 2 + 1] = row[i * 2 + 1] - down * parts[i];
    }
    return to;
}
