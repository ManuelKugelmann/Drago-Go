// What the plants of the 3D map are drawn with: pictures that turn to the eye, trees with a body, and the shadows of both.
import { DoubleSide, ShaderMaterial, Vector4 } from 'three';
import { CARDS, TIERS, cutOf } from '../../three/conifers.js';
import { BARK, BOUGHS, COMING_OUT, CROWN, CROWNS, FADE_M, LEAN, LIMBS, MASSES, STEM, STEMS, TREES, TRUNK } from '../../three/crowns.js';
import { UPRIGHT } from '../../three/eye.js';
import { SOFT, SOFTLY } from '../../three/foliage.js';
import { SEE_THROUGH } from '../../three/sight.js';
import { AIR, CELLS, CELL_PX, HUNG, SPRIGS } from '../../three/sheet-cells.js';
import { COPPER, GREENS, LIGHTER, PETALS, TOGETHER } from '../../three/tones.js';
import { CUT, FAR, GHOST, HAZE, LAND, ONCE, PLACE, shared } from './materials.js';
import { BARE_BOUGH, LEAVES_NOW, SEASON, SHADE_OF } from './season.js';

// The wind: it swings what stands, and comes in gusts that run over the land.
export const WIND = 'float wind(vec2 at) { float gust = 0.55 + 0.45 * sin(time * 0.33 - dot(at, vec2(0.016, 0.009))); return (0.004 + 0.012 * gust) * sin(time * 1.1 + at.x * 0.21 + at.y * 0.17) + 0.007 * gust; }';
// Snow lies on what is light in the painting of a plant: there the light falls from above.
const SNOWY = 'vec3 snowy(vec3 c) { return mix(c, vec3(0.92, 0.96, 1.0), 0.8 * weather.w * smoothstep(0.35, 0.72, c.g)); }';
const vec3 = (row) => `vec3(${row.map((one) => one.toFixed(3)).join(', ')})`, list = (rows) => `vec3[${rows.length}](${rows.map(vec3).join(', ')})`;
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
const AGAINST = 'uniform vec3 sunAt; float against(vec2 foot) { return smoothstep(-0.1, 0.95, dot(normalize(cameraPosition.xy - foot), -normalize(sunAt.xy))); }';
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

// The pictures of trees and bushes are painted lit from the left (scripts/stand-trees.py): where the sun is on the other side, the light goes over to it, little by little as one turns. softened() makes them lighter than the trees with a body: that is taken back.
const SIDED = 'float sided(float x) { return 0.91 * (1.0 + 0.6 * x * (sunny.x + 0.53)); }';

// What a tree has of its own, with a body and as a picture: its colour, and how broad it is.
const OWN = `vec3 ownTone(int kind) { return kind <= ${CELLS.linden} && chance(41.0) * ${COPPER.oneIn}.0 < 1.0 ? ${vec3(COPPER.tone)} : toneOf(spot.xy, chance(31.0), chance(37.0)); }
    float girthOf() { return mix(0.86, 1.16, chance(71.0)); }`;
// What the season does to it (season.js). faded: how far fruit and petals are gone that are painted on it: roses and trees bloom until autumn, apples hang until winter, and in spring the apple trees bloom, too.
const NOW = `${SEASON} ${LEAVES_NOW({ trees: TREES, conifers: [CELLS.fir, CELLS.spruce], bushes: [CELLS.bush, CELLS.berries], dry: [CELLS.grass, CELLS.reeds] })}
    float faded(int kind) { return kind == ${CELLS.blossom} || kind == ${CELLS.roses} ? min(1.0, 1.6 * season.y + season.z) : kind == ${CELLS.apple} ? max(season.x, season.z) : 0.0; }
    // flowers of the meadow: few in autumn, none in winter
    bool withered(int kind) { return (kind == ${CELLS.flowers} || kind >= ${CELLS.clover} && kind <= ${CELLS.bells}) && chance(53.0) < 0.75 * season.y + season.z; }`;

/** Upright pictures from the plant sheet, one per entry of the attribute spot (x, y, height, cell). */
export function plantMaterial(sheet, side) {
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet } },
        vertexShader: `attribute vec4 spot; uniform vec3 sunny; uniform vec2 right; uniform float time; varying vec2 vUv; varying float vThere; varying vec3 vTone; varying vec4 vPetals, vNow; varying vec2 vThrough; ${SIDED} ${FAR} ${LAND} ${UPRIGHT} ${WIND} ${COMING} ${OPEN} ${CHANCE} ${TONE} ${OWN} ${NOW} ${AGAINST}
            const vec3 roses[${PETALS.roses.length}] = ${list(PETALS.roses)}, bells[${PETALS.bells.length}] = ${list(PETALS.bells)};
            void main() { float treeM = spot.z * stoop(spot.xy);
                float sway = spot.w > ${CELLS.cactus}.0 - 0.5 ? 0.0 : wind(spot.xy) * position.y, tall = treeM * coming(spot); // from the cactus on they are stiff
                vec3 foot = vec3(spot.xy, land(spot.xy));
                int kind = int(spot.w + 0.5);
                vThere = open(foot, tall);
                if (vThere <= 0.0 || withered(kind)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                vNow = leavesNow(kind);
                vThrough = vec2(against(foot.xy) * position.y, faded(kind)); // through the upper leaves
                int which = int(chance(3.0) * ${PETALS.roses.length}.0);
                vTone = kind < ${TREES} ? ownTone(kind) : toneOf(spot.xy, chance(1.0), chance(2.0));
                if (kind < ${TREES} || kind >= ${CELLS.bush} && kind <= ${CELLS.berries} || kind >= ${CELLS.palm}) vTone *= sided(position.x);
                vPetals = kind == ${CELLS.roses} ? vec4(roses[which], 1.0) : kind == ${CELLS.bells} ? vec4(bells[which], 1.0) : vec4(0.0);
                vec3 place = foot + vec3(right * (position.x * (kind < ${TREES} ? girthOf() : 1.0) + sway) * tall, 0.0) + uprightAt(foot) * position.y * tall * grown() * stands(foot.xy);
                // what is wide at its foot follows the slope to either side
                if (kind >= ${CELLS.grass} && kind <= ${CELLS.berries} || kind >= ${CELLS.emberThorn}) place.z += land(spot.xy + right * position.x * tall) - foot.z;
                vec2 cell = vec2(mod(spot.w, ${side}.0), floor(spot.w / ${side}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${side}.0, 1.0 - (cell.y + 1.0 - position.y) / ${side}.0);
                ${PLACE}
            }`,
        fragmentShader: `uniform sampler2D sheet; varying vec2 vUv; varying float vThere; varying vec3 vTone; varying vec4 vPetals, vNow; varying vec2 vThrough; ${HAZE} ${SNOWY} ${LEAFY} ${SOFT}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = mix(clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0), min(1.0, 1.2 * c.a), step(0.99, vNow.a)) * vThere; // between bare twigs the air is seen
                // in the full haze nothing is left to be seen of it
                if (a < 0.05 || length(vSeen) > ends.y) discard;
                vec3 paint = c.rgb / max(c.a, 0.01); float leaf = leafy(paint);
                // petals of another colour keep the painted light and the dark line around them
                float bloom = (1.0 - leaf) * smoothstep(0.4, 0.6, max(paint.r, max(paint.g, paint.b))), petal = vPetals.a * bloom;
                leaf = max(leaf, vThrough.y * bloom);
                paint = mix(mix(paint, vPetals.rgb * (0.38 + 0.76 * dot(paint, vec3(0.3, 0.55, 0.15))), petal), softened(turnedTo(paint * vTone, vNow.rgb, vNow.a), vThrough.x * weather.x), leaf);
                gl_FragColor = vec4(hazed(snowy(paint)), a);
            }`,
        side: DoubleSide, ...CUT
    });
}

const point = (n) => n.toFixed(4), points = (row) => `float[${row.length}](${row.map(point).join(', ')})`;
/** How round the masses of leaves are: so much of their light is that of a ball of their own, the rest that of the whole crown; and how much the painted dabs stand out: the edge between sun and shade runs along them; near: so much more they do before the eye. cone: the two sides of a conifer differ more, by the light to the right, up and towards the eye. */
const ROUND = { mass: 0.38, crown: 0.42, dabs: 0.85, near: 0.45, cone: [1.7, 1, 0.7] };

/** How the fine cards of a tree near by lie: so large beside the mass or tier they come out of, and so far out of it, in parts of its size; a conifer's hang at the hem of its tiers. */
const SPRIG = { size: [0.62, 0.86], out: 0.50, hem: [0.72, 0.10] };
/** So much of a cell its picture fills. */
const FILLED = 1 - (2 * AIR.side) / CELL_PX;

/**
 * Trees with a body (three/crowns.js), one per entry of the attribute spot as above; part: which of its squares. The stem is a painted trunk that turns to the eye, lit as a round one; its limbs
 * are strips of its bark; a mass of leaves is a card that faces the eye wherever it sits on the crown, lit as a ball on a larger ball; the tiers of a conifer are cones of leaning cards.
 * Finer cards come out of them where the eye is near: they grow out of the crown and shrink back into it over a stretch of way (fine), so nothing is ever exchanged for something else.
 */
export function crownMaterial(sheet, side) {
    const four = (rows) => ({ value: rows.map((row) => new Vector4(...row)) }), firsts = TIERS.map((_, i) => TIERS.slice(0, i).reduce((sum, { cards }) => sum + cards, 0));
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet }, body: four(CROWNS.body), lit: four(CROWNS.lit), dim: four(CROWNS.dim), masses: four(CROWNS.masses),
            tier: four(TIERS.map(({ low, high, foot, head }) => [low, high, foot, head])), cut: four(TIERS.map(cutOf)), card: four(TIERS.map(({ wide, cell, cards }, i) => [wide, cell, cards, firsts[i]])) },
        vertexShader: `attribute vec4 spot; attribute float part; uniform vec3 sunny; uniform vec2 right; uniform float time, bodies; uniform float fine; uniform vec4 body[${TREES}], lit[${TREES}], dim[${TREES}], masses[${CROWNS.masses.length}], tier[${TIERS.length}], cut[${TIERS.length}], card[${TIERS.length}];
            varying vec2 vUv; varying vec3 vLit, vDim, vSoft, vBall; varying float vSun, vThere, vWhat; ${SIDED} ${FAR} ${LAND} ${UPRIGHT} ${WIND} ${OPEN} ${CHANCE} ${TONE} ${OWN} ${NOW} ${AGAINST}
            const float stemAt[8] = ${points(STEMS.flatMap(({ at }) => at))}, stemHalf[8] = ${points(STEMS.flatMap(({ half }) => half))};
            // the stem leans at its foot and bends back further up
            vec2 bent; vec2 bow(float h) { return bent * h * (1.0 - ${point(LEAN.back)} * h); }
            // across a strip on the screen; one that points at the eye does not spin
            vec2 across(vec2 along, float treeM) { along = normalize(along + vec2(0.0, 0.01 * treeM)); return vec2(along.y, -along.x); }
            // a point of the painted trunk: beside its middle, and up from its foot, 0 to 1
            vec2 trunkAt(float x, float up) { return vec2(x * ${point(FILLED)}, ${point(AIR.foot / CELL_PX)} + up * ${point(FILLED)}); }
            void main() { float treeM = spot.z * stoop(spot.xy);
                vec3 foot = vec3(spot.xy, land(spot.xy));
                int kind = int(spot.w + 0.5);
                float away = length((viewMatrix * vec4(foot, 1.0)).xyz) + 30.0 * chance(1.0), afar = smoothstep(bodies, bodies + ${FADE_M}.0, away), near = 1.0 - smoothstep(${point(COMING_OUT)} * fine, fine + 1.0, away), cell = spot.w;
                vThere = (part < -0.5 ? afar : 1.0 - afar) * open(foot, treeM);
                if (vThere <= 0.0 || part > ${STEM + CROWN}.0 - 0.5 && near <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                // what it is: 0 the painted tree, 1 bark, 2 leaves, up to 3 near by; how open to the sky, how much it faces up, how much light comes through; where on its own ball it is, and how round that is
                vWhat = part < -0.5 ? 0.0 : 1.0; vSoft = vec3(1.0, 1.0, 0.0); vBall = vec3(0.0); vSun = 0.5;
                vec3 tone = ownTone(kind);
                vec4 now = leavesNow(kind);
                vLit = mix(lit[kind].rgb * tone, now.rgb, now.a); vDim = mix(dim[kind].rgb * tone, now.rgb * ${SHADE_OF}, now.a);
                vec4 form = body[kind]; bool conifer = form.x == 0.0;
                // no tree has the growth of the next one: broad and low, or narrow and high, and its stem is bent a little
                float broad = chance(71.0), girth = girthOf(), high = mix(1.12, 0.90, broad);
                vec2 at = position.xy; float leans = 6.2832 * chance(81.0), thick = mix(0.9, 1.15, broad) * (kind == ${CELLS.poplar} ? ${point(TRUNK.poplar)} : 1.0);
                bent = vec2(cos(leans), sin(leans)) * mix(${point(LEAN.least)}, ${point(LEAN.most)}, chance(82.0)) * (conifer ? ${point(LEAN.conifer)} : 1.0);
                float faces_ = 6.2832 * chance(6.0); vec2 own = vec2(cos(faces_), sin(faces_)); // the way a conifer stands
                float sway = wind(spot.xy), tall = treeM * grown() * stands(spot.xy), sunward = against(foot.xy), n = part - ${STEM}.0, up = min(1.0, grown()) * stands(spot.xy);
                vec4 seen;
                if (part < -0.5) {
                    // the picture needs no light for its body: there its season is told
                    vLit = tone * sided(at.x); vDim = now.rgb; vSun = now.a; vSoft = vec3(1.0, faded(kind), sunward * at.y);
                    seen = viewMatrix * vec4(foot + vec3(right * (at.x * girth + sway * at.y) * treeM, 0.0) + uprightAt(foot) * at.y * tall, 1.0);
                } else if (n < -0.5) {
                    // a piece of the stem: twice the painted trunk, then only its bark up into the crown. Its foot comes out towards the eye, on the ground
                    int i = int(part + 0.5) + (conifer ? 4 : 0); bool last = part > ${STEM - 1}.0 - 0.5; float small = thick * (conifer ? ${point(TRUNK.conifer)} : 1.0), wood = mix(stemHalf[i], last && !conifer && season.w > 0.5 ? ${point(BOUGHS.end)} : stemHalf[i + 1], at.y) * thick;
                    float h = mix(stemAt[i], stemAt[i + 1], at.y), wide = last ? wood : ${point(TRUNK.wide / 2)} * small;
                    vec3 place = foot + vec3((bow(h) + right * (at.x * 2.0 * wide + sway * h * h)) * treeM, h * tall);
                    if (h == 0.0) { place.xy += normalize(cameraPosition.xy - foot.xy + 0.01) * ${point(TRUNK.out)} * small * treeM; place.z = land(place.xy); }
                    seen = viewMatrix * vec4(place, 1.0);
                    // the crown throws its shade on it, and so does the grass at its foot
                    vBall = vec3(2.0 * at.x * wide / wood, 0.0, 1.0); vSoft.x = (conifer ? mix(1.0, 0.6, smoothstep(0.08, 0.2, h)) : mix(1.0, 0.72, smoothstep(0.20, 0.46, h))) * mix(0.72, 1.0, smoothstep(0.0, 0.06, h));
                    cell = ${CELLS.trunk}.0; at = trunkAt((chance(5.0) > 0.5 ? -at.x : at.x) * (last ? 0.2 : 1.0), 0.98 * (last ? 1.0 - 0.6 * at.y : h / stemAt[conifer ? 6 : 2]));
                } else if (conifer && n > ${CROWN}.0 - 0.5) {
                    // crisp tips of boughs, at the hem of the tiers that are turned to the eye
                    float k = n - ${CROWN}.0, side = mod(k, 2.0) * 2.0 - 1.0; int row = int(k * 0.5 + 0.1);
                    // on the card that shows itself to the eye just now; where another one takes over they are drawn in
                    vec2 ahead = normalize(cameraPosition.xy - foot.xy + 0.01); float lies = faces_ + 0.5 * (chance(float(row) + 2.0) - 0.5), off = (atan(ahead.y, ahead.x) - lies) / 1.5708, card_ = floor(off + 0.5);
                    near *= 1.0 - smoothstep(0.38, 0.5, abs(off - card_));
                    vec4 lie = tier[row]; float turned = lies + 1.5708 * card_ + side * mix(0.30, 0.75, chance(k + 131.0));
                    vec2 way = vec2(cos(turned), sin(turned)), across_ = vec2(-way.y, way.x);
                    float wide = card[row].x * ${point(SPRIG.hem[0])} * mix(0.85, 1.15, chance(k + 137.0)), high = wide * 0.5, h = lie.x + high * (${point(1 - SPRIG.hem[1])} - near * (1.0 - at.y));
                    float out_ = mix(lie.z, lie.w, clamp((h - lie.x) / (lie.y - lie.x), 0.0, 1.0)) + near * mix(0.020, 0.006, at.y);
                    seen = viewMatrix * vec4(foot + vec3((bow(h) + (way * out_ + across_ * at.x * wide * near) * mix(0.90, 1.16, broad) + right * sway * h * 1.4) * treeM, h * tall), 1.0);
                    vWhat = 2.0 + near; vSun = 0.44 + 0.80 * dot(mat3(viewMatrix) * normalize(vec3(way + across_ * at.x * 1.4, 0.45)), sunny * ${vec3(ROUND.cone)});
                    vSoft = vec3(1.0, 0.75, sunward * smoothstep(0.2, 0.9, abs(at.x) + 0.45 * (1.0 - at.y)));
                    cell = ${CELLS.needles}.0; if (chance(k + 141.0) > 0.5) at.x = -at.x;
                    at = trunkAt(at.x, 0.5 * (at.y + (chance(k + 143.0) > 0.5 ? 1.0 : 0.0)));
                } else if (conifer) {
                    if (n > ${CARDS}.0 - 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                    // a card with boughs: it leans against the stem
                    int row = ${TIERS.slice(1).map((_, i) => `n < card[${i + 1}].w - 0.5 ? ${i} : `).join('')}${TIERS.length - 1};
                    vec4 lie = tier[row], piece = cut[row];
                    // seen from high above every other tier stands across the one below, so that the tree is a star and no square
                    float steep = smoothstep(0.66, 0.92, normalize(cameraPosition - foot).z), side = n - card[row].w, turned = 6.2832 * side / card[row].z + 0.5 * (chance(float(row) + 2.0) - 0.5) + mod(float(row), 2.0) * 0.7854 * steep;
                    // round the stem, each with its own place in the world: who walks past sees another side of the tree. Only the tip turns to the eye, it has no other side
                    vec2 ahead = row == ${TIERS.length - 1} ? normalize(cameraPosition.xy - foot.xy + 20.0 * vec2(right.y, -right.x)) : own, way = ahead * cos(turned) + vec2(-ahead.y, ahead.x) * sin(turned), across = vec2(-way.y, way.x);
                    float h = mix(lie.x, lie.y, at.y);
                    vec2 off = bow(h) + (way * mix(lie.z, lie.w, at.y) + across * at.x * card[row].x) * mix(0.90, 1.16, broad) + right * sway * h * 1.4;
                    seen = viewMatrix * vec4(foot + vec3(off * treeM, h * tall), 1.0);
                    // a card that is seen from its edge or from behind is left out
                    vec3 faces = normalize(vec3(way * (lie.y - lie.x), lie.z - lie.w)); float facing = dot(faces, normalize(cameraPosition - foot - vec3(way * lie.z * treeM, 0.5 * (lie.x + lie.y) * tall)));
                    vThere *= smoothstep(0.10, 0.30, facing);
                    if (vThere <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                    vec3 outward = normalize(vec3(way + across * at.x * 2.2, 0.30 + 0.9 * steep));
                    vWhat = 2.0 + near; vSun = 0.44 + 0.80 * dot(mat3(viewMatrix) * outward, sunny * ${vec3(ROUND.cone)});
                    vSoft = vec3(row == ${TIERS.length - 1} ? 1.0 : mix(1.0, 0.36, smoothstep(0.32, 0.78, at.y)), 0.60 + 0.20 * at.y, sunward * smoothstep(0.2, 0.9, abs(at.x) + 0.45 * (1.0 - at.y)));
                    cell = card[row].y;
                    if ((row > 1) != (chance(5.0) > 0.5)) at.x = -at.x; // no picture is there twice the same way round
                    at = vec2(piece.x + (at.x + 0.5) * piece.z - 0.5, piece.y + at.y * piece.w);
                } else {
                    float strip = n - ${MASSES}.0, k = n - ${CROWN}.0; bool sprig = k > -0.5, limb = !sprig && strip > -0.5;
                    if (limb && strip > ${2 * LIMBS.count}.0 - 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                    // a fine card comes out of every other mass
                    float m = sprig ? (season.w > 0.5 && kind != ${CELLS.poplar} ? mod(k, ${LIMBS.count}.0) : mod(2.0 * k + 1.0, ${MASSES - 1}.0)) : limb ? floor(strip * 0.5 + 0.1) : n;
                    vec4 mass = masses[int((chance(61.0) < 0.5 ? form.y : form.z) * ${MASSES}.0 + m + 0.5)];
                    float turned = 6.2832 * chance(2.0), which = floor(mass.w), size = fract(mass.w) * mix(0.92, 1.12, chance(m + 3.0));
                    vec3 out_ = vec3((mat2(cos(turned), sin(turned), -sin(turned), cos(turned)) * mass.xy + (vec2(chance(m + 91.0), chance(m + 97.0)) - 0.5) * 0.05) * girth, mass.z * high);
                    float h = form.x + out_.z;
                    // the limb that holds it: where it leaves the stem, its elbow, its tip
                    bool held = length(mass.xy) >= ${point(LIMBS.out)} && m < ${LIMBS.count}.0 - 0.5; vec3 size3 = vec3(treeM, treeM, tall);
                    float low = ${point(LIMBS.low)} + ${point(LIMBS.climb)} * (m + 0.8 * chance(m + 121.0) - 0.4), end = h - 0.25 * size, knee = mix(low, end, 0.42);
                    vec3 leaves = vec3(bow(low) + right * sway * low * low, low), elbow = vec3(out_.xy * 0.52 + bow(knee) + right * sway * knee, knee), tip = vec3(out_.xy * 0.9 + bow(end) + right * sway * end * 1.4, end);
                    if (limb) {
                        if (!held) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
                        // in two pieces: out of the stem, over an elbow, up into its mass
                        float t = mod(strip, 2.0) + at.y;
                        vec4 from = viewMatrix * vec4(foot + leaves * size3, 1.0), mid = viewMatrix * vec4(foot + elbow * size3, 1.0), to = viewMatrix * vec4(foot + tip * size3, 1.0);
                        vec2 side = across(t < 0.5 ? mid.xy - from.xy : t > 1.5 ? to.xy - mid.xy : to.xy - from.xy, treeM) * at.x * 2.0; bool first = t < 0.5;
                        // one that comes towards the eye grows out of the front of the stem, the others from behind it
                        float ahead = smoothstep(-0.1, 0.5, (mid.z - from.z) / distance(mid, from)), half_ = mix(${point(LIMBS.uneven)}, 1.08, chance(m + 111.0)) * (first ? ${point(LIMBS.foot)} * (1.0 - 0.9 * ahead) : t < 1.5 ? ${point(LIMBS.elbow)} : ${point(LIMBS.tip)});
                        from.z += mix(-0.03, 0.004, ahead) * treeM; seen = first ? from : t < 1.5 ? mid : to; seen.xy += side * half_ * treeM * up;
                        float on = clamp(side.x * half_ / ${point(STEMS[0].half[2])}, -1.0, 1.0);
                        vBall = vec3(first ? vec2(on, 0.0) : side, 1.0); vSoft.x = first ? 0.86 : 0.78;
                        cell = ${CELLS.trunk}.0; at = trunkAt(0.2 * at.x, 0.40 + 0.28 * t);
                    } else if (season.w > 0.5 && !sprig && m > ${MASSES}.0 - 1.5) {
                        // the heart of the crown becomes the soft tone behind it all
                        seen = viewMatrix * vec4(foot + vec3(bow(${point(BOUGHS.veil.high)}), ${point(BOUGHS.veil.high)}) * size3, 1.0);
                        seen.xy += vec2(2.0 * at.x * girth, (2.0 * at.y - 1.0) * high) * ${point(BOUGHS.veil.size)} * treeM * up; seen.z -= 0.30 * treeM;
                        vWhat = 4.0; vBall = vec3(2.0 * at.x, 2.0 * at.y - 1.0, ${point(BOUGHS.veil.much)} * (1.0 - near)); vSun = 1.0; vSoft = vec3(0.0); vLit *= ${point(BOUGHS.veil.dark)};
                    } else if (season.w > 0.5) {
                        // without leaves it is a bough on a card that lies along it, rooted in the wood
                        vec3 root = tip, way = normalize(tip - elbow); float long_ = size * ${point(BOUGHS.held)};
                        if (held && sprig) {
                            root = mix(elbow, tip, k < ${LIMBS.count}.0 - 0.5 ? 0.06 : 0.52); long_ = size * ${point(BOUGHS.fine)} * near;
                            way = normalize(way + 0.9 * (mod(k + m, 2.0) < 0.5 ? 1.0 : -1.0) * normalize(vec3(-way.y, way.x, 0.0)) + vec3(0.0, 0.0, 0.35));
                        } else if (held) way = normalize(way + vec3(0.0, 0.0, 0.25));
                        else {
                            float from_ = clamp(h - ${point(BOUGHS.steep)} * length(out_.xy), ${point(BOUGHS.low)}, ${point(BOUGHS.top)});
                            root = vec3(bow(from_) + right * sway * from_ * from_, from_);
                            vec3 to_ = vec3(out_.xy + bow(h) + right * sway * h * 1.4, max(h, from_ + 0.12)) - root;
                            if (sprig) to_.xy += 0.30 * (vec2(chance(k + 151.0), chance(k + 157.0)) - 0.5);
                            way = normalize(to_); long_ = (length(to_) + ${point(BOUGHS.beyond)} * size) * (sprig ? 0.8 * near : 1.0);
                        }
                        vec4 from = viewMatrix * vec4(foot + (root - way * ${point(BOUGHS.back)}) * size3, 1.0), to = viewMatrix * vec4(foot + (root + way * long_) * size3, 1.0);
                        // as with the limbs: one that comes towards the eye grows out of the front of the wood, the others from behind it
                        float ahead = smoothstep(-0.1, 0.5, (to.z - from.z) / max(distance(to, from), 0.001)); from.z += mix(-0.02, 0.004, ahead) * treeM;
                        seen = mix(from, to, at.y); seen.xy += across(to.xy - from.xy, treeM) * at.x * long_ * ${point(BOUGHS.wide)} * treeM * up;
                        // where the sun and the sky are, as its picture has it: across and along the card, mirrored as that is
                        vec2 along = normalize(to.xy - from.xy + vec2(0.0, 0.0001)), aside = across(along, treeM); float turned = chance(m + 83.0) > 0.5 ? -1.0 : 1.0;
                        aside = normalize(aside) * turned;
                        vWhat = 2.0 + near; vBall = vec3(dot(sunny.xy, aside), dot(sunny.xy, along), sunny.z); vSun = 1.0; vSoft = vec3(aside.y, along.y, sunward);
                        vLit = mix(${vec3(BOUGHS.wood)}, vLit, at.y); vDim = mix(${vec3(BOUGHS.wood)} * ${SHADE_OF}, vDim, at.y);
                        vec3 pale = mix(vDim, vLit, 0.55); vDim = mix(vDim, pale, (1.0 - ahead) * ${point(BOUGHS.behind)}); vLit = mix(vLit, pale, (1.0 - ahead) * ${point(BOUGHS.behind)});
                        cell = sprig ? ${CELLS.sprigs}.0 + mod(k, ${SPRIGS}.0) : ${CELLS.leaves}.0 + which;
                        at.x *= turned;
                    } else {
                        bool heart = !sprig && m > ${MASSES}.0 - 1.5;
                        // every mass moves a little on its own
                        float stir = heart ? 0.0 : 0.008 * sin(time * (1.6 + chance(m + 7.0)) + 6.2832 * chance(m + 11.0));
                        vec2 off = vec2(at.x, at.y - 0.5) * 2.0;
                        float hangs = dot(out_.xy, right) * -1.3 + (chance(m + 20.0) - 0.5) * 0.35; // the masses at the sides hang outwards
                        vec2 ball = vec2(off.x * cos(hangs) - off.y * sin(hangs), off.x * sin(hangs) + off.y * cos(hangs));
                        seen = viewMatrix * vec4(foot + vec3((out_.xy + bow(h) + right * (sway * h * 1.4 + stir)) * treeM, (h + stir * 0.7) * tall), 1.0);
                        if (sprig) {
                            // towards the rim of the crown and the light, before the mass it belongs to
                            vec2 rim = vec2(dot(out_.xy, right), out_.z) + vec2(0.12, 0.30) * sunny.xy + 0.08 * (vec2(chance(k + 151.0), chance(k + 157.0)) - 0.5);
                            seen.xyz += vec3(normalize(rim) * ${point(SPRIG.out)}, 0.35) * size * near * treeM * up;
                            size *= mix(${SPRIG.size.map(point)}, chance(k + 161.0)) * near;
                        }
                        seen.xy += ball * size * treeM * up;
                        vec3 outward = normalize(vec3(out_.xy, out_.z * 0.9 + 0.05));
                        vWhat = 2.0 + near; vBall = vec3(ball, ${point(ROUND.mass)}); vSun = 0.42 + ${point(ROUND.crown)} * dot(mat3(viewMatrix) * outward, sunny);
                        // underneath and in the heart little light comes in; at the rim of the crown it shines through the leaves
                        vec2 aside = vec2(dot(out_.xy, right) + ball.x * size, out_.z + ball.y * size) / 0.36;
                        vSoft = heart ? vec3(0.40, 0.3, 0.0) : vec3(mix(0.40, 1.0, smoothstep(-0.85, 0.35, aside.y)), 0.5 + 0.35 * outward.z + 0.15 * ball.y, sunward * smoothstep(0.45, 1.05, length(aside)));
                        if (heart) vSun = 0.02;
                        // some of them are hung with fruit or petals; mirrored, every card is two
                        cell = sprig ? ${CELLS.sprigs}.0 + mod(k, ${SPRIGS}.0) : form.w > 0.0 && (kind == ${CELLS.apple} || faded(kind) < 0.5) && mod(m, 2.0) < 0.5 ? (faded(kind) > 0.5 ? ${CELLS.petals}.0 : form.w) + mod(m * 0.5, ${HUNG}.0) : ${CELLS.leaves}.0 + which;
                        if (chance(m + 83.0) > 0.5) at.x = -at.x;
                    }
                }
                vec2 place = vec2(mod(cell, ${side}.0), floor(cell / ${side}.0));
                vUv = vec2((place.x + 0.5 + at.x) / ${side}.0, 1.0 - (place.y + 1.0 - at.y) / ${side}.0);
                vSeen = seen.xyz; gl_Position = projectionMatrix * seen;
            }`,
        fragmentShader: `uniform sampler2D sheet; uniform vec3 sunny; varying vec2 vUv; varying vec3 vLit, vDim, vSoft, vBall; varying float vSun, vThere, vWhat; ${HAZE} ${SNOWY} ${LEAFY} ${SOFT} ${BARE_BOUGH}
            void main() {
                vec4 c = texture2D(sheet, vUv);
                float a = mix(clamp((c.a - 0.5) / max(fwidth(c.a), 0.0001) + 0.5, 0.0, 1.0), min(1.0, 1.2 * c.a), season.w * (vWhat < 0.5 ? step(0.99, vSun) : step(1.5, vWhat) * step(0.01, vBall.z))) * vThere; // between bare twigs the air is seen
                if (vWhat > 3.5) { // the soft tone behind a bare crown: uneven at its rim, as the twigs are
                    vec2 o = vBall.xy; float rim = length(o) + 0.07 * sin(7.0 * atan(o.y, o.x) + 9.0 * vUv.x) + 0.05 * sin(15.0 * atan(o.y, o.x));
                    a = vBall.z * (1.0 - smoothstep(0.45, 1.0, rim)) * vThere;
                    if (a < 0.02 || length(vSeen) > ends.y) discard;
                    gl_FragColor = vec4(hazed(mix(vLit, vec3(0.92, 0.96, 1.0), 0.35 * weather.w)), a); return;
                }
                if (a < 0.05 || length(vSeen) > ends.y) discard;
                vec3 paint = c.rgb / max(c.a, 0.01);
                float ball = dot(vec3(vBall.xy, sqrt(max(0.0, 1.0 - dot(vBall.xy, vBall.xy)))), sunny) * vBall.z;
                if (vWhat > 1.5) {
                    float tone = paint.g, sun = vSun + ball;
                    if (season.w > 0.5 && paint.b < 0.10) paint = bare(paint.rg * 2.0 - 1.0);
                    else if (paint.r - paint.b > 0.08) paint = mix(paint * mix(vec3(0.62, 0.66, 0.80), vec3(1.05, 1.02, 0.96), smoothstep(0.2, 0.9, sun)), vec3(0.92, 0.96, 1.0), 0.3 * weather.w * smoothstep(0.5, 0.8, sun)); // fruit and petals
                    else {
                        paint = leavesOf(vLit, vDim, sun + (tone - 0.52) * (${point(ROUND.dabs)} + ${point(ROUND.near)} * (vWhat - 2.0)), vSoft.x * mix(${SOFTLY.pocket.toFixed(2)}, 1.0, smoothstep(0.10, 0.40, tone)), vSoft.y, vSoft.z * tone * weather.x);
                        // snow lies where the light falls on it
                        paint = mix(paint, vec3(0.92, 0.96, 1.0), 0.88 * weather.w * smoothstep(0.50, 0.72, vSoft.y * 0.75 + (tone - 0.5) * 0.9));
                    }
                }
                else if (vWhat > 0.5) paint = mix(paint * mix(${vec3(BARK.dim)}, ${vec3(BARK.lit)}, smoothstep(-0.1, 0.9, ball)) * vSoft.x, vec3(0.92, 0.96, 1.0), 0.8 * weather.w * smoothstep(0.35, 0.65, vBall.y));
                else paint = snowy(mix(paint, softened(turnedTo(paint * vLit, vDim, vSun), vSoft.z * weather.x), max(leafy(paint), vSoft.y * smoothstep(0.4, 0.6, max(paint.r, max(paint.g, paint.b))))));
                gl_FragColor = vec4(hazed(paint), a);
            }`,
        side: DoubleSide, ...CUT
    });
}

/** A bush is as deep as it is wide: its shade is a round one under it, drawn out along the light. round: how far it reaches to all sides; long: how far it is drawn out, both as shares of the width of its picture. */
const BUSHY = { round: 0.36, long: 0.22 };

/** The soft shadow at the foot of every plant; same attribute spot. */
export function shadowMaterial(sheet, side) {
    return new ShaderMaterial({
        uniforms: { ...shared, sheet: { value: sheet } },
        vertexShader: `attribute vec4 spot; uniform vec2 falls; uniform vec4 season; varying vec2 vUv, vShade; varying vec3 vBush; ${FAR} ${LAND} ${COMING} ${OPEN}
            void main() { float treeM = spot.z * stoop(spot.xy);
                float tall = treeM * coming(spot) * min(1.0, grown());
                // a ghost has a faint one; and the foot of the painting is cut off straight
                vShade = vec2(max(apart(vec3(spot.xy, land(spot.xy)), tall), ${SEE_THROUGH ? GHOST.toFixed(2) : '0.0'}), position.y);
                vBush = vec3(position.x, mix(-0.5, ${(0.5 + BUSHY.long).toFixed(2)}, position.y), spot.w > ${CELLS.bush}.0 - 0.5 && spot.w < ${CELLS.berries}.5 ? 1.0 : spot.w < ${TREES - 1}.5 && abs(spot.w - ${CELLS.fir}.0) > 0.5 && abs(spot.w - ${CELLS.spruce}.0) > 0.5 ? -season.w : 0.0);
                float long_ = length(falls); vec2 at = spot.xy + (vec2(-falls.y, falls.x) / long_ * position.x + falls * (vBush.z > 0.5 ? vBush.y / long_ : position.y)) * tall; vec3 place = vec3(at, land(at)); ${PLACE}
                vec2 cell = vec2(mod(spot.w, ${side}.0), floor(spot.w / ${side}.0));
                vUv = vec2((cell.x + 0.5 + position.x) / ${side}.0, 1.0 - (cell.y + 1.0 - position.y) / ${side}.0);
                // a hair nearer to the eye at the same point of the screen: the land under it may bend
                gl_Position = projectionMatrix * vec4(seen.xyz * 0.996, 1.0);
            }`,
        fragmentShader: `uniform sampler2D sheet; uniform float lamps; varying vec2 vUv, vShade; varying vec3 vBush; ${HAZE}
            float bushy() { return smoothstep(0.0, 0.04, ${BUSHY.round} - length(vec2(vBush.x, vBush.y - clamp(vBush.y, 0.0, ${BUSHY.long}))) + 0.012 * (sin(vBush.x * 47.0) + sin(vBush.y * 43.0))); }
            // that of bare twigs is thin
            float painted() { float there = texture2D(sheet, vUv, 1.0).a; return smoothstep(0.0, 0.07, vShade.y) * (vBush.z < -0.5 ? 0.75 * there : smoothstep(0.25, 0.75, there)); }
            void main() { float a = 0.42 * vShade.x * (vBush.z > 0.5 ? bushy() : painted()) * weather.x * (1.0 - 0.6 * lamps) * (1.0 - far()); if (a < 0.06) discard; gl_FragColor = vec4(0.05, 0.18, 0.24, a); }`,
        transparent: true, depthWrite: false, side: DoubleSide, ...ONCE
    });
}
