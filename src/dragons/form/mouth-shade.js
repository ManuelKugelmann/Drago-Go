// The mouth of a dragon as a 3D form, for its shaders (shade.js): where the line of its lips lies, how a smile moves them, what is drawn on them and what lies behind them.

// The line of its lips, round its snout: there the net is cut, and there it is drawn.
export const SHORT = 0.88; // so far it reaches, the same whether it is shut or talks: else its corner would slide with every word
export const MEASURED = 1.2; // so far round the painted line is known: a broad smile goes on level from there, or the curve would run up to the eye
export const LIPS = `
#define SHORT ${SHORT.toFixed(2)}
#define MEASURED ${MEASURED.toFixed(2)}
uniform vec2 headAt;
uniform float lips[5];
uniform vec2 mouthEnd; // how far round its corner lies, how much its corner is pulled up by a smile
uniform float sinks; // how far the middle of its mouth goes down for that, against its corners
uniform vec3 mouthFit; // its snout against the painted one: how much longer, lower, broader the mouth lies
float roundSnout(vec3 at) { return atan(abs(at.z) / mouthFit.z, (at.x - headAt.x - .10) / mouthFit.x); } // 0: in the middle in front
float underLips(vec3 at, float a) { float b = min(a, MEASURED); return (headAt.y - at.y) / mouthFit.y - ((((lips[0] * b + lips[1]) * b + lips[2]) * b + lips[3]) * b + lips[4]) - .0025 * exp(-a * a * 9.); }`;

// A smile moves the skin itself into one bow: the corners of its mouth go up and back, steeper at the very end, and the cheeks above them with them, the middle sinks a little.
export const SMILED = `
vec3 smiled(vec3 at) {
    if (at.x < headAt.x + .04 || mouthEnd.y < 1e-4) return vec3(0.);
    float a = roundSnout(at), l = underLips(at, a), end = mouthEnd.x * SHORT, way = min(a / (end + .04), 1.), bow = way * way * (3. - 2. * way);
    vec3 go = mix(vec3(0., -sinks, 0.), vec3(-.35, 1. + .45 * smoothstep(.62, 1., way), .05 * sign(at.z)), bow) * (1. - smoothstep(end + .10, end + .75, a));
    float room = max(0., eyeSpot.y - eyeSize * 1.5 - at.y - l * mouthFit.y), lift = min(go.y * mouthEnd.y, .058); // the corner stops under its eye
    go = vec3(go.x * mouthEnd.y, mix(lift, min(lift, room), smoothstep(2.4, 1.3, abs(at.x - eyeSpot.x) / eyeSize)), go.z * mouthEnd.y);
    return go * smoothstep(l < 0. ? mix(.085, .17, bow) : mix(.060, .14, bow), .010, abs(l)); // broad enough that no skin folds over
}`;


/** What all of its mouth is drawn by. */
export const TOOTHED = `
uniform float open;
uniform vec4 teeth[3]; // data/dragonTeeth.js: wide, front, back, blunt; gap, uneven, big.at, big.long; big.blunt, low, shift
uniform vec4 teethOut; // every how manieth tooth lies over its lip while the mouth is shut, beginning with which, how long the upper and the lower ones are, heights
`;

/** Its lips, on its skin: what lies over them of its teeth, the folds of its cheeks. */
export const MOUTH = `
float soft(float d) { float w = fwidth(d) * .75 + 1e-5; return 1. - smoothstep(-w, w, d); }
float bony = 0.; // how much of this is tooth: its shade is that of ivory, not of its skin
vec3 overLips(vec3 c, float way, float under) {
    float lower = step(under, 0.), at = way * 10. / teeth[0].x - lower * .5, which = floor(at), long_ = max(mix(teethOut.z, teethOut.w, lower) * (1. - .12 * mod(which, 2.)), 1e-5), down = abs(under) / long_;
    float there = step(teethOut.y - .5, which) * step(mod(which - teethOut.y + .5, teethOut.x), 1.) * step(1e-4, long_) * smoothstep(.90, .84, way) * smoothstep(.10, .02, open), aside = min(1., abs(fract(at) - .5) * 2. / (1. - teeth[1].x));
    float inside = 1. - pow(aside, max(1.7, teeth[0].w)) - down, thin = max(fwidth(inside), 1e-4), px = inside / thin;
    vec3 ivory = mix(vec3(.90, .82, .70), vec3(1., .98, .92), smoothstep(1., .15, down)) * mix(1., .84, smoothstep(.45, 1., aside));
    c *= 1. - .30 * there * smoothstep(-.55, .0, inside) * step(down, 1.5); // it throws a little shade on the lip
    c = mix(c, c * .42, there * smoothstep(-1.6, -.4, px) * step(down, 1.3));
    bony = there * clamp(px + .5, 0., 1.);
    return mix(c, ivory, bony);
}
vec3 mouthed(vec3 skin) {
    vec3 right = dFdx(vAt), down = dFdy(vAt), c = skin, soft_ = vec3(.66, .50, .56);
    float a = roundSnout(vAt), end = mouthEnd.x * SHORT, line = underLips(vAt, a), under = line * mouthFit.y, way = a / end, smile = smoothstep(.012, .050, mouthEnd.y);
    float here = step(headAt.x + .02, vAt.x) * step(headAt.y - .20 * mouthFit.y, vAt.y) * step(vAt.y, headAt.y);
    // the lower lip: light on it, a soft hollow between it and the chin, that runs out towards the corners
    c *= 1. + .09 * smoothstep(.003, .009, under) * smoothstep(.026, .012, under) * smoothstep(1., .55, way);
    c *= mix(vec3(1.), soft_, .42 * exp(-pow((under - .040) / .011, 2.)) * smoothstep(.62, .18, way));
    // the line a smile draws round its corner: a fold of the cheek, deep at the mouth, gone at both ends
    vec2 fold = vec2((a - end) * mouthFit.z * .13 + .034, under + .008); float turn = atan(fold.y, fold.x), far = length(fold) - .044, reach = mix(.62, 1.08, smile), ends = 1. - smoothstep(reach * .35, reach, abs(turn + .12));
    c *= mix(vec3(1.), soft_, mix(.30, .55, smile) * ends * (far < 0. ? smoothstep(-.020, .0, far) : smoothstep(.0035, .0, far)));
    c *= 1. + .10 * smile * ends * smoothstep(.002, .012, far) * smoothstep(.040, .016, far); // the cheek above it comes forward
    c = mix(c, skin * vec3(.42, .33, .40), mix(.18, .42, smile) * ends * soft(abs(far) - mix(.0010, .0021, ends)));
    float slim = min(1., max(length(right), length(down)) / mouthFit.y / max(length(vec2(dFdx(line), dFdy(line))), 1e-6)); // as thin where it climbs
    float drawn = .95 * soft(abs(line) * slim - mix(.0024, .0011, smoothstep(.35, 1., way))) * soft(a - end); // two measures, each softened for itself: from afar the end would else be a stroke across the cheek
    float lip = .30 * open * smoothstep(.012, .002, abs(line)) * step(a, end); // its lips catch a little colour of the inside
    c = mix(mix(c, skin * vec3(.92, .62, .60), lip), skin * vec3(.30, .26, .34), drawn);
    return mix(skin, teethOut.x > 0. ? overLips(c, way, under) : c, here);
}
`;

/** Behind its lips, made by the workshop with the cut of the mouth. tongue: how that is drawn, if it is not the one of the workshop */
export const insideOf = (tongue = null) => `
// vRough tells what: 2 gums and throat (vUv.x: how deep), 3 tongue, 4 a row of teeth (vUv: how far along, in tenths of the way to the corner of the mouth, 40 more for the lower ones, and how far down from its gum)
vec4 insideAt() {
    if (vRough > 3.5) {
        float lower = step(20., vUv.x), at = (vUv.x - 40. * lower) / teeth[0].x + lower * teeth[2].z, which = floor(at), aside = min(1., abs(fract(at) - .5) * 2. / (1. - teeth[1].x)), big = step(abs(which - teeth[1].z), .1);
        float long_ = mix(mix(teeth[0].y, teeth[0].z, min(1., at * teeth[0].x / 8.)) * (1. + teeth[1].y * sin(which * 2.4 + lower)), teeth[1].w, big) * mix(1., teeth[2].y * .7, lower) * .62; // small ones, the lower hardly seen: it laughs and does not threaten
        float inside = max(long_ * (1. - pow(aside, mix(teeth[0].w, teeth[2].x, big))), .10) - vUv.y; // from tooth to tooth goes the ridge of the gum
        vec3 ivory = mix(vec3(.93, .86, .76), vec3(1., .985, .94), smoothstep(.0, .32, vUv.y)) * mix(1., .80, smoothstep(.72, 1., aside));
        return vec4(mix(vec3(.80, .45, .45), ivory, smoothstep(.03, .10, vUv.y + .05 * (1. - aside * aside))), clamp(inside / max(fwidth(inside), 1e-4) + .5, 0., 1.));
    }
    if (vRough > 2.5) {${tongue ? `
        return ${tongue};` : `
        vec3 rose = mix(vec3(.66, .27, .32), vec3(.93, .56, .55), smoothstep(.10, .95, normalize(vN).y * .5 + .5));
        return vec4(rose * mix(.62, 1.04, smoothstep(.0, .75, vUv.x)) * mix(.78, 1., smoothstep(.0, .010, abs(vAt.z))), 1.);`}
    }
    return vec4(mix(mix(vec3(.80, .42, .42), vec3(.47, .16, .20), smoothstep(.04, .42, vUv.x)), vec3(.20, .06, .10), smoothstep(.35, .95, vUv.x)), 1.);
}`;
