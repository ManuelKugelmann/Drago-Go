// The coat of an animal over the whole body of a 3D form (data/dragonMarks.js, `coat`), for its shader: the stripes of a tiger, the rosettes of a leopard, the spots of a fawn.
// They lie where laid.js says: across the spine, round the tail and the limbs; none on its face and none on its belly.

export const COATED = `
uniform vec4 coatTone; // the colour of the drawing, a: how light its skin is
uniform float coatKind; // 0: none, 1 tiger, 2 leopard, 3 fawn
float strewnAt(vec2 id) { return fract(sin(dot(floor(id * 2. + .5), vec2(127.1, 311.7))) * 43758.5453); }
// Across the back and down its side, each to a point, every one of another length; the wider ones open towards their end
float striped(vec2 at, float limb) {
    float wide = mix(mix(.100, .066, smoothstep(-.10, -.55, at.x)), .066, limb), u = (at.x + .20 * at.y * (1. - limb) + .016 * sin(at.y * 21. + at.x * 7.) + .005 * sin(at.y * 67. + at.x * 31.)) / wide;
    float own = strewnAt(vec2(floor(u), 5.)), second = step(.5, fract(floor(u) * .5)), down = abs(at.y), low = mix(mix(.44, .60, own) * mix(1., .74, second), mix(.070, .125, own), limb);
    float off = abs(fract(u) - .5) * 2., half_ = mix(mix(.56, .68, own), mix(.36, .46, own), second) * pow(max(0., 1. - down / low), .55), slit = half_ * .30 * step(.62, own) * smoothstep(.30, .60, down / low) * (1. - second) * (1. - limb);
    return smoothstep(.10, -.10, off - half_) * smoothstep(-.02, .10, off - slit);
}
// Broken rings with a darker middle, solid and small towards the ends of tail and limbs. y: the middle of a ring
vec2 rosy(vec2 at, float limb) {
    float ends = max(limb, smoothstep(-.18, -.50, at.x)), wide = mix(.088, .056, ends); vec2 p = at / wide, cell = floor(p - .5); float first = 9.; vec2 found = vec2(0.), way = vec2(1., 0.);
    for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) { // the four nearest: none farther away reaches here
        vec2 one = cell + vec2(float(i), float(j)), away = one + .5 + .46 * (vec2(strewnAt(one), strewnAt(one + 17.)) - .5) - p; float d = length(away);
        if (d < first) { first = d; found = one; way = away; }
    }
    float turn = atan(way.y, way.x) + 6.28 * strewnAt(found + 5.), large = mix(.80, 1.08, strewnAt(found + 9.)), rim = .30 * large + .035 * sin(2. * turn), gone = smoothstep(.70, .92, cos(turn * 1.5));
    float ring = smoothstep(.05, -.05, abs(first - rim) - .105) * (1. - gone), dot_ = smoothstep(.05, -.05, first - .27 * large);
    return vec2(mix(ring, dot_, ends), smoothstep(.04, -.08, first - rim) * (1. - ends));
}
// Pale spots, in loose rows along the back, smaller farther down
float spotted(vec2 at, float limb) {
    vec2 p = at / .062, cell = floor(p - .5); float cover = 0.;
    for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) {
        vec2 one = cell + vec2(float(i), float(j)), away = one + .5 + .44 * (vec2(strewnAt(one), strewnAt(one + 17.)) - .5) - p;
        cover = max(cover, smoothstep(.05, -.05, length(away * vec2(.88, 1.)) - .27 * mix(.72, 1.12, strewnAt(one + 9.)) * step(.12, strewnAt(one + 3.))));
    }
    return cover * smoothstep(mix(.42, .13, limb), mix(.26, .06, limb), abs(at.y));
}
// c: its skin, mine: how much this is skin
vec3 coated(vec3 c, float mine) {
    float limb = step(.5, vLimb), face = smoothstep(-.03, .07, vAt.x - headAt.x) * step(headAt.y - .24, vAt.y), light = clamp(lightOf(c) / coatTone.a, .45, 1.3); vec2 at = limb > .5 ? vLaid.zw : vLaid.xy;
    vec2 much = vec2(0.);
    if (coatKind < 1.5) much.x = striped(at, limb); else if (coatKind < 2.5) much = rosy(at, limb); else much.x = spotted(at, limb);
    much *= smoothstep(.02, .32, mine) * (1. - face) * smoothstep(.02, .20, abs(vLimb - .5)) * (1. - .85 * vPart.y);
    c = mix(c, c * mix(vec3(1.), min(coatTone.rgb / coatTone.a, 1.), .45), much.y);
    return mix(c, min(coatTone.rgb * light, 1.), .86 * much.x);
}`;
