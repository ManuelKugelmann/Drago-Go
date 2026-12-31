// "Rechenhöhle": the trail as many feet have trodden it, painted on a sheet that lies flat on the ground (maze.css: .maze-floor):
// gravel with a ragged edge, a paler middle and the stones that were kicked aside. Where a branch leaves it, the ground between both is trodden as well.
import { GROUND } from './layout.js';

const STEP = 7; // units from dab to dab
const WIDE = 25; // units: half the width of the trail
const WEDGE = [1.2, 3]; // so many times that far a branch is from the trail where feet cut the corner between both
const EARTH = '#a08c70', WORN = [205, 187, 154]; // under the gravel; where most feet go
const RIM = 'rgb(34 29 30 / 0.5)', INK = 'rgb(38 32 32 / 0.75)';
const STONES = [['#8b8378', '#aaa294'], ['#a2988a', '#c0b7a6'], ['#746d66', '#938b81'], ['#8d8272', '#ab9f8b']]; // each in the shade and in the light
const TILE = 150; // units the gravel's tile is wide

/** Points in even steps along a line of points, each with the direction the line has there. */
function* along(points, step = STEP) {
    let rest = 0;
    for (let i = 1; i < points.length; i++) {
        const [[x, y], [toX, toY]] = [points[i - 1], points[i]], long = Math.hypot(toX - x, toY - y), way = [(toX - x) / long, (toY - y) / long];
        for (; rest < long; rest += step) yield [x + way[0] * rest, y + way[1] * rest, ...way];
        rest -= long;
    }
}

/** The middles between a branch and the trail where both are still near each other: the wedge of ground that is cut across. */
function cutAcross(trail, branch) {
    return branch.flatMap(([x, y]) => {
        const far = (one) => Math.hypot(one[0] - x, one[1] - y), near = trail.reduce((best, one) => (far(one) < far(best) ? one : best));
        return far(near) > WIDE * WEDGE[0] && far(near) < WIDE * WEDGE[1] ? [[(x + near[0]) / 2, (y + near[1]) / 2]] : [];
    });
}

/** ways: the trail first, then what branches off it. gravel: a canvas with the tile, or null while it is on its way: then the trail is plain earth. */
export function drawTrail(canvas, ways, random, gravel = null) {
    const paint = canvas.getContext('2d');
    if (!paint) return;
    const scale = canvas.height / GROUND.deep, near = (reach) => (random() - 0.5) * 2 * reach;
    paint.setTransform(1, 0, 0, 1, 0, 0);
    paint.clearRect(0, 0, canvas.width, canvas.height);
    paint.setTransform(scale, 0, 0, scale, GROUND.reach * scale, 0);
    const [main, ...branches] = ways.map((way) => [...along(way)]), steps = [main, ...branches, ...branches.map((branch) => cutAcross(main, branch))].flat();

    const trodden = new Path2D(); // one round patch beside the other: the edge gets ragged by itself
    for (const [x, y] of steps) {
        const patch = new Path2D(), turn = random() * Math.PI, [wide, high] = [WIDE * (0.92 + 0.22 * random()), WIDE * (0.84 + 0.2 * random())];
        patch.ellipse(x + near(3), y + near(3), wide, high, turn, 0, 2 * Math.PI);
        trodden.addPath(patch);
    }
    paint.lineJoin = 'round';
    for (const [width, color] of [[9, 'rgb(24 20 24 / 0.22)'], [4.5, RIM]]) { paint.lineWidth = width; paint.strokeStyle = color; paint.stroke(trodden); }
    paint.fillStyle = EARTH;
    paint.fill(trodden);
    if (gravel) {
        const tile = paint.createPattern(gravel, 'repeat');
        tile.setTransform(new DOMMatrix().scale(TILE / gravel.width));
        paint.globalAlpha = 0.62;
        paint.fillStyle = tile;
        paint.fill(trodden);
        paint.globalAlpha = 1;
    }
    for (const [x, y] of steps) { // the middle is worn pale, in soft dabs
        const [atX, atY, wide] = [x + near(5), y + near(5), WIDE * (0.55 + 0.3 * random())], soft = paint.createRadialGradient(atX, atY, 0, atX, atY, wide);
        soft.addColorStop(0, `rgb(${WORN.join(' ')} / 0.3)`);
        soft.addColorStop(1, `rgb(${WORN.join(' ')} / 0)`);
        paint.fillStyle = soft;
        paint.fillRect(atX - wide, atY - wide, 2 * wide, 2 * wide);
    }

    for (const way of ways) for (const [x, y, dx, dy] of along(way, 5)) { // stones lie where no feet go
        for (const side of [-1, 1]) {
            if (random() > 0.62) continue;
            const off = WIDE * (0.98 + 0.42 * random() ** 2), [atX, atY] = [x - dy * side * off, y + dx * side * off], size = 1.6 + 4.6 * random() ** 2.4;
            if (steps.some(([sx, sy]) => Math.hypot(sx - atX, sy - atY) < WIDE * 0.86)) continue; // in the middle of another way
            const [shade, light] = STONES[Math.floor(random() * STONES.length)], turn = near(0.5), round = (cx, cy, wide, high, color) => { paint.fillStyle = color; paint.beginPath(); paint.ellipse(cx, cy, wide, high, turn, 0, 2 * Math.PI); paint.fill(); };
            round(atX + size * 0.3, atY + size * 0.45, size * 1.3, size * 1.05, 'rgb(20 17 20 / 0.4)');
            round(atX, atY, size * 1.18 + 0.7, size * 0.95 + 0.7, INK);
            round(atX, atY, size * 1.18, size * 0.95, shade);
            round(atX - size * 0.2, atY - size * 0.24, size * 0.82, size * 0.56, light);
        }
    }
}
