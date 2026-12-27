// The root of a wing on a 3D form (data/dragonWingRoots.js): drawn by numbers on the skin of the wing itself, so it ends where that ends and is sharp however near it is seen.

/** From the shoulder to where nothing of a root is left, heights. */
export const ROOTED = 0.24;
export const ROOTS = `
uniform vec4 rootHow; // how many side by side, how far they go, how blunt, how unlike
uniform float rootShaft;
float luck(vec2 id) { return fract(sin(dot(id, vec2(41.3, 289.1))) * 45758.5453); }
// The hide of its body goes on over its wing, and ends scale by scale. at: across the wing and from its shoulder, h: how high the skin is there, 0..1, far: so much of the way of its roots is hide -> how much of it there is, and how much shade it throws on the wing
vec2 overgrown(vec2 at, float h, float far) {
    float left = 1. - at.y / (rootHow.y * far) + (h - .5) * 1.1 + .16 * sin(at.x * 31. + 2. * sin(at.x * 12.));
    return vec2(smoothstep(-.07, .07, left), smoothstep(-.55, -.02, left));
}
// c: of the wing, hide: of the skin it grows out of, far: from its shoulder, along: across the wing; heights; there: how much of it is hide now
vec3 rooted(vec3 c, vec3 hide, float far, float along, out float there) {
    float blur = max(fwidth(along), fwidth(far)) * .8;
    vec3 skin = c; there = 0.;
    for (int k = 2; k >= 0; k--) { // the last row first, the next ones lie on it
        float row = float(k), q = along * rootHow.x * (1. - .12 * row) + row * .5, id = floor(q), chance = luck(vec2(id, row)), size = rootHow.y * (.42 + .29 * row) * (1. - rootHow.w * .6 * chance), t = far / size;
        float side = q - id - .5 + (luck(vec2(id + 7., row)) - .5) * .5 * t * rootHow.w, wide = .60 * sqrt(max(0., 1. - pow(clamp(t, 0., 1.), rootHow.z))), rim = (wide - abs(side)) / rootHow.x;
        vec3 one = mix(hide, skin, .05 * row + .16 * t * t) * (.98 + .16 * chance);
        one *= 1. - .24 * smoothstep(.0045 + blur, .0005, rim) - rootShaft * .22 * smoothstep(.0016 + blur, .0004, abs(side) / rootHow.x) * step(t, .9);
        if (k < 2) c *= 1. - .16 * smoothstep(-.012, .0, rim) * smoothstep(size + .012, size - .004, far); // it throws a little shade on those below
        float much = smoothstep(-blur, blur, rim) * smoothstep(1.02, .97, t);
        c = mix(c, one, much); there = max(there, much);
    }
    return c;
}`;

/** Goes into the shader of a body after its skin, its strokes and its scales, which it uses. */
export const SOCKETED = `
#define PAINTED_AT .41 // so much of the painting is one height of the body
#define PATCH .028 // so much of it round a place is the same hide: to and fro over that it goes on over the wing
// The skin of its body goes on over the root of its wing, drawn as there, then come the rows of its roots. raised: how high the skin is, once that is known -> how much is hide
float socketed(inout vec3 c, inout vec3 n, inout float raised) {
    vec2 at = vec2(vUv.y * 1.66, (1. - vTone.g) * ${ROOTED.toFixed(3)}), about = PATCH * (2. * abs(fract(at * PAINTED_AT / (2. * PATCH)) - .5) - .5);
    if (at.y > rootHow.y * 1.1) return 0.;
    n *= dot(n, vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])) < 0. ? -1. : 1.; // a wing has two sides
    raised = skinDeep > 0. ? skinAt(normalize(cross(dFdx(vAt), dFdy(vAt)))) : .5;
    float far = .42, h = raised, rows;
    vec3 skin = mix(texture2D(map, hideAt.xy + about, -.4).rgb, texture2D(map, hideAt.zw + about, -.4).rgb, .5 + .5 * sin(at.x * 23. + 3. * sin(at.y * 37.)));
#ifdef LAID
    dab = texture2D(dabs, at / DAB_WIDE); skin = backed(skin, hideBack) * (1. + dabHow.y * (dab.a - .5) * vec3(1.15, 1., .8));
#endif
    skin = colourOf(skin).rgb;
#ifdef HIDED
    vec4 one = vec4(.5); float shown = 0.;
    if (hideForm.x < 2.5) { one = hideOver(at, 1.); shown = clearly(at); h = mix(h, one.x, min(1., shown)); far = mix(far, .74, min(1., shown)); } // a skin of scales ends by itself, others in the rows of its roots
#endif
    c = rooted(c, skin, at.y, at.x, rows);
    vec2 over = overgrown(at, h, far);
#ifdef HIDED
    skin = hided(skin, n, shown * over.x, one);
#endif
    c = mix(c * (1. - .20 * over.y), skin, over.x);
    return max(over.x, rows);
}`;
