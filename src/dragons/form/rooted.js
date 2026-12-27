// The root of a wing on a 3D form (data/dragonWingRoots.js): drawn by numbers on the skin of the wing itself, so it ends where that ends and is sharp however near it is seen.

/** From the shoulder to where nothing of a root is left, heights. */
export const ROOTED = 0.24;
export const ROOTS = `
uniform vec4 rootHow; // how many side by side, how far they go, how blunt, how unlike
uniform float rootShaft;
float luck(vec2 id) { return fract(sin(dot(id, vec2(41.3, 289.1))) * 45758.5453); }
// c: of the wing, hide: of the skin it grows out of, far: from its shoulder, along: across the wing; heights
vec3 rooted(vec3 c, vec3 hide, float far, float along) {
    float blur = max(fwidth(along), fwidth(far)) * .8;
    vec3 skin = c;
    for (int k = 2; k >= 0; k--) { // the last row first, the next ones lie on it
        float row = float(k), q = along * rootHow.x * (1. - .12 * row) + row * .5, id = floor(q), chance = luck(vec2(id, row)), size = rootHow.y * (.42 + .29 * row) * (1. - rootHow.w * .6 * chance), t = far / size;
        float side = q - id - .5 + (luck(vec2(id + 7., row)) - .5) * .5 * t * rootHow.w, wide = .60 * sqrt(max(0., 1. - pow(clamp(t, 0., 1.), rootHow.z))), rim = (wide - abs(side)) / rootHow.x;
        vec3 one = mix(hide, skin, .20 * row + .25 * t * t) * (.98 + .16 * chance);
        one *= 1. - .24 * smoothstep(.0045 + blur, .0005, rim) - rootShaft * .22 * smoothstep(.0016 + blur, .0004, abs(side) / rootHow.x) * step(t, .9);
        if (k < 2) c *= 1. - .16 * smoothstep(-.012, .0, rim) * smoothstep(size + .012, size - .004, far); // it throws a little shade on those below
        c = mix(c, one, smoothstep(-blur, blur, rim) * smoothstep(1.02, .97, t));
    }
    return c;
}`;
