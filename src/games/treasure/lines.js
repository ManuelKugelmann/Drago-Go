// "Schatzkarte": soft lines through points, as SVG paths. Pure.
const middle = ([ax, ay], [bx, by]) => [(ax + bx) / 2, (ay + by) / 2], written = (point) => point.map((value) => value.toFixed(1)).join(' ');

/** A closed path that bends softly past these points. */
export const rounded = (points) => `M${written(middle(points.at(-1), points[0]))}${points.map((point, i) => `Q${written(point)} ${written(middle(point, points[(i + 1) % points.length]))}`).join('')}Z`;

const PARTS = 8; // of every bend
/** A ribbon that bends softly past these points, from the first to the last: from and to: its width at both ends. -> a closed path */
export function ribbon(points, from, to) {
    const line = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
        const a = i === 1 ? points[0] : middle(points[i - 1], points[i]), b = points[i], c = i === points.length - 2 ? points.at(-1) : middle(points[i], points[i + 1]);
        for (let n = 1; n <= PARTS; n++) { const t = n / PARTS; line.push([0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k])); }
    }
    const side = (way) => line.map(([x, y], i) => {
        const [ax, ay] = line[Math.max(0, i - 1)], [bx, by] = line[Math.min(line.length - 1, i + 1)], long = Math.hypot(bx - ax, by - ay) || 1, half = way * (from + ((to - from) * i) / (line.length - 1)) / 2;
        return [x - ((by - ay) / long) * half, y + ((bx - ax) / long) * half];
    });
    return `M${[...side(1), ...side(-1).reverse()].map(written).join('L')}Z`;
}
