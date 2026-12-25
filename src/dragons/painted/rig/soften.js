// The painted lines and dark places are nearly black, those of the hill, the things and the trees are not: here the darkest tones
// of a dragon come up to theirs. Light ones stay. Pupils are left out (u_soft 0), else the look turns milky.
const UP = 0.14, BELOW = 0.44; // so much lighter black becomes, and from this brightness on nothing changes; 0..1

// color: premultiplied with its a
export const SOFTENED = `
uniform float u_soft;
vec3 softened(vec3 color, float a) {
    float bright = dot(color, vec3(0.213, 0.715, 0.072)) / max(a, 0.01), under = max(0.0, 1.0 - bright / ${BELOW});
    vec3 own = clamp(color / max(a, 0.01) / max(bright, 0.05), 0.5, 1.6);
    return color + u_soft * ${UP.toFixed(2)} * under * under * mix(vec3(1.0), own, 0.5) * a;
}`;
