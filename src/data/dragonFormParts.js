// What the parts of a dragon's look (dragonHeads.js, dragonTailTips.js, dragonBackFins.js, dragonFins.js, dragonClaws.js) are on a 3D form (src/dragons/form/parts.js).
// The numbers of a painting stay where they are; here is only what a painting has no word for. Lengths: 1 is the height of the dragon without its horns.

/** What 1 is for the horns, which are measured on the line of a painted skull. */
export const SKULL = 0.31;
/** Their roots lie so deep in the head. */
export const SEAT = 0.055;
/** The hide that has grown up round the root of a horn or a tail tip: how much wider than that it is, how high it reaches, how uneven its edge is, how many rows of small scales it has. */
export const COLLAR = { horn: { wide: 1.2, high: 0.02, uneven: 0.013, folds: 3 }, tail: { wide: 1.05, high: 0.022, uneven: 0.014, folds: 3 } };
/** Kinds whose tail rolls in at its end while they stand or walk: radians for every one of its bones, below 0 towards the back. */
export const TAIL_CURLS = { flackerschweif: [0, 0.05, 0.15, 0.1, -0.75, -1.25] };
/** The same for hatchlings whose tail would go through what they wear on their head; it unrolls while they grow from the one to the other. */
export const SMALL_CURLS = { pilzhuetchen: { grown: [0.3, 0.38], curls: [0.2, 0.5, 0.2, -0.4, -1.2, -1.6] } };
/** species, growth: 0..1, left out: grown up -> radians for each bone of its tail, or undefined */
export function curlsOf(species, growth = 1) {
    const small = SMALL_CURLS[species], much = small ? Math.min(1, Math.max(0, (small.grown[1] - growth) / (small.grown[1] - small.grown[0]))) : 0;
    return much > 0 ? small.curls.map((curl) => curl * much) : TAIL_CURLS[species];
}
/** How far horns stand off to the side, at the root and at the tip: 0 straight up, 1 half a right angle; and so much more their branches, or from the front nobody sees them. */
/** What is different of a pair of horns (data/dragonHeads.js) on a 3D form: the buds are round and short there, not little sticks; collar: the hide round them, instead of the one of COLLAR, ends low and even, or it stands off like a husk. */
export const FORM_PAIRS = { buds: { long: 0.105, wide: 0.86, blunt: 0.9, collar: { wide: 1.03, high: -0.006, uneven: 0.003, folds: 2 } } };
export const SPREAD = { others: [0.38, 0.3], big: [0.45, 0.5], ram: [0.75, 0.5], ibex: [0.3, 0.42], antelope: [0.24, 0.5], bull: [1.5, 0.7], antlers: [0.55, 0.7], buds: [0.4, 0.3], storm: [0.42, 0.34, 1.1], moon: [1.05, -0.75] };
/** The horn on its brow: so far before the roots of the pair, and so much smaller than its number says (it is measured on the same line). */
export const BROW = { ahead: 0.09, size: 0.85 };
/** The frill of a shield: thin skin over ribs in a half circle behind the head. to: degrees from straight up, out to the side; root: where it begins, from its middle; sides: how much shorter it is there; bay: [share of the way to the next rib, how long there, how pale]; pale: what its skin has more than the hide, so much of it. */
export const SHIELD = { ribs: 9, to: 114, root: 0.05, long: 0.25, sides: 0.28, behind: 0.09, lean: 0.55, thick: 0.007, bay: [[0, 1, 0], [0.16, 0.93, 0.85], [0.5, 0.84, 1], [0.84, 0.93, 0.85]], pale: [[0.95, 0.92, 0.88], 0.34] };

/** Tail tips. blades: flat leaves [degrees off the way of the tail, long, wide]; knob: a thick end with [along, wide] steps. bend: how far a blade bends back, degrees */
export const TIPS = {
    spade: { blades: [[0, 0.2, 0.085]], flat: 0.2, bend: 0 },
    fan: { blades: [[-58, 0.15, 0.036], [-29, 0.185, 0.04], [0, 0.2, 0.042], [29, 0.185, 0.04], [58, 0.15, 0.036]], flat: 0.22, bend: 10 },
    club: { knob: [[0, 0.03], [0.035, 0.06], [0.08, 0.078], [0.125, 0.062], [0.15, 0.012]], studs: 5 },
    tuft: { blades: [[-34, 0.13, 0.026], [-12, 0.19, 0.032], [10, 0.21, 0.032], [32, 0.15, 0.028]], flat: 0.5, bend: 34 },
};

/** Fins along the back. high: at the highest place, over: how it rises from the neck to the tail; of: which colour of the dragon they have. */
export const BACK = { sail: { high: 0.15, over: [0.3, 0.6, 0.8, 0.95, 1, 0.9, 0.7, 0.5, 0.3, 0.12], rays: 12, from: 0.12, to: 0.97 }, plates: { high: 0.12, over: [0.5, 0.7, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.3], count: 13, wide: 0.05, from: 0.1, to: 0.96 } };

/** The fin behind each cheek: its root from the eye, [back, down, out], first and last ray; long: of the longest ray. */
export const CHEEK = { from: [0.17, -0.03, 0.045], to: [0.13, 0.12, 0.05], turn: [-38, 50], long: 0.19, out: 0.75 };

/** What grows on it is made of this (OKLab), where the table of colours counts something else among the horns: the red cap. */
export const HORN_COLOURS = { pilzhuetchen: [0.531, 0.043, 0.041] };
/** The thorns on the middle of its head that a kind has by nature: like its horns. bend: degrees they turn back. */
export const CROWN = { bend: 46, grain: { frostling: 'faceted', zapfenzahn: 'faceted', glitzerfirn: 'faceted' } };

/** How the build differs from the paintings: so much rounder (above 0) or slimmer each part is round its bones; arms: so much longer. */
export const BUILD = { round: { hip: -0.15, tail1: -0.15, tail2: -0.1, hind1: -0.08, chest: 0.05, fore1: 0.16, fore2: 0.16, fore3: 0.1 }, arms: 0.15 };

/** What age does to a face: [the youngest, a fully grown one]. snout: how far it moves ahead, a share of a cell of the sheet, horns: how long they are, brow: how thick it is drawn, browLong: how long. The youngest have the fewest lines: hollows: shade round the eyes, skin: how deep its scales are. */
export const AGES = { snout: [-0.012, 0.022], horns: [0.46, 1.12], brow: [0.7, 1.3], eye: [0.02, -0.05], lid: [-0.05, 0.09], browLong: [0.58, 1], hollows: [0.5, 1], skin: [0.9, 1] };
/** What age does to its body besides: [a hatchling, an old one]. neck: px of the painting it is longer, head, belly, wings, horns: shares they are larger, tail, arms: shares they are shorter. */
export const AGE_BODY = { neck: [-26, -12], head: [0.06, 0.02], belly: [0.2, 0.12], wings: [-0.3, 0.05], tail: [0.2, 0], arms: [0.2, 0], horns: [0, 0.28] };
/** The egg tooth (look.eggTooth) it has knocked its shell open with: a small matt point of old ivory on top of the tip of its snout, a few days long. faces: where the skin under it looks, ahead and up, bend: degrees it turns back, long, wide: heights. */
export const EGG_TOOTH = { faces: [0.62, 0.78], bend: 14, long: 0.017, wide: 0.0078, blunt: 0.3, lit: [0.86, 0.79, 0.65], dark: [0.62, 0.52, 0.4] };
/** What an old one has more of in its face than a grown one, as in AGES; grey: how pale its muzzle and its brows get, sprouts: how much larger what grows on it is. */
export const OLD = { eye: -0.04, lid: 0.1, browLong: 0.2, hollows: -0.2, skin: 0.35, grey: 0.75, sprouts: 0.2 };
/** So much longer than their form has them are the horns of a kind, seen from the front they were stubs. */
export const LONGER_HORNS = { frostling: 1.3, glutnase: 1.8 };
/** How far the corner of the mouth goes up, by nature: no two natures smile the same. */
export const SMIRKS = { calm: 0.045, happy: 0.054, proud: 0.041, curious: 0.049, shy: 0.042 };
/** Claws that are longer, skin between the toes (so far to their tips), hooves instead of claws. */
export const FEET = { long: { long: 1.75, wide: 1.1 }, webbed: { reach: 0.9, back: 0.05 }, hooves: { long: 0.07, wide: 0.036, back: 0.3 } };

/** The shapes of the eyes (dragonEyeShapes.js), added to the eyes of the form: slant: the outer corner higher, fierce: the lid lower at the nose, lid: lower all over, low: the lower lid higher, point: its corners pointed, high: how much less high it is, heavy: a thick lid with a deep fold. */
export const LOOKS = {
    bold: { slant: 0.12, fierce: 0.14, lid: 0.04 },
    dreamy: { slant: -0.08, lid: 0.18 },
    gentle: { slant: -0.15, lid: 0.05 },
    almond: { slant: 0.17, point: 0.75, high: 0.14, low: 0.06 },
    narrow: { slant: 0.02, lid: 0.09, low: 0.1, high: 0.11, point: 0.4 },
    drooping: { slant: -0.3, lid: 0.12, low: 0.05, point: 0.2 },
    slanted: { slant: 0.36, fierce: 0.1, point: 0.35 },
    heavy: { slant: -0.06, lid: 0.18, heavy: 1 },
};

/** Fins that grow on one side only: the same flower twice looks made, not grown. */
export const LONE = ['grass', 'flower'];
