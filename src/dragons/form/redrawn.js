// The wings a kind was painted with have few dots of the painting (form.js) and are seen from near: here their lines are drawn anew, as thin and as sharp as those of the body.

/** Goes into the shader of a part before its main; it wants the painting (map), the ink (INKED) and `line`, how many px a contour is wide. */
export const REDRAWN = `
#define DOT (1. / 1024.) // one dot of the painting at its finest
#define THIN 2.1 // so many of these the light goes into a dark line from both sides
#define SHARP .55 // how much clearer the edges in it are
const vec3 SEEN = vec3(.3, .55, .15);
// paint: what is there; dx, dy: from one px to the next in the painting. inside: so many px from its outline -> the painting with thin lines
vec3 redrawn(vec4 paint, vec2 dx, vec2 dy, out float inside) {
    float px = max(length(dx), length(dy)), off = max(max(1. / float(textureSize(map, 0).x), 1.5 * DOT), .6 * px); dx *= .6; dy *= .6; // from far away it takes in as much as a px sees
    vec4 right = textureGrad(map, vUv + vec2(off, 0.), dx, dy), left = textureGrad(map, vUv - vec2(off, 0.), dx, dy), up = textureGrad(map, vUv + vec2(0., off), dx, dy), down = textureGrad(map, vUv - vec2(0., off), dx, dy);
    vec4 round_ = (right + left + up + down) * .25;
    vec2 open = vec2(right.a - left.a, up.a - down.a) / (2. * off), light = vec2(dot(right.rgb - left.rgb, SEEN), dot(up.rgb - down.rgb, SEEN));
    inside = (mix(round_.a, paint.a, .4) - .5) / max(length(vec2(dot(open, dx), dot(open, dy))) / .6, 1e-4);
    float near = smoothstep(1.6 * DOT, .8 * DOT, px); // far away a thin line would be none
    vec3 c = textureGrad(map, vUv + light / (length(light) + .035) * THIN * DOT, dx, dy).rgb;
    return mix(paint.rgb, max(c + (c - round_.rgb) * SHARP, 0.), near);
}`;
