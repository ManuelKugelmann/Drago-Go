// What grows over the eyes (data/dragonLashes.js), for the shader of the painted dragons and that of the forms.
// p: from the middle of the eye, x towards the ear, y up, 1 is half an eye; lid: how high the edge of its upper lid is there.
export const LASHES_DECLARED = `
uniform int lashKind; // 0: nothing
uniform vec4 lashes; // how many in half an eye, how long at the inner and at the outer corner, how far they lean outwards
uniform float lashFrom;
vec4 lashesAt(vec2 p, float lid, vec3 skin, vec3 ink, float point) { // point: how large a dot of the picture is there
    if (lashKind == 0) return vec4(0.);
    float up = p.y - (lashKind == 3 ? 1.30 - .34 * p.x * p.x : lid), root = p.x - max(up, 0.) * lashes.w * (lashKind == 1 ? .45 + .9 * max(up, 0.) : 1.), reach = mix(lashes.y, lashes.z, smoothstep(-.8, .95, root));
    if (up < -.02 || up > reach + .1 || root < lashFrom - .1 || root > 1.05) return vec4(0.);
    float cell = root * lashes.x, own = fract(sin(floor(cell) * 12.9898) * 43758.5453);
    if (lashKind == 1) reach *= mix(1., .66, mod(floor(cell), 2.)) * (.86 + .14 * own); // fine ones, a long and a short one in turn
    float way = up / reach, w = 1.4 * point * lashes.x + .02, side = abs(fract(cell) - .5);
    if (lashKind == 2) { // a row of small scales, each with its own rim
        float edge = length(vec2(side * 1.9, max(way - .35, 0.) * 1.35)) - .88, inside = 1. - smoothstep(-w, w, edge);
        return vec4(mix(skin * .74, skin * .34, smoothstep(-.34, -.10, edge)), inside * step(lashFrom, root));
    }
    float stroke = 1. - smoothstep(-w, w, side - (lashKind == 3 ? .47 : .27) * (1. - pow(max(way, 0.), lashKind == 1 ? 1.1 : 1.4))), there = stroke * smoothstep(1.02, .94, way);
    return vec4(lashKind == 3 ? mix(skin * .30, skin * .62, way) : ink, there);
}`;
