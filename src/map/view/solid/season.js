// The season in the shaders of the real map (three/seasons.js). It is told as a uniform and never written into their words: those stay the same from day to day (shaders.js).
import { BUSHES, LAWN, SHADED, SIDES, STRAW, TURNED, TWIGS, YOUNG } from '../../three/seasons.js';

const vec3 = (row) => `vec3(${row.map((one) => one.toFixed(3)).join(', ')})`;
/**
 * season: spring, autumn, winter, and 1 when the trees are bare (seasonMix).
 * lush(c): how green a colour is; inSeason(c): meadows and hedges as they are now, all that is not green stays; turnedTo(c, now, much): a painted leaf in the colour `now`, its light and shade stay;
 * dried(c): grass that stands high; leafIn(own): the colour of the leaves of one tree in autumn, own: 0 .. 1.
 */
export const SEASON = `uniform vec4 season;
    float lush(vec3 c) { return smoothstep(0.0, 0.10, c.g - max(c.b, c.r * 0.96)); }
    vec3 inSeason(vec3 c) {
        float tone = dot(c, vec3(0.30, 0.59, 0.11));
        vec3 now = mix(c, c * ${vec3(LAWN.spring)}, season.x);
        now = mix(now, tone * ${vec3(LAWN.autumn.tone)}, ${LAWN.autumn.much.toFixed(2)} * season.y);
        return mix(c, mix(now, tone * ${vec3(LAWN.winter.tone)}, ${LAWN.winter.much.toFixed(2)} * season.z), lush(c));
    }
    vec3 turnedTo(vec3 c, vec3 now, float much) { return mix(c, now * (0.22 + 1.42 * dot(c, vec3(0.30, 0.59, 0.11))), much); }
    vec3 leafIn(float own) {
        const vec3 turned[${TURNED.length}] = vec3[${TURNED.length}](${TURNED.map(vec3).join(', ')});
        return turned[int(own * ${(TURNED.length - 0.001).toFixed(3)})];
    }
    vec3 dried(vec3 c) { return turnedTo(c, ${vec3(STRAW)}, max(0.35 * season.y, 0.72 * season.z)); }
    // a wood from afar: broad: how much of it is broad trees there, own: which colour they have in autumn
    vec3 woodIn(vec3 c, float broad, float own) { return turnedTo(turnedTo(c, leafIn(own), 0.85 * broad * season.y * (1.0 - season.w)), ${vec3(TWIGS)}, 0.85 * broad * season.w); }`;

/** For the plants (plant-materials.js), after CHANCE: leavesNow(which cell): the colour its leaves have now and how far they have it. trees: so many cells are trees; conifers: those of them that stay green; bushes: from, to; dry: from, to. */
export const LEAVES_NOW = ({ trees, conifers, bushes, dry }) => `vec4 leavesNow(int kind) {
        float own = chance(43.0), when = 0.5 * chance(47.0); // one tree turns earlier than the next one
        float now = smoothstep(when, when + 0.45, season.y);
        if (kind < ${trees}) {
            if (${conifers.map((one) => `kind == ${one}`).join(' || ')}) return vec4(0.0);
            return season.w > 0.5 ? vec4(${vec3(TWIGS)} * (0.92 + 0.16 * own), 1.0) : season.y > 0.0 ? vec4(leafIn(own), 0.92 * now) : vec4(${vec3(YOUNG)}, 0.30 * season.x);
        }
        if (kind >= ${bushes[0]} && kind <= ${bushes[1]}) {
            if (own < ${BUSHES.evergreen.toFixed(2)}) return vec4(0.0);
            return season.w > 0.5 ? vec4(${vec3(TWIGS)}, ${BUSHES.much.toFixed(2)}) : season.y > 0.0 ? vec4(leafIn(own), ${BUSHES.much.toFixed(2)} * now) : vec4(${vec3(YOUNG)}, 0.25 * season.x);
        }
        if (kind >= ${dry[0]} && kind <= ${dry[1]}) return vec4(${vec3(STRAW)}, max(0.45 * season.y, 0.80 * season.z));
        return vec4(0.0);
    }`;
export const SHADE_OF = vec3(SHADED);
/** A bare bough as its picture tells its form (twigs.js); looks: where its surface looks, across and along the card. vBall: where the sun is as seen from there, vSoft: where the sky is and how much the sun shines towards the eye.
 * As in an animated film: a sunny and a shady side with an edge between them, a dark line along the far side; snow lies on what looks up. */
export const BARE_BOUGH = `vec3 bare(vec2 looks) {
        float sun = dot(vec3(looks, sqrt(max(0.0, 1.0 - dot(looks, looks)))), vBall);
        vec3 wood = mix(vDim * ${SIDES.shade.toFixed(2)}, vLit * ${vec3(SIDES.lit)}, smoothstep(${SIDES.edge.map((one) => one.toFixed(2)).join(', ')}, sun)) * mix(${SIDES.line.toFixed(2)}, 1.0, smoothstep(-0.75, -0.35, sun));
        return mix(wood, vec3(0.92, 0.96, 1.0), 0.94 * weather.w * smoothstep(0.05, 0.45, dot(looks, vSoft.xy) + 0.12));
    }`;
