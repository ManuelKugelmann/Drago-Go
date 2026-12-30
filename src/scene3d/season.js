// A painted place in another season: what is green in the painting takes the tones the map has just then (map/three/seasons.js), as light and as dark as it was painted; sky, water, wood, stone, roofs and corn stay.
// Once as a piece of shader, for the painting and what grows before it, and once in numbers, for the colours the place throws on whoever stands there. Both reckon the same.
import { LAWN, STRAW, TURNED, TWIGS, YOUNG } from '../map/three/seasons.js';

const LIGHT = [0.3, 0.59, 0.11], brightness = (color) => color.reduce((sum, one, i) => sum + one * LIGHT[i], 0);
/** A tone that makes nothing lighter or darker. */
const even = (tone) => { const light = brightness(tone); return tone.map((one) => one / light); };
const [GOLD, , COPPER] = TURNED;
/** What leaves and grass go over into, and how far (much: leaves, grass). In autumn leaves in the light are gold, those in the shade are brown. */
const TONES = {
    spring: { leaves: even(YOUNG), grass: even(YOUNG), much: [0.3, 0.2] },
    autumn: { leaves: even(GOLD), shade: even(COPPER), grass: even(LAWN.autumn.tone), much: [0.7, 0.42] },
    winter: { leaves: even(TWIGS.map((one, i) => (one + STRAW[i]) / 2)), grass: even([1.12, 1.04, 0.66]), much: [0.85, 0.9] },
};
// as shares of its green: how much more green than blue a point has where it begins to be a leaf and where it is wholly one (hills in the haze lie between), and how much more red than green where it is still one and where none any more
const YELLOW = [0.06, 0.4], RED = [-0.02, 0.14];
const SHADE = [0.15, 0.5]; // how light a leaf is that lies in the shade, and one in the light
const HAZY = { from: [0.28, 0.4], much: 0.6 }; // hills in the haze are less yellow than the trees before them: they take so much of the autumn, or the whole slope is as loud as a tree
const FADES = { from: [0.01, 0.08], much: 0.85 }; // so much more red and blue than green has what blossoms; how far it goes over into winter grass
const POPPY = [0.62, 0.78]; // so much more red than all else, as a share of its red, has a poppy; no roof, no wood

const step = ([from, to], value) => { const t = Math.max(0, Math.min(1, (value - from) / (to - from))); return t * t * (3 - 2 * t); };
const mix = (from, to, share) => from.map((one, i) => one + (to[i] - one) * share);

/** color: red, green, blue, 0 .. 1; grass: 0 .. 1, else it is a leaf; season: of seasonMix(); wild: 0 .. 1, whether what is bright red there is a poppy, no berry. -> the colour it has then */
export function inSeason(color, grass, [spring, autumn, winter], wild = grass) {
    const [red, green, blue] = color, most = Math.max(green, 0.001), light = brightness(color);
    const leaf = step(YELLOW, (green - blue) / most) * (1 - step(RED, (red - green) / most)), blossom = step(FADES.from, (Math.min(red, blue) - green) / most) * FADES.much;
    const near = HAZY.much + (1 - HAZY.much) * step(HAZY.from, (green - blue) / most), poppy = step(POPPY, (red - Math.max(green, blue)) / Math.max(red, 0.001)) * wild;
    const over = (now, { leaves, shade = leaves, grass: ground, much }, share) => mix(now, mix(mix(shade, leaves, step(SHADE, light)), ground, grass).map((one) => one * light), leaf * share * (much[0] + (much[1] - much[0]) * grass));
    return mix(over(over(over(color, TONES.spring, spring), TONES.autumn, autumn * near), TONES.winter, winter), TONES.winter.grass.map((one) => one * light), Math.max(blossom * winter, poppy * Math.min(1, autumn + winter)));
}

const STEPS = 32, WIDE = 256 / STEPS; // so many steps of every colour the table for whole pictures has
/** For a picture point by point. -> turn(points, i, grass): changes one point in place; points: 0 .. 255, four a point; i: its first. What a colour becomes is reckoned once and kept. */
export function turning(season) {
    const kept = [0, 1].map(() => new Map()), changeOf = (key, grass) => {
        if (!kept[grass].has(key)) {
            const color = [key >> 10, (key >> 5) & 31, key & 31].map((one) => ((one + 0.5) * WIDE) / 255), now = inSeason(color, grass, season);
            kept[grass].set(key, now.map((one, c) => (one - color[c]) * 255));
        }
        return kept[grass].get(key);
    };
    return (points, i, grass) => {
        const key = ((points[i] / WIDE) << 10) | ((points[i + 1] / WIDE) << 5) | (points[i + 2] / WIDE), leaf = grass < 1 ? changeOf(key, 0) : null, blade = grass > 0 ? changeOf(key, 1) : null;
        for (let c = 0; c < 3; c++) points[i + c] += (leaf ? leaf[c] * (1 - grass) : 0) + (blade ? blade[c] * grass : 0);
    };
}

const number = (one) => one.toFixed(4), vec = (tone) => `vec3(${tone.map(number).join(', ')})`, between = (edges) => edges.map(number).join(', ');
const over = ({ leaves, shade = leaves, grass, much }, share) => `own = mix(own, light * mix(mix(${vec(shade)}, ${vec(leaves)}, sunny), ${vec(grass)}, grass), leaf * ${share} * mix(${between(much)}, grass));`;
/** own: the painted colour, times its alpha. Needs brightness() of shine.js. u_season: the first three of seasonMix(), nothing in summer and in the hollow world; the fourth: 1 for a sheet that is grass. */
export const TURNING = `
uniform vec4 u_season;
vec3 inSeason(vec3 own, float alpha, float grass, float wild) {
    float most = max(own.g, 0.001), light = brightness(own), sunny = smoothstep(${between(SHADE)}, light / max(alpha, 0.01));
    float leaf = smoothstep(${between(YELLOW)}, (own.g - own.b) / most) * (1.0 - smoothstep(${between(RED)}, (own.r - own.g) / most));
    float blossom = smoothstep(${between(FADES.from)}, (min(own.r, own.b) - own.g) / most) * ${number(FADES.much)};
    float near = mix(${number(HAZY.much)}, 1.0, smoothstep(${between(HAZY.from)}, (own.g - own.b) / most)), poppy = smoothstep(${between(POPPY)}, (own.r - max(own.g, own.b)) / max(own.r, 0.001)) * wild;
    ${over(TONES.spring, 'u_season.x')}
    ${over(TONES.autumn, 'u_season.y * near')}
    ${over(TONES.winter, 'u_season.z')}
    return mix(own, light * ${vec(TONES.winter.grass)}, max(blossom * u_season.z, poppy * min(1.0, u_season.y + u_season.z)));
}`;
