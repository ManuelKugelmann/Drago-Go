// Another skin for the shader of a 3D form (data/dragonSkins.js): beads, or plates and scales, drawn by numbers where laid.js says they lie.

export const LAID = { declare: 'attribute vec4 laid; attribute vec2 limb; varying vec4 vLaid; varying vec2 vPart;', pass: 'vLaid = laid; vPart = limb;' };

export const HIDED = `
varying vec4 vLaid; // along the spine, down from the back, along its limb or its head, round that; heights
varying vec2 vPart; // how much it is limb or head, and belly
#define vLimb vPart.x
uniform vec4 hideForm; // which, how large one is, how deep, how much of what is painted goes away
uniform vec3 hideMore; // how unlike they are, how much darker some groups are, where its head begins
uniform float tall; // of a height, in the world
uniform sampler2D mossy; // moss from above, a tile: red: light and shade, green: how high
float chanceAt(vec2 id) { return fract(sin(dot(floor(id * 2. + .5), vec2(127.1, 311.7))) * 43758.5453); }
// Of each: how high the skin is there, 0..1, by chance how light, where its middle is
vec4 beadAt(vec2 q, float round_) {
    vec2 r = vec2(1., 1.7320508), a = mod(q + .5 * r, r) - .5 * r, b = mod(q, r) - .5 * r, g = dot(a, a) < dot(b, b) ? a : b, id = q - g;
    float d = dot(g, g) / .27; // one touches the next
    return vec4(mix(smoothstep(1.02, .45, d), sqrt(max(0., 1. - d)), round_), chanceAt(id), id);
}
vec4 plateAt(vec2 q) { // a rectangle with a keel that rises to its end
    vec2 id = floor(q) + .5, f = q - id, e = abs(f) - vec2(.36, .37);
    float box = length(max(e, 0.)) + min(max(e.x, e.y), 0.);
    return vec4(smoothstep(.12, -.05, box) * (.55 + .45 * smoothstep(.30, .02, abs(f.y)) * smoothstep(.55, -.45, f.x)), chanceAt(id), id);
}
vec4 hideOver(vec2 at, float limb) {
    float s = hideForm.y * mix(1., .78, limb);
    if (hideForm.x < 1.5) return beadAt(at / s, 1.);
    float rows = 3. * step(at.x, hideMore.z - .02) * (1. - limb), wide = s * 1.45;
    return rows > .5 && at.y < rows * wide ? plateAt(vec2(at.x / (s * 1.75), at.y / wide)) : beadAt(vec2(at.x * .86, at.y - rows * wide) / s, .35);
}
// How much of a place is under moss, 0..1. paint: what is painted there
float mossAt(vec3 paint) {
    float ragged = .020 * sin(vLaid.x * 41.) + .013 * sin(vLaid.x * 97. + 1.);
    return min(1., smoothstep(-.02, .06, paint.g - paint.r) + smoothstep(.10, .04, vLaid.y + ragged) * smoothstep(.45, .15, vLimb) * smoothstep(.05, .0, vAt.x - headAt.x)); // its throat is as near to the spine as its nape
}
vec3 mossed(vec3 c, inout vec3 n, float cover) {
    vec2 at = (vLimb > .5 ? vLaid.zw : vLaid.xy) / hideForm.y; vec4 m = texture2D(mossy, at);
    float bed = cover * 1.3 - (1. - m.g) * .55, there = smoothstep(.22, .34, bed), green = smoothstep(-.02, .06, c.g - c.r);
    vec3 moss = mix(vec3(.40, .49, .27) * (.55 + .6 * dot(c, vec3(.34))), c, green) * (.34 + 1.22 * m.r) + vec3(.10, .09, .0) * smoothstep(.62, .95, m.r);
    // a small flower here and there
    vec2 cell = floor(at * 5.5) + .5, off = at * 5.5 - cell - (vec2(chanceAt(cell), chanceAt(cell + 7.)) - .5) * .6; float far = length(off), petals = .15 * (.72 + .28 * cos(5. * atan(off.y, off.x) + 9. * chanceAt(cell + 3.))), w = max(fwidth(far), .001) * 1.5;
    float bloom = step(.78, chanceAt(cell + 13.)) * smoothstep(w, -w, far - petals) * smoothstep(.12, .05, w);
    moss = mix(moss, mix(vec3(.93, .76, .28), vec3(.96, .95, .88) * (.86 + .14 * smoothstep(.0, .12, far)), smoothstep(.035, .035 + w, far)), bloom);
    n = bent(n, m.r * there * (1. - bloom) * hideForm.y * .045 * tall);
    return mix(c * (1. - .38 * smoothstep(.02, .22, bed)), moss, there); // it throws its shade on the hide beside it
}
// How the colour and the slope of its skin change. much: 0..1
vec3 hided(vec3 c, inout vec3 n, float much) {
    vec2 step_ = fwidth(vLimb > .5 ? vLaid.zw : vLaid.xy); float fine = max(step_.x, step_.y) / hideForm.y;
    much *= hideForm.z * smoothstep(.50, .16, fine); // too small to be seen it would only flicker
    if (much > .01) {
        vec4 one = vLimb > .5 ? hideOver(vLaid.zw, 1.) : hideOver(vLaid.xy, 0.);
        much *= smoothstep(.0, .10, abs(vLimb - .5)); // where a limb grows out of its body the rows of both end
        vec2 id = one.zw; float dapple = smoothstep(.15, .55, sin(id.x * .62 + 1.3 * sin(id.y * .8)) * sin(id.y * .58 + 1.1 * sin(id.x * .47)));
        c *= 1. + much * (hideMore.x * (one.y - .5) * 2.);
        c = mix(c, c * c * .9 + c * .12, much * hideMore.y * dapple);
        c = mix(c * c * .55 + c * .18, c, mix(1., smoothstep(.0, .42, one.x), much * .8)); // the deep seam between them
        c += c * much * .20 * smoothstep(.62, 1., one.x);
        n = bent(n, one.x * much * hideForm.y * .30 * tall);
    }
    return c;
}`;
