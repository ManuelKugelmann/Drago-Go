// How light lies on leaves on the 3D map: soft, from all sides. The sun wraps around a crown; the sky lights it from above and the meadow from
// below; light goes on from leaf to leaf, so a hollow is a deeper green and never black; and where one looks towards the sun a little of it
// shines through the thin rim. All of it quiet: it should look like a mild day, not like an effect. Pure numbers for the shaders
// (view/solid/plant-materials.js).

/**
 * sky, ground: the colour of the light from above and from below, as factors on that of the leaves; ambient: how bright leaves are that no sun falls on;
 * around: so much of the shade is that light, the rest is the painted dark green. edge: where a leaf goes over from shade to sun, a wide step.
 * through: the light through a leaf is yellower than the one on it; shines: how strong it is at the most. pocket: so much of the sky a gap between painted leaves still sees.
 * painted: how much of all this a tree gets that is only a picture; full: how bright its painted leaves are where nothing shades them.
 */
export const SOFTLY = {
    sky: [0.70, 0.93, 1.06], ground: [0.92, 0.98, 0.72], ambient: 0.56, around: 0.42, edge: [0.32, 1.26],
    through: [1.04, 1.0, 0.60], shines: 0.20, pocket: 0.30, painted: 0.5, full: 0.62
};

// Light that goes from leaf to leaf, fitted by J. Jimenez, X. Wu, A. Pesce, A. Jarabo: "Practical Realtime Strategies for Accurate Indirect Occlusion" (2016).
const FIT = [[2.0404, -0.3324], [-4.7951, 0.6417], [2.7552, 0.6903]];
/** How bright a hollow is that sees `open` of the sky (0 .. 1), in one colour channel; own: how bright the leaves themselves are in it. */
export function bounced(open, own) {
    const [a, b, c] = FIT.map(([slope, start]) => slope * own + start);
    return Math.max(open, ((open * a + b) * open + c) * open);
}

/**
 * Where the light on the trees with a body comes from, as the eye sees it: to the right, up, towards the eye. sun: its direction over the land; right, up: those of the eye (eye.js).
 * As in the paintings it is always more above and beside a tree than before or behind it, and rather at its left, so that one sees the round form of every crown whichever way one looks.
 */
export function sunnyFrom(sun, right, up) {
    const across = sun[0] * right[0] + sun[1] * right[1], high = sun[0] * up[0] + sun[1] * up[1] + sun[2] * up[2];
    const near = sun[0] * right[1] * up[2] - sun[1] * right[0] * up[2] + sun[2] * (right[0] * up[1] - right[1] * up[0]);
    const seen = [across - 0.22, 0.35 + 0.65 * high, 0.22 + 0.38 * near], length = Math.hypot(...seen);
    return seen.map((part) => part / length);
}

const number = (n) => n.toFixed(4), vec3 = (row) => `vec3(${row.map(number).join(', ')})`, fit = ([slope, start]) => `own * ${number(slope)} + ${number(start)}`;
/**
 * The same for a shader. leavesOf(own: the colour of the leaves in full light, dim: the painted one of their shade, sun: how much falls on them, 0 .. 1 and beyond,
 * open: how much of the sky they see, up: 1 where they face it, through: how much shines through them); softened(c, through): a painted leaf that has its light already.
 */
export const SOFT = `vec3 bounced(float open, vec3 own) {
        vec3 a = ${fit(FIT[0])}, b = ${fit(FIT[1])}, c = ${fit(FIT[2])};
        return max(vec3(open), ((open * a + b) * open + c) * open);
    }
    vec3 leavesOf(vec3 own, vec3 dim, float sun, float open, float up, float through) {
        vec3 shade = mix(dim, own * ${number(SOFTLY.ambient)} * mix(${vec3(SOFTLY.ground)}, ${vec3(SOFTLY.sky)}, up), ${number(SOFTLY.around)});
        return mix(shade, own, smoothstep(${SOFTLY.edge.map(number).join(', ')}, sun)) * bounced(open, own) + own * ${vec3(SOFTLY.through)} * ${number(SOFTLY.shines)} * through;
    }
    vec3 softened(vec3 c, float through) {
        float open = clamp(c.g / ${number(SOFTLY.full)}, 0.2, 1.0); vec3 own = min(c / open, vec3(0.9));
        return mix(c, own * bounced(open, own), ${number(SOFTLY.painted)}) + c * ${vec3(SOFTLY.through)} * ${number(SOFTLY.shines)} * through;
    }`;
