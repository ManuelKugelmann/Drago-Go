// How the shapes of the 3D map are painted: small shaders without lights (the light is baked into the colours), all
// of them fading into the same haze. Colours are used as they are, without conversion.
import { PER_STRIP, PER_WIDTH, STRIPS } from '../../three/borders.js';
import { STEEPEST } from '../../three/hillshade.js';
import { EYE_M, RIM_M } from '../../three/horizon.js';
import { NET_M, NET_SIDE } from '../../three/relief.js';
import { COMING_UP_M, EDGING_M, VIEW, WAY_M } from '../../three/scale.js';
import { LIGHT } from '../../three/light.js';
import { shadowWay } from '../../three/shadows.js';
import { CURRENT, CURRENT_STEPS, NOWHERE, WAY_STEPS } from '../../three/squares.js';
import { TRIMS } from '../../three/facades.js';
import { GABLE, HEWN, STONES } from '../../three/marks.js';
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
    blue: { value: new Vector3() },
    lamps: { value: 0 },
    /** How sharp the shadows are, clouds, fog, lying snow: each 0–1. */
    weather: { value: new Vector4(1, 0, 0, 0) },
    hazeAt: { value: new Vector2(380, 900) },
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
    /** Where "up" goes for an upright picture (three/eye.js): seen from above it grows and leans back, so it does not look squashed. */
    upright: { value: new Vector3(0, 0, 1) },
    /** 1: brush strokes stand out and walls show their age; 0 on a slow phone. */
    worked: { value: 1 },
    /** So far from the eye a tree has a body (map/quality.js). */
    bodies: { value: 0 }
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
    float grown() { return modelMatrix[2][2]; }`;
/** How far the strongest colours of the land are drawn towards grey: 0 as painted, 1 grey. */
const HELD_BACK = 0.36;
// clear(): what stands right before the eye is seen through (plants: open() in plant-materials.js, dragons: figures.js).
// calmer(): strong colours are held back, grey and brown tones stay as painted; the nearer to grey a colour is, the less happens to it.
// hazed(): the farther, the more of the blue air lies before a thing – its dark and its warm tones go first –, and in the end all is haze.
// veil(): what far things fade into, by the direction one looks in: the mist over the land, and from the horizon up the haze of the sky.
export const VEIL = 'uniform vec3 haze, mist; uniform vec4 weather; vec3 veil(float rise) { return mix(mist, haze, smoothstep(-0.075, 0.0, rise)); }';
export const HAZE = `${VEIL} uniform vec3 blue, light; uniform vec2 hazeAt; varying vec3 vSeen;
    vec3 veil() { return veil(dot(vSeen, viewMatrix[2].xyz) / length(vSeen)); }
    float far() { return smoothstep(hazeAt.x, hazeAt.y, length(vSeen)); }
    float clear() { return smoothstep(35.0, 65.0, length(vSeen)); }
    vec3 calmer(vec3 c) {
        float strong = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
        return mix(c, vec3(dot(c, vec3(0.30, 0.59, 0.11))), ${HELD_BACK.toFixed(2)} * smoothstep(0.12, 0.62, strong));
    }
    vec3 hazed(vec3 c) {
        vec3 left = exp(-max(length(vSeen) - 260.0, 0.0) / hazeAt.y * vec3(1.05, 0.72, 0.42));
        // fog lies between the houses already, but not over the dragons (figureMaterial)
        return mix(mix(mix(haze, blue, 0.55), calmer(c) * light, left), veil(), max(far(), weather.z * 0.72 * smoothstep(140.0, 560.0, length(vSeen))));
    }`;

// The painting of a surface as a factor: middle grey is 1. Seen once more much larger and turned, so a wide meadow does
// not look like wallpaper; slabs take the light and shade of the meadow for that, their own joints would lie across them.
const SKIN = `precision highp sampler2DArray; uniform sampler2DArray skins; uniform float repeat[${REPEAT_M.length}], worked;
    // The strokes stand out a little: what is painted light is high, and its side towards the sun catches the light. sun: a step that way in metres, much: 0 to 1.
    vec3 skin(float surface, vec2 at, vec2 sun, float much) {
        vec2 fine = at / repeat[int(surface)];
        vec3 painted = texture(skins, vec3(fine, surface)).rgb;
        float high = 1.0;
        if (much * worked > 0.0) high += much * clamp(1.5 * (painted.g - texture(skins, vec3(fine + sun / repeat[int(surface)], surface)).g), -0.30, 0.34);
        vec3 wide = texture(skins, vec3(vec2(fine.x * 0.8 - fine.y * 0.6, fine.x * 0.6 + fine.y * 0.8) * 0.19, surface == ${SURFACE.terrace}.0 ? ${SURFACE.grass}.0 : surface)).rgb;
        // the strokes a little stronger than they are painted
        return max(vec3(0.0), 1.0 + (painted * 2.0 - 1.0) * 1.35) * (0.62 + 0.76 * dot(wide, vec3(0.3333))) * high;
    }
    vec3 skin(float surface, vec2 at) { return skin(surface, at, vec2(0.0), 0.0); }`;
const skinned = (skins) => ({ ...shared, skins: { value: skins }, repeat: { value: REPEAT_M } });

// The light on the hills (three/hillshade.js): warm on the slopes that face the sun, cool and blue in the shade. lying(): -1 to 1 the sun on a place, and how steep it is.
const LYING = `uniform sampler2D lie; uniform vec2 netAt; uniform float risen;
    vec2 lying(vec2 at) { vec2 seen = texture2D(lie, (at / ${NET_M}.0 - netAt) / ${NET_SIDE}.0).rg; return vec2(seen.r * 2.0 - 1.0, seen.g * ${STEEPEST.toFixed(1)}) * risen; }
    vec3 sunlit(float sun) { return sun > 0.0 ? mix(vec3(1.0), vec3(1.26, 1.18, 0.98), sun) : mix(vec3(1.0), vec3(0.52, 0.61, 0.80), -sun); }`;

// Where a slope grows steep the grass gets thin and shows the earth, and the steepest places are bare rock; so is the scree of the mountains.
const SLOPES = `vec3 slopes(vec3 grown, vec2 at, float steep, vec3 down) {
        if (steep < 0.30) return grown;
        vec3 soil = skin(${SURFACE.earth}.0, at);
        float torn = steep + 0.5 * (soil.g - 1.0), dry = smoothstep(0.46, 0.80, torn), bare = smoothstep(0.80, 1.06, torn);
        vec3 c = mix(grown, mix(grown * vec3(1.10, 0.98, 0.78), vec3(0.72, 0.60, 0.43) * soil, 0.60), dry);
        if (bare <= 0.0) return c;
        // its layers lie level: across the slope the painting goes by the height
        vec3 stone = mix(skin(${SURFACE.rock}.0, vec2(at.x, down.z * 1.3)), skin(${SURFACE.rock}.0, vec2(at.y, down.z * 1.3)), smoothstep(-0.12, 0.12, abs(down.x) - abs(down.y)));
        return mix(c, vec3(0.72, 0.69, 0.62) * stone, bare);
    }`;

// Ploughed land is parted into fields that lie one beside the other, along its longest edge: each has its own brown and its own furrows, and a green edge.
const FIELDS = `float dice(vec2 n) { return fract(sin(dot(n, vec2(127.1, 311.7))) * 43758.5453); }
    vec3 fields(vec2 at, vec2 edge, vec3 color) {
        vec2 turned = vec2(dot(at, edge), dot(at, vec2(-edge.y, edge.x))), size = vec2(130.0, 62.0);
        float row = floor(turned.y / size.y);
        turned.x += dice(vec2(row, 7.0)) * size.x;
        vec2 one = vec2(floor(turned.x / size.x), row), within = turned - one * size;
        float kind = dice(one + 3.0), rim = min(min(within.x, size.x - within.x), min(within.y, size.y - within.y));
        vec3 tint = kind < 0.35 ? vec3(0.90, 0.86, 0.84) : kind < 0.6 ? vec3(1.10, 1.12, 0.92) : kind < 0.8 ? vec3(0.86, 1.06, 0.72) : vec3(1.0);
        vec3 soil = color * tint * skin(${SURFACE.field}.0, dice(one) < 0.5 ? turned : turned.yx);
        return mix(vec3(0.62, 0.72, 0.42) * skin(${SURFACE.grass}.0, at), soil, smoothstep(0.8, 2.0, rim));
    }`;

const RING = [1, 0.70, 0.28];

// A place on the land. Where the haze has swallowed it the land falls away, or a hill out there would hide the ridges behind it as a blank shape.
// Two materials draw the bare land one over the other, so both have to come to the very same numbers.
const ON_LAND = `invariant gl_Position; uniform vec2 hazeAt; ${FAR} ${LAND}
    vec3 onLand(vec2 at) { return vec3(at, land(at) - max(0.0, distance(at, cameraPosition.xy) - hazeAt.y)); }`;
/** The bare land lies a little lower than what is poured on it. */
const SET_BACK = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 8 };

// Shadows of clouds drift over land and houses: soft patches some hundred metres wide.
const CLOUDS = 'uniform float time; float clouds(vec2 at) { vec2 p = at / 95.0 - vec2(time * 0.05, time * 0.02); float n = sin(p.x + 1.3 * sin(p.y * 0.7)) * sin(p.y * 1.1 + 0.9 * sin(p.x * 0.6)); return 1.0 - 0.13 * weather.x * smoothstep(0.15, 0.85, n); }';
// Snow that lies. bed: the painting under it, 1 in the middle; what is dark there shows through. bare: how much of it is trodden or slides off.
const SNOW = `vec3 snowed(vec3 c, float bed, float bare) { return mix(c, vec3(0.95, 0.99, 1.04) * (0.84 + 0.16 * bed), weather.w * (1.0 - bare) * smoothstep(0.50, 0.85, bed)); }`;

/**
 * The ground, a square of it at a time (three/squares.js); look: red, green, blue, surface. Its triangles lie on each other and leave
 * no depth behind; the topmost come first. on: where on its way a corner lies, so paving follows the street and a stream flows;
 * of a river it tells the current, of a field the direction of its longest edge.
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
            }`,
        fragmentShader: `uniform vec3 reach; varying vec3 vColor, vOn, vDown; varying vec2 vAt; varying float vSurface; ${HAZE} ${SKIN} ${CLOUDS} ${SNOW} ${FIELDS} ${LYING} ${SLOPES}
            void main() {
                float surface = floor(vSurface + 0.5);
                vec2 hill = lying(vAt);
                vec3 c; float there = 1.0;
                if (surface == ${SURFACE.border}.0) {
                    // a painted strip: what is half clear takes the colour of its own ground, the rest keeps its own; no deeper into the small pictures than a strip stays apart from its neighbours
                    vec2 at = vec2(vOn.x / ${PER_WIDTH * 8}.0, 1.0 - vOn.y / ${PER_STRIP * Object.keys(STRIPS).length}.0), fine = fwidth(at) * ${SKIN_PX}.0;
                    vec4 strip = textureLod(skins, vec3(at, surface), clamp(log2(max(fine.x, fine.y)), 0.0, 2.6));
                    there = clamp((strip.a - 0.45) / max(fwidth(strip.a), 0.05) + 0.5, 0.0, 1.0) * (1.0 - smoothstep(330.0, 520.0, length(vSeen)));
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
                } else if (surface == ${SURFACE.field}.0) c = fields(vAt, vOn.z > 1.5 ? normalize(vOn.xy) : vec2(0.94, 0.34), vColor);
                else if (surface == ${SURFACE.earth}.0 && vOn.z > 0.5) {
                    // a track: two worn lanes, and grass between them
                    float side = abs(vOn.y - ${(WAY_M.track / 2).toFixed(2)}), near = 1.0 - smoothstep(200.0, 380.0, length(vSeen)), wild = skin(${SURFACE.grass}.0, vAt).g;
                    c = vColor * skin(${SURFACE.gravel}.0, vOn.yx) * (1.0 - 0.24 * near * (1.0 - smoothstep(0.16, 0.36, abs(side - 0.78))));
                    c = mix(c, vec3(0.55, 0.70, 0.30) * wild, near * (1.0 - smoothstep(0.18, 0.42, side + 0.3 * (1.0 - wild))));
                }
                // the rows of stones lie across the street
                else c = vColor * skin(surface, vOn.z > 0.5 ? vOn.yx : vAt, vec2(${LIGHT.slice(0, 2).map((part) => ((part / Math.hypot(LIGHT[0], LIGHT[1])) * 0.113).toFixed(3)).join(', ')}), surface == ${SURFACE.border}.0 ? 0.0 : 1.0 - smoothstep(110.0, 170.0, length(vSeen)));
                // far away the brush strokes grow calm, or a wide meadow looks woven
                c = mix(c, vColor, 0.6 * smoothstep(170.0, 480.0, length(vSeen)));
                if (surface == ${SURFACE.grass}.0 || surface == ${SURFACE.wood}.0 || (surface == ${SURFACE.gravel}.0 && vOn.z < 0.5)) c = slopes(c, vAt, hill.y, vDown);
                if (weather.w > 0.01 && surface != ${SURFACE.water}.0) c = snowed(c, skin(${SURFACE.grass}.0, vAt * 0.7).g, surface == ${SURFACE.border}.0 ? 0.2 : surface == ${SURFACE.paving}.0 || surface == ${SURFACE.gravel}.0 || surface == ${SURFACE.earth}.0 ? 0.5 : 0.12);
                c = hazed(c * clouds(vAt) * sunlit(surface == ${SURFACE.water}.0 ? 0.3 * hill.x : hill.x));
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
                vec3 place = vec3(position.xy, base + foot + position.z * grown()); ${PLACE}
            }`,
        fragmentShader: `uniform float lamps; uniform vec3 trims[${TRIMS.length}]; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; varying vec4 vMark; ${HAZE} ${SKIN} ${CLOUDS} ${SNOW} ${opens ? OPENING : ''}
            const float WINDOW = ${WINDOW_M}.0;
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
                    if (surface == ${SURFACE.tiles}.0 || surface == ${SURFACE.shingles}.0) { float up = vMark.w / 255.0; c *= 0.86 + 0.2 * smoothstep(0.0, 0.5, up) + 0.3 * near * smoothstep(0.94, 0.99, up); c = snowed(c, paint.g, 0.1); }
                    else if (surface == ${SURFACE.paving}.0 || surface == ${SURFACE.lid}.0 || surface == ${SURFACE.terrace}.0) c = snowed(c, paint.g, 0.3);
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
                // in the evening somebody is at home behind every other window
                float home = church ? 1.0 : fract(sin(dot(floor(vUv / ${WINDOW_M}.0), vec2(12.99, 78.23))) * 4375.5);
                float lamp = painted.a * lamps * step(0.45, home) * (1.0 - far());
                // pure green is the colour of the shutters and doors of this house
                float key = church ? 0.0 : max(0.0, painted.g - max(painted.r, painted.b)), light = dot(vColor, vec3(0.333));
                vec3 c = vColor * vec3(painted.r, painted.g - key, painted.b) * ${WALL_LIGHT.toFixed(2)} + trims[int(vMark.x + 0.5)] * key * 1.35 * (0.3 + 0.75 * light);
                // what is painted light stands out, only of timbered houses it is the dark beams: their side towards the sun catches the light, joints and corners lie deeper and are dark. Glass is flat.
                if (near * worked > 0.0) {
                    vec2 px = dFdx(grain), py = dFdy(grain), toSun = vec2(-0.045, 0.07) / ${WINDOW_M * 4}.0;
                    const vec3 grey = vec3(0.45, 0.45, 0.10);
                    float side = surface == ${SURFACE.timber}.0 ? -1.0 : 1.0, here = dot(painted.rgb, grey);
                    float next = dot(textureGrad(skins, vec3(at / ${WINDOW_M * 4}.0 + toSun, surface), px, py).rgb, grey), about = dot(textureLod(skins, vec3(at / ${WINDOW_M * 4}.0, surface), 4.0).rgb, grey);
                    float catches = clamp(1.7 * side * (here - next), -0.26, 0.30), deep = clamp(2.2 * side * (here - about), -1.0, 1.0);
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
 * high a cell is. A name lies flat on its street, follows its bend and is turned so that it reads from left to right.
 */
export function signMaterial(picture, cells, metres) {
    return new ShaderMaterial({
        uniforms: { ...shared, picture: { value: picture }, cells: { value: new Vector2(...cells) }, metres: { value: new Vector2(...metres) } },
        vertexShader: `attribute vec4 spot; attribute vec3 lie; uniform vec2 cells, metres, right; varying vec2 vUv; ${FAR} ${LAND}
            void main() {
                vec2 way = vec2(cos(lie.x), sin(lie.x)); float reads = dot(way, right) < 0.0 ? -1.0 : 1.0; way *= reads;
                float s = position.x * metres.x * lie.z, bend = lie.y * reads;
                vec2 up = vec2(-way.y, way.x), at = spot.xy + way * s + up * bend * s * s * 0.5 + normalize(up - way * bend * s) * (position.y - 0.5) * metres.y * lie.z;
                vUv = vec2((spot.z + 0.5 + position.x) / cells.x, 1.0 - (spot.w + 1.0 - position.y) / cells.y);
                vec3 place = vec3(at, land(at)); ${PLACE}
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.997, 1.0);
            }`,
        fragmentShader: `uniform sampler2D picture; varying vec2 vUv; ${HAZE}
            void main() {
                vec4 c = texture2D(picture, vUv);
                float a = c.a * clear() * (1.0 - far());
                if (a < 0.02) discard;
                gl_FragColor = vec4(c.rgb / max(c.a, 0.01) * mix(vec3(1.0), light, 0.5), a);
            }`,
        side: DoubleSide, transparent: true, depthWrite: false
    });
}

/** The soft round under a dragon (blobs.js). blob: x, y, how wide, how dark; deck: how high over the land it lies. */
export function blobMaterial() {
    return new ShaderMaterial({
        uniforms: shared,
        vertexShader: `attribute vec4 blob; attribute float deck; uniform vec2 right; varying vec3 vBlob; ${FAR} ${LAND}
            void main() {
                vBlob = vec3(position.xy * 2.0, blob.w);
                vec2 at = blob.xy + vec2(${shadowWay().map((part) => (part * 0.12).toFixed(3)).join(', ')}) * blob.z + (right * position.x + vec2(-right.y, right.x) * position.y * 0.42) * blob.z; vec3 place = vec3(at, land(at) + deck); ${PLACE}
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.995, 1.0);
            }`,
        fragmentShader: `varying vec3 vBlob; ${HAZE}
            void main() { float a = 0.42 * vBlob.z * (1.0 - smoothstep(0.25, 1.0, length(vBlob.xy))) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.10, 0.14, 0.18, a); }`,
        transparent: true, depthWrite: false
    });
}

/** What hangs over the edges of the houses and grows at their feet (three/edging.js): middle grey in the picture is the colour of the vertex. It goes where it is too small to be seen. */
export function edgingMaterial(skins) {
    return new ShaderMaterial({
        uniforms: skinned(skins),
        vertexShader: `attribute vec3 color; attribute vec2 stand; varying vec3 vColor; varying vec2 vUv, vAt; ${FAR} ${LAND}
            void main() { vColor = color; vUv = uv; vAt = position.xy; vec3 place = vec3(position.xy, land(stand) + position.z * grown()); ${PLACE} }`,
        fragmentShader: `varying vec3 vColor; varying vec2 vUv, vAt; ${HAZE} ${SKIN} ${CLOUDS} ${SNOW} ${OPENING}
            void main() {
                vec2 fine = fwidth(vUv) * ${SKIN_PX}.0;
                vec4 strip = textureLod(skins, vec3(vUv, ${SURFACE.edging}.0), clamp(log2(max(fine.x, fine.y)), 0.0, 3.0));
                float there = clamp((strip.a - 0.5) / max(fwidth(strip.a), 0.05) + 0.5, 0.0, 1.0) * (1.0 - smoothstep(${EDGING_M[0]}.0, ${EDGING_M[1]}.0, length(vSeen))) * smoothstep(16.0, 34.0, length(vSeen)) * whole();
                if (there < 0.05) discard;
                gl_FragColor = vec4(hazed(snowed(vColor * strip.rgb * 2.0, strip.g * 2.0, 0.15) * clouds(vAt)), there);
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

/** One upright figure (a dragon). picture: a film strip of `frames` pictures side by side. */
export function figureMaterial(picture) {
    return new ShaderMaterial({
        uniforms: { ...shared, picture: { value: picture }, film: { value: new Vector2(0, 1) }, foot: { value: 0 }, bounce: { value: new Vector2(1, 0) }, side: { value: 1 }, glow: { value: 0 }, seen: { value: 1 }, lies: { value: new Vector3() } },
        vertexShader: `uniform vec2 right, film, bounce; uniform vec3 upright, lies; uniform float foot, side; varying vec2 vUv; ${FAR}
            void main() {
                // bounce: how high it is stretched, and how far it hops off the ground (share of its height); side: 1 looks to the right, -1 to the left
                // lies: x, y where its head points when it is laid flat on the ground, z so high above it; 0: it stands
                float wide = position.x * side / sqrt(bounce.x);
                vec3 off = lies.z > 0.0 ? vec3((vec2(lies.y, -lies.x) * wide + lies.xy * (position.y - 0.5)) * 1.3, lies.z + bounce.y) : vec3(right * wide, 0.0) + upright * ((position.y - foot) * bounce.x + bounce.y);
                vec3 place = (modelMatrix * vec4(off, 1.0)).xyz;
                vUv = vec2((film.x + 0.5 + position.x) / film.y, position.y);
                ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D picture; uniform float glow, seen; varying vec2 vUv; ${HAZE}
            void main() {
                vec4 c = texture2D(picture, vUv);
                float a = c.a * seen;
                if (a < 0.02) discard;
                vec3 lit = c.rgb / max(c.a, 0.01);
                // a dragon stays clear to see, also at night
                gl_FragColor = vec4(mix((lit + glow * vec3(0.10, 0.07, 0.0)) * mix(vec3(1.0), light, 0.4), veil(), far()), a);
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
        fragmentShader: `uniform vec4 color; ${HAZE} void main() { gl_FragColor = vec4(mix(color.rgb, veil(), far()), color.a); }`,
        side: DoubleSide, transparent: true, depthWrite: false
    });
}

/** The sky: from the haze at the rim of the world up into the blue, with a few soft clouds. */
const vec = (parts) => `vec3(${parts.map((part) => part.toFixed(3)).join(', ')})`;
const floats = (numbers) => `float[${numbers.length}](${numbers.map((number) => number.toFixed(3)).join(', ')})`;
/** The rows of hills in the distance (three/horizon.js), the nearest first: their colour, how much haze lies over all of it, and how much of the painting is seen. */
const HILLS = [
    { tone: [0.45, 0.62, 0.42], haze: 0.30, paint: 0.6 }, { tone: [0.41, 0.60, 0.50], haze: 0.36, paint: 0.5 }, { tone: [0.38, 0.57, 0.61], haze: 0.40, paint: 0.4 },
    { tone: [0.41, 0.58, 0.72], haze: 0.45, paint: 0.3 }, { tone: [0.46, 0.60, 0.80], haze: 0.48, paint: 0.2 }
];
/** Snow lies from here on, metres over the sea. */
const SNOW_M = 1700;

/**
 * Hills and mountains in the distance (ridges.js). side: 0 at the foot and 1 at the edge, the row, metres along it; ridge: how high the edge is
 * over the child's ground, how high the mountain is over the sea, and how high the built land ends there. sea: the child's ground over the sea. They are never too far to be drawn.
 */
export function ridgeMaterial(skins) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), up: { value: 0 }, sea: { value: 0 } },
        vertexShader: `attribute vec3 side, ridge; uniform float up, sea; varying float vRow, vDown, vRise, vRim, vLevel, vPlain; varying vec2 vAlong;
            void main() {
                float away = length(position.xy); vPlain = 1.0 - smoothstep(-0.03, 0.012, (ridge.x - ${EYE_M}.0) / away); float edge = ridge.x * up + position.z * (1.0 - up), high = mix(position.z, edge, side.x);
                vec3 place = (modelMatrix * vec4(position.xy, high, 1.0)).xyz;
                vRow = side.y; vDown = (edge - high) / away; vRise = (place.z - cameraPosition.z) / distance(place.xy, cameraPosition.xy);
                vRim = (modelMatrix[3][2] + ridge.z * up - cameraPosition.z) / distance(modelMatrix[3].xy + position.xy / away * ${RIM_M}.0, cameraPosition.xy);
                vLevel = mix(sea, ridge.y, clamp(high / max(edge, 1.0), 0.0, 1.0)); vAlong = vec2(side.z, high) / away;
                gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0); ${BEHIND}
            }`,
        fragmentShader: `varying float vRow, vDown, vRise, vRim, vLevel, vPlain; varying vec2 vAlong; uniform vec3 light; ${VEIL} ${SKIN}
            float dice(vec2 n) { return fract(sin(dot(n, vec2(127.1, 311.7))) * 43758.5453); }
            // woods, meadows and fields as one sees them from the side: long thin strips, thinner towards the edge
            vec3 country(vec2 at, vec3 tone, vec3 paint) {
                // 100 of them all around, so the first one follows the last
                vec2 strip = vec2(at.x * 100.0 / 6.283185, at.y * 105.0) + (paint.rg - 1.0) * vec2(0.5, 0.7);
                float line = floor(strip.y); strip.x += dice(vec2(line, 3.0)) * 19.0;
                float kind = dice(vec2(mod(floor(strip.x), 100.0), line)), rim = smoothstep(0.0, 0.25, fract(strip.y));
                vec3 c = kind < 0.42 ? tone * vec3(0.66, 0.80, 0.86) : kind < 0.72 ? tone * vec3(1.22, 1.20, 0.92) : kind < 0.86 ? tone * vec3(1.62, 1.30, 0.86) : tone;
                return mix(tone * 0.80, c, rim);
            }
            const vec3 tones[${HILLS.length}] = vec3[${HILLS.length}](${HILLS.map((row) => vec(row.tone)).join(', ')});
            const float veils[${HILLS.length}] = ${floats(HILLS.map((row) => row.haze))}, paints[${HILLS.length}] = ${floats(HILLS.map((row) => row.paint))};
            void main() {
                int row = int(vRow + 0.5);
                // to the north, where the circle closes, the painting meets its mirror image
                vec3 paint = skin(${SURFACE.wood}.0, vec2(3.141593 - abs(vAlong.x - 3.141593), vAlong.y) * vec2(260.0, 420.0));
                // a plain is calm: soft fields, and the woods and villages of far.js stand on it
                vec3 c = row < 3 ? country(vec2(vAlong.x, vAlong.y + vRow * 0.37), tones[row], paint) : tones[row];
                c = mix(c, tones[row] * 1.12, 0.62 * vPlain) * mix(vec3(1.0), paint, paints[row] * (1.0 - 0.75 * vPlain));
                // snow on the high ones; never as pale as the sky behind, or it would look like a hole
                float snow = smoothstep(${SNOW_M}.0, ${SNOW_M + 400}.0, vLevel + 420.0 * (paint.g - 1.0));
                c = mix(c, vec3(0.92, 0.96, 1.0), max(snow * 0.55, 0.6 * weather.w));
                // the haze lies in the valleys: between the rows, and where the built land ends (vRim)
                float valley = max(0.55 * smoothstep(0.0, 0.07, vDown), 1.0 - smoothstep(vRim + 0.004, vRim + 0.065, vRise));
                // flat land does not rise out of it: over the whole plain it lies thick, or a green band would hang in the air
                float thick = max(max(veils[row], (0.66 + 0.07 * vRow) * vPlain), smoothstep(0.0, 0.8, weather.z));
                gl_FragColor = vec4(mix(c * light, veil(vRise), thick + (1.0 - thick) * valley), 1.0);
            }`,
        ...LEFT_OVER
    });
}

export function skyMaterial(skins) {
    return new ShaderMaterial({
        uniforms: { ...shared, skins: { value: skins } },
        vertexShader: 'varying vec3 vTo; void main() { vTo = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); ' + BEHIND + ' }',
        fragmentShader: `precision highp sampler2DArray; uniform sampler2DArray skins; uniform vec3 haze, blue, light; uniform vec4 weather; uniform float time, lamps; varying vec3 vTo;
            void main() {
                vec3 to = normalize(vTo); float up = max(to.z, 0.0);
                vec3 c = mix(haze, blue, smoothstep(0.0, 0.45, up));
                vec2 at = to.xy / (up + 0.18);
                float cloud = texture(skins, vec3(at * 0.34 + time * 0.0006, ${SURFACE.sky}.0)).r;
                c = mix(c, light, min(1.0, cloud * (0.7 + 1.2 * weather.y)) * (1.0 - weather.z) * smoothstep(0.02, 0.2, up) * mix(0.85, 0.25, lamps));
                // stars come out with the lamps
                vec2 field = vec2(atan(to.y, to.x), asin(up)) * 19.0; vec2 one = floor(field);
                float star = fract(sin(dot(one, vec2(41.3, 289.1))) * 4375.5);
                c += vec3(1.0, 0.95, 0.8) * step(0.93, star) * (1.0 - smoothstep(0.05, 0.16, length(fract(field) - 0.5))) * smoothstep(0.7, 1.0, lamps) * smoothstep(0.05, 0.25, up) * weather.x;
                gl_FragColor = vec4(c, 1.0);
            }`,
        side: BackSide, ...LEFT_OVER
    });
}
