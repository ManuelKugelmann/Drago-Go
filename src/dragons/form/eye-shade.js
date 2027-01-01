// The eyes of a dragon as a 3D form, for its shaders (shade.js): a ball that turns, and lids that are cut out of its skin and lie on that. All of it is drawn by numbers, so it is sharp however near it is seen.
import { BALL, BEHIND, LIDS } from './eyeballs.js';
import { LASHES_DECLARED } from '../painted/lashes.js';

/** So many places its brow is drawn through. */
export const BROW = 6;

const ARCH = 0.62, CHEEK = 0.42; // how high the bow of a lid is that is half shut, and how high the lower one comes up to it meanwhile, as in a smile, in halves of an eye

/** What an eye is drawn by, and its lids: two bows. */
export const EYE = `
uniform vec3 eyeSpot, eyeFace, eyeView; uniform float grey;
uniform vec2 eyeBall; // data/dragonEyeballs.js
uniform float eyeLean; // how far its plane turns towards who looks at it
uniform vec2 gaze;
uniform float shut, glad, eyeSize; // glad: 1 for eyes that shut for joy
uniform vec4 pupil; // data/dragonPupils.js; how far it is open: round and large then
uniform vec3 irisTone, seen[3], glintTone[3]; // seen: data/dragonReflections.js
uniform vec2 glintAt[3], upright; // glints.js: of the sun and of two lamps; what is up in the world
uniform vec3 browLine[${BROW}];
uniform float browCock; // so much higher is the left one, and the right one lower
uniform float browWide;
uniform vec4 eyeForm; // how far the lower lid is up; how pointed the corners are; how much less high it is; a heavy lid: 0 or 1
${LASHES_DECLARED}
uniform vec3 eyeInk; // how thick the line of the lid is; a short brow over the eye; how rosy the cheek under it
uniform vec4 eyeLook; // slant: how much higher the outer corner is; fierce: how far the brow comes down at the nose; how far the lid hangs; long lashes: 0 or 1
float point; // how large a dot of the picture is there, halves of an eye: known before anything is asked, so whoever is far from its eyes does none of this
float edged(float d) { return smoothstep(point, -point, d); }
// The opening between the lids, x: -1 at the nose .. 1 at the ear: two bows from corner to corner (data/dragonEyeCuts.js). All that is drawn on the lids goes along them.
uniform vec4 cutTop, cutLow; // how each leaves the corner at the nose and at the ear, how high it is; how much higher the corner at the ear is
float bow(float x, vec2 ends) { float t = clamp(x * .4902 + .5, 1e-4, .9999); vec2 much = pow(vec2(t, 1. - t), ends); float high = ends.x / (ends.x + ends.y); return much.x * much.y / (pow(high, ends.x) * pow(1. - high, ends.y)); }
float corners(float x) { return cutTop.w * .5 * x * (1. - min(1., 2.5 * shut)); } // on their way down its lids lie level, whatever the eye is like: higher at the ear, it looks cross
float upperLid(float x) { float high = bow(x, cutTop.xy + eyeForm.y * vec2(.14, .20)); return corners(x) + cutTop.z * high - eyeLook.y * .62 * smoothstep(.7, -1., x) * min(1., high * 2.); }
float lowerLid(float x) { return corners(x) - cutLow.z * bow(x, cutLow.xy + eyeForm.y * vec2(.14, .16)) * (1. - 1.6 * eyeForm.x); }
float closed(float x) { return mix(-.34 - .30 * (1. - x * x), -.52 + .66 * (1. - x * x), glad); } // a sleeping eye is one calm bow, a laughing one a bow upwards
float upperAt(float x) { return mix(mix(upperLid(x), lowerLid(x) + .10 * bow(x, vec2(.5)), eyeLook.z), closed(x), shut) + ${ARCH.toFixed(2)} * 4. * shut * (1. - shut) * bow(x, vec2(.5)); } // on its way down it keeps a bow: straight across, it looks cross
// All of it is drawn by the way from the middle of its ball (eyeballs.js), so no dent of the skin gets into it. The lids lean a little towards who looks at it, so they stay wide from the front and from the side; the iris turns behind them.
vec3 to, up0, side0, across, up, way; vec2 p; float side, near_, lid_, low, lid; // to: who looks at it; p: halves of an eye from its middle, x grows towards the ear; low, lid: how high the edges of its lids are there
// within: on the eyeball itself. -> false: this is no part of an eye
bool eyed(bool within, vec3 d) {
    side = vAt.z < 0. ? -1. : 1.;
    to = normalize(vec3(eyeView.xy, eyeView.z * side)); vec3 n = normalize(mix(eyeFace, to, .6 * eyeLean * smoothstep(.05, .80, dot(eyeFace, to))));
    up0 = normalize(vec3(0., 1., 0.) - eyeFace * eyeFace.y); side0 = cross(eyeFace, up0); vec3 off = d / eyeSize + eyeFace * ${BEHIND.toFixed(2)} * eyeBall.x; way = vec3(dot(off, eyeFace) / eyeBall.x, dot(off, up0) / eyeBall.y, dot(off, side0));
    float far = length(way), size_ = within ? ${BALL.toFixed(2)} : ${LIDS.toFixed(2)};
#ifdef OWN
    if ((within || vTone.b > .995) && far < size_) { vec3 sight = vec3(dot(to, eyeFace) / eyeBall.x, dot(to, up0) / eyeBall.y, dot(to, side0)); float a = dot(sight, sight), b = dot(way, sight); way += sight * (sqrt(max(0., b * b + a * (size_ * size_ - far * far))) - b) / a; far = length(way); } // its net has flat sides: where who sees it from there would meet the round
#endif
    near_ = within ? 1. : smoothstep(${(LIDS * 1.45).toFixed(3)}, ${(LIDS * 1.18).toFixed(3)}, far); way /= max(far, 1e-4); if (near_ < .01) return false; // not on the bridge of the nose, which lies in the same direction
#ifdef OWN
    lid_ = within ? 1. : vTone.b; // the rest is drawn on its lids only
#else
    lid_ = near_;
#endif
    across = normalize(cross(vec3(0., 1., 0.), n)); up = cross(n, across); vec3 ball_ = eyeFace * way.x + up0 * way.y + side0 * way.z;
    if (dot(ball_, n) < .05) return false;
    p = vec2(-dot(ball_, across), dot(ball_, up)) * mix(far, ${LIDS.toFixed(2)}, smoothstep(.8, 1., lid_)); // halves of an eye; p.x grows towards the ear
    if (lid_ < .999) { float out_ = length(p), beside = smoothstep(.92, 1.10, out_); near_ *= beside; p *= max(1., (1.10 + .15 * (1. - lid_)) / max(out_, .01)); lid_ = smoothstep(.0, .55, lid_) * beside; if (near_ < .01) return false; } // skin round the lids is never open, though it may lie in the same direction
    p.y = (p.y - eyeLook.x * p.x) * eyeForm.z;
    low = mix(lowerLid(p.x), closed(p.x), shut) + ${CHEEK.toFixed(2)} * 4. * shut * (1. - shut) * bow(p.x, vec2(.5)); lid = upperAt(p.x);
    return true;
}
`;

/** The ball with its iris and what it mirrors, after EYE. */
export const EYE_BALL = `
float near2(float a, float b) { float both = max(.10 - abs(a - b), 0.) / .10; return min(a, b) - both * both * .025; } // the smaller one, without a corner where they meet
vec2 asSeen(vec2 off) { return vec2(off.x * upright.y - off.y * upright.x, dot(off, upright)); } // beside the world instead of beside its head
// A light in its eye is never cut by a lid: it goes as far down or up as it needs, and is smaller in a narrow eye; seen aslant the opening is narrower for it. at: as in glintAt, high: half of it -> [where, how large, times]
vec3 keptAt(vec2 at, float high) {
    vec3 right = normalize(cross(vec3(0., 1., 0.), to)); vec2 on_ = at / ${LIDS.toFixed(2)};
    vec3 faces = right * (-side * on_.x) + cross(to, right) * on_.y + to * sqrt(max(0., 1. - dot(on_, on_))), way_ = normalize(vec3(dot(faces, eyeFace) * eyeBall.x, dot(faces, up0) * eyeBall.y, dot(faces, side0))), ball_ = eyeFace * way_.x + up0 * way_.y + side0 * way_.z;
    vec2 is_ = vec2(-dot(ball_, across), dot(ball_, up)) * ${LIDS.toFixed(2)}; is_.y = (is_.y - eyeLook.x * is_.x) * eyeForm.z;
    float turned = clamp(dot(cross(up, across), to), .4, 1.), wide = min(.62, high * .85 / turned), most_ = max(.1, .94 - wide - .6 * (1. - max(0., dot(eyeFace, to)))), x = clamp(is_.x, -most_, most_), edge = x + .6 * wide * sign(x), least = lowerLid(edge), most = upperAt(edge), size_ = clamp((most - least - .10) / (2. * high), .3, 1.);
    float y = clamp(is_.y, least + .05 + high * size_, max(least + .05 + high * size_, most - .05 - high * size_));
    return vec3(at + vec2(side * (x - is_.x) * turned, (y - is_.y) / eyeForm.z), size_);
}
vec3 ballAt() {
    // the iris is a disc on the ball, always round: it turns with the ball, and the lids only cover it
    vec2 look = vec2(-gaze.x * side, gaze.y) * vec2(.42, .30) + vec2(-.08, .0), q;
    vec3 on_ = normalize(eyeFace * way.x * eyeBall.x + up0 * way.y * eyeBall.y + side0 * way.z), ahead = normalize(normalize(mix(eyeFace, to, eyeLean * smoothstep(.05, .80, dot(eyeFace, to)))) * ${LIDS.toFixed(2)} + up * look.y - across * look.x), aside = normalize(-across + ahead * dot(across, ahead)), over = up - ahead * dot(up, ahead); over = normalize(over - aside * dot(over, aside));
    q = vec2(dot(on_, aside), dot(on_, over)) * ${LIDS.toFixed(2)} / cutLow.w; if (dot(on_, ahead) < 0.) q = normalize(q + 1e-4) * 2.;
    float h = length(q), round2 = atan(q.y, q.x), pupils = cutLow.w / .86; // a large iris has no larger pupil
    vec3 hole_ = mix(pupil.xyz, vec3(.62, .66, 2.), pupil.w); vec2 in_ = max(abs(q * pupils - vec2(0., .02)) / hole_.xy, 1e-3); float hole = pow(pow(in_.x, hole_.z) + pow(in_.y, hole_.z), 1. / hole_.z);
    float thread_ = .5 + .5 * sin(round2 * 41. + 2.4 * sin(round2 * 5.) + 3. * h), second_ = .5 + .5 * sin(round2 * 67. - 1.7 * sin(round2 * 7.) - 5. * h); // its fibres run from the pupil outwards
    vec3 iris = mix(irisTone * .50, irisTone * 1.10 + .04, smoothstep(.75, -.75, q.y)); // light falls in from above and gathers below
    iris *= 1. + (.20 * thread_ * second_ - .07) * smoothstep(1.0, 1.35, hole) * smoothstep(1., .72, h);
    iris = mix(iris, min(irisTone * vec3(1.28, 1.16, .98) + .10, 1.), .55 * smoothstep(1.75, 1.08, hole)); // a lighter wreath round the pupil
    iris = mix(iris, irisTone * vec3(.34, .30, .36), .85 * smoothstep(.76, 1., h)); // and a deep rim of its own colour
    iris = mix(iris, mix(vec3(.13, .08, .09), vec3(.05, .035, .055), smoothstep(-.5, .2, q.y)), smoothstep(1.06, .92, hole));
    vec3 c = mix(vec3(.95, .935, .925), vec3(.88, .80, .79), smoothstep(.45, 1., abs(p.x))); // the white is no paper: warmer towards its corners
    c = mix(c, vec3(.80, .52, .50), .75 * smoothstep(-.84, -.98, p.x)); // the little red corner at the nose
    c = mix(c, iris, edged((h - 1.) * cutLow.w));
    // little light gets in where the lids lie on the ball: most under the upper one, a little over the lower one and in the corners
    float deep_ = mix(1., .40, smoothstep(.46, .0, lid - p.y) * (1. - shut)) * mix(1., .66, smoothstep(.20, .0, p.y - low)) * mix(1., .70, smoothstep(.62, 1.02, abs(p.x)));
    c *= mix(vec3(.30, .20, .27), vec3(1.), deep_);
    // it is wet: it mirrors the place it is in, most along its edge, the sun with a small echo across from it, lamps near by, and a line of light lies on the lower lid. They do not turn with the eye and lie on the same side in both
    vec3 right = normalize(cross(vec3(0., 1., 0.), to)), faces = normalize(eyeFace * way.x / eyeBall.x + up0 * way.y / eyeBall.y + side0 * way.z); vec2 lit = vec2(-side * dot(faces, right), dot(faces, cross(to, right))) * ${LIDS.toFixed(2)};
    float away_ = 1. - clamp(dot(faces, to), 0., 1.);
    c *= mix(1., .80, smoothstep(.25, .75, away_)); // it is round
    vec3 back_ = reflect(-to, faces); float turns_ = atan(back_.z, back_.x), high_ = back_.y - .05 * sin(turns_ * 7.) - .03 * sin(turns_ * 17. + 1.);
    c = mix(c, mix(seen[2] * .8, mix(seen[1], seen[0], smoothstep(.02, .42, high_)), smoothstep(-.04, .04, high_)), .045 + .52 * away_ * away_ + .06 * smoothstep(.15, .9, high_) + .15 * smoothstep(.40, .47, high_)); // the open sky ends in a clear bow
    vec3 looks_ = normalize(eyeFace * dot(ahead, eyeFace) / (eyeBall.x * eyeBall.x) + up0 * dot(ahead, up0) / (eyeBall.y * eyeBall.y) + side0 * dot(ahead, side0)); vec2 middle_ = vec2(-side * dot(looks_, right), dot(looks_, cross(to, right))) * ${LIDS.toFixed(2)}, sunAt = glintAt[0]; // where its pupil is in the same measure: the sun never covers the middle of it, it goes over it at its upper edge
    sunAt.y = max(sunAt.y, middle_.y + .36 - 3.4 * (sunAt.x - middle_.x) * (sunAt.x - middle_.x));
    vec3 sun_ = keptAt(sunAt, .27), echo_ = keptAt(-glintAt[0] * .80 - vec2(.10, 0.) * sign(glintAt[0].x), .09); vec2 pane = mat2(.94, .34, -.34, .94) * asSeen(lit - sun_.xy) / (vec2(.21, .27) * sun_.z);
    c = mix(c, irisTone * .5 + vec3(.52, .50, .47), .22 * smoothstep(1.9, .7, length(pane)) * smoothstep(1.02, .94, h)); // the glow round it
    c = mix(c, glintTone[0], .88 * smoothstep(1.08, .82, length(pane)) * mix(.74, 1., smoothstep(-1., .5, pane.y))); // a little of the eye is seen through it
    float bent_ = -dot(normalize(lit + 1e-4), normalize(glintAt[0] + 1e-4)), inside_ = near2((1. - h) * cutLow.w, near2(p.y - low, lid - p.y)); // and across from it the light that went through gathers in a bow, which runs along the rim of the iris and of the lids
    c = mix(c, mix(glintTone[0], irisTone * 1.5 + .25, .45), .55 * smoothstep(.40, .92, bent_) * smoothstep(1., .35, abs(inside_ - .19) / (.075 * smoothstep(.35, 1., bent_) + .004)));
    c = mix(c, mix(glintTone[0], seen[2], .35), .72 * smoothstep(1.15, .7, length(lit - echo_.xy) / (.085 * echo_.z)));
    for (int i = 1; i < 3; i++) { float much = max(glintTone[i].r, max(glintTone[i].g, glintTone[i].b)); if (much > .004) { vec3 lamp_ = keptAt(glintAt[i], .13); c = mix(c, glintTone[i] / much, min(.7, 2. * much) * smoothstep(1.2, .5, length(lit - lamp_.xy) / (.12 * lamp_.z))); } }
    c += vec3(.55, .50, .48) * smoothstep(.05, .02, abs(p.y - low - .07)) * smoothstep(.85, .2, abs(p.x)) * .45 * (1. - shut);
    return c;
}`;

/** Lids, lashes, brow and the folds of laughing, after EYE. painted: there is no ball behind them (EYE_BALL is drawn on the skin) */
export const eyeLids = (painted) => `
vec3 betweenLids(vec3 skin) { vec3 rim = mix(skin, vec3(.93, .74, .72), .45); return ${painted ? 'mix(ballAt(), rim, .8 * smoothstep(.10, .045, p.y - low) * (1. - shut))' : 'rim'}; } // the rim of the lower lid
// Its brow lies on the ridge over the eye, a line in space: broad at the nose, thin at its end. A mood moves it off the skin: how far in front or behind counts little.
float browAt(vec3 at) {
    if (eyeInk.y < .01) return 0.;
    float best = 1.;
    vec3 out_ = normalize(eyeFace + vec3(0., .55, 0.)); // seen along this way the line lies on the brow, however the mood has moved it
    for (int i = 0; i < ${BROW - 1}; i++) { vec3 a = at - browLine[i], b = browLine[i + 1] - browLine[i]; float deep = dot(a, out_); a -= out_ * deep * step(abs(deep), .12) * .96; b -= out_ * dot(b, out_); float t = clamp(dot(a, b) / dot(b, b), 0., 1.), k = (float(i) + t) / ${(BROW - 1).toFixed(1)}; vec3 off = a - b * t; best = min(best, length(off) - browWide * mix(.0068, .0034, k) * smoothstep(-.02, .28, k)); }
    return eyeInk.y * smoothstep(.0009, -.0022, best); // one stroke of the brush
}
float gap = 0.; // how much of the skin is open here
// skin: its colour here, brow: how much of that is brow. a: how much is drawn on it
vec4 lidsAt(vec3 skin, float brow) {
    float open = edged(max(max(p.y - lid, low - p.y), abs(p.x) - 1.02));
    vec3 c = betweenLids(skin);
    float thick = (1. + .5 * eyeForm.w) * mix(.045, .105, smoothstep(-.9, .7, p.x)) * (1. - .75 * smoothstep(.75, 1.08, p.x)) * mix(.8, 1., eyeLook.w) * eyeInk.x;
    float lash = edged(max(abs(p.y - lid - .04) - thick * mix(1., .72 * sqrt(max(0., 1.05 - p.x * p.x)), shut), abs(p.x) - .985 - .115 * eyeLook.w * smoothstep(0., 1., p.x)));
    float flick = eyeLook.w * edged(length((p - vec2(1.0, mix(.16, -.30, shut))) * mat2(.86, .5, -.5, .86) / vec2(.26, .085)) - 1.);
    float under = edged(max(abs(p.y - low) - mix(.016, .040, smoothstep(-.9, .5, p.x)), abs(p.x) - .92)), crease = (1. - max(1. - eyeInk.y, eyeForm.w)) * (1. - shut) * smoothstep(1.0, .45, abs(p.x)), upper = crease * smoothstep(.0, .10, p.y - lid) * smoothstep(.34, .28, p.y - lid); // the lid itself, and the fold it slides into
    crease *= .55 * edged(abs(p.y - lid - .31 + .05 * p.x * p.x) - .020);
    float fold = max(1. - eyeInk.y, eyeForm.w) * edged(max(abs(p.y - mix(upperLid(p.x) + .40, lid + .34, eyeForm.w) + .10 * p.x * p.x) - mix(.025, .045, eyeForm.w), abs(p.x) - mix(.62, .86, eyeForm.w)));
    vec3 ink = mix(vec3(.11, .09, .13), skin * .24, .5);
    float along_ = clamp(p.x, -.90, .90), rim_ = mix(upperLid(along_), lowerLid(along_), eyeLook.z) - .55 * max(abs(p.x) - .90, 0.);
    rim_ = mix(rim_, closed(p.x), shut);
    vec4 grown = lashesAt(p, rim_ + .10, skin, ink, point);
    c = mix(c, mix(skin * .55, ink, .35), under * (1. - open) * .8);
    float line_ = max(lash, flick);
    c = mix(c, ink, line_);
    gap = open * (1. - line_) * step(.5, lid_);
    float whole = max(max(open, under * .8), line_), lidded = max(crease, upper * .5);
    c = mix(c, mix(skin * vec3(.80, .74, .82), skin * .50, crease), lidded * (1. - whole));
    whole = max(whole, lidded);
    c = mix(c, skin * .62, fold * (1. - whole));
    whole = max(whole, fold * .7) * mix(lid_, near_, smoothstep(.0, .3, p.y));
    // where the cheek pushes up when it is glad: a soft fold under its eye, and three fine lines that run out from the corner at the ear
    float laughs = max(glad, .8 * smoothstep(.030, .055, mouthEnd.y)), from_ = length(p - vec2(.62, .04)), turn_ = atan(p.y - .04, p.x - .62) - .85 * (from_ - .5), ray = turn_ * 2.6 + .35, nth = clamp(floor(ray + .5), -1., 1.), run = (from_ - .50) / (.36 - .07 * nth * nth), wrinkle = laughs * step(0., run) * step(run, 1.) * edged(abs(ray - nth) * from_ / 2.6 - .024 * sqrt(max(0., run * (1. - run) * 4.)));
    wrinkle = max((.38 + .35 * grey) * wrinkle, .45 * laughs * smoothstep(.95, .45, abs(p.x - .12)) * edged(abs(p.y - min(low, -.30) + .24 + .06 * p.x) - .014)) * (1. - whole) * (1. - brow);
    c = mix(c, skin * vec3(.50, .40, .44), wrinkle * (1. - whole)); whole = max(whole, wrinkle);
    c = mix(c, grown.rgb, grown.a * (1. - open)); whole = max(whole, grown.a * near_);
    return vec4(c, whole * step(0., dot(eyeFace, to) + .35) * (1. - brow));
}
// All that is drawn on its skin round an eye. d: from the middle of its opening
vec4 eyeAt(vec3 skin, vec3 d) {
    float brow = lashKind > 1 ? 0. : browAt(vec3(vAt.x, vAt.y - browCock * sign(vAt.z), abs(vAt.z))), whole = 0.; vec3 c = skin;
    if (eyed(false, d)) { vec4 lids = lidsAt(skin, brow); c = lids.rgb; whole = lids.a; }
    float all = brow + whole;
    return vec4(mix(c, skin * skin * .34, brow / max(all, 1e-4)), all); // a brow is dark in the colour of its skin
}`;
