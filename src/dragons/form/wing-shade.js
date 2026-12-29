// Wings and caps drawn by numbers, for the shaders of a dragon as a 3D form (shade.js): feathers, skin between fingers, leaves, crystals, gills.

/** The second number of the place in the painting tells what is drawn on a part of a wing. All more than HIDE. */
export const GRAIN = { skin: 20, feather: 30, net: 40, crystal: 50, scales: 60, leaf: 70, cap: 80, comb: 90, gills: 100, plumes: 110 }; // plumes: + 2 for every row of them more on one sheet
export const GRAINED = `
#define GRAINS 19.
#define PLUMES 109.
float thread(float at, float wide) { float d = abs(fract(at + .5) - .5), w = max(fwidth(at), .001); return (1. - smoothstep(wide, wide + w * 1.5, d)) * clamp(wide * 6. / w, 0., 1.); }
float near(float at, float wide) { float w = max(fwidth(at), .001); return 1. - smoothstep(wide, wide + w * 1.5, abs(at)); }
// How far it is to the wall between uneven cells.
float wallAt(vec2 at) {
    vec2 home = floor(at); float first = 9., second = 9.;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 cell = home + vec2(float(x), float(y)), off = cell + .5 + .38 * sin(vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)))) - at;
        float far = dot(off, off);
        if (far < first) { second = first; first = far; } else second = min(second, far);
    }
    return sqrt(second) - sqrt(first);
}
/** Those walls, 0..1. */
float net(vec2 at) { float w = max(fwidth(at.x) + fwidth(at.y), .001); return (1. - smoothstep(.05, .05 + w * 1.5, wallAt(at))) * clamp(.5 / w, 0., 1.); }
vec3 grained(vec3 c, vec2 at) {
    float kind = floor(at.y / 10.), u = at.x, v = at.y - kind * 10., a = abs(u); vec3 made = c;
    if (kind > 7.5) { // of a mushroom (cap.js), v in heights: strokes of a brush, a comb of hollows, gills
        if (kind > 9.5) made *= mix(.80, 1.04, smoothstep(.04, .36, abs(fract(u * 54.) - .5)));
        else if (kind > 8.5) made *= mix(vec3(1.10), vec3(.58, .50, .46), smoothstep(.10, .26, wallAt(vec2(u * 14., v * 14.))));
    }
    else if (kind > 6.5) made = mix(c, c * 1.4 + .05, near(u, .05 * (1.2 - v)) * .8) * (1. - .22 * thread(v * 7. - a * 1.1, .07) * smoothstep(.06, .2, a)) * mix(1., .82, smoothstep(.55, 1., a)) * mix(.86, 1.04, v); // a leaf
    else if (kind > 5.5) { // of a butterfly: veins that part, pale spots in its rim
        float x = fract(u + .5) - .5, fork = max(v - .42, 0.) * .42, w = fwidth(u) * 1.5, vein = max((1. - smoothstep(.035, .035 + w, abs(x))) * step(v, .62), (1. - smoothstep(.022, .022 + w, abs(abs(x) - fork))) * step(.42, v)) * step(v, .8);
        vec2 spot = vec2(fract(u * 2.) - .5, (v - .915) * 7.);
        made = mix(c * (1. - .42 * vein) * mix(.84, 1.06, smoothstep(.1, .7, v)), vec3(.96, .92, .80), .85 * (1. - smoothstep(.20, .27, length(spot))));
    }
    else if (kind > 4.5) { // a crystal: cut lengthwise into two light faces and two dark ones, and slantwise at its tip; every one has other flaws inside
        float own = floor(v / 1.5), w = max(fwidth(u), .001) * .75, light = smoothstep(-w, w, u), outer = smoothstep(.56 - w, .56 + w, a); v -= own * 1.5;
        float cut = v - .86 + .20 * a, tip = smoothstep(-.006, .006, cut), flaw = v * 2.2 - u * .5 + own * .37;
        made = c * mix(mix(.82, .66, outer), mix(1.16, .97, outer), light) * mix(.78, 1.05, smoothstep(0., .7, v)) * mix(1., mix(1.18, .86, light), tip);
        made *= 1. - .13 * thread(u * 3.5 + .3 * sin(v * 6. + own * 2.1), .10) * (1. - tip);
        made = mix(made, made * 1.25 + .06, .5 * smoothstep(.30, .0, abs(fract(flaw) - .5)) * light + .55 * max(near(u, .03), .6 * max(near(a - .56, .018), near(cut, .010))));
        made *= mix(1., .52, smoothstep(.945 - w, .96, a)); // the line round it
    }
    else if (kind > 3.5) { // of a dragonfly: clear, a dark rib in front, large cells beside it and small ones behind
        float tiny = step(u, -.52), ahead = step(.30, u), cells = mix(mix(net(vec2(v * 11., u * 3.4)), net(vec2(v * 24., u * 7.) + 31.), tiny), thread(v * 5.5 + .35 * u + .22 * sin(v * 17.), .022), ahead), rows = max(near(u - .30, .03), near(u + .52, .02));
        float sheen = smoothstep(.35, 0., abs(fract(v * 1.4 + u * .22) - .5));
        c = c * (1. - .26 * max(cells, rows)) + .10 * sheen;
        made = c * (1. - .62 * smoothstep(.80, .90, u)) * (1. - .6 * smoothstep(.72, .74, v) * smoothstep(.86, .84, v) * smoothstep(.30, .36, u)) * mix(.80, 1., smoothstep(0., .2, v));
    }
    else if (kind > 2.5) made = c * (1. - .34 * (1. - smoothstep(.05, .13, a)) * smoothstep(1., .8, v)) * (1. - .20 * thread(v * 8. - a * .9, .10) * smoothstep(.1, .3, a)) * mix(1.06, .90, a); // a feather
    else made = c * mix(1.12, .92, smoothstep(.5, 0., abs(fract(u) - .5))) * (1. - .22 * thread(u, .03) * smoothstep(1.05, .5, v)) * (1. - .16 * thread(u * 4. + .35 * sin(v * 9.), .10) * smoothstep(.25, .6, v)) * (1. - .10 * thread(v * 5. + .5 * sin(u * 5.), .08)); // skin between fingers
    return made;
}`;

/** For the shadow of a dragon: whether nothing is there. uv, rough, own (tone.a): of its net; needs the samplers `map` and `growths` */
export const CUT_AWAY = `
bool cutAway(vec2 at, float rough, float own) {
    if (at.y > ${GRAIN.plumes}. - 1.) { float rows = floor((at.y - ${GRAIN.plumes}.) * .5) + 1., v = at.y - ${GRAIN.plumes}. - (rows - 1.) * 2., x = fract(at.x + .5 * (rows - 1.)) - .5; return v > 1. - .9 * x * x; } // the round tips of its feathers
    if (rough > -.5 || at.y > ${GRAIN.skin}. - 1.) return false;
    return rough < -2.5 ? texture2D(growths, at).a < .5 : own < .5 && texture2D(map, at).a < .5;
}`;

// Many feathers on one sheet: at.x counts them from the tip of the wing inwards, each lies over the one before; at.y runs from their roots to their tips, in rows, of which those nearer the bone lie over the others.
// So a wing is as full as a bird's for a few triangles, and every edge stays sharp however near it is. a: how much of it is there.
export const PLUMED = `
float vaneAt(float t, float wide, float first, float tip) { return wide * mix(1., .70, t) * mix(1., .74, first * smoothstep(.42, .80, t)) * sqrt(max(0., 1. - pow(max(0., t - 1. + tip) / tip, 2.4))); }
vec4 plumed(vec3 c, vec2 at, float lit) {
    float rows = floor((at.y - ${GRAIN.plumes}.) * .5) + 1., v = at.y - ${GRAIN.plumes}. - (rows - 1.) * 2., far = rows < 1.5 ? 1. : rows < 2.5 ? .62 : .46, step_ = rows < 1.5 ? 1. : (1. - far) / (rows - 1.);
    vec2 du = vec2(dFdx(at.x), dFdy(at.x)), dv = vec2(dFdx(v), dFdy(v)) / far;
    float px = max(length(du), 1e-4), there = 0., many = rows < 1.5 ? 30. : 13., fine = max(many * length(dv) + 3.4 * px, .001), clear = clamp(.72 / fine, 0., 1.), top = min(floor(v / step_), rows - 1.); vec3 made = c * .55, ink = inked(c, vP, lit);
    for (int r = 0; r < 2; r++) { // no more than two rows lie over one another anywhere, and in each no more than two feathers
        float row = top - 1. + float(r); if (row < 0.) continue;
        float u = at.x + .5 * row, first = rows < 1.5 ? smoothstep(8., 0., at.x) : 0., tip = rows < 1.5 ? .30 : .55, wide = rows < 1.5 ? .86 : .78;
        for (int j = 0; j < 2; j++) {
            float k = floor(u) + float(j), own = fract(sin(k * 12.9898 + row * 4.1 + rows * 7.7) * 43758.5453), long_ = 1. - .08 * own, t = (v - row * step_) / far / long_, x = u - k;
            if (t < 0. || t > 1.05) continue;
            float vane = vaneAt(t, wide, first, tip), slope = (vaneAt(min(t + .01, 1.), wide, first, tip) - vaneAt(min(t, .99), wide, first, tip)) * 100., inside = (vane - abs(x)) / max(length(du * -sign(x) + dv * slope), 1e-4), in_ = clamp(inside + .5, 0., 1.);
            made *= 1. - .30 * smoothstep(1., vane, abs(x)) * (1. - in_); // the one that lies over it throws its shade
            if (in_ <= 0.) continue;
            float shaft = x + .10 * smoothstep(0., .5, t) * step(rows, 1.5), side = smoothstep(-.35, .45, x), edge_ = smoothstep(.16, .0, vane - abs(x));
            vec3 one = c * (.93 + .14 * own) * mix(1.08, .88, side) * mix(.80, 1.06, smoothstep(.0, .55, t));
            one *= rows < 1.5 ? 1. - .34 * smoothstep(.55, .98, t) : 1. - .16 * smoothstep(.35, .75, t) * (1. - edge_); // the tips are the darkest, as on many birds
            one *= 1. - .17 * clear * (1. - smoothstep(.12, .12 + fine * 1.5, abs(fract(t * many - abs(shaft) * 3.4 + own + .5) - .5))) * smoothstep(.05, .16, abs(shaft)); // its barbs
            one = mix(one, one * 1.25 + .05, .55 * edge_ * smoothstep(.2, .6, t)); // a pale seam
            one = mix(one, one * .58, .75 * (1. - smoothstep(.030 * (1.25 - t), .030 * (1.25 - t) + px * 1.5, abs(shaft))) * smoothstep(1., .85, t));
            float rim = 1. - smoothstep(0., 1.6, inside); // its line: black against the air, faint over the next feather
            one = mix(one, ink, rim * mix(.85, .42, there) * smoothstep(.02, .10, 1. / (px * 60.)));
            made = mix(made, one, in_);
            there = max(there, in_);
        }
    }
    return vec4(made, there);
}`;
