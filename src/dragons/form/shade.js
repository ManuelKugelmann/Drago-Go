// The shaders of a dragon as a 3D form (form.js): painting, light, relief of the skin, eyes and mouth. The eyes are drawn here, not painted, so they can look and blink.
// OWN: a dragon with a look of its own (reshape.js, tint.js), not just the form of its kind.
import { TABLE } from '../painted/colours.js';
import { CELLS, EAR_ROWS, ROWS } from '../../data/dragonGrowths.js';
import { BALL, BEHIND, LIDS } from './eyeballs.js';
import { FOOTING } from './footing.js';
import { PLACED } from './grown.js';
import { DABBED, LAID } from './dabbed.js';
import { ROOTS, SOCKETED } from './rooted.js';
import { HIDED } from './hided.js';
import { LASHES_DECLARED } from '../painted/lashes.js';
import { MARKS_DECLARED } from '../painted/rig/marks.js';

/** Where the painting ends (its places are 0..1): parts of hide with small scales have this there. */
export const HIDE = 2;

/** How much of its skin shows on a card that grows on it (grown.js): less than nothing. */
export const CARD = -3;

/** So many places its brow is drawn through. */
export const BROW = 6;

// The line of its lips, round its snout: there the net is cut, and there it is drawn.
export const SHORT = 0.88; // so far it reaches, the same whether it is shut or talks: else its corner would slide with every word
export const MEASURED = 1.2; // so far round the painted line is known: a broad smile goes on level from there, or the curve would run up to the eye
const LIPS = `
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
const SMILED = `
vec3 smiled(vec3 at) {
    if (at.x < headAt.x + .04 || mouthEnd.y < 1e-4) return vec3(0.);
    float a = roundSnout(at), l = underLips(at, a), end = mouthEnd.x * SHORT, way = min(a / (end + .04), 1.), bow = way * way * (3. - 2. * way);
    vec3 go = mix(vec3(0., -sinks, 0.), vec3(-.35, 1. + .45 * smoothstep(.62, 1., way), .05 * sign(at.z)), bow) * (1. - smoothstep(end + .10, end + .75, a));
    float room = max(0., eyeSpot.y - eyeSize * 1.5 - at.y - l * mouthFit.y), lift = min(go.y * mouthEnd.y, .058); // the corner stops under its eye
    go = vec3(go.x * mouthEnd.y, mix(lift, min(lift, room), smoothstep(2.4, 1.3, abs(at.x - eyeSpot.x) / eyeSize)), go.z * mouthEnd.y);
    return go * smoothstep(l < 0. ? mix(.085, .17, bow) : mix(.060, .14, bow), .010, abs(l)); // broad enough that no skin folds over
}`;

const vertex = (outline) => `
#include <common>
#include <skinning_pars_vertex>
#ifdef OWN
attribute vec3 made; // where it was on the form of its kind: eyes, mouth and markings are drawn there
attribute vec4 tone; // a part with a colour of its own, a: 1 and how many rings lie between its root and here; for the body a is 0, r says how near something grows on it, g how much of a wing is still hide
varying vec4 vTone;
#endif
attribute float rough; // how much of its skin shows, -1: a painted card, cut out by the alpha of its painting, -2: a wing, -3: a card of the sheet of all that grows on dragons
uniform vec2 size;
uniform float line, open;
uniform vec3 eyeSpot; uniform float eyeSize;
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
${outline ? '' : `#ifdef LAID
${LAID.declare}
#endif
varying float vFree; // 1: an arm that lay here is lifted, and light gets in
uniform vec3 armAt[3]; // its left arm as it was painted: shoulder, elbow, wrist
uniform vec2 lifted; // how far the left and the right one are up
float fromBone(vec3 p, vec3 a, vec3 b) { vec3 way = b - a; return distance(p, a + way * clamp(dot(p - a, way) / dot(way, way), 0., 1.)); }`}
${LIPS}${SMILED}
void main() {
    vUv = uv; vRough = rough;
#ifdef OWN
    vAt = made; vTone = tone;
#else
    vAt = position;
#endif
    ${outline ? 'if (rough < 0. || rough > 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; } // a card has its line painted on, the inside of its mouth has none' : 'if (rough > 1.5 && rough < 4.5 && open < .04) { gl_Position = vec4(2., 2., 2., 1.); return; } // behind shut lips'}
    ${outline ? '' : `#ifdef LAID
    ${LAID.pass}
#endif`}
    ${outline ? '' : 'vec3 near = vec3(vAt.xy, abs(vAt.z)); vFree = (vAt.z > 0. ? lifted.x : lifted.y) * smoothstep(.20, .11, min(fromBone(near, armAt[0], armAt[1]), fromBone(near, armAt[1], armAt[2])));'}
#ifdef OWN
    float moves_ = rough > 4.5 ? 0. : tone.a < .5 ? (1. - tone.b) * smoothstep(1.2, 2.3, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot) / eyeSize) : 1.; // its eyeballs and lids stay round when it smiles, and the cheek stops at them
#else
    float moves_ = 1.;
#endif
    vec3 objectNormal = normal, transformed = position + smiled(vAt) * moves_;
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec4 place = modelMatrix * vec4(transformed, 1.);
    vP = place.xyz;
    vN = normalize(mat3(modelMatrix) * objectNormal);
    vec4 seen = viewMatrix * place;
    ${outline ? 'seen.z -= mix(.07, .008, smoothstep(.20, .32, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot))) * length(modelMatrix[0].xyz); // behind it, shares of its height: else the folds of its face break through as strokes' : ''}
    gl_Position = projectionMatrix * seen;
    ${outline ? `// so many px out of the body
    vec2 away = (projectionMatrix * vec4(normalize(mat3(viewMatrix) * vN), 0.)).xy * size;
    float thin = smoothstep(.03, .09, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot)); // none across its eye, else as thin everywhere
    gl_Position.xy += normalize(away + 1e-6) * line * thin * 2. / size * gl_Position.w;` : ''}
}`;

// Every line round it is as thin as the others, but not as black: a brush runs dry and is dipped again, and in the light it is the colour of what it goes round.
const INKED = `
vec3 inked(vec3 c, vec3 at, float lit) {
    float brush = .5 + .28 * sin(dot(at, vec3(9.1, 6.3, 7.7))) + .22 * sin(dot(at, vec3(-15.7, 21.3, 11.9)) + 1.7);
    return mix(mix(c * c * .52, c * .60, .6 * lit), vec3(.075, .065, .12), mix(.62, .12, lit) * mix(.55, 1.25, brush));
}`;

// The painting in the colours of this dragon. raw: as it was painted.
const COLOURED = `
uniform sampler2D map;
#ifdef OWN
uniform float rainbow; // how strong its colours run along the body
uniform highp sampler3D table;
varying vec4 vTone;
vec4 tinted(vec3 raw) { return texture(table, (raw * ${(TABLE - 1).toFixed(1)} + .5) / ${TABLE.toFixed(1)}); } // a: how much of it is skin
vec4 colourOf(vec3 raw) { return vTone.a > .5 ? vec4(vTone.rgb, 0.) : tinted(raw); }
#else
vec4 colourOf(vec3 raw) { return vec4(raw, 1.); }
#endif`;

const EYE = `
uniform vec3 eyeSpot, eyeFace, eyeView; uniform float grey;
uniform vec2 eyeBall; // data/dragonEyeballs.js
uniform float eyeLean; // how far its plane turns towards who looks at it
uniform vec2 gaze;
uniform float shut, glad, eyeSize; // glad: 1 for eyes that shut for joy
uniform vec4 pupil; // data/dragonPupils.js; how far it is open: round and large then
uniform vec3 irisTone, seen[3], glintTone[3]; // seen: data/dragonReflections.js
uniform vec2 glintAt[3]; // glints.js: of the sun and of two lamps
uniform vec3 browLine[${BROW}];
uniform float browCock; // so much higher is the left one, and the right one lower
uniform float browWide;
uniform vec4 eyeForm; // how far the lower lid is up; how pointed the corners are; how much less high it is; a heavy lid: 0 or 1
${LASHES_DECLARED}
uniform vec3 eyeInk; // how thick the line of the lid is; a short brow over the eye; how rosy the cheek under it
uniform vec4 eyeLook; // slant: how much higher the outer corner is; fierce: how far the brow comes down at the nose; how far the lid hangs; long lashes: 0 or 1
float soft(float d) { float w = fwidth(d) * .75 + 1e-5; return 1. - smoothstep(-w, w, d); }
// Its brow lies on the ridge over the eye, a line in space: broad at the nose, thin at its end. A mood moves it off the skin: how far in front or behind counts little.
float browAt(vec3 at) {
    if (eyeInk.y < .01) return 0.;
    float best = 1.;
    vec3 out_ = normalize(eyeFace + vec3(0., .55, 0.)); // seen along this way the line lies on the brow, however the mood has moved it
    for (int i = 0; i < ${BROW - 1}; i++) { vec3 a = at - browLine[i], b = browLine[i + 1] - browLine[i]; float deep = dot(a, out_); a -= out_ * deep * step(abs(deep), .12) * .96; b -= out_ * dot(b, out_); float t = clamp(dot(a, b) / dot(b, b), 0., 1.), k = (float(i) + t) / ${(BROW - 1).toFixed(1)}; vec3 off = a - b * t; best = min(best, length(off) - browWide * mix(.0068, .0034, k) * smoothstep(-.02, .28, k)); }
    return eyeInk.y * smoothstep(.0009, -.0022, best); // one stroke of the brush
}
// The opening between the lids, x: -1 at the nose .. 1 at the ear: two bows from corner to corner (data/dragonEyeCuts.js). All that is drawn on the lids goes along them.
uniform vec4 cutTop, cutLow; // how each leaves the corner at the nose and at the ear, how high it is; how much higher the corner at the ear is
float bow(float x, vec2 ends) { float t = clamp(x * .4902 + .5, 1e-4, .9999); vec2 much = pow(vec2(t, 1. - t), ends); float high = ends.x / (ends.x + ends.y); return much.x * much.y / (pow(high, ends.x) * pow(1. - high, ends.y)); }
float corners(float x) { return cutTop.w * .5 * x; }
float upperLid(float x) { float high = bow(x, cutTop.xy + eyeForm.y * vec2(.14, .20)); return corners(x) + cutTop.z * high - eyeLook.y * .62 * smoothstep(.7, -1., x) * min(1., high * 2.); }
float lowerLid(float x) { return corners(x) - cutLow.z * bow(x, cutLow.xy + eyeForm.y * vec2(.14, .16)) * (1. - 1.6 * eyeForm.x); }
float closed(float x) { return mix(-.34 - .30 * (1. - x * x), -.52 + .66 * (1. - x * x), glad); } // a sleeping eye is one calm bow, a laughing one a bow upwards
// All of it is drawn by the way from the middle of its ball (eyeballs.js), so no dent of the skin gets into it. The lids lean a little towards who looks at it, so they stay wide from the front and from the side; the iris turns behind them.
float gap = 0.; // how much of the skin is open here
vec4 eyeAt(vec3 skin, bool within) { // within: on the eyeball itself
    float side = vAt.z < 0. ? -1. : 1.;
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - eyeSpot;
    if (dot(d, d) > .020) return vec4(0.);
    float brow = within || lashKind > 1 ? 0. : browAt(vec3(vAt.x, vAt.y - browCock * sign(vAt.z), abs(vAt.z))); vec4 bare = vec4(skin * skin * .34, brow); // a brow is dark in the colour of its skin
    vec3 to = normalize(vec3(eyeView.xy, eyeView.z * side)), n = normalize(mix(eyeFace, to, .6 * eyeLean * smoothstep(.05, .80, dot(eyeFace, to))));
    vec3 up0 = normalize(vec3(0., 1., 0.) - eyeFace * eyeFace.y), side0 = cross(eyeFace, up0), off = d / eyeSize + eyeFace * ${BEHIND.toFixed(2)} * eyeBall.x, way = vec3(dot(off, eyeFace) / eyeBall.x, dot(off, up0) / eyeBall.y, dot(off, side0));
    float far = length(way), size_ = within ? ${BALL.toFixed(2)} : ${LIDS.toFixed(2)};
#ifdef OWN
    if ((within || vTone.b > .995) && far < size_) { vec3 sight = vec3(dot(to, eyeFace) / eyeBall.x, dot(to, up0) / eyeBall.y, dot(to, side0)); float a = dot(sight, sight), b = dot(way, sight); way += sight * (sqrt(max(0., b * b + a * (size_ * size_ - far * far))) - b) / a; far = length(way); } // its net has flat sides: where who sees it from there would meet the round
#endif
    float near_ = within ? 1. : smoothstep(${(LIDS * 1.45).toFixed(3)}, ${(LIDS * 1.18).toFixed(3)}, far); way /= max(far, 1e-4); if (near_ < .01) return bare; // not on the bridge of the nose, which lies in the same direction
#ifdef OWN
    float lid_ = within ? 1. : vTone.b; // the rest is drawn on its lids only
#else
    float lid_ = near_;
#endif
    vec3 across = normalize(cross(vec3(0., 1., 0.), n)), up = cross(n, across), ball_ = eyeFace * way.x + up0 * way.y + side0 * way.z, faces = normalize(eyeFace * way.x / eyeBall.x + up0 * way.y / eyeBall.y + side0 * way.z);
    if (dot(ball_, n) < .05) return bare;
    vec2 p = vec2(-dot(ball_, across), dot(ball_, up)) * mix(far, ${LIDS.toFixed(2)}, smoothstep(.8, 1., lid_)); // halves of an eye; p.x grows towards the ear
    if (lid_ < .999) { float out_ = length(p), beside = smoothstep(.92, 1.10, out_); near_ *= beside; p *= max(1., (1.10 + .15 * (1. - lid_)) / max(out_, .01)); lid_ = smoothstep(.0, .55, lid_) * beside; if (near_ < .01) return bare; } // skin round the lids is never open, though it may lie in the same direction
    p.y = (p.y - eyeLook.x * p.x) * eyeForm.z;
    float low = lowerLid(p.x), lid = mix(mix(upperLid(p.x), low + .10 * bow(p.x, vec2(.5)), eyeLook.z), closed(p.x), shut);
    low = mix(low, closed(p.x), shut);
    float open = soft(max(max(p.y - lid, low - p.y), abs(p.x) - 1.02));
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
    c = mix(c, iris, soft(h - 1.));
    // little light gets in where the lids lie on the ball: most under the upper one, a little over the lower one and in the corners
    float deep_ = mix(1., .40, smoothstep(.46, .0, lid - p.y) * (1. - shut)) * mix(1., .66, smoothstep(.20, .0, p.y - low)) * mix(1., .70, smoothstep(.62, 1.02, abs(p.x)));
    c *= mix(vec3(.30, .20, .27), vec3(1.), deep_);
    // it is wet: it mirrors the place it is in, most along its edge, the sun with a small echo across from it, lamps near by, and a line of light lies on the lower lid. They do not turn with the eye and lie on the same side in both
    vec3 right = normalize(cross(vec3(0., 1., 0.), to)); vec2 lit = vec2(-side * dot(faces, right), dot(faces, cross(to, right))) * ${LIDS.toFixed(2)};
    float away_ = 1. - clamp(dot(faces, to), 0., 1.);
    c *= mix(1., .80, smoothstep(.25, .75, away_)); // it is round
    vec3 back_ = reflect(-to, faces); float turns_ = atan(back_.z, back_.x), high_ = back_.y - .05 * sin(turns_ * 7.) - .03 * sin(turns_ * 17. + 1.);
    c = mix(c, mix(seen[2] * .8, mix(seen[1], seen[0], smoothstep(.02, .42, high_)), smoothstep(-.04, .04, high_)), .045 + .52 * away_ * away_ + .06 * smoothstep(.15, .9, high_) + .15 * smoothstep(.40, .47, high_)); // the open sky ends in a clear bow
    vec2 low_ = vec2(0., .5 * eyeLook.z), pane = mat2(.94, .34, -.34, .94) * (lit - glintAt[0] + low_) / vec2(.21, .27);
    c = mix(c, irisTone * .5 + vec3(.52, .50, .47), .22 * smoothstep(1.9, .7, length(pane)) * smoothstep(1.02, .94, h)); // the glow round it
    c = mix(c, glintTone[0], .88 * smoothstep(1.08, .82, length(pane)) * mix(.74, 1., smoothstep(-1., .5, pane.y))); // a little of the eye is seen through it
    vec2 from2 = normalize(glintAt[0] + 1e-4), curve = lit + from2 * .10 + low_ * .4; float bent_ = -dot(normalize(curve + 1e-4), from2); // and across from it the light that went through gathers in a bow
    c = mix(c, mix(glintTone[0], irisTone * 1.5 + .25, .45), .55 * smoothstep(.40, .92, bent_) * smoothstep(1., .35, abs(length(curve) - .60) / (.085 * smoothstep(.35, 1., bent_) + .004)) * smoothstep(1.02, .94, h));
    c = mix(c, mix(glintTone[0], seen[2], .35), .72 * smoothstep(1.15, .7, length(lit + glintAt[0] * .80 + vec2(.10, 0.) * sign(glintAt[0].x) + low_ * .4) / .085));
    for (int i = 1; i < 3; i++) { float much = max(glintTone[i].r, max(glintTone[i].g, glintTone[i].b)); c = mix(c, glintTone[i] / max(much, .01), min(.7, 2. * much) * smoothstep(1.2, .5, length(lit - glintAt[i] + low_) / .12)); }
    c += vec3(.55, .50, .48) * smoothstep(.05, .02, abs(p.y - low - .07)) * smoothstep(.85, .2, abs(p.x)) * .45 * (1. - shut);
    if (within) return vec4(c, step(max(max(p.y - lid, low - p.y), abs(p.x) - 1.02), .34)); // a little behind the lids too: they stand over it
    c = mix(c, mix(skin, vec3(.93, .74, .72), .45), .8 * smoothstep(.10, .045, p.y - low) * (1. - shut)); // the rim of the lower lid
    float thick = (1. + .5 * eyeForm.w) * mix(.045, .105, smoothstep(-.9, .7, p.x)) * (1. - .75 * smoothstep(.75, 1.08, p.x)) * mix(.8, 1., eyeLook.w) * eyeInk.x;
    float lash = soft(max(abs(p.y - lid - .04) - thick * mix(1., .72 * sqrt(max(0., 1.05 - p.x * p.x)), shut), abs(p.x) - .985 - .115 * eyeLook.w * smoothstep(0., 1., p.x)));
    float flick = eyeLook.w * soft(length((p - vec2(1.0, mix(.16, -.30, shut))) * mat2(.86, .5, -.5, .86) / vec2(.26, .085)) - 1.);
    float under = soft(max(abs(p.y - low) - mix(.016, .040, smoothstep(-.9, .5, p.x)), abs(p.x) - .92)), crease = (1. - max(1. - eyeInk.y, eyeForm.w)) * (1. - shut) * smoothstep(1.0, .45, abs(p.x)), upper = crease * smoothstep(.0, .10, p.y - lid) * smoothstep(.34, .28, p.y - lid); // the lid itself, and the fold it slides into
    crease *= .55 * soft(abs(p.y - lid - .31 + .05 * p.x * p.x) - .020);
    float fold = max(1. - eyeInk.y, eyeForm.w) * soft(max(abs(p.y - mix(upperLid(p.x) + .40, lid + .34, eyeForm.w) + .10 * p.x * p.x) - mix(.025, .045, eyeForm.w), abs(p.x) - mix(.62, .86, eyeForm.w)));
    vec3 ink = mix(vec3(.11, .09, .13), skin * .24, .5);
    float along_ = clamp(p.x, -.90, .90), rim_ = mix(upperLid(along_), lowerLid(along_), eyeLook.z) - .55 * max(abs(p.x) - .90, 0.);
    rim_ = mix(rim_, closed(p.x), shut);
    vec4 grown = lashesAt(p, rim_ + .10, skin, ink);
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
    float laughs = max(glad, .8 * smoothstep(.030, .055, mouthEnd.y)), from_ = length(p - vec2(.62, .04)), turn_ = atan(p.y - .04, p.x - .62) - .85 * (from_ - .5), ray = turn_ * 2.6 + .35, nth = clamp(floor(ray + .5), -1., 1.), run = (from_ - .50) / (.36 - .07 * nth * nth), wrinkle = laughs * step(0., run) * step(run, 1.) * soft(abs(ray - nth) * from_ / 2.6 - .024 * sqrt(max(0., run * (1. - run) * 4.)));
    wrinkle = max((.38 + .35 * grey) * wrinkle, .45 * laughs * smoothstep(.95, .45, abs(p.x - .12)) * soft(abs(p.y - min(low, -.30) + .24 + .06 * p.x) - .014)) * (1. - whole) * (1. - brow);
    c = mix(c, skin * vec3(.50, .40, .44), wrinkle * (1. - whole)); whole = max(whole, wrinkle);
    c = mix(c, grown.rgb, grown.a * (1. - open)); whole = max(whole, grown.a * near_);
    whole *= step(0., dot(eyeFace, to) + .35);
    float all = brow + whole * (1. - brow);
    return vec4(mix(c, bare.rgb, brow / max(all, 1e-4)), all);
}`;

// Where little light gets in, all of it is a little darker and warmer: in the hollows of the body, round the eyes, at the roots of what grows on it.
const HOLLOWS = `
uniform float hollows; // how much of it, 0: nothing
vec3 hollowed(vec3 c, float open, float root) {
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - eyeSpot; d.y *= 1.12;
    float far = length(d) / eyeSize, socket = smoothstep(1.95, 1.0, far) * (.62 + .38 * smoothstep(-.6, .9, d.y / eyeSize)) * (1. - smoothstep(.05, .10, abs(dot(d, eyeFace))));
    float deep = 1. - (1. - .85 * smoothstep(.97, .60, open)) * (1. - .22 * socket) * (1. - .75 * root);
    return c * mix(vec3(1.), mix(vec3(.60, .44, .42), cool * cool, .65), hollows * deep); // in the tone of its shade
}`;

const MOUTH = `
uniform float open;
uniform vec4 teeth[3]; // data/dragonTeeth.js: wide, front, back, blunt; gap, uneven, big.at, big.long; big.blunt, low, shift
uniform vec4 teethOut; // every how manieth tooth lies over its lip while the mouth is shut, beginning with which, how long the upper and the lower ones are, heights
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
// Behind its lips, made by the workshop with the cut of the mouth. vRough tells what: 2 gums and throat (vUv.x: how deep), 3 tongue, 4 a row of teeth (vUv: how far along, in tenths of the way to the corner of the mouth, 40 more for the lower ones, and how far down from its gum)
vec4 insideAt() {
    if (vRough > 3.5) {
        float lower = step(20., vUv.x), at = (vUv.x - 40. * lower) / teeth[0].x + lower * teeth[2].z, which = floor(at), aside = min(1., abs(fract(at) - .5) * 2. / (1. - teeth[1].x)), big = step(abs(which - teeth[1].z), .1);
        float long_ = mix(mix(teeth[0].y, teeth[0].z, min(1., at * teeth[0].x / 8.)) * (1. + teeth[1].y * sin(which * 2.4 + lower)), teeth[1].w, big) * mix(1., teeth[2].y * .7, lower) * .62; // small ones, the lower hardly seen: it laughs and does not threaten
        float inside = max(long_ * (1. - pow(aside, mix(teeth[0].w, teeth[2].x, big))), .10) - vUv.y; // from tooth to tooth goes the ridge of the gum
        vec3 ivory = mix(vec3(.93, .86, .76), vec3(1., .985, .94), smoothstep(.0, .32, vUv.y)) * mix(1., .80, smoothstep(.72, 1., aside));
        return vec4(mix(vec3(.80, .45, .45), ivory, smoothstep(.03, .10, vUv.y + .05 * (1. - aside * aside))), clamp(inside / max(fwidth(inside), 1e-4) + .5, 0., 1.));
    }
    if (vRough > 2.5) {
        vec3 rose = mix(vec3(.66, .27, .32), vec3(.93, .56, .55), smoothstep(.10, .95, normalize(vN).y * .5 + .5));
        return vec4(rose * mix(.62, 1.04, smoothstep(.0, .75, vUv.x)) * mix(.78, 1., smoothstep(.0, .010, abs(vAt.z))), 1.);
    }
    return vec4(mix(mix(vec3(.80, .42, .42), vec3(.47, .16, .20), smoothstep(.04, .42, vUv.x)), vec3(.20, .06, .10), smoothstep(.35, .95, vUv.x)), 1.);
}`;

/** The second number of the place in the painting tells what is drawn on a part of a wing. All more than HIDE. */
export const GRAIN = { skin: 20, feather: 30, net: 40, crystal: 50, scales: 60, leaf: 70, cap: 80, comb: 90, gills: 100, plumes: 110 }; // plumes: + 2 for every row of them more on one sheet
const GRAINED = `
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
    else if (kind > 4.5) made = (u > 0. ? c * 1.22 + .05 : c * .66) * mix(.88, 1.08, v) + .16 * near(u, .06) + .10 * near(v - .62 - u * .3, .012) * step(0., u); // a crystal: a light side and a dark one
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

// Patches side by side with pale seams between them, as a giraffe has them: smaller on its head and its legs, gone towards belly and paws. mine: how much this is its body
const PATCHED = `
uniform vec4 patches; // their colour, a: how strong, 0: none
vec2 strewn(vec2 cell) { return fract(sin(vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)))) * 437.585); }
vec3 patched(vec3 c, float mine) {
    highp vec2 at = vAt.xy * mix(17., 11., smoothstep(.10, .42, vAt.y) * smoothstep(1.05, .70, vAt.y)), cell = floor(at); float first = 9., second = 9., own = 0.;
    for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) {
        vec2 one = cell + vec2(float(i), float(j)), some = strewn(one); float off = length(one + .5 + .62 * (some - .5) - at);
        if (off < first) { second = first; first = off; own = some.x; } else second = min(second, off);
    }
    float inside = smoothstep(.10, .24, second - first) * (.70 + .30 * own) * smoothstep(.05, .20, vAt.y) * (1. - .75 * smoothstep(-.02, .10, vAt.x - headAt.x)); // hardly any on its face
    return mix(c, patches.rgb * min(1.25, dot(c, vec3(.3, .55, .15)) / .62), inside * mine * patches.a);
}`;

// Many feathers on one sheet: at.x counts them from the tip of the wing inwards, each lies over the one before; at.y runs from their roots to their tips, in rows, of which those nearer the bone lie over the others.
// So a wing is as full as a bird's for a few triangles, and every edge stays sharp however near it is. a: how much of it is there.
const PLUMED = `
float vaneAt(float t, float wide, float first, float tip) { return wide * mix(1., .70, t) * mix(1., .74, first * smoothstep(.42, .80, t)) * sqrt(max(0., 1. - pow(max(0., t - 1. + tip) / tip, 2.4))); }
vec4 plumed(vec3 c, vec2 at, float lit) {
    float rows = floor((at.y - ${GRAIN.plumes}.) * .5) + 1., v = at.y - ${GRAIN.plumes}. - (rows - 1.) * 2., far = rows < 1.5 ? 1. : rows < 2.5 ? .62 : .46, step_ = rows < 1.5 ? 1. : (1. - far) / (rows - 1.);
    vec2 du = vec2(dFdx(at.x), dFdy(at.x)), dv = vec2(dFdx(v), dFdy(v)) / far;
    float px = max(length(du), 1e-4), there = 0.; vec3 made = c * .55;
    for (int r = 2; r >= 0; r--) {
        if (float(r) > rows - .5) continue;
        float u = at.x + .5 * float(r), first = rows < 1.5 ? smoothstep(8., 0., at.x) : 0., tip = rows < 1.5 ? .30 : .55, wide = rows < 1.5 ? .86 : .78;
        for (int j = -1; j <= 1; j++) {
            float k = floor(u + .5) + float(j), own = fract(sin(k * 12.9898 + float(r) * 4.1 + rows * 7.7) * 43758.5453), long_ = 1. - .08 * own, t = (v - float(r) * step_) / far / long_, x = u - k;
            if (t < 0. || t > 1.05) continue;
            float vane = vaneAt(t, wide, first, tip), slope = (vaneAt(min(t + .01, 1.), wide, first, tip) - vaneAt(min(t, .99), wide, first, tip)) * 100., inside = (vane - abs(x)) / max(length(du * -sign(x) + dv * slope), 1e-4), in_ = clamp(inside + .5, 0., 1.);
            made *= 1. - .30 * smoothstep(-.30, .0, vane - abs(x)) * (1. - in_); // the one that lies over it throws its shade
            if (in_ <= 0.) continue;
            float shaft = x + .10 * smoothstep(0., .5, t) * step(rows, 1.5), side = smoothstep(-.35, .45, x), edge_ = smoothstep(.16, .0, vane - abs(x));
            vec3 one = c * (.93 + .14 * own) * mix(1.08, .88, side) * mix(.80, 1.06, smoothstep(.0, .55, t));
            one *= rows < 1.5 ? 1. - .34 * smoothstep(.55, .98, t) : 1. - .16 * smoothstep(.35, .75, t) * (1. - edge_); // the tips are the darkest, as on many birds
            one *= 1. - .17 * thread(t * (rows < 1.5 ? 30. : 13.) - abs(shaft) * 3.4 + own, .12) * smoothstep(.05, .16, abs(shaft)); // its barbs
            one = mix(one, one * 1.25 + .05, .55 * edge_ * smoothstep(.2, .6, t)); // a pale seam
            one = mix(one, one * .58, .75 * near(shaft, .030 * (1.25 - t)) * smoothstep(1., .85, t));
            float rim = 1. - smoothstep(0., 1.6, inside); // its line: black against the air, faint over the next feather
            one = mix(one, inked(c, vP, lit), rim * mix(.85, .42, there) * smoothstep(.02, .10, 1. / (px * 60.)));
            made = mix(made, one, in_);
            there = max(there, in_);
        }
    }
    return vec4(made, there);
}`;

// A card of the sheet (data/dragonGrowths.js). red: how light, green: how much of it is pale, blue: how rosy; alpha: .5 on its outline, more inside: so its line is as thin as that of the body however near it is.
const SPROUTED = `
uniform sampler2D growths;
vec4 sproutAt(float lit) {
    vec4 drawn = texture2D(growths, vUv); float steep = max(length(vec2(dFdx(drawn.a), dFdy(drawn.a))), 1e-4), inside = (drawn.a - .5) / steep, small = smoothstep(.13, .03, steep);
    if (!gl_FrontFacing && vTone.a > 1.5 && vUv.y > ${(EAR_ROWS[0] / ROWS).toFixed(4)} && vUv.y < ${(EAR_ROWS[1] / ROWS).toFixed(4)}) { // the back of an ear that is no fin is hide: round, with short hair or small scales in rows
        float off = abs(fract(vUv.x * ${CELLS.toFixed(1)}) - .5) * 2.; vec2 rows = vec2(vUv.x * 60., vAt.z * 9.); rows.x += .5 * mod(floor(rows.y), 2.);
        drawn.r = mix(.60, .74, vAt.z) * (1.05 - .42 * off * off) * mix(1., .86, smoothstep(.28, .55, length(fract(rows) - vec2(.5, .3)))); drawn.gb = vec2(0.);
    }
    lit = max(lit, .42); // light comes through what is so thin
    vec3 skin = tinted(texture2D(map, vAt.xy - ${PLACED.toFixed(1)}, 2.).rgb).rgb, own = mix(vTone.rgb, skin, vTone.a - 1.), c = min(own * (.16 + 1.18 * drawn.r), 1.);
    c = mix(c, min(own * .5 + .52, 1.), drawn.g * .7) * (1. + drawn.b * vec3(.16, -.16, -.12));
    c = mix(skin * (.42 + .80 * drawn.r), c, smoothstep(.02, mix(.26, .50, vTone.a - 1.), vAt.z)) * mix(.74, 1., smoothstep(.0, .22, vAt.z)); // out of the skin it takes the colour of that, and it is in its own shade there
    c = mix(c, inked(c, vP, lit), (1. - smoothstep(-.5, .5, inside - line)) * mix(.25, .8, small) * (vAt.z > 1.2 ? .2 : 1.)); // what is tiny would be nothing but line
    return vec4(c, clamp(inside + .5, 0., 1.));
}`;

/** From so many sides its head is painted, seen from ahead first, then farther and farther round. */
export const SIDES = 3;
// Its head as it was painted from the front, at a slant and from the side, laid on from there; who sees it from between sees the two nearest ones mixed.
const HEAD = `
uniform sampler2D headMap; // side by side; alpha: how well a spot was seen from there
uniform vec3 headBox; // what lies in the middle of each, half its height
vec3 headed(vec3 skin) {
    float side = eyeView.z < 0. ? -1. : 1., all = 0., known = 0.;
    vec3 a = vec3(vAt.xy - headBox.xy, vAt.z * side), c = vec3(0.), right_ = dFdx(a) * .5 / headBox.z, down_ = dFdy(a) * .5 / headBox.z;
    if (max(abs(a.x), abs(a.y)) > headBox.z) return skin;
    for (int i = 0; i < ${SIDES}; i++) {
        float turn = float(i) * ${(Math.PI / 2 / (SIDES - 1)).toFixed(5)}, much = exp(14. * dot(vec3(eyeView.xy, abs(eyeView.z)), vec3(cos(turn), 0., sin(turn))) - 14.) * (i > 0 ? smoothstep(-.05, -.02, a.z) : 1.); // behind its nose nothing was seen from the side
        vec2 along = vec2(sin(turn), -cos(turn)), few = vec2(1. / ${SIDES}., -1.);
        vec4 one = textureGrad(headMap, vec2((float(i) + .5 + .5 * clamp(dot(a.xz, along) / headBox.z, -1., 1.)) / ${SIDES}., .5 - .5 * a.y / headBox.z), vec2(dot(right_.xz, along), right_.y) * few, vec2(dot(down_.xz, along), down_.y) * few);
        c += one.rgb * one.a * much; known += one.a * much; all += much;
    }
    return mix(skin, c / max(known, 1e-14), smoothstep(.02, .5, known / max(all, 1e-14)));
}`;

const SKIN = `
uniform sampler2D skins;
uniform vec4 skinKind; // which of its four channels
uniform float skinSize, skinDeep;
// Height of the skin, laid on from three sides as the body was modelled, so it bends with the bones.
float skinAt(vec3 n) {
    vec3 w = pow(abs(n), vec3(4.)), p = vAt * skinSize;
    w /= w.x + w.y + w.z;
    return dot(vec3(dot(texture2D(skins, p.zy), skinKind), dot(texture2D(skins, p.xz), skinKind), dot(texture2D(skins, p.xy), skinKind)), w);
}
vec3 bent(vec3 n, float h) {
    vec3 a = dFdx(vP), b = dFdy(vP), one = cross(b, n), two = cross(n, a);
    float d = dot(a, one);
    return normalize(abs(d) * n - sign(d) * (dFdx(h) * one + dFdy(h) * two));
}`;

/** What lies between a dragon and who sees it, where the place has nothing of its own: nothing. */
export const CLEAR = { uniforms: {}, code: 'vec3 airOver(vec3 c) { return c; }' };
/** A material of these with the air of the place in it. */
export const inAir = (shader, air) => ({ ...shader, fragmentShader: `${air.code}\n${shader.fragmentShader}` });

/** The light of a lamp near by, on a point vP. */
export const LAMP = 'vec3 lamp(vec3 n, vec3 at, vec3 tone) { return tone * smoothstep(-.1, .8, dot(n, normalize(at - vP))); }';

export const BODY = {
    vertexShader: vertex(false),
    fragmentShader: `
varying float vFree;
uniform float covered; // 1: the alpha of the painting tells how open the place is to the sky, .5 not at all
uniform vec3 bellyTone, bellyShade; // its belly has a shade of its own
uniform vec2 edge; // where its shade ends
uniform float hand; // 1: its skin is laid on with a brush: so is its light
uniform vec3 sun, warm, cool, lampAt[2], lampTone[2];
uniform float snoutFrom; // where that begins, ahead
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
${COLOURED}${LIPS}${EYE}${HOLLOWS}${MOUTH}${SKIN}
#ifdef HEADED
${HEAD}
#endif
#ifdef OWN
uniform vec4 lidTones, eyeWas; // two places in the painting: the colours of its lids, over and under the eye; where that was painted, if it is another place
uniform vec4 hideAt; // the hide a wing grows out of, two places in the painting
${MARKS_DECLARED}
${GRAINED}
${INKED}
uniform float line;
${ROOTS}
${SPROUTED}
${PLUMED}
${PATCHED}
#endif
#ifdef LAID
${LAID.known}${DABBED}
#endif
#ifdef HIDED
${HIDED}
#endif
#ifdef OWN
${SOCKETED}
#endif
${LAMP}
void main() {
    if (vRough > 4.5) { vec4 eye = eyeAt(vec3(.5), true); if (eye.a < .5) discard; gl_FragColor = vec4(airOver(eye.rgb), 1.); return; }
    if (vRough > 1.5) { vec4 inside = insideAt(); if (inside.a < .02) discard; gl_FragColor = vec4(airOver(inside.rgb * mix(cool, warm, .62)), 1.) * inside.a; return; }
    vec4 paint = texture2D(map, vUv, -.7);
    if (covered > 0. && vRough > -.5) paint.a = mix(paint.a, max(paint.a, .94), vFree);
#ifdef OWN
    float calmed = vTone.a > .5 || vRough < -.5 ? 0. : max(smoothstep(.0, .40, vTone.b), smoothstep(1.9, 1.2, distance(vec3(vAt.xy, abs(vAt.z)), eyeWas.xyz) / eyeSize));
    if (calmed > .0) paint = mix(paint, mix(textureLod(map, lidTones.zw, 5.), textureLod(map, lidTones.xy, 5.), smoothstep(-.8, .8, (vAt.y - eyeSpot.y) / eyeSize)), calmed);
#endif
#ifdef HEADED
    if (vRough > -.5) paint.rgb = headed(paint.rgb);
#endif
#ifdef HIDED
    vec3 even = texture2D(map, vUv, 3.).rgb; float faced = smoothstep(.055, .13, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot)) * smoothstep(.10, .0, vAt.x - eyeSpot.x), bare = vRough < -.5 || vTone.a > .5 ? 0. : clamp(vRough, 0., 1.) * faced * (1. - vPart.y * (1. - vPart.x)) * smoothstep(.12, .22, distance(texture2D(map, vUv, 4.3).rgb, bellyTone)); // its face and its belly stay as they are painted
    if (hideForm.x > 2.5) bare *= mossAt(even);
    paint.rgb = mix(paint.rgb, even, hideForm.w * bare);
#endif
#ifdef LAID
    dab = vec4(.5);
    if (vRough > -.5 && vTone.a < .5) { float calm = clamp(vRough * 3., 0., 1.) * smoothstep(.055, .13, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot)) * mix(1., .35, smoothstep(.02, .07, vAt.x - eyeSpot.x)) * mix(1., .3, vPart.y) * smoothstep(.08, .0, vTone.b); paint.rgb = toned(dabbed(paint.rgb, calm)); }
#endif
    vec4 colour = colourOf(paint.rgb);
    vec3 raw = paint.rgb, c = colour.rgb, n = normalize(vN);
    bool card = vRough < -.5, sprout = vRough < -2.5, own = false; float hide = 0., there = 1., raised = -1.; // the last: how high its skin is there, once that is known
#ifdef OWN
    own = vTone.a > .5;
    if (sprout && vUv.y > PLUMES) { vec4 one = plumed(c, vUv, smoothstep(edge.x, edge.y, dot(n, sun) * .5 + .5)); c = one.rgb; there = one.a; }
    else if (sprout) { vec4 one = sproutAt(smoothstep(edge.x, edge.y, dot(n, sun) * .5 + .5)); if (one.a < .02) discard; c = one.rgb; there = one.a; }
    else if (own && vUv.y > GRAINS) {
        c = grained(c, vUv);
        if (vUv.y > 80.) paint.a = 1.;
#ifdef LAID
        if (vUv.y > 80.) c *= 1. + .34 * (texture2D(dabs, vec2(vUv.x * 5., vUv.y * 2.6)).a - .5) * vec3(1.15, 1., .75); // a mushroom is painted in strokes as its dragon is
#endif
    }
    else if (own) { float ring = abs(fract(vTone.a) - .5) * 2.; paint.a = 1.;
        if (vUv.y > ${(HIDE - 0.5).toFixed(1)}) { // small scales in rows, each row half a scale farther round
            float row = floor(vTone.a); vec2 cell = vec2(fract(vUv.x * 7. + row * .5) - .5, fract(vTone.a) - .5);
            vec3 round_ = tinted(texture2D(map, hideAt.xy, 3.).rgb).rgb; c = round_ * min(1.04, 1.3 * dot(c, vec3(1.)) / max(dot(round_, vec3(1.)), .05)); // the colour of the skin it grew out of
            c *= mix(1.03, .89, smoothstep(.30, .52, length(cell * vec2(1., .95)))) * (.95 + .13 * abs(sin(vUv.x * 27. + 1.4 * sin(vTone.a * 1.3)))); // and strands of what lies under it run along
        } else if (vTone.a > 1.001) c *= mix(.74, 1.06, smoothstep(.1, .75, ring)); }
    else if (vRough < -1.5) hide = socketed(c, n, raised);
    else if (card) { hide = smoothstep(.30, 1., vTone.g); if (hide > .01) c = mix(c, colourOf(texture2D(map, hideAt.xy, 3.).rgb).rgb, hide); }
    else if (patches.a > 0.) c = patched(c, colour.a * smoothstep(.15, .5, abs(normalize(cross(dFdx(vAt), dFdy(vAt))).z)));
    else if (u_marked > 0) c = marked(c, raw, vAt.xy, colour.a * smoothstep(.2, .55, abs(normalize(cross(dFdx(vAt), dFdy(vAt))).z)));
    if (grey > 0. && !card && !own) { // an old one: its muzzle, its chin and its brows get pale first, then a little of all of it
        vec2 off = vAt.xy - eyeSpot.xy; float muzzle = smoothstep(-.02, .15, off.x) * smoothstep(-.30, -.20, off.y), brow = smoothstep(.13, .03, length((off - vec2(.0, .085)) * vec2(.7, 1.)));
        c = mix(c, vec3(.90, .885, .85) * (.42 + .72 * dot(c, vec3(.3, .55, .15))), grey * (.20 + .62 * max(muzzle, brow * .8)));
    }
    if (rainbow > 0.) { float turn = 6.2832 * (.8 * vAt.x + .62 * vAt.y + .3 * vAt.z); c *= 1. - rainbow * (.5 - .5 * vec3(cos(turn), cos(turn - 2.094), cos(turn + 2.094))); }
#endif
    if (!card && eyeInk.z > 0.) { vec3 d = (vec3(vAt.xy, abs(vAt.z)) - eyeSpot - vec3(-.030, -.078, .0)) / vec3(.052, .036, .06); c = mix(c, vec3(.98, .72, .72), eyeInk.z * smoothstep(1., .1, length(d))); }
    vec4 eye = card ? vec4(0.) : eyeAt(c, false); if (!card && !own && vAt.x > headAt.x && abs(vAt.y - headAt.y + .10 * mouthFit.y) < .13 * mouthFit.y) c = mouthed(c); // a little more than what is drawn there, or its rim would be seen as a line
    if (card && !sprout) there = clamp((paint.a - .5) / max(fwidth(paint.a), 1e-3) + .5, 0., 1.);
    if (card && (sprout && vUv.y < GRAINS || vRough > -1.5)) there *= smoothstep(sprout ? .05 : .16, sprout ? .18 : .34, abs(dot(normalize(cross(dFdx(vP), dFdy(vP))), vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])))); // from its edge a fin would be a stroke in the air; a wing stays to be seen
    if (there < .02) discard;
    if (skinDeep > 0. && (!card || hide > .01) && !own) {
        float h = raised < 0. ? skinAt(normalize(cross(dFdx(vAt), dFdy(vAt)))) : raised, k = card ? hide * skinDeep : vRough * skinDeep * mix(1., .30, smoothstep(-.06, .06, raw.r - raw.b)); // weak on the warm belly
        n = bent(n, h * k * .016);
        c = mix(c, c * c * (1.7 - .7 * c), clamp((.5 - h) * 2.2 * k, 0., .75)) * (1. + max(h - .55, 0.) * .22 * k);
    }
#ifdef HIDED
    if (bare > .01) {
        if (hideForm.x > 2.5) c = mossed(c, n, bare);
        else { bool limb = vLimb > .5; vec2 at = limb ? vLaid.zw : vLaid.xy; float much = bare * clearly(at) * smoothstep(.0, .10, abs(vLimb - .5)); if (much > .01) c = hided(c, n, much, hideOver(at, limb ? 1. : 0.)); } // where a limb grows out of its body the rows of both end
    }
#endif
#ifdef LAID
    if (!own && (!card || hide > .01 && vRough < -1.5)) n = bent(n, (dab.b - .5) * dabHow.z * (card ? hide : 1.));
#endif
    float brushed = own ? 0. : card ? (vRough < -1.5 ? hand * hide : 0.) : hand, high = dot(n, sun) * .5 + .5 + brushed * clamp((paint.a - .95) * 1.4, -.10, .07); // the strokes break the edge of the light
    float plain = smoothstep(edge.x, edge.y, high), free = card ? 1. : mix(1., smoothstep(.62, .86, paint.a), covered), sunny = min(mix(plain, .5 * smoothstep(edge.x - .12, edge.x + .02, high) + .5 * smoothstep(edge.y - .05, edge.y + .11, high), brushed), free), lit = card && !sprout && covered > 0. ? mix(1., sunny, hide * .9) : sunny, low = mix(.88, 1., smoothstep(0., .45, vAt.y)); // darker towards its feet
#ifdef OWN
    if (own && vUv.y > GRAINS && (vUv.y < 80. || vUv.y > PLUMES)) lit = max(lit, .92 * smoothstep(edge.x, edge.y, dot(-n, sun) * .5 + .5)); // the sun shines through a wing
#endif
    vec3 shade = covered > 0. ? mix(cool, bellyShade, smoothstep(.21, .11, own ? 1. : distance(raw, bellyTone)) * smoothstep(headAt.y - .035, headAt.y - .075, vAt.y)) : cool;
    shade = mix(shade, vec3(.80, .76, .76), bony * .8);
    c *= (mix(shade, warm, lit) * low + lamp(n, lampAt[0], lampTone[0]) + lamp(n, lampAt[1], lampTone[1]));
    if (brushed > 0.) { // what a painter sees from where they stand: a glow where light turns into shade, sides that turn away a step deeper, light of the sky along the upper rim
        float facing = max(0., dot(n, vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))), sky = smoothstep(-.1, .7, n.y);
        c *= 1. + brushed * 4. * sunny * (1. - sunny) * vec3(.10, .01, -.05);
        c *= 1. - brushed * .22 * smoothstep(.62, .12, facing) * (1. - sky);
        float snout = card || own ? 0. : brushed * smoothstep(.0, .05, vAt.x - snoutFrom) * smoothstep(headAt.y - .17, headAt.y - .07, vAt.y); // its snout comes forward, seen from the front too: lit along the bridge, its sides a step deeper
        c *= mix(vec3(1. + snout * .15 * smoothstep(.030, .010, abs(vAt.z)) * smoothstep(.0, .35, n.y)), vec3(.78, .62, .66), snout * .80 * smoothstep(.88, .45, facing) * (1. - .5 * sky));
        c += c * brushed * .34 * (1. - .85 * smoothstep(.02, .10, vAt.x - headAt.x)) * smoothstep(.50, .10, facing) * sky * mix(warm, vec3(.92, 1., 1.12), .5);
    }
    if (!card && hollows > 0.) {
#ifdef OWN
        c = own ? c : hollowed(c, covered > 0. ? paint.a : 1., vTone.r);
#else
        c = hollowed(c, covered > 0. ? paint.a : 1., 0.);
#endif
    }
#ifdef OWN
    if (!card) there = 1. - gap; // its eyeballs lie behind that
    if (there < .02) discard;
#endif
    gl_FragColor = vec4(airOver(mix(c, eye.rgb, eye.a)), 1.) * there;
}`,
};

/** Its contour, in a deep tone of what is painted there, near to ink. */
export const OUTLINE = {
    vertexShader: vertex(true),
    fragmentShader: `
varying vec2 vUv;
varying vec3 vN, vP;
uniform vec3 sun;
${COLOURED}${INKED}
void main() { gl_FragColor = vec4(airOver(inked(colourOf(texture2D(map, vUv).rgb).rgb, vP, smoothstep(-.2, .8, dot(normalize(vN), sun)))), 1.); }`,
};

/** Its shade on the ground: soft spots (footing.js), so it stands there and does not float. */
export const SHADOW = {
    vertexShader: 'varying vec2 at; void main() { at = vec2(position.x, -position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
uniform vec4 spots[${FOOTING}]; // ahead, to its right, how wide, how much
uniform vec4 shade; // colour, how strong, 1: as each spot says
varying vec2 at;
void main() {
    float free = 1.;
    for (int i = 0; i < ${FOOTING}; i++) { vec2 d = (at - spots[i].xy) / max(spots[i].z, .001); free *= 1. - spots[i].w * exp(-dot(d, d) * 1.6); }
    gl_FragColor = vec4(shade.rgb, 1. - pow(free, shade.a));
}`,
};
