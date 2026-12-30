// The magic hearth of the kitchen: embers glow in a bowl on a foot of stone, rings of light carry the pot over them, ribbons of light wind up round it, a spoon
// stirs by itself. Pure strings; pictures by scripts/cut-hearth.py. In units of the thing's box, foot at (0, 0), up is negative.
const STONE = 88, POT = { wide: 72, up: 98 }, SPOON = { wide: 11, x: 12, up: 112 };
const LIGHT = '#ffe6ac', GLOW = '#ff9a3c';
const RINGS = [[-93, 27, 4.4, 0.95], [-87, 20, 3.1, 0.7], [-81.5, 14, 2.1, 0.5]]; // where a ring lies, its half width and height, how bright
const RIBBONS = [{ turns: 1.15, phase: 2.4, light: 0.85 }, { turns: 1.05, phase: 5.4, light: 0.55 }], STEPS = 72;
const SPARKS = [[-9, -101, 0.7], [16, -96, 0.8], [-24, -112, 0.6], [30, -118, 0.7], [-38, -106, 0.5], [40, -134, 0.55], [-31, -139, 0.6], [22, -143, 0.5], [-14, -148, 0.45], [4, -88, 0.8]]; // x, y, r
const n = (value) => Number(value.toFixed(1));

/** A ribbon as pieces that lie behind the pot or before it, each a closed line, thin at both ends. -> [{ front, d }] */
export function ribbon({ turns, phase }) {
    const at = (s) => {
        const turn = phase + turns * 2 * Math.PI * s, out = 15.5 + 18.6 * Math.sin(Math.PI * Math.min(1, 1.05 * s)) ** 0.7 + 4.7 * s;
        return { x: out * Math.cos(turn), y: -78 - 64 * s + 3.4 * Math.sin(turn), thick: 0.95 * Math.sin(Math.PI * s) ** 0.8, front: Math.sin(turn) > 0 };
    };
    const points = Array.from({ length: STEPS + 1 }, (_, i) => at(i / STEPS)), pieces = [];
    points.forEach((point, i) => {
        if (!i || point.front !== points[i - 1].front) pieces.push({ front: point.front, points: i ? [points[i - 1]] : [] });
        pieces.at(-1).points.push(point);
    });
    return pieces.filter((piece) => piece.points.length > 1).map(({ front, points: own }) => ({ front, d: `M${[...own.map(({ x, y, thick }) => [x, y - thick]), ...[...own].reverse().map(({ x, y, thick }) => [x, y + thick])].map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z` }));
}
const wound = RIBBONS.map(({ light, ...one }) => ({ light, pieces: ribbon(one) }));
const ribbons = (front) => wound.map(({ light, pieces }) => pieces.filter((piece) => piece.front === front).map(({ d }) => `<path d="${d}" fill="${LIGHT}" stroke="${GLOW}" stroke-opacity="0.28" stroke-width="3" paint-order="stroke" opacity="${front ? light : light * 0.6}"/>`).join('')).join('');
const rings = RINGS.map(([y, rx, ry, light]) => `<ellipse cy="${y}" rx="${rx}" ry="${ry}" stroke="${GLOW}" stroke-width="4" opacity="${n(light * 0.35)}"/><ellipse cy="${y}" rx="${rx}" ry="${ry}" stroke="${LIGHT}" stroke-width="1" opacity="${light}"/>`).join('');

/** put(name, width, x, up, more): a picture, as in painted.js */
export const hearth = (put) => `<radialGradient id="base-hearthlight"><stop stop-color="#ffc46a" stop-opacity="0.5"/><stop offset="0.5" stop-color="${GLOW}" stop-opacity="0.24"/><stop offset="1" stop-color="${GLOW}" stop-opacity="0"/></radialGradient>
    ${put('hearth', STONE)}<ellipse cy="-90" rx="46" ry="30" fill="url(#base-hearthlight)"/>${ribbons(false)}
    ${put('spoon', SPOON.wide, SPOON.x, SPOON.up, ` transform="rotate(19 ${SPOON.x} ${-SPOON.up - 22})"`)}${put('copper-pot', POT.wide, 0, POT.up)}
    <g fill="none">${rings}</g>${ribbons(true)}<g fill="#ffe0a0">${SPARKS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
