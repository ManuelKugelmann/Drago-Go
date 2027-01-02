// The shaders of a dragon as a 3D form (form.js): painting, light, relief of the skin, eyes and mouth. The eyes are drawn here, not painted, so they can look and blink.
// OWN: a dragon with a look of its own (reshape.js, tint.js), not just the form of its kind.
import { TABLE } from '../painted/colours.js';
import { CELLS, EAR_ROWS, MATERIALS, ROWS, STIFF } from '../../data/dragonGrowths.js';
import { FOOTING } from './footing.js';
import { PLACED } from './grown.js';
import { DABBED, LAID } from './dabbed.js';
import { ROOTS, SOCKETED } from './rooted.js';
import { COATED } from './coated.js';
import { HIDED } from './hided.js';
import { REDRAWN } from './redrawn.js';
import { EYE, EYE_BALL, eyeLids } from './eye-shade.js';
import { TONGUE_DRAWN, TONGUE_PLACED } from './tongue.js';
import { BEAKED } from './beak-shade.js';
import { NOSTRIL } from './nostril-shade.js';
import { insideOf, LIPS, MOUTH, SMILED, TOOTHED } from './mouth-shade.js';
import { GRAINED, PLUMED } from './wing-shade.js';
import { MARKS_DECLARED } from '../painted/rig/marks.js';

/** Where the painting ends (its places are 0..1): parts of hide with small scales have this there. */
export const HIDE = 2;

/** How much of its skin shows on a card that grows on it (grown.js): less than nothing. */
export const CARD = -3;

const vertex = (outline, tongue = false) => `
#include <common>
#define LAID_LOW .004
#include <skinning_pars_vertex>
#ifdef OWN
attribute vec3 made; // where it was on the form of its kind: eyes, mouth and markings are drawn there
attribute vec4 tone; // a part with a colour of its own, a: 1 and how many rings lie between its root and here; for the body a is 0, r says how near something grows on it, g how much of a wing is still hide
varying vec4 vTone;
#endif
attribute float rough; // how much of its skin shows, -1: a painted card, cut out by the alpha of its painting, -2: a wing, -3: a card of the sheet of all that grows on dragons
uniform vec2 size;
uniform vec2 hair; // how far the tips of its mane and its feathers are behind it (trail.js): radians round its body, heights up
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
${LIPS}${SMILED}${tongue ? TONGUE_PLACED : ''}
// Only what has a place between its root, 0, and its tip, 1, comes after: a part of the skin (1.5, grown.js) stays on that, and the feathers of a wing (9, reshape.js) stay at their arm.
// Whether a card of the sheet bends: no stone, horn or scale does. at: its column and its row there
float limp(vec2 at) { float cell = at.x + at.y * ${CELLS}.; return ${STIFF.map((cell) => `step(.5, abs(cell - ${cell}.))`).join(' * ')}; }
void main() {
    vUv = uv; vRough = rough;
#ifdef OWN
    vAt = made; vTone = tone;
#else
    vAt = position;
#endif
    ${outline ? 'if (rough < 0. || rough > 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; } // a card has its line painted on, the inside of its mouth has none' : `if (rough > 1.5 && rough < 4.5 && open < .04${tongue ? ' && (abs(rough - 3.) > .5 || tongueMoves.x < .01)' : ''}) { gl_Position = vec4(2., 2., 2., 1.); return; } // behind shut lips`}
    ${outline ? '' : `#ifdef LAID
    ${LAID.pass}
#endif`}
    ${outline ? '' : 'vec3 near = vec3(vAt.xy, abs(vAt.z)); vFree = (vAt.z > 0. ? lifted.x : lifted.y) * smoothstep(.20, .11, min(fromBone(near, armAt[0], armAt[1]), fromBone(near, armAt[1], armAt[2])));'}
#ifdef OWN
    float moves_ = rough > 4.5 ? 0. : tone.a < .5 ? (1. - tone.b) * smoothstep(1.2, 2.3, distance(vec3(vAt.xy, abs(rough - 2.) < .5 ? eyeSpot.z : abs(vAt.z)), eyeSpot) / eyeSize) : 1.; // its eyeballs and lids stay round when it smiles, and the cheek stops at them, its gums too
#else
    float moves_ = 1.;
#endif
    vec3 objectNormal = normal, transformed = position + smiled(vAt) * moves_;
    ${outline ? '' : 'if (abs(rough - 2.) < .5) transformed.z *= 1. - .14 * smoothstep(.70, 1., roundSnout(vAt) / (mouthEnd.x * SHORT)); // towards its middle there, or the far corner is seen over its snout'}
${tongue ? '    if (abs(rough - 3.) < .5) transformed = tongued(vUv, objectNormal);\n' : ''}${outline ? '' : `#ifdef OWN
    if (rough < -2.5 && made.z < 1.01) transformed += (hair.x * vec3(position.z, 0., -position.x) + vec3(0., hair.y, 0.)) * made.z * made.z * limp(floor(vUv * vec2(${CELLS}., ${ROWS}.)));
#endif
`}    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    ${outline ? '' : `if (rough < -2.5 && transformed.y < LAID_LOW) { // a beard, or fronds: what would hang through the ground lies on it, spread away from the middle of what it grows on
        vec2 away = transformed.xz - (skinMatrix * vec4(eyeSpot.xy, 0., 1.)).xz;
        transformed.xz += away / max(length(away), .01) * (LAID_LOW - transformed.y) * .8;
        transformed.y = LAID_LOW;
    }`}
    vec4 place = modelMatrix * vec4(transformed, 1.);
    vP = place.xyz;
    vN = normalize(mat3(modelMatrix) * objectNormal);
    vec4 seen = viewMatrix * place;
    ${outline ? 'seen.z -= mix(.07, .008, smoothstep(.20, .32, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot))) * length(modelMatrix[0].xyz); // behind it, shares of its height: else the folds of its face break through as strokes' : 'if (abs(rough - 2.) < .5) seen.z -= .03 * smoothstep(.45, .80, roundSnout(vAt) / (mouthEnd.x * SHORT)) * length(modelMatrix[0].xyz); // its gums lie behind its cheeks: a laugh pulls the corner of its mouth up, and they would come through there'}
    gl_Position = projectionMatrix * seen;
    ${outline ? `// so many px out of the body
    vec2 away = (projectionMatrix * vec4(normalize(mat3(viewMatrix) * vN), 0.)).xy * size;
    float thin = smoothstep(.03, .09, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot)); // none across its eye, else as thin everywhere
    gl_Position.xy += normalize(away + 1e-6) * line * thin * 2. / size * gl_Position.w;` : ''}
}`;

// Every line round it is as thin as the others, but not as black: a brush runs dry and is dipped again, and in the light it is the colour of what it goes round.
export const INKED = `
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

// Where little light gets in, all of it is a little darker and warmer: in the hollows of the body, round the eyes, at the roots of what grows on it.
const HOLLOWS = `
uniform float hollows; // how much of it, 0: nothing
vec3 hollowed(vec3 c, float open, float root) {
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - eyeSpot; d.y *= 1.12;
    float far = length(d) / eyeSize, socket = smoothstep(1.95, 1.0, far) * (.62 + .38 * smoothstep(-.6, .9, d.y / eyeSize)) * (1. - smoothstep(.05, .10, abs(dot(d, eyeFace))));
    float deep = 1. - (1. - .85 * smoothstep(.97, .60, open)) * (1. - .22 * socket) * (1. - .75 * root);
    vec3 shade = mix(vec3(.60, .44, .42), cool * cool, .65); shade = mix(shade, dot(shade, vec3(.30, .59, .11)) * vec3(1.03, 1.06, 1.12), .85 * colourless(c));
    return c * mix(vec3(1.), shade, hollows * deep); // in the tone of its shade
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
    c = mix(c, inked(c, vP, lit), (1. - smoothstep(-.5, .5, inside - line)) * mix(.25, .8, small) * (vAt.z > 1.2 ? .2 : 1.) * (1. - .85 * drawn.g)); // what is tiny would be nothing but line, and so would pale tips of fur
    return vec4(c, clamp(inside + .5, 0., 1.));
}`;

const CELLED = `vec2(${CELLS}., ${ROWS}.)`, FRILLED = `vec2(${MATERIALS.frill.cell % CELLS}., ${Math.floor(MATERIALS.frill.cell / CELLS)}.)`; // the sheet, and where on it a frill is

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

/** The light of the lamps near by, on a point vP. made: its colour c in sun and shade. What is bright already gets little more: simply added, a pale hide turned into patches of the colour of the lamp. */
export const LAMPS_ON = `vec3 lamp(vec3 n, vec3 at, vec3 tone) { return tone * smoothstep(-.1, .8, dot(n, normalize(at - vP))); }
vec3 lampsOn(vec3 made, vec3 c, vec3 n) { return made + c * (lamp(n, lampAt[0], lampTone[0]) + lamp(n, lampAt[1], lampTone[1])) * (1. - min(made, 1.)); }`;

// What all parts share: what is asked of a dot, its colours, its light.
const KNOWN = `
varying float vFree;
uniform float covered; // 1: the alpha of the painting tells how open the place is to the sky, .5 not at all
uniform vec3 bellyTone, bellyShade; // its belly has a shade of its own
uniform vec2 edge; // where its shade ends
uniform float hand; // 1: its skin is laid on with a brush: so is its light
uniform vec3 sun, warm, cool, lampAt[2], lampTone[2];
uniform vec3 above, below, behind; // what its place throws back on it (data/surroundings.js)
uniform float thrown; // how much of that, 0: nothing
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
float lightOf(vec3 c) { return dot(c, vec3(.30, .59, .11)); }
${COLOURED}${LIPS}${EYE}${TOOTHED}
#ifdef LAID
${LAID.known}${DABBED}
#endif
${LAMPS_ON}
float litAt(vec3 n, float more) { return smoothstep(edge.x, edge.y, dot(n, sun) * .5 + .5 + more); }
float throughAt(vec3 n) { return max(litAt(n, 0.), .92 * litAt(-n, 0.)); } // the sun shines through what is thin: with one side only, all of a tuft would go dark at once when the tail swings
// In sun or shade, and by the lamps near by; darker towards its feet
vec3 shone(vec3 c, vec3 n, vec3 shade, float lit) {
    vec3 round_ = mix(vec3(1.), mix(below, above, smoothstep(-.8, .7, n.y)), thrown * mix(1., .25, lit)); // most of it where the sun does not come
    return lampsOn(c * round_ * mix(shade, warm, lit) * mix(.88, 1., smoothstep(0., .45, vAt.y)), c, n);
}
// How white or grey a hide is: such a one has no warmth of skin in its shade, else it looks bald there. Its face keeps that.
float colourless(vec3 c) {
    float most = max(c.r, max(c.g, c.b)), face = smoothstep(-.06, .05, vAt.x - headAt.x) * smoothstep(-.20, -.13, vAt.y - headAt.y);
    return smoothstep(.28, .12, (most - min(c.r, min(c.g, c.b))) / max(most, .05)) * (1. - .85 * face);
}
// The shade of its belly is warmer. off: how unlike the tone of its belly it is
vec3 shadeAt(float off) { return covered > 0. ? mix(cool, bellyShade, smoothstep(.21, .11, off) * smoothstep(headAt.y - .035, headAt.y - .075, vAt.y)) : cool; }
#ifdef OWN
vec3 rainbowed(vec3 c) { if (rainbow <= 0.) return c; float turn = 6.2832 * (.8 * vAt.x + .62 * vAt.y + .3 * vAt.z); return c * (1. - rainbow * (.5 - .5 * vec3(cos(turn), cos(turn - 2.094), cos(turn + 2.094)))); }
#endif`;

// Its skin as a painter sees it. sunny: how much sun, snout: how far its snout comes forward there
const BRUSHED = `
float sunnyAt(vec3 n, float brushed, float open, float free) {
    float high = dot(n, sun) * .5 + .5 + brushed * clamp((open - .95) * 1.4, -.10, .07); // the strokes break the edge of the light
    return min(mix(smoothstep(edge.x, edge.y, high), .5 * smoothstep(edge.x - .12, edge.x + .02, high) + .5 * smoothstep(edge.y - .05, edge.y + .11, high), brushed), free);
}
// What a painter sees from where they stand: a glow where light turns into shade, sides that turn away a step deeper, light of the sky along the upper rim
vec3 brushedOver(vec3 c, vec3 n, float sunny, float brushed, float snout) {
    if (brushed <= 0.) return c;
    float facing = max(0., dot(n, vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))), sky = smoothstep(-.1, .7, n.y);
    c *= 1. + brushed * 4. * sunny * (1. - sunny) * vec3(.10, .01, -.05) * (1. - .8 * colourless(c));
    c *= mix(vec3(1. - brushed * .22 * smoothstep(.62, .12, facing) * (1. - sky)), behind, thrown * .6 * smoothstep(.58, .10, facing)); // and the light of what lies behind it comes round its edges
    c *= mix(vec3(1. + snout * .15 * smoothstep(.030, .010, abs(vAt.z)) * smoothstep(.0, .35, n.y)), vec3(.78, .62, .66), snout * .80 * smoothstep(.88, .45, facing) * (1. - .5 * sky));
    return c + c * brushed * .34 * (1. - .85 * smoothstep(.02, .10, vAt.x - headAt.x)) * smoothstep(.50, .10, facing) * sky * mix(warm, vec3(.92, 1., 1.12), .5);
}
// The relief of its skin, h: 0..1, k: how deep
void carved(inout vec3 c, inout vec3 n, float h, float k) {
    n = bent(n, h * k * .016);
    c = mix(c, c * c * (1.7 - .7 * c), clamp((.5 - h) * 2.2 * k, 0., .75)) * (1. + max(h - .55, 0.) * .22 * k);
}
vec3 lies() { return normalize(cross(dFdx(vAt), dFdy(vAt))); } // the way its skin lies there, as it was modelled
// From its edge a fin would be a stroke in the air. from, to: how far it is turned towards who looks at it
float turnedAway(float from, float to_) { return smoothstep(from, to_, abs(dot(normalize(cross(dFdx(vP), dFdy(vP))), vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])))); }`;

const LAST = 'gl_FragColor = vec4(airOver(c), 1.) * there;';
const INSIDE_LINE = 'vec4 inside = insideAt(); if (inside.a < .02) discard; gl_FragColor = vec4(airOver(inside.rgb * mix(cool, warm, .62)), 1.) * inside.a; return;';

// Its eyeballs, and what lies behind its lips.
const INNER = `${KNOWN}${EYE_BALL}${TONGUE_DRAWN}${insideOf('tongueSkin(normalize(vN), vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))')}
void main() {
    dotted = fwidth(vUv);
    point = min(length(dFdx(vAt)), length(dFdy(vAt))) / eyeSize + 1e-4;
    if (vRough < 4.5) { ${INSIDE_LINE} }
    if (!eyed(true, vec3(vAt.xy, abs(vAt.z)) - eyeSpot) || max(max(p.y - lid, low - p.y), abs(p.x) - 1.02) > .34) discard; // a little behind the lids too: they stand over it
    gl_FragColor = vec4(airOver(ballAt()), 1.);
}`;

/** bare: the form of its kind as it was modelled, not one dragon: the eyes are painted on its skin, its wings and fins belong to it */
const skinOf = (bare) => `${KNOWN}
uniform float snoutFrom; // where that begins, ahead
${bare ? EYE_BALL + insideOf() : ''}${eyeLids(bare)}${HOLLOWS}${MOUTH}${NOSTRIL}${SKIN}${BRUSHED}${bare ? '' : BEAKED}
#ifdef HEADED
${HEAD}
#endif
#ifdef OWN
uniform vec4 lidTones, eyeWas; // two places in the painting: the colours of its lids, over and under the eye; where that was painted, if it is another place
${MARKS_DECLARED}
${PATCHED}
#ifdef LAID
${COATED}
#endif
#endif
#ifdef HIDED
${HIDED}
#endif
void main() {
    vec3 from = vec3(vAt.xy, abs(vAt.z)) - eyeSpot; float far = length(from), halves = far / eyeSize;
    point = min(length(dFdx(vAt)), length(dFdy(vAt))) / eyeSize + 1e-4;
${bare ? `    if (vRough > 1.5) { ${INSIDE_LINE} }\n    bool card = vRough < -.5;` : ''}
    vec4 paint = texture2D(map, vUv, -.7);
    if (covered > 0.${bare ? ' && !card' : ''}) paint.a = mix(paint.a, max(paint.a, .94), vFree);
    bool nosed = vAt.x > snoutFrom${bare ? ' && !card' : ''};
    if (nosed) paint.rgb = healed(paint.rgb);
    ${bare ? 'if (!card) ' : ''}paint.a = max(paint.a, .88 * smoothstep(.17, .23, eyeSpot.x - vAt.x) * smoothstep(-.31, -.20, vAt.y - eyeSpot.y)); // the back of its head no longer hangs over its nape (skull.js): there is light
    vec3 lies_ = lies();
#ifdef LAID // the leg that is farther away shows its inner side: the ground throws light up there, and it has the same skin
    float leg = smoothstep(.5, .9, vLimb) * step(vAt.y, headAt.y - .22) * (1. - vFree), inner_ = leg * smoothstep(.05, .09, abs(vLaid.w)) * smoothstep(.02, .10, vLaid.z);
    paint.a = mix(paint.a, max(paint.a, .78), leg * smoothstep(.02, .16, vLaid.z));
#else
    const float inner_ = 0.;
#endif
#ifdef OWN
    float calmed = max(smoothstep(.45, 1., vTone.b), smoothstep(1.9, 1.2, distance(vec3(vAt.xy, abs(vAt.z)), eyeWas.xyz) / eyeSize));
    if (calmed > .0) { // the strokes of the skin beside it go on over its lids
        vec2 beside = lidTones.xy + (vAt.xy - eyeSpot.xy) * .7; float fine = max(1., log2(point * eyeSize * float(textureSize(map, 0).x)));
        vec4 lids = mix(textureLod(map, lidTones.zw, 5.), textureLod(map, lidTones.xy, 5.), smoothstep(-.8, .8, (vAt.y - eyeSpot.y) / eyeSize));
        lids.rgb *= 1. + clamp(lightOf(textureLod(map, beside, fine).rgb) / max(lightOf(textureLod(map, beside, 4.5).rgb), .1) - 1., -.18, .05);
        paint = mix(paint, lids, calmed);
    }
#endif
#ifdef HEADED
    ${bare ? 'if (!card) ' : ''}paint.rgb = headed(paint.rgb);
#endif
#ifdef HIDED
    vec3 even = texture2D(map, vUv, 3.).rgb; float faced = smoothstep(.055, .13, far) * smoothstep(.10, .0, from.x), bare = max(clamp(vRough, 0., 1.), MOSSY ? 0. : .7 * inner_) * faced * (1. - vPart.y * (1. - vPart.x)) * max(smoothstep(.12, .22, distance(texture2D(map, vUv, 4.3).rgb, bellyTone)), inner_); // its face and its belly stay as they are painted
    if (MOSSY) bare *= mossAt(even);
    paint.rgb = mix(paint.rgb, even, hideForm.w * bare);
#endif
#ifdef LAID
    { float calm = max(clamp(vRough * 3., 0., 1.), smoothstep(.02, .07, from.x)) * smoothstep(.055, .13, far) * mix(1., .55, smoothstep(.02, .07, from.x)) * mix(1., .3, vPart.y) * smoothstep(.08, .0, vTone.b); paint.rgb = toned(dabbed(paint.rgb, calm)); paint.rgb *= 1. + .14 * (dab.a - .5) * smoothstep(.02, .10, from.x); } // calmer on its snout, but painted there too
#endif
    vec4 colour = colourOf(paint.rgb);
    vec3 raw = paint.rgb, c = colour.rgb, n = normalize(vN);
#ifdef OWN
    if (patches.a > 0.) c = patched(c, colour.a * smoothstep(.15, .5, abs(lies_.z)));
    else if (u_marked > 0) c = marked(c, raw, vAt.xy, colour.a * smoothstep(.2, .55, abs(lies_.z)));
#ifdef LAID
    else if (coatKind > .5) c = coated(c, colour.a);
#endif
    if (grey > 0.) { // an old one: its muzzle, its chin and its brows get pale first, then a little of all of it
        float muzzle = smoothstep(-.02, .15, from.x) * smoothstep(-.30, -.20, from.y), brow = smoothstep(.13, .03, length((from.xy - vec2(.0, .085)) * vec2(.7, 1.)));
        c = mix(c, vec3(.90, .885, .85) * (.42 + .72 * dot(c, vec3(.3, .55, .15))), grey * (.20 + .62 * max(muzzle, brow * .8)));
    }
    c = rainbowed(c);
    if (beakTone.a > 0. && vAt.x > beakAt.x) c = beaked(c, n);
#endif
    if (nosed${bare ? '' : ' && beakTone.a < .01'}) c = breathing(c);
    vec4 eye = vec4(0.);
    if (halves < 3.${bare ? ' && !card' : ''}) {
        if (eyeInk.z > 0.) c = mix(c, vec3(.98, .72, .72), eyeInk.z * smoothstep(1., .1, length((from - vec3(-.030, -.078, .0)) / vec3(.052, .036, .06))));
        eye = eyeAt(c, from);
    }
    if (${bare ? '!card && ' : ''}vAt.x > headAt.x && abs(vAt.y - headAt.y + .10 * mouthFit.y) < .13 * mouthFit.y) c = mouthed(c); // a little more than what is drawn there, or its rim would be seen as a line
    float there = 1. - gap; // its eyeballs lie behind that
${bare ? `    if (card) there = clamp((paint.a - .5) / max(fwidth(paint.a), 1e-3) + .5, 0., 1.) * (vRough > -1.5 ? turnedAway(.16, .34) : 1.);
    else there = 1.;` : ''}
    if (there < .02) discard;
    if (skinDeep > 0.${bare ? ' && !card' : ''}) carved(c, n, skinAt(lies_), vRough * skinDeep ${bare ? '' : '* (1. - beak) '}* mix(1., .30, smoothstep(-.06, .06, raw.r - raw.b))); // weak on the warm belly
#ifdef HIDED
    if (MOSSY) c = mossed(c, n, bare);
    else { bool limb = vLimb > .5; vec2 at = limb ? vLaid.zw : vLaid.xy;
        if (hideForm.x > 3.5) c = mix(c, banded(c, at, limb ? 1. : 0., hideOver(at, limb ? 1. : 0.).y), bare * smoothstep(.0, .16, abs(vLimb - .5)));
        vec2 side_ = vec2(-vAt.y, vAt.x); float clear_ = clearly(at), plain_ = clearly(side_);
        if (inner_ > .01 && clear_ < .3 * plain_) { at = side_; clear_ = plain_; } // the way round a leg begins anew on its inner side: there its rows lie as seen from the side
        c = hided(c, n, bare * ${bare ? '' : '(1. - beak) * '}clear_ * smoothstep(.0, .10, abs(vLimb - .5)), hideOver(at, limb ? 1. : 0.)); } // where a limb grows out of its body the rows of both end
#endif
#ifdef LAID
    n = bent(n, (dab.b - .5) * dabHow.z);
#endif
    float brushed = ${bare ? 'card ? 0. : ' : ''}hand, sunny = sunnyAt(n, brushed, paint.a, ${bare ? 'card ? 1. : ' : ''}mix(1., smoothstep(.62, .86, paint.a), covered));
    c = shone(c, n, mix(shadeAt(max(distance(raw, bellyTone), .21 * inner_)), vec3(.80, .76, .76), bony * .8), ${bare ? 'card && covered > 0. ? 1. : ' : ''}sunny);
    c = brushedOver(c, n, sunny, brushed, brushed * smoothstep(.0, .05, vAt.x - snoutFrom) * smoothstep(headAt.y - .17, headAt.y - .07, vAt.y)); // its snout comes forward, seen from the front too: lit along the bridge, its sides a step deeper
    if (hollows > 0.${bare ? ' && !card' : ''}) c = hollowed(c, covered > 0. ? paint.a : 1., ${bare ? '0.' : 'vTone.r'});
    c = mix(c, eye.rgb, eye.a);
    if (!gl_FrontFacing${bare ? ' && !card' : ''}) c = mix(c * vec3(.56, .46, .50), mix(vec3(.60, .27, .28), vec3(.22, .07, .11), smoothstep(.05, .30, eyeSpot.y - vAt.y)), smoothstep(-1.1, -1.5, from.y / eyeSize) * smoothstep(.46, .38, far)); // the inside of its cheeks, and what is behind its lid; where its skin folds over elsewhere, only a shades
    ${LAST}
}`;

// What grows on it: horns and scales in a colour of their own, cards of the sheet, the wings and fins that were painted, which its hide goes over at their roots.
const WORN = `${KNOWN}${SKIN}${BRUSHED}${INKED}
uniform vec4 hideAt; // the hide a wing grows out of, two places in the painting
uniform float line;
${ROOTS}
${SPROUTED}
#ifdef HIDED
${HIDED}
#endif
${SOCKETED}${REDRAWN}
void main() {
    vec2 dx = dFdx(vUv), dy = dFdy(vUv); vec4 paint = texture2D(map, vUv, -.7); float inside = 0.; if (vRough < -1.5 && vRough > -2.5 && vTone.a < .5) paint.rgb = redrawn(paint, dx, dy, inside);
    vec3 c = colourOf(paint.rgb).rgb, n = normalize(vN);
    float there = 1., hide = 0., raised = -1.; // the last: how high its skin is there, once that is known
#ifdef LAID
    dab = vec4(.5);
#endif
    if (vRough < -2.5) { vec4 one = sproutAt(litAt(n, 0.)); if (one.a < .02) discard; c = one.rgb; bool frilled = all(equal(floor(vUv * ${CELLED}), ${FRILLED})); there = one.a * (frilled ? turnedAway(.12, .30) : turnedAway(.05, .18)); } // a frill round its neck is broad: seen on its edge it would be a board
    else if (vTone.a > .5) { float ring = abs(fract(vTone.a) - .5) * 2.;
        if (vUv.y > ${(HIDE - 0.5).toFixed(1)}) { // small scales in rows, each row half a scale farther round
            float row = floor(vTone.a); vec2 cell = vec2(fract(vUv.x * 7. + row * .5) - .5, fract(vTone.a) - .5);
            bool here = vAt.x < 8.999; // round a horn: the place of the painting it stands on
            vec3 round_ = here ? texture2D(map, vAt.xy - ${PLACED.toFixed(1)}, 3.).rgb : mix(texture2D(map, hideAt.xy, 4.).rgb, texture2D(map, hideAt.zw, 4.).rgb, .5);
#ifdef LAID
            dab = texture2D(dabs, vAt.xz / DAB_WIDE); if (!here) round_ = backed(round_, max(hideBack, .75)) * .90 * (1. + dabHow.y * (dab.a - .5) * vec3(1.15, 1., .8)); // it lies on the back, and is painted as that
#endif
            round_ = tinted(round_).rgb; if (here) c = mix(round_, vec3(.90, .885, .85) * (.42 + .72 * dot(round_, vec3(.3, .55, .15))), grey * .40); else c = round_ * min(1.04, 1.3 * dot(c, vec3(1.)) / max(dot(round_, vec3(1.)), .05)); // the colour of the skin it grew out of
            c *= mix(1.03, .89, smoothstep(.30, .52, length(cell * vec2(1., .95)))) * (.95 + .13 * abs(sin(vUv.x * 27. + 1.4 * sin(vTone.a * 1.3)))); // and strands of what lies under it run along
        } else if (vTone.a > 1.001) c *= mix(.74, 1.06, smoothstep(.1, .75, ring)); }
    else {
        if (vRough < -1.5) hide = socketed(c, n, raised);
        else { hide = smoothstep(.30, 1., vTone.g); if (hide > .01) c = mix(c, colourOf(texture2D(map, hideAt.xy, 3.).rgb).rgb, hide); }
        if (vRough < -1.5) { c = mix(c, inked(c, vP, max(litAt(n, 0.), .42)), (1. - smoothstep(-.5, .5, inside - line)) * .8 * (1. - hide)); there = clamp(inside + .5, 0., 1.); }
        else there = clamp((paint.a - .5) / max(fwidth(paint.a), 1e-3) + .5, 0., 1.) * turnedAway(.16, .34); // a wing stays to be seen
    }
    c = rainbowed(c);
    if (there < .02) discard;
    bool own = vTone.a > .5; float brushed = vRough < -1.5 && !own ? hand * hide : 0.;
    if (skinDeep > 0. && hide > .01) carved(c, n, raised < 0. ? skinAt(lies()) : raised, hide * skinDeep);
#ifdef LAID
    if (hide > .01 && vRough < -1.5) n = bent(n, (dab.b - .5) * dabHow.z * hide);
#endif
    float sunny = vRough < -2.5 ? throughAt(n) : sunnyAt(n, brushed, paint.a, 1.);
    c = brushedOver(shone(c, n, shadeAt(own ? 1. : distance(paint.rgb, bellyTone)), vRough < -.5 && vRough > -2.5 && covered > 0. ? mix(1., sunny, hide * .9) : sunny), n, sunny, brushed, 0.);
    ${LAST}
}`;

// Wings of another kind than those that were painted, and caps: drawn by numbers.
const WINGED = `${KNOWN}${INKED}${GRAINED}${PLUMED}
void main() {
    vec3 n = normalize(vN), c; float lit = litAt(n, 0.), there = 1.;
    if (vUv.y > PLUMES) { vec4 one = plumed(vTone.rgb, vUv, lit); if (one.a < .02) discard; c = one.rgb; there = one.a; }
    else {
        c = grained(vTone.rgb, vUv);
#ifdef LAID
        if (vUv.y > 80.) c *= 1. + .34 * (texture2D(dabs, vec2(vUv.x * 5., vUv.y * 2.6)).a - .5) * vec3(1.15, 1., .75); // a mushroom is painted in strokes as its dragon is
#endif
    }
    if (vUv.y < 80. || vUv.y > PLUMES) lit = throughAt(n);
    c = shone(rainbowed(c), n, cool, lit);
    ${LAST}
}`;

/** A dragon is painted by one program for each part of its body (portions.js), the same for all dragons, however they are mixed: what a part does not need is not in its program. whole: the form of its kind, all in one */
export const BODY = Object.fromEntries(Object.entries({ inner: INNER, skin: skinOf(false), worn: WORN, winged: WINGED, whole: skinOf(true) }).map(([part, fragmentShader]) => [part, { vertexShader: vertex(false, part === 'inner'), fragmentShader }]));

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
