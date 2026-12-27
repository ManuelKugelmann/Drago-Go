// How the body of a 3D form is painted beyond the dots of its picture: laid on in strokes with clear rims (dabs.js), which follow its spine and its limbs (laid.js), and in tones that run into one another.
import { DABS } from './dabs.js';

export const LAID = {
    declare: 'attribute vec4 laid; attribute vec2 limb; varying vec4 vLaid; varying vec2 vPart;', pass: 'vLaid = laid; vPart = limb;',
    known: `
varying vec4 vLaid; // along the spine, down from the back, along its limb or its head, round that; heights
varying vec2 vPart; // how much it is limb or head, and belly
#define vLimb vPart.x
`,
};

/** So far down from the middle of its back the tone of that goes, heights. */
export const BACK = 0.17;

export const DABBED = `
#define DAB_WIDE ${DABS.wide.toFixed(3)}
uniform sampler2D dabs;
uniform vec3 dabHow; // how much of its colour comes from strokes, how unlike these are, how thick the paint is
uniform float hideBack; // how much of the first there is where a wing grows out of it
uniform vec4 backTone, endTone; // what the middle of its back and the ends of its limbs and its tail are painted over with, and how much
vec4 dab; // the stroke that is seen here, as dabs.js says
float lightOf(vec3 c) { return dot(c, vec3(.30, .59, .11)); }
vec3 backed(vec3 c, float much) { return mix(c, backTone.rgb * lightOf(c) / max(lightOf(backTone.rgb), .05) * .80, backTone.a * much); }
// The tones of a body: deep along the back, another one towards the ends.
vec3 toned(vec3 c) {
    float leg = vLimb * smoothstep(.62, .52, vAt.y), away = smoothstep(-.12, -.80, vLaid.x), back = smoothstep(${BACK.toFixed(2)}, .0, vLaid.y + .05 * (dab.a - .5)) * (1. - leg) * (1. - vLimb * smoothstep(-.10, .02, vAt.x - eyeSpot.x)); // its face keeps its own
    float ends = max(smoothstep(.10, .34, vLaid.z + .06 * (dab.a - .5)) * leg, away * away);
    float light = lightOf(c);
    return mix(backed(c, back), endTone.rgb * light / max(lightOf(endTone.rgb), .05) * .90, endTone.a * ends);
}
// The colour of its picture c in strokes: each has the one colour that is painted at its middle, and what is drawn there finely stays.
vec3 dabbed(vec3 c, float much) {
    vec2 way = vLimb > .5 ? vLaid.zw : vLaid.xy, a = dFdx(way), b = dFdy(way), u = dFdx(vUv), v = dFdy(vUv);
    dab = textureGrad(dabs, (way + step(vAt.z, 0.) * vec2(.137, .071)) / ${DABS.wide.toFixed(3)}, a / ${DABS.wide.toFixed(3)}, b / ${DABS.wide.toFixed(3)});
    float area = a.x * b.y - b.x * a.y, most = max(dot(a, a), dot(b, b));
    if (most > .0009) { dab = vec4(.5); return c; } // where a limb begins the way there leaps
    vec2 off = (dab.rg - .5) * ${(DABS.reach * 2).toFixed(3)}, px = vec2(b.y * off.x - b.x * off.y, a.x * off.y - a.y * off.x) * sign(area) / max(abs(area), most * .06), move = u * px.x + v * px.y;
    move *= min(1., .035 / max(length(move), 1e-6));
    vec2 dots = vec2(textureSize(map, 0)); float level = max(log2(dots.x / 1024.) + 2.8, .5 * log2(max(dot(u * dots, u * dots), dot(v * dots, v * dots))) + 1.);
    vec3 plain = textureLod(map, vUv, level).rgb, one = textureLod(map, vUv + move, level).rgb;
    one = mix(one, plain, smoothstep(.16, .30, distance(one, plain))); // over there something else begins, or another part of the sheet
    one *= 1. + dabHow.y * (dab.a - .5) * vec3(1.15, 1., .8);
    dab.ba = mix(vec2(.5), dab.ba, much);
    return mix(c, clamp(one + (c - plain), 0., 1.), much * dabHow.x);
}`;
