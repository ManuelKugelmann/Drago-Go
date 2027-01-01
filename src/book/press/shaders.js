// What the press does to a picture, on the graphics chip: it finds the ink lines, engraves the shade with strokes that bend with the form, and lays a few flat washes under them.
export const REACH = 12; // points to each side a blur takes at the most

export const SHEET = `#version 300 es
in vec2 corner; out vec2 at; uniform float up; // -1 for the last sheet: pictures begin at their upper edge, the canvas at its lower one
void main() { at = corner; gl_Position = vec4((corner * 2.0 - 1.0) * vec2(1.0, up), 0.0, 1.0); }`;

const HEAD = `#version 300 es
precision highp float;
in vec2 at; out vec4 made;
float brightness(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }`;

/** Two blurs of the brightness, a fine and a wider one, and one of how solid it is; along `way`, once across and once down. first: 1 for the picture itself, which lies on `paper`. */
export const BLUR = `${HEAD}
uniform sampler2D art; uniform vec2 way; uniform float fine, first; uniform vec3 paper;
void main() {
    vec3 sum = vec3(0.0), all = vec3(0.0);
    for (int n = -${REACH}; n <= ${REACH}; n++) {
        float far = float(n) / fine; vec3 much = exp(-far * far * vec3(0.5, 0.195, 0.195));
        vec4 one = texture(art, at + way * float(n));
        if (first > 0.5) one = vec4(vec2(brightness(one.rgb + paper * (1.0 - one.a))), one.a, 1.0);
        sum += one.rgb * much; all += much;
    }
    made = vec4(sum / all, 1.0);
}`;

/**
 * fine: as for BLUR; px: points of the canvas for one of the strokes' own px; size: of the canvas, in points; range: its darkest and brightest; engraved: 0 .. 1, how much of the shade is cut; whole: 1 for a painting without a silhouette; far: 0 .. 1, how far it sinks into the paper;
 * frame: left, top, right, lower edge of the room it may fill, px; runs: px, so broad is the edge in which its colours run out into the bare paper
 */
export const PRINT = `${HEAD}
uniform sampler2D art, lines; uniform vec2 size, range; uniform vec3 paper, ink; uniform vec4 frame; uniform float px, fine, engraved, whole, wash, shade, far, runs;
const float TAU = 6.2831853;
vec4 soft(vec2 p, float wide) { // a wide blur out of small copies: six places round about
    float lod = max(0.0, log2(wide * px) - 0.4); vec4 sum = textureLod(art, p, lod);
    for (int n = 0; n < 6; n++) { float a = float(n) * TAU / 6.0; sum += textureLod(art, p + vec2(cos(a), sin(a)) * wide * px / size, lod); }
    return sum / 7.0;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float cloud(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float brushed(vec2 p) { // how a broad brush leaves a colour: long soft marks at a slant that waver, and the grain of the paper between them. An upright grid of spots would show in a calm sky
    vec2 drawn = vec2(dot(p, vec2(0.95, -0.31)), dot(p, vec2(0.31, 0.95)) + 7.0 * cloud(mat2(0.6, 0.8, -0.8, 0.6) * p / 37.0));
    return mix(cloud(drawn / vec2(26.0, 5.5)), cloud(mat2(0.5, 0.87, -0.87, 0.5) * p / 4.3), 0.35);
}
vec4 flattened(vec2 p) { // one colour for each small patch and sharp edges between them: of eight wedges round about the calm ones count
    vec4 all = vec4(0.0); float much = 0.0, lod = max(0.0, log2(px * 0.9));
    for (int q = 0; q < 8; q++) {
        vec4 sum = vec4(0.0); float square = 0.0, plain = 0.0;
        for (int n = 0; n < 5; n++) {
            float a = (float(q) + (n == 0 ? 0.5 : n % 2 == 0 ? 0.24 : 0.76)) * TAU / 8.0, far = n == 0 ? 0.6 : n < 3 ? 2.4 : 4.4;
            vec4 c = textureLod(art, p + vec2(cos(a), sin(a)) * far * px / size, lod); float b = brightness(c.rgb) + 1.0 - c.a;
            sum += c; plain += b; square += b * b;
        }
        float apart = max(0.0, square / 5.0 - plain * plain / 25.0), w = 1.0 / (0.0004 + apart); w *= w * w;
        all += sum * w / 5.0; much += w;
    }
    return all / much;
}
float within(vec2 spot) { // how far inside its room, in breadths of the edge; the edge wavers, as wet colour has it
    vec2 half2 = (frame.zw - frame.xy) * 0.5; float corner = min(min(half2.x, half2.y), 4.0 * runs);
    vec2 off = abs(spot - frame.xy - half2) - half2 + corner;
    float deep = corner - length(max(off, 0.0)) - min(max(off.x, off.y), 0.0);
    return deep / runs + (cloud(spot / 71.0 + 7.0) - 0.5) * 1.7 + (cloud(spot / 23.0 + 60.0) - 0.5) * 0.5 + (brushed(spot) - 0.5) * 0.24;
}
float stroke(vec2 spot, float angle, float high, float dark, float apart) { // engraved lines: the darker the wider, and where it gets light they run out
    float along = (dot(spot, vec2(cos(angle), sin(angle))) + high) / apart, off = abs(fract(along) - 0.5) * 2.0, soft = 1.6 / (apart * px);
    float wide = clamp(dark, 0.0, 1.0) * 0.72;
    return smoothstep(0.03, 0.1, wide) * (1.0 - smoothstep(wide - soft, wide + soft, off));
}
void main() {
    vec4 cut = texture(lines, at), here = texture(art, at); vec2 spot = at * size / px;
    float light = cut.r, solid = cut.b, body = mix(smoothstep(0.42, 0.6, here.a), 1.0, whole);
    // the pen: where it is darker than round about
    float busy = 0.0; // many small edges close by are scales or leaves: of those only the strongest are drawn
    for (int n = 0; n < 8; n++) { float a = float(n) * TAU / 8.0; vec4 o = texture(lines, at + vec2(cos(a), sin(a)) * (n % 2 == 0 ? 3.2 : 6.4) * px / size); busy += abs(o.g - o.r) / 8.0; }
    float least = 0.012 + busy * 0.8, line = smoothstep(least, least + 0.02, (cut.g - cut.r) * (1.0 + 0.6 * (1.0 - light)));
    vec2 one = 1.0 / size, steep = vec2(texture(lines, at + vec2(one.x, 0.0)).b - texture(lines, at - vec2(one.x, 0.0)).b, texture(lines, at + vec2(0.0, one.y)).b - texture(lines, at - vec2(0.0, one.y)).b) * 0.5;
    float rim = (1.0 - whole) * smoothstep(0.3, 0.5, length(steep) * fine * 4.0) * smoothstep(0.1, 0.2, textureLod(art, at, log2(8.0 * px)).a); // its outline; mist has none, and a spark that flies off is no part of it
    // the burin: how dark it is, and the form the strokes bend with
    vec4 round = soft(at, 9.0), near = soft(at, 2.4);
    float tone = clamp((brightness(near.rgb) / max(near.a, 0.05) - range.x) / (range.y - range.x), 0.0, 1.0);
    float high = brightness(round.rgb + paper * (1.0 - round.a)) * 34.0 + round.a * 20.0 * (1.0 - whole);
    float cuts = max(stroke(spot, 1.15, high, (0.54 - tone) / 0.6 * (1.0 - 0.24 * whole), 4.4), stroke(spot, -0.62, high * 0.6, (0.2 - tone) / 0.34 * (1.0 - 0.45 * whole), 4.4)) * engraved; // in a painting the colour still shows in the darkest corner
    // the brush: few steps of a flat colour, thinner here and there
    vec4 flat4 = flattened(at); vec3 pigment = flat4.rgb / max(flat4.a, 0.05); float b = brightness(pigment);
    float tones = clamp((b - range.x) / (range.y - range.x), 0.0, 1.0) * 2.6 + (brushed(spot) - 0.5) * 0.12, step4 = (floor(tones) + smoothstep(0.32, 0.68, fract(tones)) + 0.35) / 3.0;
    vec3 hue = pigment / max(b, 0.04); hue = 1.0 + (hue - 1.0) * 0.86; // earths and plants, no light of a screen
    vec3 laid = clamp(hue * mix(mix(range.x, range.y, step4), mix(0.24, 0.8, step4), 0.55), 0.0, 1.0);
    laid *= 1.0 - 0.05 * cloud(mat2(0.8, 0.6, -0.6, 0.8) * spot / 31.0) - 0.05 * brushed(spot + 90.0);
    vec3 own = here.rgb / max(here.a, 0.05); // small bright and dark things, an eye above all, are painted with the finest brush
    laid = mix(laid, own, smoothstep(0.17, 0.3, abs(brightness(own) - b)) * body);
    vec3 under = mix(paper, laid * mix(vec3(1.0), paper * 1.08, 0.55), wash);
    float inked = clamp(max(max(line, rim), cuts * 0.86), 0.0, 1.0), solid4 = max(body, rim * step(0.02, solid));
    // where it ends: two thin coats, the second one smaller, a darker rim where the first one dried, and the pen goes a little further than the brush
    float deep = within(spot), coats = smoothstep(1.1, 1.3, deep) * 0.34 + smoothstep(1.4, 2.8, deep) * 0.66, dried = smoothstep(1.1, 1.3, deep) * (1.0 - smoothstep(1.3, 1.55, deep));
    under *= 1.0 - 0.2 * dried * whole;
    float thin = coats * (1.0 - far * whole) * (1.0 - 0.6 * whole * smoothstep(0.35, 0.95, tone)), drawn = inked * smoothstep(0.4, 1.5, deep) * (1.0 - far * whole); // in a painting the paper itself is the light
    float laid4 = max(thin, drawn) * solid4;
    made = vec4(mix(mix(under, ink, drawn / max(max(thin, drawn), 0.001)), paper, far * (1.0 - whole)) * laid4, laid4);
    if (shade > 0.5) made = vec4(ink, 1.0) * max(rim * step(0.02, solid), body * max(stroke(spot, 1.15, high, 0.85, 3.6), stroke(spot, -0.62, high * 0.6, 0.55, 3.6)));
}`;
