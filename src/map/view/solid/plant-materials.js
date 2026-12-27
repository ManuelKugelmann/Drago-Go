// What the plants of the 3D map are drawn with: pictures that turn to the eye, trees with a body, and the shadows of both.
import { DoubleSide, ShaderMaterial, Vector4 } from 'three';
import { CARDS, TIERS, cutOf } from '../../three/conifers.js';
import { BRANCHES, CROWNS, FADE_M, MASSES, TREES } from '../../three/crowns.js';
import { UPRIGHT } from '../../three/eye.js';
import { SOFT, SOFTLY } from '../../three/foliage.js';
import { SEE_THROUGH } from '../../three/sight.js';
import { LIGHT } from '../../three/light.js';
import { shadowWay } from '../../three/shadows.js';
import { CELLS, PADS } from '../../three/sheet-cells.js';
import { COPPER, GREENS, LIGHTER, PETALS, TOGETHER } from '../../three/tones.js';
import { CUT, FAR, GHOST, HAZE, LAND, ONCE, PLACE, shared } from './materials.js';

// The wind: it swings what stands, and comes in gusts that run over the land.
export const WIND = 'float wind(vec2 at) { float gust = 0.55 + 0.45 * sin(time * 0.33 - dot(at, vec2(0.016, 0.009))); return (0.004 + 0.012 * gust) * sin(time * 1.1 + at.x * 0.21 + at.y * 0.17) + 0.007 * gust; }';
// Snow lies on what is light in the painting of a plant: there the light falls from above.
const SNOWY = 'vec3 snowy(vec3 c) { return mix(c, vec3(0.92, 0.96, 1.0), 0.8 * weather.w * smoothstep(0.35, 0.72, c.g)); }';
const vec3 = (row) => `vec3(${row.map((one) => one.toFixed(3)).join(', ')})`, list = (rows) => `vec3[${rows.length}](${rows.map(vec3).join(', ')})`;
/** Leaves up to this brightness of the painted pad are left out where a crown is thinnest (the coats of clumps.js: 0.17, 0.33, 0.52 …). */
const THIN = 0.5;
// Every plant has a green of its own (three/tones.js). own: 0 .. 1, by chance.
const TONE = `const vec3 greens[${GREENS.length}] = ${list(GREENS)};
    vec3 toneOf(vec2 at, float own, float light) {
        float place = 0.5 + 0.25 * (sin(at.x * 0.021 + 1.3 * sin(at.y * 0.013)) + sin(at.y * 0.027 - at.x * 0.009));
        float t = clamp((mix(own, place, ${TOGETHER}) - 0.5) * 1.6 + 0.5, 0.0, 0.999) * ${GREENS.length - 1}.0; int i = int(t);
        return mix(greens[i], greens[i + 1], t - float(i)) * (1.0 + ${LIGHTER} * (2.0 * light - 1.0));
    }`;
// What of a painting is leaves: wood, fruit and petals are not.
const LEAFY = 'float leafy(vec3 c) { return smoothstep(0.0, 0.1, c.g - max(c.b, c.r * 0.92)); }';
// How far one looks towards the sun past a plant, 0 .. 1: only the direction over the ground counts, for the eye always looks down.
const AGAINST = () => `float against(vec2 foot) { return smoothstep(-0.1, 0.95, dot(normalize(cameraPosition.xy - foot), -normalize(vec2(${LIGHT.slice(0, 2).map((part) => part.toFixed(3)).join(', ')})))); }`;
const CHANCE = 'float chance(float n) { return fract(sin(n * 12.9898 + mod(spot.x, 97.0) * 0.731 + mod(spot.y, 89.0) * 1.377) * 43758.5453); }';
// Before the child nothing is seen through; so a tree is lower the nearer to the eye it stands, and hides less of the land behind it. stoop(): how high it still is, a share.
const STOOPS = 'float stoop(vec2 at) { return mix(0.42, 1.0, smoothstep(0.22, 0.80, distance(cameraPosition, vec3(at, land(at) + 5.0)) / length(child))); }';
// How much of a plant is to be seen, always the whole plant alike: a ghost of one that stands right before the eye or between the eye and the child;
// nothing vanishes, but for the crown the eye itself is in. In parts it would show all the cards it is made of. apart(): the first of the two only.
const OPEN = `uniform vec3 child;
    ${STOOPS}
    vec3 middleOf(vec3 foot, float tall) { return (viewMatrix * vec4(foot + vec3(0.0, 0.0, tall * 0.55), 1.0)).xyz; }
    float apart(vec3 foot, float tall) { return ${SEE_THROUGH ? 'smoothstep(32.0 + 1.25 * tall, 37.0 + 1.35 * tall, length(middleOf(foot, tall)))' : 'smoothstep(5.0 + 0.62 * tall, 9.0 + 0.66 * tall, length(middleOf(foot, tall)))'}; }
${SEE_THROUGH ? `    float open(vec3 foot, float tall) {
        vec3 middle = middleOf(foot, tall);
        float way = length(child), along = dot(middle, child) / way, beside = length(middle - child / way * along);
        float ghost = 1.0 - ${(1 - GHOST).toFixed(2)} * (1.0 - smoothstep(0.35 * tall + 1.0, 0.35 * tall + 8.0, beside)) * (1.0 - smoothstep(way - 14.0, way - 4.0, along));
        return max(ghost * apart(foot, tall), ${GHOST.toFixed(2)} * smoothstep(0.5 * tall, 0.8 * tall, length(middle)));
    }` : 'float open(vec3 foot, float tall) { return apart(foot, tall); }'}`;
// Small plants come up out of the ground as the child walks towards them.
const COMING = `uniform vec3 reach; uniform vec2 comingUp;
    float coming(vec4 plant) { return plant.w > ${CELLS.grass - 1}.5 && plant.w < ${CELLS.reeds}.5 ? 1.0 - smoothstep(comingUp.x, comingUp.y, distance(plant.xy, reach.xy)) : 1.0; }`;

/** Upright pictures from the plant sheet, one per entry of the attribute spot (x, y, height, cell). */
export function plantMaterial(sheet, side) {
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet } },
        vertexShader: `attribute vec4 spot; uniform vec2 right; uniform float time; varying vec2 vUv; varying float vThere; varying vec3 vTone; varying vec4 vPetals; varying float vThrough; ${FAR} ${LAND} ${UPRIGHT} ${WIND} ${COMING} ${OPEN} ${CHANCE} ${TONE} ${AGAINST()}
            const vec3 roses[${PETALS.roses.length}] = ${list(PETALS.roses)}, bells[${PETALS.bells.length}] = ${list(PETALS.bells)};
            void main() { float treeM = spot.z * stoop(spot.xy);
                float sway = wind(spot.xy) * position.y, tall = treeM * coming(spot);
                vec3 foot = vec3(spot.xy, land(spot.xy));
                vThere = open(foot, tall);
                if (vThere <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vTone = toneOf(spot.xy, chance(1.0), chance(2.0));
                vThrough = against(foot.xy) * position.y; // through the upper leaves
                int kind = int(spot.w + 0.5), which = int(chance(3.0) * ${PETALS.roses.length}.0);
                vPetals = kind == ${CELLS.roses} ? vec4(roses[which], 1.0) : kind == ${CELLS.bells} ? vec4(bells[which], 1.0) : vec4(0.0);
                vec3 place = foot + vec3(right * (position.x + sway) * tall, 0.0) + uprightAt(foot) * position.y * tall * grown() * stands(foot.xy);
                // what is wide at its foot follows the slope to either side
                if (kind >= ${CELLS.grass} && kind <= ${CELLS.berries}) place.z += land(spot.xy + right * position.x * tall) - foot.z;
                vec2 cell = vec2(mod(spot.w, ${side}.0), floor(spot.w / ${side}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${side}.0, 1.0 - (cell.y + 1.0 - position.y) / ${side}.0);
                ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D sheet; varying vec2 vUv; varying float vThere; varying vec3 vTone; varying vec4 vPetals; varying float vThrough; ${HAZE} ${SNOWY} ${LEAFY} ${SOFT}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0) * vThere;
                // in the full haze nothing is left to be seen of it
                if (a < 0.05 || length(vSeen) > ends.y) discard;
                vec3 paint = c.rgb / max(c.a, 0.01); float leaf = leafy(paint);
                // petals of another colour keep the painted light and the dark line around them
                float petal = vPetals.a * (1.0 - leaf) * smoothstep(0.4, 0.6, max(paint.r, max(paint.g, paint.b)));
                paint = mix(mix(paint, vPetals.rgb * (0.38 + 0.76 * dot(paint, vec3(0.3, 0.55, 0.15))), petal), softened(paint * vTone, vThrough * weather.x), leaf);
                gl_FragColor = vec4(hazed(snowy(paint)), a);
            }`,
        side: DoubleSide, ...CUT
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
        uniforms: { ...shared, sheet: { value: sheet }, body: four(CROWNS.body), trunk: four(CROWNS.trunk), lit: four(CROWNS.lit), dim: four(CROWNS.dim),
            tier: four(TIERS.map(({ low, high, foot, head }) => [low, high, foot, head])), cut: four(TIERS.map(cutOf)), card: four(TIERS.map(({ wide, cell }) => [wide, cell, 0, 0])) },
        vertexShader: `attribute vec4 spot; attribute float part; uniform vec2 right; uniform float time, bodies; uniform vec4 body[${TREES}], trunk[${TREES}], lit[${TREES}], dim[${TREES}], tier[${TIERS.length}], cut[${TIERS.length}], card[${TIERS.length}];
            varying vec2 vUv; varying vec3 vLit, vDim, vTone, vSoft; varying float vSun, vThere, vThin; ${FAR} ${LAND} ${UPRIGHT} ${WIND} ${OPEN} ${CHANCE} ${TONE} ${AGAINST()}
            void main() { float treeM = spot.z * stoop(spot.xy);
                vec3 foot = vec3(spot.xy, land(spot.xy));
                int kind = int(spot.w + 0.5);
                float afar = smoothstep(bodies, bodies + ${FADE_M}.0, length((viewMatrix * vec4(foot, 1.0)).xyz) + 30.0 * chance(1.0)), cell = spot.w;
                vThere = (part < -0.5 ? afar : 1.0 - afar) * open(foot, treeM); vSun = -1.0; vThin = 0.0; vLit = vDim = vec3(0.0); vSoft = vec3(1.0, 1.0, 0.0); // how open to the sky, how much it faces up, how much light comes through
                vTone = kind <= ${CELLS.linden} && chance(41.0) * ${COPPER.oneIn}.0 < 1.0 ? ${vec3(COPPER.tone)} : toneOf(spot.xy, chance(31.0), chance(37.0));
                if (vThere <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vec4 form = body[kind], stem = trunk[kind];
                // no tree has the growth of the next one: broad and low, or narrow and high, the crown higher or lower on its trunk
                float broad = chance(71.0), girth = mix(0.82, 1.2, broad);
                form = vec4(form.x + mix(0.03, -0.05, broad), form.y * mix(0.55, 1.28, broad), form.z * mix(1.4, 0.74, broad), form.w * mix(0.88, 1.12, broad)); // the clumps themselves are large: the way they lie apart has to differ much
                vec2 at = position.xy;
                float sway = wind(spot.xy), tall = treeM * grown() * stands(spot.xy);
                vec4 seen; float sunward = against(foot.xy);
                if (part < 0.5) {
                    if (part < -0.5) vSoft.z = sunward * at.y;
                    // the crown throws its shade on the trunk: below -1, the lower the darker (see the fragment shader)
                    if (part > -0.5) { vSun -= at.y; vLit.x = 2.0 * at.x; at *= vec2(stem.y * 2.0, stem.x); }
                    seen = viewMatrix * vec4(foot + vec3(right * (at.x * (part < -0.5 ? girth : 1.0) + sway * at.y) * treeM, 0.0) + (part < -0.5 ? uprightAt(foot) : vec3(0.0, 0.0, 1.0)) * at.y * tall, 1.0);
                } else if (stem.w > 0.5) {
                    // a card of a conifer: it leans against the trunk, every tier is turned against the one below, every other card is mirrored
                    float n = part - 1.0; int row = int(n / ${CARDS}.0); float side = n - float(row) * ${CARDS}.0;
                    vec4 lie = tier[row], piece = cut[row];
                    float around = 6.2832 * (chance(2.0) + (side + 0.37 * float(row)) / ${CARDS}.0);
                    vec2 way = vec2(cos(around), sin(around)), across = vec2(-way.y, way.x);
                    float high = mix(lie.x, lie.y, at.y);
                    vec2 off = (way * mix(lie.z, lie.w, at.y) + across * at.x * card[row].x) * mix(0.86, 1.14, broad) + right * sway * high * 1.4;
                    seen = viewMatrix * vec4(foot + vec3(off * treeM, high * tall), 1.0);
                    vec3 outward = normalize(vec3(way + across * at.x * 1.2, 0.5));
                    vSun = (0.5 + 0.5 * dot(outward, vec3(${LIGHT.map((part) => part.toFixed(3)).join(', ')}))) ;
                    vSoft = vec3(mix(0.5, 1.0, at.y) * mix(0.8, 1.0, high), 0.35 + 0.5 * at.y, sunward * smoothstep(0.2, 0.9, abs(at.x) + 0.45 * (1.0 - at.y)));
                    vLit = lit[kind].rgb; vDim = dim[kind].rgb; cell = card[row].y;
                    if (mod(side, 2.0) > 0.5) at.x = -at.x;
                    at = vec2(piece.x + (at.x + 0.5) * piece.z - 0.5, piece.y + at.y * piece.w);
                } else {
                    if (part > ${MASSES + BRANCHES.count}.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                    float airy = chance(51.0); // one tree is dense, through the next one sees the sky here and there
                    bool branch = part > ${MASSES}.5;
                    float n = branch ? part - ${MASSES + 1 - BRANCHES.first}.0 : part - 1.0, high = 1.0 - (n + 0.5) / ${MASSES - 1}.0 * 1.34, around = 2.39996 * n + 6.2832 * chance(2.0), size = form.w * (0.94 - 0.14 * airy + 0.3 * chance(part + 3.0));
                    vec3 way = vec3(vec2(cos(around), sin(around)) * sqrt(max(0.0, 1.0 - high * high)), high);
                    if (branch) {
                        // from the trunk up into its clump, thinner and thinner, made of the bark of the painted trunk
                        vec3 from = foot + vec3(0.0, 0.0, (${BRANCHES.low} + ${BRANCHES.climb} * (n - ${BRANCHES.first}.0)) * tall), to = foot + vec3(way.xy * form.y * 0.8 * treeM + right * sway * form.x * 1.4 * treeM, (form.x + way.z * form.z - 0.05) * tall);
                        vec4 low = viewMatrix * vec4(from, 1.0), end = viewMatrix * vec4(to, 1.0); vec2 along = normalize(end.xy - low.xy + 0.0001);
                        seen = mix(low, end, at.y); seen.xy += vec2(along.y, -along.x) * at.x * 2.0 * mix(${BRANCHES.foot}, ${BRANCHES.tip}, at.y) * treeM * min(1.0, grown()) * stands(spot.xy);
                        vLit.y = 0.22 + 0.34 * at.y; at = vec2(at.x * ${(BRANCHES.bark[0] * 2).toFixed(3)}, ${BRANCHES.bark[1].toFixed(2)} + ${BRANCHES.bark[2]} * at.y);
                    } else {
                    // the last one is the dark heart of the crown, so nobody looks through between the others
                    bool heart = part > ${MASSES}.0 - 0.5;
                    if (heart) { way = vec3(0.0, 0.0, mix(0.2, -0.6, broad)); size = form.w * mix(1.3, 1.0, airy) * mix(1.0, 0.86, broad); } // lower in a broad crown: from above it would be a hole
                    // every clump moves a little on its own
                    float stir = heart ? 0.0 : 0.010 * sin(time * (1.6 + chance(part + 7.0)) + 6.2832 * chance(part + 11.0));
                    vec3 middle = foot + vec3(way.xy * form.y * treeM + right * (sway * (form.x + way.z * form.z) * 1.4 + stir) * treeM, (form.x + way.z * form.z + stir * 0.7) * tall);
                    vec2 off = vec2(at.x, at.y - 0.5) * 2.0;
                    float turn = dot(way.xy, right) * -0.5 + (chance(part + 20.0) - 0.5) * 0.4; // the clumps at the sides lean outwards
                    vec2 turned = vec2(off.x * cos(turn) - off.y * sin(turn), off.x * sin(turn) + off.y * cos(turn));
                    seen = viewMatrix * vec4(middle, 1.0);
                    seen.xy += turned * size * treeM * min(1.0, grown()) * stands(spot.xy);
                    vec3 outward = normalize(vec3(way.xy, way.z * 0.9 + 0.1) + (vec4(turned, 0.0, 0.0) * viewMatrix).xyz * 0.55);
                    vSun = 0.5 + 0.5 * dot(outward, vec3(${LIGHT.map((part) => part.toFixed(3)).join(', ')}));
                    // underneath and in the heart little light comes in; at the rim of the crown it shines through the leaves
                    vec2 aside = vec2(dot(way.xy, right) * form.y + turned.x * size, way.z * form.z + turned.y * size) / (vec2(form.y, form.z) + size * 0.6);
                    vSoft = heart ? vec3(0.42, 0.3, 0.0) : vec3(mix(0.34, 1.0, smoothstep(-1.0, 0.45, aside.y)), 0.5 + 0.5 * outward.z, sunward * smoothstep(0.45, 1.05, length(aside)));
                    if (heart) vSun = 0.06;
                    // the dark leaves behind the others are left out here and there, most at the rim of the crown: gaps between leaves
                    else vThin = ${THIN.toFixed(2)} * smoothstep(0.35, 1.25, 0.55 * airy + 0.45 * chance(part + 60.0) + 0.55 * length(aside) - 0.25);
                    vLit = lit[kind].rgb; vDim = dim[kind].rgb; cell = stem.z + floor(chance(part + 83.0) * ${PADS}.0); // hardly two clumps side by side are the same picture
                    }
                }
                vec2 place = vec2(mod(cell, ${side}.0), floor(cell / ${side}.0));
                vUv = vec2((place.x + 0.5 + at.x) / ${side}.0, 1.0 - (place.y + 1.0 - at.y) / ${side}.0);
                vSeen = seen.xyz; gl_Position = projectionMatrix * seen;
            }`,
        fragmentShader: `uniform sampler2D sheet; uniform float worked; uniform vec2 right; varying vec2 vUv; varying vec3 vLit, vDim, vTone, vSoft; varying float vSun, vThere, vThin; ${HAZE} ${SNOWY} ${LEAFY} ${SOFT}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0) * vThere;
                if (a < 0.05 || length(vSeen) > ends.y) discard;
                vec3 paint = c.rgb / max(c.a, 0.01);
                if (vSun >= 0.0) {
                    float tone = paint.g;
                    if (vThin > 0.0 && paint.r - paint.b < 0.12) { a *= smoothstep(vThin - 0.05, vThin + 0.05, tone); if (a < 0.05) discard; }
                    // the leaves have a form: painted light is high, and where the ground falls away towards the sun it catches the light
                    float slope = 0.0;
                    if (worked > 0.0) { vec4 next = texture2D(sheet, vUv + vec2(0.045 * dot(right, vec2(${LIGHT.slice(0, 2).map((part) => part.toFixed(3)).join(', ')})), 0.036) / ${side}.0); slope = clamp(tone - next.g, -0.22, 0.3); }
                    vec3 own = vLit * vTone;
                    vec3 leaves = leavesOf(own, vDim * vTone, vSun * mix(0.7, 1.0, vSoft.x) * 0.98 + (tone - 0.55) * 0.85 + slope * 0.75, vSoft.x * mix(${SOFTLY.pocket.toFixed(2)}, 1.0, smoothstep(0.12, 0.46, tone)), vSoft.y, vSoft.z * tone * weather.x);
                    // snow lies where the light falls on it
                    leaves = mix(leaves, vec3(0.92, 0.96, 1.0), 0.85 * weather.w * smoothstep(0.5, 0.85, vSun * 0.9 + (tone - 0.55) * 0.8));
                    paint = paint.r - paint.b > 0.12 ? mix(paint, vec3(0.92, 0.96, 1.0), 0.85 * weather.w * smoothstep(0.55, 0.75, tone)) : leaves;
                }
                else {
                    // with the trunk some of the painted crown is cut out: of that only an uneven round is left
                    float up = max(0.0, (-1.4 - vSun) / 0.6), rim = length(vec2(vLit.x, up)) + 0.5 * (paint.g - 0.25);
                    if (vSun < -1.0) a *= 1.0 - step(0.001, up) * smoothstep(0.66, 0.74, rim);
                    if (a < 0.05) discard;
                    paint = snowy(mix(paint, softened(paint * vTone, vSoft.z * weather.x), leafy(paint))) * (1.0 - 0.5 * smoothstep(-1.35, -1.95, vSun)) * (1.0 - vLit.y);
                }
                gl_FragColor = vec4(hazed(paint), a);
            }`,
        side: DoubleSide, ...CUT
    });
}

/** A bush is as deep as it is wide: its shade is a round one under it, drawn out along the light. round: how far it reaches to all sides; long: how far it is drawn out, both as shares of the width of its picture. */
const BUSHY = { round: 0.36, long: 0.22 };

/** The soft shadow at the foot of every plant; same attribute spot. */
export function shadowMaterial(sheet, side) {
    const way = shadowWay(), [x, y] = way.map((part) => part.toFixed(3)), long = Math.hypot(...way), [ax, ay] = [-way[1] / long, way[0] / long].map((part) => part.toFixed(3));
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet } },
        vertexShader: `attribute vec4 spot; varying vec2 vUv, vShade; varying vec3 vBush; ${FAR} ${LAND} ${COMING} ${OPEN}
            void main() { float treeM = spot.z * stoop(spot.xy);
                float tall = treeM * coming(spot) * min(1.0, grown());
                // a ghost has a faint one; and the foot of the painting is cut off straight
                vShade = vec2(max(apart(vec3(spot.xy, land(spot.xy)), tall), ${SEE_THROUGH ? GHOST.toFixed(2) : '0.0'}), position.y);
                vBush = vec3(position.x, mix(-0.5, ${(0.5 + BUSHY.long).toFixed(2)}, position.y), spot.w > ${CELLS.bush}.0 - 0.5 && spot.w < ${CELLS.berries}.5 ? 1.0 : 0.0);
                vec2 at = spot.xy + (vec2(${ax}, ${ay}) * position.x + vec2(${x}, ${y}) * (vBush.z > 0.5 ? vBush.y / ${long.toFixed(3)} : position.y)) * tall; vec3 place = vec3(at, land(at)); ${PLACE}
                vec2 cell = vec2(mod(spot.w, ${side}.0), floor(spot.w / ${side}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${side}.0, 1.0 - (cell.y + 1.0 - position.y) / ${side}.0);
                // a hair nearer to the eye at the same point of the screen: the land under it may bend
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.996, 1.0);
            }`,
        fragmentShader: `uniform sampler2D sheet; uniform float lamps; varying vec2 vUv, vShade; varying vec3 vBush; ${HAZE}
            float bushy() { return smoothstep(0.0, 0.04, ${BUSHY.round} - length(vec2(vBush.x, vBush.y - clamp(vBush.y, 0.0, ${BUSHY.long}))) + 0.012 * (sin(vBush.x * 47.0) + sin(vBush.y * 43.0))); }
            float painted() { return smoothstep(0.0, 0.07, vShade.y) * smoothstep(0.25, 0.75, texture2D(sheet, vUv, 1.0).a); }
            void main() { float a = 0.42 * vShade.x * (vBush.z > 0.5 ? bushy() : painted()) * weather.x * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.06) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a); }`,
        transparent: true, depthWrite: false, side: DoubleSide, ...ONCE
    });
}
