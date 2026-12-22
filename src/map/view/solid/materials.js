// How the shapes of the 3D map are painted: small shaders without lights (the light is baked into the colours), all
// of them fading into the same haze. Colours are used as they are, without conversion.
import { BODY_M, CLUMPS, CROWNS, FADE_M, TREES } from '../../three/crowns.js';
import { STEEPEST } from '../../three/hillshade.js';
import { EYE_M, RIM_M } from '../../three/horizon.js';
import { NET_M, NET_SIDE } from '../../three/relief.js';
import { COMING_UP_M } from '../../three/scale.js';
import { WAY } from '../../three/shadows.js';
import { CELLS } from '../../three/sheet-cells.js';
import { CURRENT, CURRENT_STEPS, NOWHERE, WAY_STEPS } from '../../three/squares.js';
import { TRIMS } from '../../three/facades.js';
import { GABLE, STONES } from '../../three/house.js';
import { FACADES, REPEAT_M, SURFACE, WALL_LIGHT, WINDOW_M } from '../../three/surfaces.js';
import { BackSide, CustomBlending, DoubleSide, EqualStencilFunc, IncrementStencilOp, OneFactor, ShaderMaterial, Vector2, Vector3, Vector4, ZeroFactor } from 'three';

/** Shared by all materials; the view sets them once per picture. */
export const shared = {
    time: { value: 0 },
    // the light of the day (three/daylight.js)
    haze: { value: new Vector3() },
    light: { value: new Vector3() },
    blue: { value: new Vector3() },
    lamps: { value: 0 },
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
    /** The direction "to the right" on the ground, as the eye sees it: upright pictures turn to it. */
    right: { value: new Vector2(1, 0) },
    /** Upright pictures grow by this when they are seen from above, so they do not look squashed. */
    lift: { value: 1 }
};

// The way to the eye is measured for every point: across a large triangle it cannot be told from its corners.
const FAR = 'varying vec3 vSeen;';
const PLACE = 'vec4 seen = viewMatrix * vec4(place, 1.0); vSeen = seen.xyz; gl_Position = projectionMatrix * seen;';
// The height of the land at a place: the same sum as at() in three/relief.js. grown(): how far a new house or tree has come up.
const LAND = `uniform highp sampler2D net; uniform vec2 netAt; uniform float risen;
    float land(vec2 at) {
        vec2 p = clamp(at / ${NET_M}.0 - netAt, 0.0, ${NET_SIDE - 1}.0 - 0.001);
        ivec2 i = ivec2(p); vec2 f = p - vec2(i); bool east = f.x >= f.y;
        float low = texelFetch(net, i, 0).r, high = texelFetch(net, i + 1, 0).r, side = texelFetch(net, i + (east ? ivec2(1, 0) : ivec2(0, 1)), 0).r;
        return risen * (east ? low + (side - low) * f.x + (high - side) * f.y : low + (high - side) * f.x + (side - low) * f.y);
    }
    float grown() { return modelMatrix[2][2]; }`;
// clear(): what stands right before the eye is seen through. open(): so are the trees between the eye and the child.
// hazed(): the farther, the more of the blue air lies before a thing – its dark and its warm tones go first –, and in the end all is haze.
const HAZE = `uniform vec3 haze, blue, light, child; uniform vec2 hazeAt; varying vec3 vSeen;
    float far() { return smoothstep(hazeAt.x, hazeAt.y, length(vSeen)); }
    float clear() { return smoothstep(35.0, 65.0, length(vSeen)); }
    float open() {
        float way = length(child), along = dot(vSeen, child) / way;
        return along > way - 4.0 ? 1.0 : 0.22 + 0.78 * smoothstep(7.0, 15.0, length(vSeen - child / way * along));
    }
    vec3 hazed(vec3 c) {
        vec3 left = exp(-max(length(vSeen) - 260.0, 0.0) / hazeAt.y * vec3(1.05, 0.72, 0.42));
        return mix(mix(mix(haze, blue, 0.55), c * light, left), haze, far());
    }`;

// The painting of a surface as a factor: middle grey is 1. Seen once more much larger and turned, so a wide meadow does
// not look like wallpaper.
const SKIN = `precision highp sampler2DArray; uniform sampler2DArray skins; uniform float repeat[${REPEAT_M.length}];
    vec3 skin(float surface, vec2 at) {
        vec2 fine = at / repeat[int(surface)];
        vec3 wide = texture(skins, vec3(vec2(fine.x * 0.8 - fine.y * 0.6, fine.x * 0.6 + fine.y * 0.8) * 0.19, surface)).rgb;
        // the strokes a little stronger than they are painted
        return max(vec3(0.0), 1.0 + (texture(skins, vec3(fine, surface)).rgb * 2.0 - 1.0) * 1.35) * (0.62 + 0.76 * dot(wide, vec3(0.3333)));
    }`;
const skinned = (skins) => ({ ...shared, skins: { value: skins }, repeat: { value: REPEAT_M } });

// The light on the hills (three/hillshade.js): warm on the slopes that face the sun, cool and blue in the shade. lying(): -1 to 1 the sun on a place, and how steep it is.
const LYING = `uniform sampler2D lie; uniform vec2 netAt; uniform float risen;
    vec2 lying(vec2 at) { vec2 seen = texture2D(lie, (at / ${NET_M}.0 - netAt) / ${NET_SIDE}.0).rg; return vec2(seen.r * 2.0 - 1.0, seen.g * ${STEEPEST.toFixed(1)}) * risen; }
    vec3 sunlit(float sun) { return sun > 0.0 ? mix(vec3(1.0), vec3(1.26, 1.18, 0.98), sun) : mix(vec3(1.0), vec3(0.52, 0.61, 0.80), -sun); }`;

// Where a slope grows steep the grass gets thin and shows the earth, and the steepest places are bare rock.
const SLOPES = `vec3 slopes(vec3 grown, vec2 at, float steep, vec3 down) {
        if (steep < 0.24) return grown;
        vec3 soil = skin(${SURFACE.earth}.0, at);
        float torn = steep + 0.5 * (soil.g - 1.0), dry = smoothstep(0.40, 0.70, torn), bare = smoothstep(0.78, 1.04, torn);
        vec3 c = mix(grown, mix(grown * vec3(1.10, 0.98, 0.78), vec3(0.66, 0.55, 0.40) * soil, 0.75), dry);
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

// Shadows of clouds drift over land and houses: soft patches some hundred metres wide.
const CLOUDS = 'uniform float time; float clouds(vec2 at) { vec2 p = at / 95.0 - vec2(time * 0.05, time * 0.02); float n = sin(p.x + 1.3 * sin(p.y * 0.7)) * sin(p.y * 1.1 + 0.9 * sin(p.x * 0.6)); return 1.0 - 0.13 * smoothstep(0.15, 0.85, n); }';

/**
 * The ground, a square of it at a time (three/squares.js); look: red, green, blue, surface. What was poured later lies on top,
 * so it leaves no depth behind. on: where on its way a corner lies, so paving follows the street and a stream flows;
 * of a river it tells the current, of a field the direction of its longest edge.
 * bare: the land under it all does leave depth, set back a little; it hides what lies behind a hill.
 */
export function groundMaterial(skins, bare = false) {
    return new ShaderMaterial({
        uniforms: skinned(skins),
        vertexShader: `attribute vec4 look; ${bare ? '' : 'attribute vec2 on;'} varying vec3 vColor, vOn, vDown; varying vec2 vAt; varying float vSurface; ${FAR} ${LAND}
            void main() {
                vAt = (modelMatrix * vec4(position.xy, 0.0, 1.0)).xy; vColor = look.rgb / 255.0; vSurface = look.a;
                vOn = ${bare ? 'vec3(vAt, 0.0)' : `on.x > ${NOWHERE - 1}.5 ? vec3(vAt, 0.0) : on.x > ${CURRENT - CURRENT_STEPS - 1}.0 ? vec3((on - ${CURRENT}.0) / ${CURRENT_STEPS}.0, 2.0) : vec3(on / ${WAY_STEPS}.0, 1.0)`};
                vec3 place = vec3(vAt, land(vAt)); ${PLACE}
                vDown = vec3(land(vAt + vec2(20.0, 0.0)) - land(vAt - vec2(20.0, 0.0)), land(vAt + vec2(0.0, 20.0)) - land(vAt - vec2(0.0, 20.0)), place.z) * vec3(0.025, 0.025, 1.0);
            }`,
        fragmentShader: `uniform vec3 reach; varying vec3 vColor, vOn, vDown; varying vec2 vAt; varying float vSurface; ${HAZE} ${SKIN} ${CLOUDS} ${FIELDS} ${LYING} ${SLOPES}
            void main() {
                float surface = floor(vSurface + 0.5);
                vec2 hill = lying(vAt);
                vec3 c;
                if (surface == ${SURFACE.water}.0) {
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
                // the rows of stones lie across the street
                else c = vColor * skin(surface, vOn.z > 0.5 ? vOn.yx : vAt);
                // far away the brush strokes grow calm, or a wide meadow looks woven
                c = mix(c, vColor, 0.6 * smoothstep(170.0, 480.0, length(vSeen)));
                if (surface == ${SURFACE.grass}.0 || surface == ${SURFACE.wood}.0) c = slopes(c, vAt, hill.y, vDown);
                c = hazed(c * clouds(vAt) * sunlit(surface == ${SURFACE.water}.0 ? 0.3 * hill.x : hill.x));
                // the ring: how far the child reaches
                float off = length(vAt - reach.xy) - reach.z, soft = fwidth(off);
                float ring = max(0.13 * step(off, 0.0), 0.85 * (1.0 - smoothstep(0.9, 0.9 + soft, abs(off))));
                gl_FragColor = vec4(mix(c, vec3(${RING.map((part) => part.toFixed(2)).join(', ')}), ring * (1.0 - far())), 1.0);
            }`,
        depthWrite: bare, polygonOffset: bare, polygonOffsetFactor: 1, polygonOffsetUnits: 8
    });
}

/** Walls reach this far into the ground. */
const CELLAR_M = 2;

/**
 * Houses: painted walls with windows, tiled roofs, plain lids. stand: where the house stands (three/houses.js); the land there is
 * its floor. On a slope its walls go on downhill until they reach the ground, with windows there, too.
 */
export function houseMaterial(skins) {
    return new ShaderMaterial({
        uniforms: { ...skinned(skins), trims: { value: TRIMS.map((color) => new Vector3(...color)) } },
        vertexShader: `attribute vec3 color; attribute float surface; attribute vec4 mark; attribute vec2 stand; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; varying vec4 vMark; ${FAR} ${LAND}
            void main() {
                float base = land(stand), foot = position.z < 0.01 ? min(land(position.xy) - base, 0.0) - ${CELLAR_M}.0 : 0.0;
                vColor = color; vUv = uv + vec2(0.0, foot); vAt = position.xy; vSurface = surface; vMark = mark;
                vec3 place = vec3(position.xy, base + foot + position.z * grown()); ${PLACE}
            }`,
        fragmentShader: `uniform float lamps; uniform vec3 trims[${TRIMS.length}]; varying vec3 vColor; varying vec2 vUv; varying vec2 vAt; varying float vSurface; varying vec4 vMark; ${HAZE} ${SKIN} ${CLOUDS}
            const float WINDOW = ${WINDOW_M}.0;
            void main() {
                float surface = floor(vSurface + 0.5);
                bool church = surface == ${SURFACE.church}.0;
                // what is small on a house is seen from near by only
                float near = 1.0 - smoothstep(150.0, 300.0, length(vSeen));
                if (surface != ${SURFACE.wall}.0 && !church && (surface < ${FACADES[0]}.0 || surface > ${FACADES[1]}.0)) {
                    vec3 c = vColor * skin(surface, vUv);
                    // a roof is darker towards the eaves, and its ridge catches the light
                    if (surface == ${SURFACE.tiles}.0 || surface == ${SURFACE.shingles}.0) { float up = vMark.w / 255.0; c *= 0.86 + 0.2 * smoothstep(0.0, 0.5, up) + 0.3 * near * smoothstep(0.94, 0.99, up); }
                    gl_FragColor = vec4(hazed(c * clouds(vAt)), 1.0); return;
                }
                // the painting has four floors; above them the upper three come again, for there is only one ground floor
                // a church has its foot below the ground again and again
                vec2 at = vUv; float wide = floor(vMark.z + 0.5); bool gable = wide > ${GABLE - 1}.0;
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
                    // the shade of the eaves, and what splashes up from the ground
                    c *= 1.0 - 0.36 * exp(-1.9 * max(0.0, down));
                    c = mix(c, c * vec3(0.72, 0.74, 0.60), 0.55 * exp(-2.2 * max(0.0, vUv.y)) * near);
                }
                gl_FragColor = vec4(mix(hazed(c * clouds(vAt)), vec3(1.0, 0.84, 0.50), lamp), 1.0);
            }`,
        side: DoubleSide
    });
}

// The wind: it swings what stands, and comes in gusts that run over the land.
const WIND = 'float wind(vec2 at) { float gust = 0.55 + 0.45 * sin(time * 0.33 - dot(at, vec2(0.016, 0.009))); return (0.004 + 0.012 * gust) * sin(time * 1.1 + at.x * 0.21 + at.y * 0.17) + 0.007 * gust; }';
// Shadows darken every point of the screen once: the stencil remembers where one was.
const ONCE = { stencilWrite: true, stencilFunc: EqualStencilFunc, stencilRef: 0, stencilZPass: IncrementStencilOp };
// Small plants come up out of the ground as the child walks towards them.
const COMING = `uniform vec3 reach; uniform vec2 comingUp;
    float coming(vec4 plant) { return plant.w > ${CELLS.grass - 1}.5 && plant.w < ${CELLS.bush}.5 ? 1.0 - smoothstep(comingUp.x, comingUp.y, distance(plant.xy, reach.xy)) : 1.0; }`;

/** Upright pictures from the plant sheet, one per entry of the attribute spot (x, y, height, cell). */
export function plantMaterial(sheet, side) {
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet } },
        vertexShader: `attribute vec4 spot; uniform vec2 right; uniform float lift, time; varying vec2 vUv; ${FAR} ${LAND} ${WIND} ${COMING}
            void main() {
                float sway = wind(spot.xy) * position.y, tall = spot.z * coming(spot);
                vec3 place = vec3(spot.xy + right * (position.x + sway) * tall, land(spot.xy) + position.y * tall * lift * grown());
                vec2 cell = vec2(mod(spot.w, ${side}.0), floor(spot.w / ${side}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${side}.0, 1.0 - (cell.y + 1.0 - position.y) / ${side}.0);
                ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D sheet; varying vec2 vUv; ${HAZE}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0) * clear() * open();
                // in the full haze nothing is left to be seen of it
                if (a < 0.05 || length(vSeen) > hazeAt.y) discard;
                gl_FragColor = vec4(hazed(c.rgb / max(c.a, 0.01)), a);
            }`,
        side: DoubleSide, alphaToCoverage: true,
        // the soft edge decides how much of the point is covered; the picture itself stays solid, or the page shines through
        blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor
    });
}

/**
 * Trees with a body (three/crowns.js), one per entry of the attribute spot as above; part: which of its squares. A clump turns to
 * the eye wherever it sits on the crown; its light is that of a ball, so the clumps look like one crown. As in the
 * paintings beside them it comes from the upper left, wherever the eye is.
 */
export function crownMaterial(sheet, side) {
    const four = (rows) => ({ value: rows.map((row) => new Vector4(...row)) });
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet }, body: four(CROWNS.body), trunk: four(CROWNS.trunk), lit: four(CROWNS.lit), dim: four(CROWNS.dim) },
        vertexShader: `attribute vec4 spot; attribute float part; uniform vec2 right; uniform float lift, time; uniform vec4 body[${TREES}], trunk[${TREES}], lit[${TREES}], dim[${TREES}];
            varying vec2 vUv; varying vec3 vLit, vDim; varying float vSun, vThere; ${FAR} ${LAND} ${WIND}
            float chance(float n) { return fract(sin(n * 12.9898 + mod(spot.x, 97.0) * 0.731 + mod(spot.y, 89.0) * 1.377) * 43758.5453); }
            void main() {
                vec3 foot = vec3(spot.xy, land(spot.xy));
                int kind = int(spot.w + 0.5);
                float afar = smoothstep(${BODY_M}.0, ${BODY_M + FADE_M}.0, length((viewMatrix * vec4(foot, 1.0)).xyz) + 30.0 * chance(1.0)), cell = spot.w;
                if (body[kind].w == 0.0) afar = 1.0;
                vThere = part < -0.5 ? afar : 1.0 - afar; vSun = -1.0; vLit = vDim = vec3(0.0);
                if (vThere <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vec4 form = body[kind], stem = trunk[kind];
                vec2 at = position.xy;
                float sway = wind(spot.xy), tall = spot.z * grown();
                vec4 seen;
                if (part < 0.5) {
                    if (part > -0.5) at *= vec2(stem.y * 2.0, stem.x);
                    seen = viewMatrix * vec4(foot + vec3(right * (at.x + sway * at.y) * spot.z, at.y * tall * (part < -0.5 ? lift : 1.0)), 1.0);
                } else {
                    float n = part - 1.0, high = 1.0 - (n + 0.5) / ${CLUMPS - 1}.0 * 1.55, around = 2.39996 * n + 6.2832 * chance(2.0), size = form.w * (0.88 + 0.24 * chance(part + 3.0));
                    vec3 way = vec3(vec2(cos(around), sin(around)) * sqrt(max(0.0, 1.0 - high * high)), high);
                    // the last one is the dark heart of the crown, so nobody looks through between the others
                    bool heart = part > float(${CLUMPS}) - 0.5;
                    if (heart) { way = vec3(0.0); size = form.w * 1.5; }
                    // every clump moves a little on its own
                    float stir = heart ? 0.0 : 0.010 * sin(time * (1.6 + chance(part + 7.0)) + 6.2832 * chance(part + 11.0));
                    vec3 middle = foot + vec3(way.xy * form.y * spot.z + right * (sway * (form.x + way.z * form.z) * 1.4 + stir) * spot.z, (form.x + way.z * form.z + stir * 0.7) * tall);
                    vec2 off = vec2(at.x, at.y - 0.5) * 2.0;
                    float turn = dot(way.xy, right) * -0.5 + (chance(part + 20.0) - 0.5) * 0.4; // the clumps at the sides lean outwards
                    vec2 turned = vec2(off.x * cos(turn) - off.y * sin(turn), off.x * sin(turn) + off.y * cos(turn));
                    seen = viewMatrix * vec4(middle, 1.0);
                    seen.xy += turned * size * spot.z * min(1.0, grown());
                    vec3 outward = normalize(vec3(way.xy, way.z * 0.9 + 0.1) + (vec4(turned, 0.0, 0.0) * viewMatrix).xyz * 0.55);
                    vSun = 0.5 + 0.5 * dot(outward, normalize(vec3(right * -0.62 + vec2(right.y, -right.x) * 0.18, 0.76)));
                    if (heart) vSun = 0.12;
                    vLit = lit[kind].rgb; vDim = dim[kind].rgb; cell = stem.z;
                }
                vec2 place = vec2(mod(cell, ${side}.0), floor(cell / ${side}.0));
                vUv = vec2((place.x + 0.5 + at.x) / ${side}.0, 1.0 - (place.y + 1.0 - at.y) / ${side}.0);
                vSeen = seen.xyz; gl_Position = projectionMatrix * seen;
            }`,
        fragmentShader: `uniform sampler2D sheet; varying vec2 vUv; varying vec3 vLit, vDim; varying float vSun, vThere; ${HAZE}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0) * clear() * open() * vThere;
                if (a < 0.05 || length(vSeen) > hazeAt.y) discard;
                vec3 paint = c.rgb / max(c.a, 0.01);
                if (vSun >= 0.0) {
                    float tone = paint.g;
                    vec3 leaves = mix(vDim, vLit, smoothstep(0.34, 1.22, vSun * 0.95 + (tone - 0.55) * 1.05));
                    paint = paint.r - paint.b > 0.12 ? paint : leaves * mix(0.20, 1.0, smoothstep(0.14, 0.42, tone));
                }
                gl_FragColor = vec4(hazed(paint), a);
            }`,
        side: DoubleSide, alphaToCoverage: true,
        blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor
    });
}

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

/** The soft shadow at the foot of every plant; same attribute spot. */
export function shadowMaterial(sheet, side) {
    const [x, y] = WAY.map((part) => part.toFixed(3)), long = Math.hypot(...WAY), [ax, ay] = [-WAY[1] / long, WAY[0] / long].map((part) => part.toFixed(3));
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet } },
        vertexShader: `attribute vec4 spot; varying vec2 vUv; ${FAR} ${LAND} ${COMING}
            void main() {
                float tall = spot.z * coming(spot) * min(1.0, grown());
                vec2 at = spot.xy + (vec2(${ax}, ${ay}) * position.x + vec2(${x}, ${y}) * position.y) * tall; vec3 place = vec3(at, land(at)); ${PLACE}
                vec2 cell = vec2(mod(spot.w, ${side}.0), floor(spot.w / ${side}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${side}.0, 1.0 - (cell.y + 1.0 - position.y) / ${side}.0);
                // a hair nearer to the eye at the same point of the screen: the land under it may bend
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.996, 1.0);
            }`,
        fragmentShader: `uniform sampler2D sheet; uniform float lamps; varying vec2 vUv; ${HAZE}
            void main() { float a = 0.34 * smoothstep(0.25, 0.75, texture2D(sheet, vUv, 1.0).a) * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.06) discard; gl_FragColor = vec4(0.10, 0.16, 0.24, a); }`,
        transparent: true, depthWrite: false, side: DoubleSide, ...ONCE
    });
}

/** The soft round under a dragon (blobs.js). blob: x, y, how wide, how dark. */
export function blobMaterial() {
    return new ShaderMaterial({
        uniforms: shared,
        vertexShader: `attribute vec4 blob; uniform vec2 right; varying vec3 vBlob; ${FAR} ${LAND}
            void main() {
                vBlob = vec3(position.xy * 2.0, blob.w);
                vec2 at = blob.xy + vec2(${WAY.map((part) => (part * 0.12).toFixed(3)).join(', ')}) * blob.z + (right * position.x + vec2(-right.y, right.x) * position.y * 0.42) * blob.z; vec3 place = vec3(at, land(at)); ${PLACE}
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.995, 1.0);
            }`,
        fragmentShader: `varying vec3 vBlob; ${HAZE}
            void main() { float a = 0.42 * vBlob.z * (1.0 - smoothstep(0.25, 1.0, length(vBlob.xy))) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.10, 0.14, 0.18, a); }`,
        transparent: true, depthWrite: false
    });
}

/** What houses throw on the ground (three/shadows.js). */
export function houseShadowMaterial() {
    return new ShaderMaterial({
        uniforms: shared,
        vertexShader: `attribute float dark; varying float vDark; ${FAR} ${LAND}
            void main() { vDark = dark * min(1.0, grown()); vec3 place = vec3(position.xy, land(position.xy)); ${PLACE} gl_Position = projectionMatrix * vec4(seen.xyz * 0.997, 1.0); }`,
        fragmentShader: `uniform float lamps; varying float vDark; ${HAZE}
            void main() { float a = 0.36 * vDark * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.01) discard; gl_FragColor = vec4(0.10, 0.16, 0.24, a); }`,
        transparent: true, depthWrite: false, side: DoubleSide, ...ONCE
    });
}

/** One upright figure (a dragon). picture: a film strip of `frames` pictures side by side. */
export function figureMaterial(picture) {
    return new ShaderMaterial({
        uniforms: { ...shared, picture: { value: picture }, film: { value: new Vector2(0, 1) }, foot: { value: 0 }, bounce: { value: new Vector2(1, 0) }, side: { value: 1 }, glow: { value: 0 }, seen: { value: 1 } },
        vertexShader: `uniform vec2 right, film, bounce; uniform float lift, foot, side; varying vec2 vUv; ${FAR}
            void main() {
                // bounce: how high it is stretched, and how far it hops off the ground (share of its height); side: 1 looks to the right, -1 to the left
                vec3 place = (modelMatrix * vec4(right * position.x * side / sqrt(bounce.x), ((position.y - foot) * bounce.x + bounce.y) * lift, 1.0)).xyz;
                vUv = vec2((film.x + 0.5 + position.x) / film.y, position.y);
                ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D picture; uniform float glow, seen; varying vec2 vUv; ${HAZE}
            void main() {
                vec4 c = texture2D(picture, vUv);
                float a = c.a * clear() * seen;
                if (a < 0.02) discard;
                vec3 lit = c.rgb / max(c.a, 0.01);
                // a dragon stays clear to see, also at night
                gl_FragColor = vec4(mix((lit + glow * vec3(0.10, 0.07, 0.0)) * mix(vec3(1.0), light, 0.4), haze, far()), a);
            }`,
        side: DoubleSide, transparent: true, depthWrite: false
    });
}

/** Something flat that lies on the ground, under all that stands there: the place of the child. */
export function flatMaterial(color, alpha) {
    return new ShaderMaterial({
        uniforms: { ...shared, color: { value: new Vector4(...color, alpha) } },
        vertexShader: `${FAR} ${LAND} void main() { vec2 at = (modelMatrix * vec4(position, 1.0)).xy; vec3 place = vec3(at, land(at)); ${PLACE} gl_Position = projectionMatrix * vec4(seen.xyz * 0.995, 1.0); }`,
        fragmentShader: `uniform vec4 color; ${HAZE} void main() { gl_FragColor = vec4(mix(color.rgb, haze, far()), color.a); }`,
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
 * over the child's ground, how high the mountain is over the sea, and how high the built land ends there. sea: the child's ground over the sea. They have no depth and are never too far to be drawn.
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
                gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0); gl_Position.z = 0.0;
            }`,
        fragmentShader: `varying float vRow, vDown, vRise, vRim, vLevel, vPlain; varying vec2 vAlong; uniform vec3 haze, light; ${SKIN}
            const vec3 tones[${HILLS.length}] = vec3[${HILLS.length}](${HILLS.map((row) => vec(row.tone)).join(', ')});
            const float veils[${HILLS.length}] = ${floats(HILLS.map((row) => row.haze))}, paints[${HILLS.length}] = ${floats(HILLS.map((row) => row.paint))};
            void main() {
                int row = int(vRow + 0.5);
                vec3 paint = skin(${SURFACE.wood}.0, vAlong * vec2(260.0, 420.0));
                vec3 c = tones[row] * mix(vec3(1.0), paint, paints[row]);
                // snow on the high ones; never as pale as the sky behind, or it would look like a hole
                float snow = smoothstep(${SNOW_M}.0, ${SNOW_M + 400}.0, vLevel + 420.0 * (paint.g - 1.0));
                c = mix(c, vec3(0.92, 0.96, 1.0), snow * 0.55);
                // the haze lies in the valleys: between the rows, and where the built land ends (vRim)
                float valley = max(0.55 * smoothstep(0.0, 0.07, vDown), 1.0 - smoothstep(vRim + 0.004, vRim + 0.065, vRise));
                // flat land does not rise out of it: over the whole plain it lies thick, or a green band would hang in the air
                float veil = max(veils[row], (0.78 + 0.05 * vRow) * vPlain);
                gl_FragColor = vec4(mix(c * light, haze, veil + (1.0 - veil) * valley), 1.0);
            }`,
        depthTest: false, depthWrite: false
    });
}

export function skyMaterial(skins) {
    return new ShaderMaterial({
        uniforms: { ...shared, skins: { value: skins } },
        vertexShader: 'varying vec3 vTo; void main() { vTo = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }',
        fragmentShader: `precision highp sampler2DArray; uniform sampler2DArray skins; uniform vec3 haze, blue, light; uniform float time, lamps; varying vec3 vTo;
            void main() {
                vec3 to = normalize(vTo); float up = max(to.z, 0.0);
                vec3 c = mix(haze, blue, smoothstep(0.0, 0.45, up));
                vec2 at = to.xy / (up + 0.18);
                float cloud = texture(skins, vec3(at * 0.34 + time * 0.0006, ${SURFACE.sky}.0)).r;
                c = mix(c, light, cloud * smoothstep(0.02, 0.2, up) * mix(0.85, 0.25, lamps));
                // stars come out with the lamps
                vec2 field = vec2(atan(to.y, to.x), asin(up)) * 19.0; vec2 one = floor(field);
                float star = fract(sin(dot(one, vec2(41.3, 289.1))) * 4375.5);
                c += vec3(1.0, 0.95, 0.8) * step(0.93, star) * (1.0 - smoothstep(0.05, 0.16, length(fract(field) - 0.5))) * smoothstep(0.7, 1.0, lamps) * smoothstep(0.05, 0.25, up);
                gl_FragColor = vec4(c, 1.0);
            }`,
        side: BackSide, depthTest: false, depthWrite: false
    });
}
