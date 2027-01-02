// How the shapes of the 3D map are painted: small shaders without lights (the light is baked into the colours), all
// of them fading into the same haze. Colours are used as they are, without conversion.
import { PER_STRIP, PER_WIDTH, STRIPS } from '../../three/borders.js';
import { REACHES_M } from '../../three/cover.js';
import { EDGINGS, ROWS } from '../../three/edge-strips.js';
import { CROWN_STEP } from '../../three/country.js';
import { COOLER } from '../../three/daylight.js';
import { UPRIGHT } from '../../three/eye.js';
import { STEEPEST } from '../../three/hillshade.js';
import { NET_M, NET_SIDE } from '../../three/relief.js';
import { SUMMER } from '../../three/seasons.js';
import { SEASON } from './season.js';
import { COMING_UP_M, EDGING_M, VIEW, WAY_M } from '../../three/scale.js';
import { LIGHT } from '../../three/light.js';
import { CUT_AWAY } from '../../../dragons/form/wing-shade.js';
import { HOLLOW } from '../../../data/hollowWorld.js';
import { shadowWay } from '../../three/shadows.js';
import { CURRENT, CURRENT_STEPS, NOWHERE, WAY_STEPS } from '../../three/squares.js';
import { TRIMS } from '../../three/facades.js';
import { GABLE, HEWN, SHELTERED, STONES } from '../../three/marks.js';
import { FACADES, REPEAT_M, SKIN_PX, SURFACE, WALL_LIGHT, WINDOW_M } from '../../three/surfaces.js';
import { BackSide, CustomBlending, DoubleSide, EqualStencilFunc, FrontSide, GreaterDepth, IncrementStencilOp, NotEqualStencilFunc, OneFactor, ReplaceStencilOp, ShaderMaterial, Vector2, Vector3, Vector4, ZeroFactor } from 'three';

/** A soft edge decides how much of the point is covered; the picture itself stays solid, or the page shines through. */
export const CUT = { alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor };
// No point of the ground is painted twice: what lies on top is drawn first, and the highest bit of the stencil remembers where something lies already.
const TAKEN = { stencilWrite: true, stencilRef: 0x80, stencilFuncMask: 0x80, stencilFunc: NotEqualStencilFunc };
const TAKES = { ...TAKEN, stencilWriteMask: 0x80, stencilZPass: ReplaceStencilOp };
/** What lies behind everything – hills far away, the sky – is drawn last, only where nothing else is: it is as far off as can be, BEHIND puts it there. */
export const LEFT_OVER = { ...TAKEN, stencilWriteMask: 0, depthWrite: false }, BEHIND = 'gl_Position.z = 0.999999 * gl_Position.w;';
/** Shared by all materials; the view sets them once per picture. */
export const shared = {
    time: { value: 0 },
    // the light of the day (three/daylight.js)
    haze: { value: new Vector3() },
    mist: { value: new Vector3() },
    light: { value: new Vector3() },
    faded: { value: 0 },
    blue: { value: new Vector3() },
    glow: { value: new Vector3() },
    /** From where the sun shines (three/light.js). Never written into a shader as numbers: the browser keeps only shaders whose words are the same the next time. */
    sunAt: { value: new Vector3(...LIGHT) },
    /** Where the shadow of a point one metre up lies (three/shadows.js). */
    falls: { value: new Vector2(...shadowWay()) },
    lamps: { value: 0 },
    /** How sharp the shadows are, clouds, fog, lying snow: each 0–1. */
    weather: { value: new Vector4(1, 0, 0, 0) },
    /** How much of spring, autumn and winter there is, and 1 when the trees are bare (three/seasons.js); all 0 in summer and in the hollow world. */
    season: { value: new Vector4(...SUMMER) },
    /** From here on, metres from the eye, houses and trees are lower and lower, and here the built land ends (BUILT in three/scale.js). */
    ends: { value: new Vector2(600, 700) },
    // the heights of the land (three/relief.js): a picture with a number per node, its lower left node, and how far it has risen
    net: { value: null },
    netAt: { value: new Vector2() },
    risen: { value: 0 },
    // the light on the hills, over the whole net (three/hillshade.js)
    lie: { value: null },
    /** The child and how far it reaches: x, y, metres. */
    reach: { value: new Vector3() },
    /** Small plants are whole up to the first distance from the child, and there are none from the second on. */
    comingUp: { value: new Vector2(...COMING_UP_M) },
    /** The child as the eye sees it: to the right, up, towards the eye, in metres. */
    child: { value: new Vector3(0, 0, -270) },
    /** How far the houses before a hidden child are open: 0 to 1. */
    opened: { value: 0 },
    /** The direction "to the right" on the ground, as the eye sees it: upright pictures turn to it. */
    right: { value: new Vector2(1, 0) },
    /** Where the light on the trees comes from, as the eye sees it: to the right, up, towards the eye (three/foliage.js). */
    sunny: { value: new Vector3(0, 0, 1) },
    /** What covers the land far away (country.js), and where: the middle of it, and 1 when it is known. */
    cover: { value: null },
    coverAt: { value: new Vector3() },
    /** The hollow world: its middle, how far its ground is known to each side of it, metres, and 1 while one is there (lands.js); and that ground from far away (realm-ground.js). */
    vault: { value: new Vector4() },
    realm: { value: null },
    /** 1: brush strokes stand out and walls show their age; 0 on a slow phone. */
    worked: { value: 1 },
    /** So far from the eye a tree has a body (map/quality.js). */
    bodies: { value: 0 },
    /** From this distance on it has no fine leaves (map/quality.js). */
    fine: { value: 0 }
};

// The way to the eye is measured for every point: across a large triangle it cannot be told from its corners.
export const FAR = 'varying vec3 vSeen;';
export const PLACE = 'vec4 seen = viewMatrix * vec4(place, 1.0); vSeen = seen.xyz; gl_Position = projectionMatrix * seen;';
// The height of the land at a place: the same sum as at() in three/relief.js. grown(): how far a new house or tree has come up.
export const LAND = `uniform highp sampler2D net; uniform vec2 netAt; uniform float risen;
    float land(vec2 at) {
        vec2 p = clamp(at / ${NET_M}.0 - netAt, 0.0, ${NET_SIDE - 1}.0 - 0.001);
        ivec2 i = ivec2(p); vec2 f = p - vec2(i); bool east = f.x >= f.y;
        float low = texelFetch(net, i, 0).r, high = texelFetch(net, i + 1, 0).r, side = texelFetch(net, i + (east ? ivec2(1, 0) : ivec2(0, 1)), 0).r;
        return risen * (east ? low + (side - low) * f.x + (high - side) * f.y : low + (high - side) * f.x + (side - low) * f.y);
    }
    uniform vec2 ends;
    // where the built land ends, houses and trees are lower and lower, until there are none
    float stands(vec2 at) { return 1.0 - smoothstep(ends.x, ends.y, distance(at, cameraPosition.xy)); }
    float grown() { return modelMatrix[2][2]; }`;
/** How far the strongest colours of the land are drawn towards grey: 0 as painted, 1 grey. */
const HELD_BACK = 0.30;
// clear(): what stands right before the eye is seen through (plants: open() in plant-materials.js, dragons: figures.js).
// calmer(): strong colours are held back, all of them a little more in the evening and at night, grey and brown tones stay as painted; the nearer to grey a colour is, the less happens to it. What is dark turns
// to a deep cool tone, never black, and what is light to a warm one, as with opaque paint; snow stays white.
// hazed(): a thing of the built land in the light of the day and in the air.
// veil(): what far things fade into, by the direction one looks in: the mist over the land, and from the horizon up the haze of the sky.
// airy(): one law for all that is seen, from the nearest house to the last mountain: how much air lies before a thing so many metres away; clouds make it thicker.
/** Air: so much of it lies before a thing with every doubling of the distance, from so many metres on; and its colour, between the haze and the blue of the sky. */
const AIR = { each: 0.108, from: 330, blue: 0.46 };
export const VEIL = `uniform vec3 haze, mist, blue; uniform vec4 weather, vault; vec3 veil(float rise) { return mix(mist, haze, smoothstep(-0.075, 0.0, rise)); }
    float airAt(float away) { return min(0.94, ${AIR.each} * log2(1.0 + away / ${AIR.from}.0) * (1.0 + 0.8 * smoothstep(0.5, 1.0, weather.y) + 0.6 * vault.w)); }
    vec3 airy(vec3 c, float away) { return mix(c, mix(mix(haze, blue, ${AIR.blue}), haze, smoothstep(0.0, 0.9, weather.z)), max(airAt(away), weather.z * smoothstep(90.0, 900.0, away))); }`;
export const HAZE = `${VEIL} ${SEASON} uniform vec3 light; uniform float faded; uniform vec2 ends; varying vec3 vSeen;
    vec3 veil() { return veil(dot(vSeen, viewMatrix[2].xyz) / length(vSeen)); }
    // 1 where the built land ends: what is small is gone there
    float far() { return smoothstep(0.66 * ends.x, ends.x, length(vSeen)); }
    float clear() { return smoothstep(35.0, 65.0, length(vSeen)); }
    vec3 calmer(vec3 c) {
        float strong = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
        float tone = dot(c, vec3(0.30, 0.59, 0.11));
        c = mix(c, vec3(tone), ${HELD_BACK.toFixed(2)} * smoothstep(0.04, 0.60, strong) + faded);
        return mix(mix(vec3(0.07, 0.12, 0.16), c, smoothstep(-0.12, 0.34, tone)), c * mix(vec3(1.04, 1.0, 0.90), vec3(1.0), weather.w), smoothstep(0.42, 0.85, tone));
    }
    vec3 hazed(vec3 c) { return airy(calmer(c) * light, length(vSeen)); }`;

const AFAR = HOLLOW.afar;
/**
 * How the land looks from afar at a place: fields, woods and houses, each with a tone of its own, no finer than a point of the screen. steps: the place again, for its derivatives.
 * by: how the hand painted it there (hand() in SKIN), so that no edge is straight and no wood a plain colour. small: the same with finer strokes. high: how high what stands there is, metres.
 * cover: where woods and houses are (three/cover.js), around the place in coverAt; beyond it woods stand somewhere.
 */
const COUNTRY = `uniform sampler2D cover, realm; uniform vec3 coverAt;
    float homes = 0.0; // so much of a town lies at the place country() was asked about last
    float tossed(vec2 n) { return fract(sin(dot(n, vec2(127.1, 311.7))) * 43758.5453); }
    // fine: how much of a field a point of the screen is, times: how much larger these fields are than the smallest ones
    vec3 fieldsAfar(vec2 at, vec2 fine, float times) {
        at.x += 0.5 * mod(floor(at.y), 2.0) + tossed(vec2(floor(at.y), 3.0));
        vec2 one = floor(at), part = fract(at), rim = min(part, 1.0 - part) / max(fine * 1.5, vec2(0.018, 0.032) / times); float own = tossed(one), edge = smoothstep(0.0, 1.0, min(rim.x, rim.y));
        vec3 c = own < 0.52 ? vec3(0.46, 0.58, 0.31) : own < 0.76 ? vec3(0.51, 0.61, 0.33) : own < 0.92 ? vec3(0.62, 0.61, 0.38) : vec3(0.52, 0.49, 0.35);
        // between some of them is a hedge, six metres wide however large they are
        return c * mix(tossed(one + 5.0) < 0.3 ? 0.80 : 0.96, 1.0, edge);
    }
    // A town from afar is roughly laid in: dabs of roofs, whole groups of them in one tone, and gardens between them, green as the land around.
    vec3 townAfar(vec3 by) {
        vec3 roofs = mix(mix(vec3(0.50, 0.40, 0.37), vec3(0.66, 0.45, 0.35), smoothstep(0.42, 0.50, by.r)), vec3(0.74, 0.63, 0.50), smoothstep(0.58, 0.66, by.r));
        return mix(vec3(0.42, 0.55, 0.32), roofs, smoothstep(0.34, 0.46, by.b)) * (0.90 + 0.28 * by.b);
    }
    // Inside the hollow world: valleys, each with a ground of its own, and around them walls of rock, worn by water from above; moss grows on them in groves, the less the higher.
    float pastAt(vec2 at) { vec2 on = clamp((at - vault.xy) / vault.z * vec2(0.5, -0.5) + 0.5, 0.004, 0.996); return textureLod(realm, vec2(on.x, 0.5 + 0.5 * on.y), 0.0).r * ${(255 * AFAR.step).toFixed(1)} + ${AFAR.least.toFixed(1)}; }
    vec3 hollowAfar(vec2 at, vec3 by, vec3 small) {
        float rim = pastAt(at), past = rim + 90.0 * (by.r - 0.5);
        vec2 up = vec2(pastAt(at + vec2(70.0, 0.0)) - rim, pastAt(at + vec2(0.0, 70.0)) - rim) / 70.0, foot = at - up * rim;
        float worn = sin(foot.x / 26.0 + foot.y / 31.0 + 2.6 * sin(foot.y / 113.0)) * (0.6 + 0.4 * sin(foot.x / 71.0)) * step(rim, 700.0), stroke = 0.55 * by.r + 0.45 * small.r + 0.045 * worn;
        float grove = sin(at.x / 330.0 + 1.7 * sin(at.y / 410.0)) * sin(at.y / 290.0 + 1.3 * sin(at.x / 370.0));
        vec3 stone = mix(mix(vec3(0.33, 0.37, 0.39), vec3(0.50, 0.51, 0.49), smoothstep(0.36, 0.50, stroke)), vec3(0.66, 0.65, 0.57), smoothstep(0.52, 0.66, stroke));
        vec3 moss = mix(vec3(0.25, 0.38, 0.27), vec3(0.45, 0.56, 0.31), smoothstep(0.38, 0.62, small.b));
        vec2 on = clamp((at - vault.xy + 60.0 * (by.rb - 0.5)) / vault.z * vec2(0.5, -0.5) + 0.5, 0.004, 0.996);
        vec3 lies = textureLod(realm, vec2(on.x, 0.5 * on.y), 0.0).rgb * (0.94 + 0.12 * smoothstep(0.42, 0.58, by.b));
        return mix(lies, mix(stone, moss, smoothstep(0.44, 0.62, 0.35 * by.b + 0.65 * small.b + 0.12 * grove + 0.26 * exp(-max(past, 0.0) / 380.0) - 0.07)), smoothstep(0.0, 110.0, past));
    }
    vec3 country(vec2 at, vec2 steps, vec3 by, vec3 small, float high) {
        float dab = by.r - 0.5;
        vec2 turned = mat2(0.94, 0.34, -0.34, 0.94) * at / vec2(330.0, 190.0), fine = fwidth(mat2(0.94, 0.34, -0.34, 0.94) * steps / vec2(330.0, 190.0));
        // the farther, the wider the fields: their edges stay as far apart on the screen
        float level = max(0.0, log2(max(fine.x, fine.y) * 14.0) * 0.5), low = floor(level), times = pow(4.0, low);
        turned += vec2(0.03, 0.05) * (by.rb - 0.5); // drawn by hand
        vec3 c = mix(fieldsAfar(turned / times + low * 7.0, fine / times, times), fieldsAfar(turned / times * 0.25 + low * 7.0 + 7.0, fine / times * 0.25, times * 4.0), smoothstep(0.35, 0.65, level - low));
        vec2 on = (at - coverAt.xy) / ${REACHES_M[0]}.0, close = (at - coverAt.xy) / ${REACHES_M[1]}.0; float known = coverAt.z > 0.0 ? 1.0 - smoothstep(0.86, 0.98, max(abs(on.x), abs(on.y))) : 0.0;
        float wild = smoothstep(0.30, 0.42, sin(at.x / 610.0 + 1.3 * sin(at.y / 870.0)) * sin(at.y / 540.0 + 0.9 * sin(at.x / 1130.0)) + 0.12 * sin(at.x / 97.0) * sin(at.y / 83.0));
        vec2 there = vec2(smoothstep(0.3, 0.7, wild + 0.7 * dab), 0.0);
        if (known > 0.0) there = mix(there, smoothstep(0.38, 0.62, mix(textureLod(cover, close * 0.5 + 0.5, 0.0).ba, textureLod(cover, on * 0.5 + 0.5, 0.0).rg, smoothstep(0.80, 0.93, max(abs(close.x), abs(close.y)))) + 0.8 * dab), known);
        if (vault.w > 0.5) { c = hollowAfar(at, by, small); if (known == 0.0) there.x = 0.0; }
        // what stands high up is a wood, down to its foot; it ends in dabs of the brush
        there.x = max(there.x, smoothstep(2.4, 3.6, high + 6.0 * dab) * (1.0 - there.y));
        homes = there.y;
        if (homes > 0.0) {
            // near by single houses stand there, and gardens lie between them; the farther, the more of them are only dabs
            vec3 garden = mix(vec3(0.47, 0.59, 0.32), vec3(0.41, 0.54, 0.31), smoothstep(0.52, 0.60, by.r));
            c = mix(c, mix(garden, townAfar(small), smoothstep(1500.0, 2500.0, distance(at, coverAt.xy))), 0.9 * homes);
        }
        c = inSeason(c * (1.0 + dab * vec3(0.56, 0.44, 0.24)));
        // crowns, some of them warmer; the wide dabs make groves of them, and between them the ground shows: the trees near by stand loosely, too
        float lit = clamp(by.b * 1.25 - 0.18 + 0.9 * dab, 0.0, 1.0);
        c = mix(c, woodIn(mix(vec3(0.23, 0.38, 0.27), vec3(0.42, 0.55, 0.30), lit), smoothstep(0.10, 0.75, 0.6 * lit + 0.4 * small.g), clamp(2.0 * small.r - 0.5, 0.0, 1.0)), there.x * (0.66 + 0.34 * smoothstep(0.42, 0.54, by.b)));
        // snow lies on the tops of a wood, and between them the twigs show
        return mix(c, vec3(0.93, 0.96, 1.0) * (0.80 + 0.2 * (1.0 - there.x)), 0.93 * weather.w * (1.0 - there.x * mix(0.62, 0.12, smoothstep(0.30, 0.62, lit))));
    }`;

// The painting of a surface as a factor: middle grey is 1. Seen once more much larger and turned, so a wide meadow does
// not look like wallpaper; slabs take the light and shade of the meadow for that, their own joints would lie across them.
export const SKIN = `precision highp sampler2DArray; uniform sampler2DArray skins; uniform float repeat[${REPEAT_M.length}], worked;
    float halves() { return log2(${SKIN_PX}.0 / float(textureSize(skins, 0).x)); } // 1 where the paintings are half as large (skins.js): so much less deep their small pictures lie
    // The strokes stand out a little: what is painted light is high, and its side towards the sun catches the light. sun: a step that way in metres, much: 0 to 1.
    // The hand that painted it: dabs of paint, hatching and crowns that keep their size on the screen, whatever is painted there and however far away it is (skins/swabs.js).
    // place: 1 is once across the painting; right, down: how it changes from point to point.
    // finer: 1 makes everything half as large. How deep in the small pictures it lies is worked out here: a read that is told right and down takes a phone's chip several times as long (textureGrad),
    // and what is a soft dab needs no more. On ground seen at a slant it lies between what right and what down ask for.
    vec3 hand(vec2 place, vec2 right, vec2 down, float finer) {
        float level = clamp(log2(max(length(right), length(down)) * ${(SKIN_PX / 1.3).toFixed(1)}) - finer, 0.0, 7.0), low = floor(level), size = exp2(-low);
        float deep = 0.5 * log2(max(length(right) * length(down), 1e-12)) + ${Math.log2(SKIN_PX).toFixed(1)} - halves() - low;
        vec3 one = textureLod(skins, vec3(place * size + low * 0.37, ${SURFACE.swabs}.0), deep).rgb;
        if (worked > 0.0) one = mix(one, textureLod(skins, vec3(place * size * 0.5 + low * 0.37 + 0.37, ${SURFACE.swabs}.0), deep - 1.0).rgb, smoothstep(0.2, 0.8, level - low));
        return one;
    }
    vec3 hand(vec2 place, vec2 right, vec2 down) { return hand(place, right, down, 0.0); }
    vec3 hand(vec2 at) { at /= 9.0; return hand(at, dFdx(at), dFdy(at)); }
    // near: how much of the surface's own painting is seen, that lies on top
    vec3 byHand(vec2 at, float near) {
        return 1.0 + (hand(at).r - 0.5) * mix(0.62, 0.34, near) * vec3(1.12, 1.0, 0.76);
    }
    // sun: a step towards the sun, metres; much: how far what is painted light stands out, 0 to 1
    vec3 skin(float surface, vec2 at, vec2 sun, float much) {
        float size = repeat[int(surface)]; vec2 fine = at / size;
        // a little blurred: a wide brush. From farther away only its mean colour is left of it
        vec2 right = dFdx(fine), down = dFdy(fine); float near = 1.0 - smoothstep(1.0, 3.2, log2(max(length(right), length(down)) * ${SKIN_PX}.0));
        vec3 painted = texture(skins, vec3(fine, surface), ${Math.log2(1.5).toFixed(3)}).rgb;
        float high = 1.0, tone = dot(painted, vec3(0.3333));
        if (much * worked * near > 0.0) high += 0.6 * near * much * clamp(1.5 * (painted.g - texture(skins, vec3(fine + sun / size, surface)).g), -0.30, 0.34);
        // opaque paint: patches in a few tones with soft edges, and a little of the fine strokes in them
        float patches = mix(1.0, 0.76 + 0.24 * smoothstep(0.33, 0.41, tone) + 0.10 * smoothstep(0.56, 0.66, tone), near);
        return max(vec3(0.0), patches * (1.0 + (painted - tone) * 1.6) * mix(2.0 * tone, 1.0 + (tone - 0.5) * 0.35, near)) * high * byHand(at, near);
    }
    vec3 skin(float surface, vec2 at) { return skin(surface, at, vec2(0.0), 0.0); }`;
export const skinned = (skins) => ({ ...shared, skins: { value: skins }, repeat: { value: REPEAT_M } });

// The light on the hills (three/hillshade.js): warm on the slopes that face the sun, cool and blue in the shade. lying(): -1 to 1 the sun on a place, and how steep it is.
const LYING = `uniform sampler2D lie; uniform vec2 netAt; uniform float risen;
    vec2 lying(vec2 at) { vec2 seen = texture2D(lie, (at / ${NET_M}.0 - netAt) / ${NET_SIDE}.0).rg; return vec2(seen.r * 2.0 - 1.0, seen.g * ${STEEPEST.toFixed(1)}) * risen; }
    vec3 sunlit(float sun) { return sun > 0.0 ? mix(vec3(1.0), mix(vec3(1.26, 1.18, 0.98), vec3(1.10, 1.07, 1.02), weather.w), sun) : mix(vec3(1.0), mix(vec3(0.52, 0.61, 0.80), vec3(0.66, 0.72, 0.86), weather.w), -sun); }`;

// Where a slope grows steep the grass gets thin and shows the earth, and the steepest places are bare rock; so is the scree of the mountains.
// earth: the colour of what lies under it. The rock is painted twice, near in small blocks and far away, and here and there, in large ones, its cracks are bent and in places they are gone: a high wall is no net and no pavement.
const SLOPES = `vec3 blocks(vec2 on, float large) {
        vec2 at = on + vec2(3.1 * sin(on.y / 7.3 + 1.7 * sin(on.x / 19.0)), 2.3 * sin(on.x / 9.1 + 1.3 * sin(on.y / 23.0)));
        return mix(skin(${SURFACE.rock}.0, at), skin(${SURFACE.rock}.0, at.yx * vec2(0.23, -0.23) + 5.3), large);
    }
    vec3 slopes(vec3 grown, vec2 at, float steep, vec3 down, vec3 earth) {
        if (steep < 0.30) return grown;
        vec3 soil = skin(${SURFACE.earth}.0, at);
        float torn = steep + 0.5 * (soil.g - 1.0), dry = smoothstep(0.46, 0.80, torn), bare = smoothstep(0.80, 1.06, torn);
        vec3 c = mix(grown, mix(grown * vec3(1.10, 0.98, 0.78), earth * soil, 0.60), dry);
        if (bare <= 0.0) return c;
        // its layers lie level: across the slope the painting goes by the height
        float wild = skin(${SURFACE.earth}.0, at * 0.17).g - 1.0, large = smoothstep(0.35, 0.65, smoothstep(60.0, 330.0, length(vSeen)) + 0.9 * wild + 0.25);
        vec3 stone = mix(blocks(vec2(at.x, down.z * 1.3), large), blocks(vec2(at.y, down.z * 1.3), large), smoothstep(-0.12, 0.12, abs(down.x) - abs(down.y)));
        stone = mix(soil, stone, 0.25 + 0.6 * smoothstep(-0.10, 0.12, wild));
        return mix(c, mix(vec3(0.72, 0.69, 0.62), earth, 0.35) * stone, bare);
    }`;

// Ploughed land is parted by its place alone, so nothing shows where two pieces of the map meet: into blocks with slightly bent edges, as around an old village, and each block into fields that lie one
// beside the other in a direction of its own. Every field has its own brown and its own furrows, and a green edge.
const FIELDS = `float dice(vec2 n) { return fract(sin(dot(n, vec2(127.1, 311.7))) * 43758.5453); }
    vec2 along(vec2 at, vec2 way) { return vec2(dot(at, way), dot(at, vec2(-way.y, way.x))); }
    vec3 fields(vec2 at, vec3 color) {
        vec2 wide = vec2(560.0, 390.0), p = along(at, vec2(0.94, 0.34));
        p += vec2(26.0 * sin(p.y * 0.011), 20.0 * sin(p.x * 0.008));
        float line = floor(p.y / wide.y);
        p.x += dice(vec2(line, 3.0)) * wide.x;
        vec2 block = vec2(floor(p.x / wide.x), line), inside = p - block * wide, edge = min(inside, wide - inside);
        float turn = 0.35 + (floor(dice(block + 11.0) * 5.0) - 2.0) * 0.38;
        vec2 turned = along(at, vec2(cos(turn), sin(turn))), size = mix(vec2(170.0, 46.0), vec2(118.0, 74.0), dice(block + 5.0));
        float row = floor(turned.y / size.y);
        turned.x += dice(vec2(row, block.x + 7.0)) * size.x;
        vec2 one = vec2(floor(turned.x / size.x), row), within = turned - one * size;
        float kind = dice(one + 3.0), rim = min(min(edge.x, edge.y), min(min(within.x, size.x - within.x), min(within.y, size.y - within.y)));
        vec3 tint = kind < 0.35 ? vec3(0.90, 0.86, 0.84) : kind < 0.6 ? vec3(1.10, 1.12, 0.92) : kind < 0.8 ? vec3(0.86, 1.06, 0.72) : vec3(1.0);
        vec3 soil = color * tint * skin(${SURFACE.field}.0, dice(one) < 0.5 ? turned : turned.yx);
        return mix(vec3(0.62, 0.72, 0.42) * skin(${SURFACE.grass}.0, at), soil, smoothstep(0.8, 2.0, rim));
    }`;

const RING = [1, 0.70, 0.28];
/** The painted strips where one ground meets another fade out between these distances, metres. Farther away, by more than one of them is long, they are not even begun: they are a third of all
 *  the triangles of the ground. */
const STRIPS_M = [330, 520], STRIP_LONG_M = 64;

// A place on the land. Where the haze has swallowed it the land falls away, or a hill out there would hide the ridges behind it as a blank shape.
// Two materials draw the bare land one over the other, so both have to come to the very same numbers.
const ON_LAND = `invariant gl_Position; ${FAR} ${LAND}
    vec3 onLand(vec2 at) { return vec3(at, land(at) - max(0.0, distance(at, cameraPosition.xy) - ends.x)); }`;
/** The bare land lies a little lower than what is poured on it. */
const SET_BACK = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 8 };

// Shadows of clouds drift over land and houses: soft patches some hundred metres wide.
/** Long bands of light lie over land and houses, and drift: a cool shade, the plain light, and warm stripes. Along: the way they run on the ground. Far off, where they would lie
 * one behind the other as stripes, the light is even. By moonlight they are faint. Under the vault they are wide pools: it falls in through its openings. Goes after HAZE. */
const BANDS = { along: [0.92, 0.39], long: 260, broad: 74, shade: [0.64, 0.76, 0.80], sunny: [1.15, 1.08, 0.80],
    snowy: { shade: [0.79, 0.86, 0.93], sunny: [1.07, 1.05, 0.98] } }; // over snow, or it lies there in yellow and green stripes
export const CLOUDS = `uniform float time, lamps; vec3 clouds(vec2 at, float snow) {
        vec2 way = vec2(${BANDS.along.join(', ')}), p = vec2(dot(at, way) / ${BANDS.long}.0, dot(at, vec2(-way.y, way.x)) / ${BANDS.broad}.0) * (1.0 - vault.w * vec2(0.60, 0.80)) - vec2(time * 0.018, time * 0.012);
        p.y += 0.55 * sin(p.x * 2.1 + 0.7) + 0.16 * sin(p.x * 7.3 + p.y);
        float n = 0.62 * sin(p.y * 1.9 + 0.8 * sin(p.x * 1.3)) + 0.38 * sin(p.y * 4.3 + p.x * 2.6 + 1.0) + (0.05 - 0.04 * vault.w) * sin(at.x * 0.37 + 2.1 * sin(at.y * 0.19 + at.x * 0.07)) * sin(at.y * 0.43 + 1.7 * sin(at.x * 0.13)), even = smoothstep(0.035, 0.13, fwidth(p.y));
        vec3 shade = mix(vec3(${BANDS.shade.join(', ')}), vec3(${BANDS.snowy.shade.join(', ')}), snow), warm = mix(vec3(${BANDS.sunny.join(', ')}), vec3(${BANDS.snowy.sunny.join(', ')}), snow);
        return mix(vec3(1.0), mix(mix(shade, vec3(1.0), smoothstep(-0.50, -0.18, n)), warm, smoothstep(0.34, 0.46, n)), (0.25 + 0.75 * weather.x) * (1.0 - 0.6 * smoothstep(0.7, 1.0, lamps)) * (1.0 - even));
    }
    vec3 clouds(vec2 at) { return clouds(at, weather.w); }`;
// Snow that lies. bed: the painting under it, 1 in the middle; what is dark there shows through. bare: how much of it is trodden or slides off.
const SNOW = `vec3 snowed(vec3 c, float bed, float bare) { return mix(c, vec3(0.95, 0.99, 1.04) * (0.84 + 0.16 * bed), weather.w * (1.0 - bare) * smoothstep(0.50, 0.85, bed)); }
    // how far a face looks up, for snow: 1 on a roof, 0 on what stands upright and on what is seen from below
    float upward() { vec3 face = cross(dFdx(vSeen), dFdy(vSeen)); return smoothstep(0.34, 0.52, -sign(dot(face, vSeen)) * dot(face, viewMatrix[2].xyz) / max(length(face), 0.000001)); }`;

/**
 * The ground, a square of it at a time (three/squares.js); look: red, green, blue, surface. Its triangles lie on each other and leave
 * no depth behind; the topmost come first. on: where on its way a corner lies, so paving follows the street and a stream flows;
 * of a river it tells the current.
 * bare: the land under it all, seen where nothing was poured. Its depth is there before everything else (landDepthMaterial).
 */
export function groundMaterial(skins, bare = false) {
    return new ShaderMaterial({
        uniforms: skinned(skins),
        vertexShader: `attribute vec4 look; ${bare ? '' : 'attribute vec2 on;'} varying vec3 vColor, vOn, vDown; varying vec2 vAt; varying float vSurface; ${ON_LAND}
            void main() {
                vAt = (modelMatrix * vec4(position.xy, 0.0, 1.0)).xy; vColor = look.rgb / 255.0; vSurface = look.a;
                vOn = ${bare ? 'vec3(vAt, 0.0)' : `on.x > ${NOWHERE - 1}.5 ? vec3(vAt, 0.0) : on.x > ${CURRENT - CURRENT_STEPS - 1}.0 ? vec3((on - ${CURRENT}.0) / ${CURRENT_STEPS}.0, 2.0) : vec3(on / ${WAY_STEPS}.0, 1.0)`};
                vec3 place = onLand(vAt); ${PLACE}
                vDown = vec3(land(vAt + vec2(20.0, 0.0)) - land(vAt - vec2(20.0, 0.0)), land(vAt + vec2(0.0, 20.0)) - land(vAt - vec2(0.0, 20.0)), place.z) * vec3(0.025, 0.025, 1.0);
                ${bare ? '' : `if (look.a > ${SURFACE.border}.0 - 0.5 && look.a < ${SURFACE.border}.0 + 0.5 && length(vSeen) > ${STRIPS_M[1] + STRIP_LONG_M}.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`}
            }`,
        fragmentShader: `uniform vec3 reach, sunAt; varying vec3 vColor, vOn, vDown; varying vec2 vAt; varying float vSurface; ${HAZE} ${SKIN} ${CLOUDS} ${SNOW} ${FIELDS} ${LYING} ${SLOPES} ${COUNTRY}
            void main() {
                float surface = floor(vSurface + 0.5);
                vec2 hill = lying(vAt);
                vec3 c; float there = 1.0;
                if (surface == ${SURFACE.border}.0) {
                    // a painted strip: what is half clear takes the colour of its own ground, the rest keeps its own; no deeper into the small pictures than a strip stays apart from its neighbours
                    vec2 at = vec2(vOn.x / ${PER_WIDTH * 8}.0, 1.0 - vOn.y / ${PER_STRIP * Object.keys(STRIPS).length}.0), fine = fwidth(at) * ${SKIN_PX}.0;
                    vec4 strip = textureLod(skins, vec3(at, surface), max(0.0, min(log2(max(fine.x, fine.y)), 2.6) - halves()));
                    there = clamp((strip.a - 0.45) / max(fwidth(strip.a), 0.05) + 0.5, 0.0, 1.0) * (1.0 - smoothstep(${STRIPS_M[0]}.0, ${STRIPS_M[1]}.0, length(vSeen)));
                    if (there < 0.05) discard;
                    c = mix(vColor * strip.rgb * 2.0, strip.rgb, smoothstep(0.84, 0.97, strip.a));
                } else if (surface == ${SURFACE.water}.0) {
                    // two layers of ripples: a stream carries them along, on a lake they drift past each other
                    vec2 one = vOn.xy + (vOn.z > 0.5 ? vec2(-1.7, 0.0) : vec2(0.35, 0.12)) * time, two = (vOn.xy + (vOn.z > 0.5 ? vec2(-1.1, 0.0) : vec2(-0.22, 0.30)) * time) * 0.63 + 11.0;
                    float share = 0.45;
                    // on a pond the ripples are short and cross each other
                    if (vOn.z < 0.5) { one = vec2(one.x * 2.1, one.y * 0.9); two = vec2(two.x * 1.5 + two.y * 0.8, two.y * 1.1 - two.x * 0.6); }
                    if (vOn.z > 1.5) {
                        // the current of a river turns with its bends: each layer runs with it for a while and begins anew while the other one is seen
                        float beat = time / 7.0 + dot(vAt, vec2(0.011, 0.017)), a = fract(beat), b = fract(beat + 0.5);
                        one = vAt - vOn.xy * a * 11.0; two = vAt + 7.3 - vOn.xy * b * 11.0; share = abs(1.0 - 2.0 * a);
                    }
                    vec3 near = skin(surface, one), wide = skin(surface, two);
                    float glint = smoothstep(1.16, 1.42, vOn.z > 1.5 ? mix(near.g, wide.g, share) * 1.12 : near.g * wide.g) * (1.0 - far());
                    c = vColor * mix(near, wide, share) + glint * vec3(0.20, 0.22, 0.20);
                } else if (surface == ${SURFACE.field}.0) c = fields(vAt, vColor);
                else if (surface == ${SURFACE.earth}.0 && vOn.z > 0.5) {
                    // a track: two worn lanes, and grass between them
                    float side = abs(vOn.y - ${(WAY_M.track / 2).toFixed(2)}), near = 1.0 - smoothstep(200.0, 380.0, length(vSeen)), wild = skin(${SURFACE.grass}.0, vAt).g;
                    c = vColor * skin(${SURFACE.gravel}.0, vOn.yx) * (1.0 - 0.24 * near * (1.0 - smoothstep(0.16, 0.36, abs(side - 0.78))));
                    c = mix(c, vec3(0.55, 0.70, 0.30) * wild, near * (1.0 - smoothstep(0.18, 0.42, side + 0.3 * (1.0 - wild))));
                }
                // the rows of stones lie across the street
                else c = vColor * skin(surface, vOn.z > 0.5 ? vOn.yx : vAt, normalize(sunAt.xy) * 0.113, surface == ${SURFACE.border}.0 ? 0.0 : 1.0 - smoothstep(110.0, 170.0, length(vSeen)));
                // far away the brush strokes grow calm, or a wide meadow looks woven
                c = mix(c, vColor, 0.6 * smoothstep(170.0, 480.0, length(vSeen)));
                if (surface == ${SURFACE.grass}.0 || surface == ${SURFACE.wood}.0 || (surface == ${SURFACE.gravel}.0 && vOn.z < 0.5)) c = slopes(c, vAt, hill.y, vDown, surface == ${SURFACE.gravel}.0 ? vColor : vec3(0.72, 0.60, 0.43));
                if (surface != ${SURFACE.water}.0) c = inSeason(c);
                if (weather.w > 0.01 && surface != ${SURFACE.water}.0) c = snowed(c, skin(${SURFACE.grass}.0, vAt * 0.7).g, surface == ${SURFACE.border}.0 ? 0.2 : surface == ${SURFACE.paving}.0 || surface == ${SURFACE.gravel}.0 || surface == ${SURFACE.earth}.0 ? 0.5 : 0.05);
                // where the built land ends it looks like the country behind it
                { float gone = far(); if (gone > 0.0) c = mix(c, country(vAt, vAt, hand(vAt), vec3(0.5), 0.0), gone); }
                // the foreground lies deeper and cooler, as in a painting
                c *= mix(vec3(0.70, 0.79, 0.80), vec3(1.0), smoothstep(15.0, 95.0, length(vSeen)));
                // the ice of the hollow world is white all year: it keeps that in warm light, as lying snow does (daylight.js)
                float snow = surface == ${SURFACE.plain}.0 ? max(weather.w, smoothstep(0.72, 0.84, vColor.b)) : weather.w;
                c.b *= 1.0 + (snow - weather.w) * ${COOLER} * max(0.0, light.r / light.b - 1.0);
                c = hazed(c * clouds(vAt, snow) * sunlit(surface == ${SURFACE.water}.0 ? 0.3 * hill.x : hill.x));
                // the ring: how far the child reaches
                float off = length(vAt - reach.xy) - reach.z, soft = fwidth(off);
                float ring = max(0.13 * step(off, 0.0), 0.85 * (1.0 - smoothstep(0.9, 0.9 + soft, abs(off))));
                gl_FragColor = vec4(mix(c, vec3(${RING.map((part) => part.toFixed(2)).join(', ')}), ring * (1.0 - far())), there);
            }`,
        ...(bare ? { ...LEFT_OVER, ...SET_BACK } : { ...CUT, ...TAKES }),
        depthWrite: false
    });
}

/** How far away the bare land is, and nothing else of it: it hides what lies behind a hill. */
export function landDepthMaterial() {
    return new ShaderMaterial({
        uniforms: shared,
        vertexShader: `varying vec2 vAt; ${ON_LAND} void main() { vAt = (modelMatrix * vec4(position.xy, 0.0, 1.0)).xy; vec3 place = onLand(vAt); ${PLACE} }`,
        fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }',
        colorWrite: false, ...SET_BACK
    });
}

/** So much is always left of what stands in the way of the eye. */
export const GHOST = 0.28;
// Houses between the eye and the child are a ghost around it, with a brushed rim: as wide as OPEN says, in metres and in shares of the way from the eye.
const OPEN = { metres: 8, share: 0.06, rim: 7 };
/** No opening is wider. */
export const OPENING_M = OPEN.metres + OPEN.share * VIEW.farthest * 1.5;
const OPENING = `uniform vec3 child; uniform float opened;
    float whole() {
        if (opened <= 0.0) return 1.0;
        float way = length(child), along = dot(vSeen, child) / way;
        vec2 beside = (vSeen.xy - child.xy * along / way) * way / max(along, 1.0);
        float wide = opened * (${OPEN.metres.toFixed(1)} + ${OPEN.share.toFixed(2)} * way), brush = texture(skins, vec3(beside / 26.0, ${SURFACE.earth}.0)).g - 0.5;
        return max(${GHOST.toFixed(2)}, max(smoothstep(wide - ${OPEN.rim}.0, wide, length(beside) + 9.0 * brush), smoothstep(way - 6.0, way - 1.0, along)));
    }`;

/** Walls reach this far into the ground. */
const CELLAR_M = 2;

/**
 * Houses: painted walls with windows, tiled roofs, plain lids. stand: where the house stands (three/houses.js); the land there is
 * its floor. On a slope its walls go on downhill until they reach the ground, with windows there, too.
 * Only the outside is drawn: an eye within a house sees through its walls.
 * opens: with the opening around the child. What may be left out costs a phone time everywhere, so few houses get this one (world.js).
 */
export function houseMaterial(skins, opens = false) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), trims: { value: TRIMS.map((color) => new Vector3(...color)) } },
        vertexShader: `attribute vec3 color; attribute float surface; attribute vec4 mark; attribute vec2 stand; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; varying vec4 vMark; ${FAR} ${LAND}
            void main() {
                float base = land(stand), foot = position.z < 0.01 ? min(land(position.xy) - base, 0.0) - ${CELLAR_M}.0 : 0.0;
                vColor = color; vUv = uv + vec2(0.0, foot); vAt = position.xy; vSurface = surface; vMark = mark;
                vec3 place = vec3(position.xy, base + foot + position.z * grown() * stands(stand)); ${PLACE}
                if (stands(stand) < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            }`,
        fragmentShader: `uniform vec3 trims[${TRIMS.length}]; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; varying vec4 vMark; ${HAZE} ${SKIN} ${CLOUDS} ${SNOW} ${opens ? OPENING : ''}
            const float WINDOW = ${WINDOW_M}.0;
            // the thin line of a drawing along an edge that is so far away, metres, in a deep tone of the colour beside it
            vec3 drawnLine(vec3 c, float off) { float px = off / max(fwidth(off), 0.0001); return mix(c, c * vec3(0.36, 0.38, 0.46), 0.8 * (1.0 - smoothstep(0.9, 1.9, px)) * (1.0 - smoothstep(180.0, 420.0, length(vSeen)))); }
            // how far leaves, blossoms, shutters and doors hang before the wall they are painted on, and bricks before their mortar (side: 1; on a timbered house -1, there the dark things stand out by themselves)
            float jut(vec3 paint, float side) {
                float most = max(paint.r, max(paint.g, paint.b)), hue = most - min(paint.r, min(paint.g, paint.b)), green = paint.g - max(paint.r, paint.b);
                return max(0.42 * max(smoothstep(0.02, 0.045, green), smoothstep(0.24, 0.28, hue)), 0.13 * smoothstep(0.13, 0.18, hue) * step(0.0, side));
            }
            // in winter twigs of fir stick in the boxes under the windows, where red and yellow flowers were; while snow lies, some of it lies on them
            vec3 boxed(vec3 paint) {
                vec3 seen = paint * ${WALL_LIGHT.toFixed(2)};
                float red = smoothstep(0.34, 0.46, seen.r - seen.g), yellow = smoothstep(0.54, 0.64, seen.r - seen.b) * (1.0 - red);
                return mix(paint, mix(vec3(0.26, 0.36, 0.25), vec3(0.92, 0.95, 1.00), yellow * step(0.01, weather.w)) / ${WALL_LIGHT.toFixed(2)}, season.z * max(red, yellow));
            }
            // rows of hewn stones, wide and narrow ones: each of them sandy, ochre or a blue grey, with its joints and its lit upper edge
            vec3 hewn(vec2 at, vec2 size, float near) {
                vec2 one = at / size; float row = floor(one.y);
                one.x += 0.5 * mod(row, 2.0) + 0.28 * sin(one.x * 1.7 + row * 2.4);
                vec2 part = fract(one), soft = max(vec2(0.04), fwidth(at) / size);
                float own = fract(sin(dot(floor(one), vec2(78.2, 37.7))) * 437.5), joint = max(1.0 - smoothstep(0.03, 0.05 + soft.x, min(part.x, 1.0 - part.x)), 1.0 - smoothstep(0.06, 0.11 + soft.y, part.y)) * near;
                vec3 tone = own < 0.45 ? vec3(1.06, 1.00, 0.88) : own < 0.72 ? vec3(1.04, 0.95, 0.80) : vec3(0.90, 0.95, 1.02);
                return 1.1 * mix(vec3(1.02, 0.98, 0.90), tone, 0.35 + 0.65 * near) * (0.95 + 0.10 * fract(own * 7.0)) * (1.0 - 0.17 * joint + 0.10 * near * smoothstep(0.75, 0.9, part.y));
            }
            void main() {
                float there = ${opens ? 'whole()' : '1.0'};
                float surface = floor(vSurface + 0.5);
                bool church = surface == ${SURFACE.church}.0;
                // what is small on a house is seen from near by only
                float near = 1.0 - smoothstep(150.0, 300.0, length(vSeen));
                if (surface != ${SURFACE.wall}.0 && !church && (surface < ${FACADES[0]}.0 || surface > ${FACADES[1]}.0)) {
                    vec3 paint = skin(surface, vUv, vec2(-0.03, 0.06), near), c = vColor * paint;
                    // a roof is darker towards the eaves, and its ridge catches the light
                    if (surface == ${SURFACE.tiles}.0 || surface == ${SURFACE.shingles}.0) { float up = vMark.w / 255.0; c *= 0.86 + 0.2 * smoothstep(0.0, 0.5, up) + 0.3 * near * smoothstep(0.94, 0.99, up); c = drawnLine(snowed(c, paint.g, 0.1), min(up, 1.0 - up)); }
                    else if (surface == ${SURFACE.paving}.0 || surface == ${SURFACE.lid}.0 || surface == ${SURFACE.terrace}.0) c = snowed(c, paint.g, surface == ${SURFACE.lid}.0 ? 0.05 : 0.3);
                    else if (surface == ${SURFACE.plain}.0) c = snowed(c, paint.g, distance(vMark, vec4(${SHELTERED.join('.0, ')}.0)) < 0.5 ? 1.0 : 1.0 - 0.9 * upward()); // stalls, benches, boxes
                    gl_FragColor = vec4(hazed(c * clouds(vAt)), there); return;
                }
                // the painting has four floors; above them the upper three come again, for there is only one ground floor
                // a church has its foot below the ground again and again
                vec2 at = vUv; float wide = floor(vMark.z + 0.5); bool gable = wide > ${GABLE - 1}.0;
                if (gable && vMark.y > ${HEWN}.0 - 0.5) { gl_FragColor = vec4(hazed(vColor * hewn(vUv, vec2(0.8, 0.42), near) * clouds(vAt)), there); return; }
                if (church) at.y = max(at.y, 0.15);
                else if (gable) {
                    // one window in the middle where there is room, beside it the strip between two windows to and fro
                    float off = abs(vUv.x); bool open = vMark.y > 0.5 && off < WINDOW * 0.5 && vUv.y < WINDOW;
                    at = vec2(open ? WINDOW * 0.5 + vUv.x : abs(mod(off - WINDOW * 0.5 + 0.42, 0.84) - 0.42), WINDOW + mod(vUv.y, WINDOW * 3.0));
                } else if (at.y >= ${WINDOW_M * 4}.0) at.y = WINDOW + mod(at.y - WINDOW, WINDOW * 3.0);
                vec2 grain = vUv / ${WINDOW_M * 4}.0;
                vec4 painted = textureGrad(skins, vec3(at / ${WINDOW_M * 4}.0, surface), dFdx(grain), dFdy(grain));
                painted.rgb = boxed(painted.rgb);
                // in the evening somebody is at home behind every other window
                float home = church ? 1.0 : fract(sin(dot(floor(vUv / ${WINDOW_M}.0), vec2(12.99, 78.23))) * 4375.5);
                float lamp = painted.a * lamps * step(0.45, home) * (1.0 - far());
                // pure green is the colour of the shutters and doors of this house
                float key = church ? 0.0 : max(0.0, painted.g - max(painted.r, painted.b)), light = dot(vColor, vec3(0.333));
                vec3 c = vColor * vec3(painted.r, painted.g - key, painted.b) * ${WALL_LIGHT.toFixed(2)} + trims[int(vMark.x + 0.5)] * key * 1.35 * (0.3 + 0.75 * light);
                // what is painted light stands out, only of timbered houses it is the dark beams, and in front of every wall its plants, shutters and doors (jut()): their side towards the sun catches the light, joints and corners lie deeper and are dark. Glass is flat.
                if (near * worked > 0.0) {
                    vec2 px = dFdx(grain), py = dFdy(grain), toSun = vec2(-0.045, 0.07) / ${WINDOW_M * 4}.0;
                    const vec3 grey = vec3(0.45, 0.45, 0.10);
                    vec3 beside = textureGrad(skins, vec3(at / ${WINDOW_M * 4}.0 + toSun, surface), px, py).rgb;
                    float side = surface == ${SURFACE.timber}.0 ? -1.0 : 1.0, here = side * dot(painted.rgb, grey), out_ = jut(painted.rgb, side), about = side * dot(textureLod(skins, vec3(at / ${WINDOW_M * 4}.0, surface), 4.0 - halves()).rgb, grey);
                    float catches = clamp(1.7 * (here + out_ - side * dot(beside, grey) - jut(beside, side)), -0.26, 0.30), deep = max(clamp(2.2 * (here - about), -1.0, 1.0), min(0.0, 3.0 * out_ - 1.0));
                    c *= 1.0 + near * (1.0 - painted.a) * catches;
                    c *= mix(vec3(1.0), deep < 0.0 ? vec3(0.84, 0.82, 0.88) : vec3(1.07, 1.05, 1.00), near * (1.0 - painted.a) * abs(deep));
                }
                if (!gable) {
                    float high = mod(floor(vMark.w + 0.5), ${STONES}.0) * WINDOW, down = high - vUv.y, corner = min(vMark.y, wide - vMark.y) * WINDOW;
                    if (near > 0.0 && wide > 0.5 && !church) {
                        if (vMark.w > ${STONES - 1}.5) {
                            // large stones at the corners, a long one and a short one in turn
                            float row = floor(vUv.y / 0.6), part = fract(vUv.y / 0.6), broad = 0.30 + 0.20 * mod(row, 2.0), soft = max(0.02, fwidth(corner));
                            float stone = (1.0 - smoothstep(broad - soft, broad + soft, corner)) * near;
                            vec3 grey = vec3(0.90, 0.85, 0.75) * (0.92 + 0.16 * fract(sin(row * 12.9) * 437.5)) * light * 1.12;
                            c = mix(c, grey * (1.0 + 0.14 * smoothstep(0.80, 0.90, part) - 0.32 * (1.0 - smoothstep(0.04, 0.12, part))), stone * 0.92);
                        } else c *= 1.0 + 0.16 * near * (1.0 - smoothstep(0.05, 0.16, corner));
                    }
                    // the house stands on a plinth of stones, a step before its door; on a slope more rows of them are seen
                    float plinth = 0.0;
                    if (!church && vUv.y < 0.6) {
                        plinth = 1.0 - smoothstep(0.44, 0.44 + max(0.0132, fwidth(vUv.y)), vUv.y);
                        c = mix(c, vec3(0.80, 0.76, 0.68) * (0.62 + 0.45 * light) * hewn(vUv, vec2(0.95, 0.44), near), plinth);
                    }
                    // age: rain has drawn streaks down from the eaves and up from the foot, and the corners are worn light
                    if (near * worked > 0.0 && !church) {
                        float streak = texture(skins, vec3(vUv.x * 0.083, vUv.y * 0.012 + 0.37 * floor(vMark.x + 0.5), ${SURFACE.earth}.0)).g, wet = exp(-0.45 * max(0.0, down)) + 0.8 * exp(-0.9 * max(0.0, vUv.y));
                        c *= 1.0 - near * wet * 0.42 * smoothstep(0.46, 0.60, streak) * (1.0 - plinth);
                        c = mix(c, c * 1.22 + 0.03, near * (1.0 - smoothstep(0.04, 0.10 + 0.5 * max(0.0, streak - 0.45), corner)) * step(0.5, wide) * 0.7);
                    }
                    // the shade of the eaves, and what splashes up from the ground
                    c *= 1.0 - 0.36 * exp(-1.9 * max(0.0, down));
                    c = mix(c, c * vec3(0.72, 0.74, 0.60), 0.55 * exp(-2.2 * max(0.0, vUv.y)) * near * (1.0 - 0.6 * plinth));
                }
                if (!gable && wide > 0.5) c = drawnLine(c, min(min(vMark.y, wide - vMark.y) * WINDOW, mod(floor(vMark.w + 0.5), ${STONES}.0) * WINDOW - vUv.y));
                gl_FragColor = vec4(mix(hazed(c * clouds(vAt)), vec3(1.0, 0.84, 0.50), lamp), there);
            }`,
        side: FrontSide, ...(opens ? CUT : {})
    });
}

// Shadows darken every point of the screen once: the lower bits of the stencil remember where one was.
export const ONCE = { stencilWrite: true, stencilFunc: EqualStencilFunc, stencilRef: 0, stencilFuncMask: 0x7f, stencilWriteMask: 0x7f, stencilZPass: IncrementStencilOp };

/**
 * The names of the streets, one per entry of the attribute spot (x, y, column and row on the picture); lie: the direction of its
 * street there, how much the street bends (turn per metre) and its size. cells: [columns, rows] of the picture, metres: how long and
 * high a cell is. A name lies flat on its street, follows its bend and is turned so that it reads from left to right. It is dark paint on the pale stones, worn by many feet.
 */
export function signMaterial(picture, skins, cells, metres) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), picture: { value: picture }, cells: { value: new Vector2(...cells) }, metres: { value: new Vector2(...metres) } },
        vertexShader: `attribute vec4 spot; attribute vec3 lie; uniform vec2 cells, metres, right; varying vec2 vUv, vAt; ${FAR} ${LAND}
            void main() {
                vec2 way = vec2(cos(lie.x), sin(lie.x)); float reads = dot(way, right) < 0.0 ? -1.0 : 1.0; way *= reads;
                float s = position.x * metres.x * lie.z, bend = lie.y * reads;
                vec2 up = vec2(-way.y, way.x), at = spot.xy + way * s + up * bend * s * s * 0.5 + normalize(up - way * bend * s) * (position.y - 0.5) * metres.y * lie.z;
                vUv = vec2((spot.z + 0.5 + position.x) / cells.x, 1.0 - (spot.w + 1.0 - position.y) / cells.y);
                vAt = at;
                vec3 place = vec3(at, land(at)); ${PLACE}
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.997, 1.0);
            }`,
        fragmentShader: `uniform sampler2D picture; varying vec2 vUv, vAt; ${HAZE} ${SKIN} ${CLOUDS}
            void main() {
                vec4 c = texture2D(picture, vUv);
                if (c.a < 0.02) discard;
                // the joints of the stones and the strokes of the brush show in the paint; from afar it is whole, or nobody could read it
                float near = 1.0 - smoothstep(140.0, 320.0, length(vSeen)), stones = dot(texture(skins, vec3(vAt / repeat[${SURFACE.paving}], ${SURFACE.paving}.0)).rgb, vec3(0.333)), brush = hand(vAt * 1.7).g;
                float worn = near * (0.75 * smoothstep(0.42, 0.24, stones) + 0.40 * smoothstep(0.52, 0.78, brush)), paint = c.r * (0.90 - 0.8 * worn), rim = (c.a - c.r) * 0.85;
                vec3 umber = vec3(0.30, 0.19, 0.13) * (0.80 + 0.5 * stones), lime = vec3(0.97, 0.91, 0.76);
                float a = paint + rim * (1.0 - paint);
                gl_FragColor = vec4(hazed(mix(lime, umber, paint / max(a, 0.01)) * clouds(vAt)), a * (1.0 - far()));
            }`,
        side: DoubleSide, transparent: true, depthWrite: false
    });
}

/** The soft round under a dragon (blobs.js). blob: x, y, how wide, how dark; deck: how high over the land it lies. */
export function blobMaterial() {
    return new ShaderMaterial({
        uniforms: shared,
        vertexShader: `attribute vec4 blob; attribute float deck; uniform vec2 right, falls; varying vec3 vBlob; ${FAR} ${LAND}
            void main() {
                vBlob = vec3(position.xy * 2.0, blob.w);
                vec2 at = blob.xy + falls * 0.12 * blob.z + (right * position.x + vec2(-right.y, right.x) * position.y * 0.42) * blob.z; vec3 place = vec3(at, land(at) + deck); ${PLACE}
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.995, 1.0);
            }`,
        fragmentShader: `varying vec3 vBlob; ${HAZE}
            void main() { float a = 0.42 * vBlob.z * (1.0 - smoothstep(0.25, 1.0, length(vBlob.xy))) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.10, 0.14, 0.18, a); }`,
        transparent: true, depthWrite: false
    });
}

/** What a dragon with a body (bodies.js) throws on the ground: the body itself, pressed onto the land along the light. foot: how high its feet are, deck: how high over the land they stand. cuts: { map, growths } of its form, wings, leaves and feathers are cut out of their sheets. */
export function bodyShadowMaterial(cuts) {
    return new ShaderMaterial({
        uniforms: { ...shared, ...cuts, foot: { value: 0 }, deck: { value: 0 }, there: { value: 0 } },
        vertexShader: `#include <common>
            #include <skinning_pars_vertex>
            attribute float rough; attribute vec4 tone; varying vec2 vUv, vCut;
            uniform float foot, deck; uniform vec2 falls; ${FAR} ${LAND}
            void main() {
                vUv = uv; vCut = vec2(rough, tone.a);
                vec3 transformed = position;
                #include <skinbase_vertex>
                #include <skinning_vertex>
                vec3 body = (modelMatrix * vec4(transformed, 1.0)).xyz;
                vec2 at = body.xy + falls * max(0.0, body.z - foot);
                vec3 place = vec3(at, land(at) + deck); ${PLACE} gl_Position = projectionMatrix * vec4(seen.xyz * 0.996, 1.0);
            }`,
        fragmentShader: `uniform float lamps, there; uniform sampler2D map, growths; varying vec2 vUv, vCut; ${HAZE} ${CUT_AWAY}
            void main() { if (cutAway(vUv, vCut.x, vCut.y)) discard; float a = 0.40 * there * (0.35 + 0.65 * weather.x) * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a); }`,
        transparent: true, depthWrite: false, side: DoubleSide, ...ONCE
    });
}

/** What hangs over the edges of the houses and grows at their feet (three/edging.js): middle grey in the picture is the colour of the vertex. It goes where it is too small to be seen. */
export function edgingMaterial(skins) {
    return new ShaderMaterial({
        uniforms: skinned(skins),
        vertexShader: `attribute vec3 color; attribute vec2 stand; varying vec3 vColor; varying vec2 vUv, vAt; ${FAR} ${LAND}
            void main() { vColor = color; vUv = uv; vAt = position.xy; vec3 place = vec3(position.xy, land(stand) + position.z * grown() * stands(stand)); ${PLACE} }`,
        fragmentShader: `varying vec3 vColor; varying vec2 vUv, vAt; ${HAZE} ${SKIN} ${CLOUDS} ${SNOW} ${OPENING}
            void main() {
                vec2 fine = fwidth(vUv) * ${SKIN_PX}.0;
                vec4 strip = textureLod(skins, vec3(vUv, ${SURFACE.edging}.0), max(0.0, min(log2(max(fine.x, fine.y)), 3.0) - halves()));
                float there = clamp((strip.a - 0.5) / max(fwidth(strip.a), 0.05) + 0.5, 0.0, 1.0) * (1.0 - smoothstep(${EDGING_M[0]}.0, ${EDGING_M[1]}.0, length(vSeen))) * smoothstep(16.0, 34.0, length(vSeen)) * whole();
                float up = upward();
                if (there < 0.05) discard;
                // the grass at the foot of the walls dries like all high grass; snow lies on what faces up, not on pipes and boards
                vec3 c = vColor * strip.rgb * 2.0;
                if (floor((1.0 - vUv.y) * ${ROWS}.0) == ${EDGINGS.grass.row}.0) c = dried(c);
                gl_FragColor = vec4(hazed(snowed(c, strip.g * 2.0, 1.0 - 0.85 * up) * clouds(vAt)), there);
            }`,
        side: DoubleSide, ...CUT, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4
    });
}

/** What houses throw on the ground (three/shadows.js). */
export function houseShadowMaterial() {
    return new ShaderMaterial({
        uniforms: shared,
        vertexShader: `attribute float dark; varying float vDark; ${FAR} ${LAND}
            void main() { vDark = dark * min(1.0, grown()); vec3 place = vec3(position.xy, land(position.xy)); ${PLACE} gl_Position = projectionMatrix * vec4(seen.xyz * 0.997, 1.0); }`,
        fragmentShader: `uniform float lamps; varying float vDark; ${HAZE}
            void main() { float a = 0.46 * smoothstep(0.0, 1.0, vDark) * weather.x * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a); }`,
        transparent: true, depthWrite: false, side: DoubleSide, ...ONCE
    });
}

const GLOWS = 4;
/** One upright figure (a dragon). own: how colourful and how bright that is shown, 1: as it is. picture: a film strip of `frames` pictures side by side. landmark: it is a piece of the land, in its light and its haze, and when it gets dark up to GLOWS spots of it shine (glows: x, y from below, radius; shares of the picture). */
export function figureMaterial(picture, landmark = false) {
    return new ShaderMaterial({
        defines: landmark ? { GLOWS } : {},
        uniforms: { ...shared, ...(landmark && { glows: { value: Array.from({ length: GLOWS }, () => new Vector3()) } }), picture: { value: picture }, film: { value: new Vector2(0, 1) }, foot: { value: 0 }, bounce: { value: new Vector2(1, 0) }, side: { value: 1 }, seen: { value: 1 }, own: { value: new Vector2(1, 1) }, lies: { value: new Vector3() } },
        vertexShader: `uniform vec2 right, film, bounce; uniform vec3 lies; uniform float foot, side; varying vec2 vUv; ${FAR} ${UPRIGHT}
            void main() {
                // bounce: how high it is stretched, and how far it hops off the ground (share of its height); side: 1 looks to the right, -1 to the left
                // lies: x, y where its head points when it is laid flat on the ground, z so high above it; 0: it stands
                float wide = position.x * side / sqrt(bounce.x);
                vec3 off = lies.z > 0.0 ? vec3((vec2(lies.y, -lies.x) * wide + lies.xy * (position.y - 0.5)) * 1.3, lies.z + bounce.y) : vec3(right * wide, 0.0) + uprightAt(modelMatrix[3].xyz) * ((position.y - foot) * bounce.x + bounce.y);
                vec3 place = (modelMatrix * vec4(off, 1.0)).xyz;
                vUv = vec2((film.x + 0.5 + position.x) / film.y, position.y);
                ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D picture; uniform float seen; uniform vec2 own; varying vec2 vUv; ${HAZE}
            #ifdef GLOWS
                uniform vec3 glows[GLOWS]; uniform float lamps;
            #endif
            void main() {
                vec4 c = texture2D(picture, vUv);
                float a = c.a * seen;
                if (a < 0.02) discard;
                vec3 lit = c.rgb / max(c.a, 0.01);
                #ifdef GLOWS
                    float glow = 0.0;
                    for (int i = 0; i < GLOWS; i++) { float near = 1.0 - min(1.0, distance(vUv, glows[i].xy) / max(glows[i].z, 0.001)); glow += near * near; }
                    gl_FragColor = vec4(airy(mix(lit * light, vec3(1.0, 0.78, 0.42) * (0.55 + 0.6 * lit), min(glow, 1.0) * lamps), length(vSeen)), a);
                #else
                    lit = mix(vec3(dot(lit, vec3(0.3, 0.59, 0.11))), lit, own.x) * own.y;
                    // a dragon stays clear to see, also at night
                    gl_FragColor = vec4(airy(lit * mix(vec3(1.0), light, 0.4), 0.6 * length(vSeen) * (1.0 - weather.z)), a);
                #endif
            }`,
        side: DoubleSide, transparent: true, depthWrite: false
    });
}

/** Where a tree or a house covers a figure: there it shines through, so much of it. All the rest it shares with the material of that figure. */
export function throughMaterial(figure, seen) {
    const material = figureMaterial(null);
    material.uniforms = { ...figure.uniforms, seen: { value: seen } };
    material.depthFunc = GreaterDepth;
    return material;
}

/** Something flat that lies on the ground (or so high over it as its mesh is), under all that stands there: the place of the child. */
export function flatMaterial(color, alpha) {
    return new ShaderMaterial({
        uniforms: { ...shared, color: { value: new Vector4(...color, alpha) } },
        vertexShader: `${FAR} ${LAND} void main() { vec2 at = (modelMatrix * vec4(position, 1.0)).xy; vec3 place = vec3(at, land(at) + modelMatrix[3].z); ${PLACE} gl_Position = projectionMatrix * vec4(seen.xyz * 0.995, 1.0); }`,
        fragmentShader: `uniform vec4 color; ${HAZE} void main() { gl_FragColor = vec4(airy(color.rgb, length(vSeen)), color.a); }`,
        side: DoubleSide, transparent: true, depthWrite: false
    });
}

/** The light on the hills near by (LYING) goes over into that of the country on so many metres: it is known for 2.9 km to each side. */
const OWN_LIGHT_M = 900;
/**
 * The country between the built land and the mountains (country.js), drawn where nothing else is. on: the light on the slope, and how high the wood or the houses are that
 * stand there; they rise slowly where it begins to hide what stands behind it, or it would hide the middle of a tree whose foot is seen. It is never too far to be drawn.
 */
export function countryMaterial(skins) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), up: { value: 0 }, middle: { value: new Vector2() } },
        vertexShader: `attribute vec2 on; uniform float up; uniform vec2 ends; varying vec2 vAt, vOn; varying float vRise; ${FAR}
            void main() {
                vec3 place = (modelMatrix * vec4(position.xy, position.z * up, 1.0)).xyz; vAt = place.xy; vOn = on * vec2(1.0, ${(255 * CROWN_STEP).toFixed(2)});
                place.z += vOn.y * up * smoothstep(1.05, 1.5, distance(place.xy, cameraPosition.xy) / ends.y); vRise = place.z; ${PLACE}
                // where the built land is, that one is seen
                if (distance(place.xy, cameraPosition.xy) < 1.05 * ends.y) ${BEHIND}
            }`,
        fragmentShader: `uniform vec2 middle; varying vec2 vAt, vOn; varying float vRise; ${HAZE} ${SKIN} ${CLOUDS} ${LYING} ${COUNTRY}
            void main() {
                // the strokes lie as they are seen from an eye over the child, or on a slope they would be drawn out into waves: 2^10 times around it, so the painting closes
                vec2 way = vAt - middle; float turn = atan(way.x, way.y), other = atan(-way.x, -way.y);
                vec2 place = vec2(turn, (vRise - 110.0) / length(way)) * 162.9747, right = dFdx(place), down = dFdy(place);
                if (abs(turn) > 1.6) { right.x = dFdx(other) * 162.9747; down.x = dFdy(other) * 162.9747; }
                vec3 by = hand(place, right, down);
                // light and shade meet in the strokes of the brush
                float lit = vOn.x + 0.34 * (by.r - 0.5); lit = mix(vOn.x, 0.18 + 0.44 * smoothstep(0.36, 0.44, lit) + 0.38 * smoothstep(0.58, 0.68, lit), 0.55);
                // where it begins it has the light of the built land, or the end of that one is a line across the fields
                vec3 shine = vec3(0.62 + 0.52 * lit); float own = smoothstep(0.0, ${OWN_LIGHT_M}.0, distance(vAt, cameraPosition.xy) - 1.1 * ends.y);
                if (own < 1.0) shine = mix(sunlit(clamp(lying(vAt).x + 0.2 * (by.r - 0.5), -1.0, 1.0)), shine, own);
                // the foot of a wood lies in the shade, its crowns in the light; a town, as high as such a foot, has none of it
                float crown = 0.90 + 0.20 * smoothstep(3.0, 14.0, vOn.y) - 0.12 * smoothstep(0.5, 3.0, vOn.y) * (1.0 - smoothstep(3.0, 9.0, vOn.y));
                vec3 land = country(vAt, vAt, by, hand(place, right, down, 1.0), vOn.y);
                gl_FragColor = vec4(hazed(land * mix(1.0, crown, smoothstep(1.2, 3.2, vOn.y) * (1.0 - homes)) * shine * clouds(vAt)), 1.0);
            }`,
        ...LEFT_OVER
    });
}

/** So many openings the vault of the hollow world has all around. */
const OPENINGS = 5;

/** The sky: from the haze at the rim of the world up into the blue, with a few soft clouds; heaped: 1 when the painted ones are there (clouds.js). */
export function skyMaterial(skins) {
    return new ShaderMaterial({
        uniforms: { ...shared, skins: { value: skins }, heaped: { value: 0 } },
        vertexShader: 'varying vec3 vTo; void main() { vTo = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); ' + BEHIND + ' }',
        fragmentShader: `precision highp sampler2DArray; uniform sampler2DArray skins; uniform vec3 haze, blue, light, glow, sunAt; uniform vec4 weather; uniform vec4 vault; uniform float time, lamps, heaped; varying vec3 vTo;
            void main() {
                vec3 to = normalize(vTo); float up = max(to.z, 0.0);
                // a glow lies low over the land, most of it on the side of the sun; above it the air grows deep
                float sunny = 0.5 + 0.5 * dot(normalize(to.xy + 0.0001), normalize(sunAt.xy)), low = 1.0 - smoothstep(0.0, 0.16 + 0.20 * sunny * sunny, up);
                vec3 c = mix(mix(haze, blue, smoothstep(0.0, 0.52, up)), glow, low * (0.35 + 0.65 * sunny * sunny * sunny) * weather.x);
                vec2 at = to.xy / (up + 0.18);
                float cloud = texture(skins, vec3(at * 0.34 + time * 0.0006, ${SURFACE.sky}.0)).r;
                c = mix(c, light, min(1.0, cloud * (mix(0.7, 0.16, heaped) + 1.2 * weather.y)) * (1.0 - weather.z) * smoothstep(0.02, 0.2, up) * mix(0.85, 0.25, lamps));
                // over the hollow world: a vault of rock in the haze, laid in with the brush, with openings all around where light falls in
                if (vault.w > 0.5) {
                    vec2 on = to.xy / (up + 0.34); vec3 wide = texture(skins, vec3(on * 0.31 + 0.2, ${SURFACE.swabs}.0)).rgb, fine = texture(skins, vec3(on * 1.07, ${SURFACE.swabs}.0)).rgb;
                    float around = atan(to.x, to.y) * ${(OPENINGS / (2 * Math.PI)).toFixed(4)} + 0.5, one = floor(around), own = fract(sin(one * 41.3 + 2.0) * 43.75);
                    vec2 off = vec2((fract(around) - 0.35 - 0.3 * own) * ${((2 * Math.PI) / OPENINGS).toFixed(4)}, (up - 0.21 - 0.09 * own) * 1.8); float far = length(off) + 0.16 * (wide.r - 0.5) + 0.07 * (fine.r - 0.5);
                    vec3 stone = blue * mix(0.88, 1.15, smoothstep(0.36, 0.64, 0.75 * wide.r + 0.25 * fine.r)); stone = mix(stone, stone * vec3(0.84, 1.05, 0.80), 0.5 * smoothstep(0.44, 0.60, wide.b));
                    stone += glow * (0.46 * exp(-far * far * 9.0) + 0.12 * smoothstep(0.52, 0.62, fine.r) * exp(-far * far * 5.0));
                    c = mix(c, stone, 0.88 * smoothstep(0.03, 0.50, up));
                    c = mix(c, mix(light, glow, smoothstep(0.0, 0.16, far)) * mix(1.03, 0.85, lamps), 1.0 - smoothstep(0.07, 0.21, far));
                }
                // stars come out with the lamps, many fine ones and a few larger, as over the hill of the start screen, none behind closed clouds; none is finer than a point of the screen
                vec2 field = vec2(atan(to.y, to.x), asin(up)) * 44.0, one = floor(field);
                vec3 own = fract(sin(vec3(dot(one, vec2(41.3, 289.1)), dot(one, vec2(12.9, 78.2)), dot(one, vec2(269.5, 183.3)))) * 4375.5);
                float large = own.z * own.z * own.z, size = max(mix(0.02, 0.075, large), 0.8 * fwidth(field.y));
                float star = step(0.84, own.x) * mix(0.45, 1.0, large) * (1.0 - smoothstep(0.5 * size, 1.5 * size, length((fract(field) - 0.2 - 0.6 * own.yz) * vec2(sqrt(1.0 - up * up), 1.0))));
                c += vec3(1.0, 0.95, 0.8) * star * max(smoothstep(0.7, 1.0, lamps), 0.45 * vault.w) * smoothstep(0.05, 0.25, up) * (1.0 - smoothstep(0.4, 0.9, max(weather.y, weather.z)));
                gl_FragColor = vec4(c, 1.0);
            }`,
        side: BackSide, ...LEFT_OVER
    });
}
