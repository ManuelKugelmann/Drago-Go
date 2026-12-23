// One rigged dragon: its state, and the proportions and motion profile that follow from category,
// species, individual seed, growth and mood. All chance comes from the dragon's own seeded generator.
import { ELEMENTS } from '../../data/dragonElements.js';
import { hashText, seeded } from '../random.js';
import { rigColors } from './colors.js';
import { CATEGORY_RIGS, FALLBACK_CATEGORY } from './kinds.js';
import { TAU, clamp, lerp, mixSet } from './math.js';
import { ADULT, MOODS, M_ADULT, M_YOUNG, YOUNG } from './shapes.js';

export const DEPTH = 700; // depth units of the rig's floor; only the food position uses it
export const DEFAULT_GROWTH = 0.3; // 0 = hatchling, 1 = elder
const FACING = -0.6; // resting heading: a front diagonal, looking to the right
const COMPACT_FACING = -1.05; // turned further towards the viewer, so the body is short on screen

const SPECIES_SHAPE = ['neckLen', 'tailLen', 'wing', 'horn', 'snout', 'headR', 'spike', 'legU'];
const INDIVIDUAL_SHAPE = ['neckLen', 'tailLen', 'wing', 'horn', 'legU'];
const SPECIES_HUE = 30; // degrees a species may sit away from its category palette
const INDIVIDUAL_HUE = 14;
const SPECIES_TONE = 0.5; // how far a species may be lighter or darker than its category palette
const INDIVIDUAL_TONE = 0.12;

const knownMood = (mood) => (MOODS[mood] ? mood : 'calm');

// The dragon's own mood from now on; a running cheer ends first.
export function setMood(d, mood) {
    d.baseMood = knownMood(mood);
    if (!(d.cheer > 0)) d.mood = d.baseMood;
}

// dragon: { seed, species, category } (a spawned dragon or a stored friend).
/** How the dragon holds itself: 'stand', 'sit' or 'lie'. It eases into it. */
export function setPose(d, pose) {
    d.poseT.sit = pose === 'sit' ? 1 : 0;
    d.poseT.lie = pose === 'lie' ? 1 : 0;
}

/** Which way the dragon looks: 'right' (as it stands by default) or 'left'. It turns round on its spot. */
export function setFacing(d, side) {
    d.thT = side === 'left' ? Math.PI - d.facing : d.facing;
}

/** True while the dragon is still turning or easing into the pose it was told to take. */
export function settling(d) {
    return Math.abs(Math.sin((d.thT - d.th) / 2)) > 0.005 || d.pose.sit !== d.poseT.sit || d.pose.lie !== d.poseT.lie;
}

// compact: a pose that fills a square, turned to the viewer with the tail curled in.
export function createDragon(dragon, { growth = DEFAULT_GROWTH, mood = 'calm', compact = false } = {}) {
    const facing = compact ? COMPACT_FACING : FACING;
    const rig = CATEGORY_RIGS[dragon.category] ?? CATEGORY_RIGS[FALLBACK_CATEGORY];
    const kind = seeded(hashText(dragon.species));
    const R = seeded((dragon.seed ^ hashText(dragon.species)) >>> 0);
    const ind = {};
    SPECIES_SHAPE.forEach((k) => { ind[k] = 0.86 + kind() * 0.28; });
    INDIVIDUAL_SHAPE.forEach((k) => { ind[k] *= 0.93 + R() * 0.14; });
    ind.legL = ind.legU;
    const hue = (kind() - 0.5) * SPECIES_HUE + (R() - 0.5) * INDIVIDUAL_HUE;
    const tone = (kind() - 0.5) * SPECIES_TONE + (R() - 0.5) * INDIVIDUAL_TONE;
    const baseMood = knownMood(mood), element = ELEMENTS[dragon.look?.element]; // in the colours of an element all species are alike
    const colors = element ? rigColors({ ...rig.c, body: element.body, belly: element.belly, wing: element.wing, accent: element.horns }, 0, tone / 2) : rigColors(rig.c, hue, tone);
    return {
        t: { ...rig, ...colors }, ind, g: clamp(growth, 0, 1), rng: R, rand: (a, b) => a + R() * (b - a),
        muscle: clamp(rig.build[0] + (kind() - 0.5) * 0.3, 0, 1), fat: clamp(rig.build[1] + (kind() - 0.5) * 0.3 + (R() - 0.5) * 0.1, 0, 1),
        x: 0, z: 0.5, facing, th: facing, thT: facing, curl: compact ? 1 : 0, state: 'idle', speed: 0, phase: R(), mv: 0,
        look: { x: 0, y: 0 }, lookT: { x: 0, y: 0 }, head: null, tail: null, wing: 0, stretch: 0, jaw: 0, breath: 0,
        blink: 0, blinkT: 1 + R() * 3, clock: R() * 10, seed: R() * TAU, fr: null,
        mood: baseMood, baseMood, cheer: 0, emote: { t: 0, kind: 'calm' }, pose: { crouch: 0, sit: 0, lie: 0, eat: 0, air: 0 },
        poseT: { crouch: 0, sit: 0, lie: 0, eat: 0, air: 0 }, E: { crouch: 0, sit: 0, lie: 0, eat: 0, air: 0 }, alt: 0, altV: 0, br: R() * TAU, flapPh: 0,
        play: null, hitK: 0, hitU: 0, eatLift: 1,
        // nobody stands or hangs perfectly evenly: each leg, wing and the tail get their own small offset
        asym: { leg: [0, 1, 2, 3].map(() => ({ a: (R() - 0.5) * 0.18, h: (R() - 0.5) * 0.09, k: 0.75 + R() * 0.5, ph: R() * TAU })), wing: [(R() - 0.5) * 0.16, (R() - 0.5) * 0.16], tail: (R() - 0.5) * 0.6, lean: (R() - 0.5) * 0.8 },
        landT: 9, lk2: 0, dang: { a: 0, h: 0, va: 0, vh: 0 }, landK: 0, beatA: 1, gliding: false, descend: false, eye: 1, kn: [], dt: 0.016, leapU: 0,
        lastFood: null, flyK: 0, leapK: 0, climb: 0, food: null, sub: '', leap: null, sleepSide: 1, yawn: 0, chomp: 0, bite: 0, jawT: 0,
    };
}

export function props(d) {
    const P = mixSet(YOUNG, ADULT, d.g), k = 0.5 + 0.5 * d.g;        // hatchlings of all types look more alike
    for (const key in d.t.p) P[key] *= lerp(1, d.t.p[key], k);
    for (const key in d.ind) P[key] *= d.ind[key];                    // seeded offsets per species and individual
    P.fat = clamp(d.fat + (1 - d.g) * 0.25, 0, 1.3); P.muscle = d.muscle * lerp(0.35, 1, d.g);      // hatchlings are chubbier and softer
    return P;
}

// Mood changes rhythm, posture and step style on top of size and type.
export function motion(d) {
    const M = mixSet(M_YOUNG, M_ADULT, d.g), mo = MOODS[d.mood];
    for (const key in d.t.m) M[key] *= d.t.m[key];
    M.cadence *= mo.tempo; M.fidget *= mo.fidget; M.wag *= mo.wag; M.wagSp *= mo.wagSp; M.lift *= mo.lift; M.swingPow *= mo.swing; M.bob *= mo.bob;
    M.holdMin *= mo.hold; M.holdMax *= mo.hold; M.mo = mo; M.dur = lerp(0.28, 0.95, d.g) / mo.tempo;     // length of a pose change
    return M;
}

// Pose changes run through an easing curve chosen by type and softened by size.
export function easeOf(d, p) {
    p = clamp(p, 0, 1); let e;
    const k = d.t.ease, ioc = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), back = (t, o) => 1 + (o + 1) * Math.pow(t - 1, 3) + o * Math.pow(t - 1, 2);
    if (k === 'back') e = back(p, 1.9);
    else if (k === 'expo') e = p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
    else if (k === 'sine') e = -(Math.cos(Math.PI * p) - 1) / 2;
    else if (k === 'steps') e = Math.round(ioc(p) * 4) / 4;
    else { const q = clamp((p - 0.15) / 0.85, 0, 1); e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; }
    return lerp(lerp(e, ioc(p), d.g * 0.6), back(p, 2.4), (1 - d.g) * 0.5);     // elders ease in and out, hatchlings overshoot
}
