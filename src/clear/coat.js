// The colours a piece of rubble has in its cavern: one picture, grown over with moss, becomes a dark stone with ash on it, or one with snow (COATS in data/rubble.js). Pure.
const SOFT = 8; // a point so much greener than red and blue is moss altogether

/** points: four bytes each, changed in place. coat: { own: what the piece's own colours are multiplied with, moss: the colour that takes the place of the moss, over its brightness }. */
export function coat(points, { own, moss }) {
    for (let i = 0; i < points.length; i += 4) {
        const [r, g, b] = [points[i], points[i + 1], points[i + 2]], green = Math.max(0, Math.min(1, (g - Math.max(r * 0.94, b * 1.1)) / SOFT)), bright = 0.3 * r + 0.59 * g + 0.11 * b;
        for (let c = 0; c < 3; c++) points[i + c] = Math.min(255, points[i + c] * own[c] * (1 - green) + bright * moss[c] * green);
    }
    return points;
}
