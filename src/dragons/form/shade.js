// The shaders of a dragon as a 3D form (form.js): painting, light, relief of the skin, eyes and mouth. The eyes are drawn here, not painted, so they can look and blink.
// OWN: a dragon with a look of its own (reshape.js, tint.js), not just the form of its kind.
import { TABLE } from '../painted/colours.js';
import { MARKS_DECLARED } from '../painted/rig/marks.js';

/** Where the painting ends (its places are 0..1): parts of hide with small scales have this there. */
export const HIDE = 2;

const vertex = (outline) => `
#include <common>
#include <skinning_pars_vertex>
#ifdef OWN
attribute vec3 made; // where it was on the form of its kind: eyes, mouth and markings are drawn there
attribute vec4 tone; // a part with a colour of its own, a: 1 and how many rings lie between its root and here
varying vec4 vTone;
#endif
attribute float rough; // how much of its skin shows, -1: a painted card, cut out by the alpha of its painting
uniform vec2 size;
uniform float line;
${outline ? 'uniform vec3 eyeSpot;' : ''}
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
void main() {
    vUv = uv; vRough = rough;
#ifdef OWN
    vAt = made; vTone = tone;
#else
    vAt = position;
#endif
    ${outline ? 'if (rough < 0.) { gl_Position = vec4(2., 2., 2., 1.); return; } // a card has its line painted on' : ''}
    vec3 objectNormal = normal, transformed = position;
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec4 place = modelMatrix * vec4(transformed, 1.);
    vP = place.xyz;
    vN = normalize(mat3(modelMatrix) * objectNormal);
    gl_Position = projectionMatrix * viewMatrix * place;
    ${outline ? `// so many px out of the body, and behind it
    vec2 away = (projectionMatrix * vec4(normalize(mat3(viewMatrix) * vN), 0.)).xy * size;
    float thin = smoothstep(.03, .09, distance(vec3(vAt.xy, abs(vAt.z)), eyeSpot)); // none across its eye
    gl_Position.xy += normalize(away + 1e-6) * line * thin * 2. / size * gl_Position.w;
    gl_Position.z += .0006 * gl_Position.w;` : ''}
}`;

// The painting in the colours of this dragon. raw: as it was painted.
const COLOURED = `
uniform sampler2D map;
#ifdef OWN
uniform highp sampler3D table;
varying vec4 vTone;
vec4 colourOf(vec3 raw) { return vTone.a > .5 ? vec4(vTone.rgb, 0.) : texture(table, (raw * ${(TABLE - 1).toFixed(1)} + .5) / ${TABLE.toFixed(1)}); } // a: how much of it is skin
#else
vec4 colourOf(vec3 raw) { return vec4(raw, 1.); }
#endif`;

const EYE = `
uniform vec3 eyeSpot, eyeFace, eyeView;
uniform float eyeLean; // how far its plane turns towards who looks at it
uniform vec2 gaze;
uniform float shut, eyeSize, slit; // slit: 1 for an upright pupil
uniform vec3 irisTone;
uniform vec3 eyeInk; // how thick the line of the lid is; a short brow over the eye; how rosy the cheek under it
uniform vec4 eyeLook; // slant: how much higher the outer corner is; fierce: how far the brow comes down at the nose; how far the lid hangs; long lashes: 0 or 1
float soft(float d) { float w = fwidth(d) * .75 + 1e-5; return 1. - smoothstep(-w, w, d); }
// Drawn in a plane of its own that leans a little towards who looks at it: so it stays wide from the front and from the side.
vec4 eyeAt(vec3 skin) {
    float side = vAt.z < 0. ? -1. : 1.;
    vec3 d = vec3(vAt.xy, abs(vAt.z)) - eyeSpot;
    if (dot(d, d) > .016) return vec4(0.);
    vec3 to = normalize(vec3(eyeView.xy, eyeView.z * side)), n = normalize(mix(eyeFace, to, eyeLean * smoothstep(-.1, .5, dot(eyeFace, to))));
    vec3 across = normalize(cross(vec3(0., 1., 0.), n)), up = cross(n, across);
    vec2 p = vec2(-dot(d, across), dot(d, up)) / eyeSize; // p.x grows towards the ear
    p.y -= eyeLook.x * p.x;
    float round_ = clamp(1. - p.x * p.x * .92, 0., 1.), top = 1.06 * pow(round_, .55) - .03 * p.x - eyeLook.y * .62 * smoothstep(.7, -1., p.x) * step(.001, round_), low = -.98 * pow(round_, .62) + .05 * p.x, lid = mix(top, low + .10 * round_, max(shut, eyeLook.z));
    float open = soft(max(max(p.y - lid, low - p.y), abs(p.x) - 1.02));
    vec2 look = vec2(-gaze.x * side, gaze.y) * vec2(.26, .20) + vec2(-.12, -.02), q = (p - look) / vec2(.68, .86);
    float h = length(q);
    vec3 iris = mix(irisTone, irisTone * vec3(.35, .28, .30), smoothstep(-.75, .55, q.y));
    iris = mix(iris, irisTone * 1.1 + .06, .55 * soft(length((q - vec2(.05, -.62)) / vec2(.62, .30)) - 1.) * (1. - h));
    iris = mix(iris, vec3(.17, .10, .08), smoothstep(.80, .98, h));
    iris = mix(iris, vec3(.07, .05, .06), soft(length(q / mix(vec2(.44, .52), vec2(.19, .66), slit)) - 1.));
    vec3 c = mix(vec3(.97, .975, .985), vec3(.72, .76, .85), smoothstep(.15, 1.05, p.y / max(lid, .2) * .9)); // the white, in the shade of the lid
    c = mix(c, iris, soft(h - 1.));
    c = mix(c, vec3(1.), soft(length((p - look - vec2(-.24, .40)) / vec2(.24, .27)) - 1.));
    c = mix(c, vec3(1.), .75 * soft(length((p - look - vec2(.26, -.42)) / vec2(.11, .12)) - 1.));
    float thick = mix(.10, .21, smoothstep(-.9, .7, p.x)) * (1. - .75 * smoothstep(.75, 1.08, p.x)) * mix(.8, 1., eyeLook.w) * eyeInk.x;
    float lash = soft(max(abs(p.y - lid - .04) - thick * (1. - .35 * shut), abs(p.x) - .985 - .115 * eyeLook.w * smoothstep(0., 1., p.x)));
    float flick = eyeLook.w * soft(length((p - vec2(1.0, mix(.16, -.30, shut))) * mat2(.86, .5, -.5, .86) / vec2(.26, .085)) - 1.);
    float under = soft(max(abs(p.y - low) - .035, abs(p.x) - .86)), fold = (1. - eyeInk.y) * soft(max(abs(p.y - top - .40 + .10 * p.x * p.x) - .025, abs(p.x) - .62));
    float along = (p.x + .05) / .52, brow = eyeInk.y * soft(abs(p.y - 1.78 + .34 * along * along) - .125 * sqrt(max(0., 1. - along * along))) * step(abs(along), 1.);
    vec3 ink = vec3(.11, .09, .13);
    c = mix(c, mix(skin * .55, ink, .35), under * (1. - open) * .8);
    c = mix(c, ink, max(max(lash, flick), brow));
    float whole = max(max(open, under * .8), max(max(lash, flick), brow));
    c = mix(c, skin * .62, fold * (1. - whole));
    whole = max(whole, fold * .7);
    return vec4(c, whole * step(0., dot(eyeFace, to) + .35));
}`;

const MOUTH = `
uniform float open;
uniform vec2 headAt;
uniform float lips[5];
uniform vec3 mouthFit; // its snout against the painted one: how much longer, lower, broader the mouth lies
// Between the lips a strip of skin gets wide when the jaw goes down: the inside of the mouth, tongue and small teeth are drawn on it.
vec4 mouthAt() {
    if (vAt.x < headAt.x + .05 || vAt.y < headAt.y - .16 * mouthFit.y || vAt.y > headAt.y) return vec4(0.);
    float a = atan(abs(vAt.z) / mouthFit.z, (vAt.x - headAt.x - .10) / mouthFit.x); // round the snout, 0: in the middle in front
    if (a > 1.35) return vec4(0.);
    if (open < .02) { // shut it is one line that ends in a smile
        float line = (headAt.y - vAt.y) / mouthFit.y - ((((lips[0] * a + lips[1]) * a + lips[2]) * a + lips[3]) * a + lips[4]);
        return vec4(.12, .10, .15, .85 * eyeInk.y * soft(abs(line) - .0032));
    }
    float low = (((lips[0] * a + lips[1]) * a + lips[2]) * a + lips[3]) * a + lips[4], t = ((headAt.y - vAt.y) / mouthFit.y - low - .0012) / .0125, ends = smoothstep(1.32, 1.12, a);
    float inside = soft(max(-t, t - 1.) * .0125) * ends, tongue = smoothstep(.62, .70, t + .16 * a * a) * step(a, .95), rim = soft((abs(t - 1.) - .09) * .0125);
    float teeth = max(soft(abs(a - .42) / .085 + t / .36 - 1.), soft(abs(a - .70) / .06 + t / .24 - 1.));
    vec3 c = mix(vec3(.30, .10, .14), vec3(.46, .17, .20), t);
    c = mix(c, mix(vec3(.86, .48, .50), vec3(.93, .60, .60), smoothstep(.8, 1., t) * .6), tongue);
    c = mix(mix(c, vec3(.98, .97, .93), teeth), vec3(.20, .20, .30), rim * .8);
    return vec4(c, max(inside, rim * ends) * smoothstep(.02, .14, open));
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

export const BODY = {
    vertexShader: vertex(false),
    fragmentShader: `
uniform float covered; // 1: the alpha of the painting tells how open the place is to the sky, .5 not at all
uniform vec3 bellyTone, bellyShade; // its belly has a shade of its own
uniform vec2 edge; // where its shade ends
uniform vec3 sun, warm, cool, lampAt[2], lampTone[2];
varying vec2 vUv;
varying vec3 vN, vAt, vP;
varying float vRough;
${COLOURED}${EYE}${MOUTH}${SKIN}
#ifdef OWN
${MARKS_DECLARED}
#endif
vec3 lamp(vec3 n, vec3 at, vec3 tone) { return tone * smoothstep(-.1, .8, dot(n, normalize(at - vP))); }
void main() {
    vec4 paint = texture2D(map, vUv), colour = colourOf(paint.rgb);
    vec3 raw = paint.rgb, c = colour.rgb, n = normalize(vN);
    bool card = vRough < -.5, own = false;
#ifdef OWN
    own = vTone.a > .5;
    if (own) { float ring = abs(fract(vTone.a) - .5) * 2.; paint.a = 1.;
        if (vUv.y > ${(HIDE - 0.5).toFixed(1)}) { // small scales in rows, each row half a scale farther round
            float row = floor(vTone.a); vec2 cell = vec2(fract(vUv.x * 7. + row * .5) - .5, fract(vTone.a) - .5);
            c *= mix(1.04, .74, smoothstep(.30, .52, length(cell * vec2(1., .95))));
        } else if (vTone.a > 1.001) c *= mix(.74, 1.06, smoothstep(.1, .75, ring)); }
    else if (u_marked > 0 && !card) c = marked(c, raw, vAt.xy, colour.a * smoothstep(.2, .55, abs(normalize(cross(dFdx(vAt), dFdy(vAt))).z)));
#endif
    if (!card && eyeInk.z > 0.) { vec3 d = (vec3(vAt.xy, abs(vAt.z)) - eyeSpot - vec3(-.030, -.078, .0)) / vec3(.052, .036, .06); c = mix(c, vec3(.98, .72, .72), eyeInk.z * smoothstep(1., .1, length(d))); }
    vec4 eye = card ? vec4(0.) : eyeAt(c), mouth = card ? vec4(0.) : mouthAt();
    float there = card ? clamp((paint.a - .5) / max(fwidth(paint.a), 1e-3) + .5, 0., 1.) : 1.;
    if (there < .02) discard;
    if (skinDeep > 0. && !card && !own) {
        float h = skinAt(normalize(cross(dFdx(vAt), dFdy(vAt)))), k = vRough * skinDeep * mix(1., .30, smoothstep(-.06, .06, raw.r - raw.b)); // weak on the warm belly
        n = bent(n, h * k * .016);
        c = mix(c, c * c * (1.7 - .7 * c), clamp((.5 - h) * 2.2 * k, 0., .75)) * (1. + max(h - .55, 0.) * .22 * k);
    }
    float free = card ? 1. : mix(1., smoothstep(.62, .86, paint.a), covered), lit = card && covered > 0. ? 1. : min(smoothstep(edge.x, edge.y, dot(n, sun) * .5 + .5), free), low = mix(.88, 1., smoothstep(0., .45, vAt.y)); // darker towards its feet
    vec3 shade = covered > 0. ? mix(cool, bellyShade, smoothstep(.30, .16, own ? 1. : distance(raw, bellyTone))) : cool;
    c = mix(c, mouth.rgb, mouth.a) * (mix(shade, warm, lit) * low + lamp(n, lampAt[0], lampTone[0]) + lamp(n, lampAt[1], lampTone[1]));
    gl_FragColor = vec4(airOver(mix(c, eye.rgb, eye.a)), 1.) * there;
}`,
};

/** Its contour, in a deep tone of what is painted there, near to ink. */
export const OUTLINE = {
    vertexShader: vertex(true),
    fragmentShader: `
varying vec2 vUv;
${COLOURED}
void main() { vec3 c = colourOf(texture2D(map, vUv).rgb).rgb; gl_FragColor = vec4(airOver(mix(c * c * .42, vec3(.06, .06, .13), .5)), 1.); }`,
};

export const SHADOW = {
    vertexShader: 'varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 at; void main() { gl_FragColor = vec4(.16, .2, .22, smoothstep(1., .15, length(at)) * .42); }',
};
