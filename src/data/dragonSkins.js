// Another skin than the painted one, on the 3D form of a dragon (src/dragons/form/laid.js, form/hided.js): its rows run along the spine and along each limb.

/**
 * form: 1 round beads side by side, 2 keeled plates in rows along the back and round scales on its sides, 3 moss, 4 fine grains with larger ones among them, in bands with a pale line along its side, 0 only smooth; size: of one of them, heights; deep: how far it stands out, 0..1; plain: how much of the scales painted on its form goes away, 0..1
 * tints: how unlike each other they are, dapples: how much darker some groups of them are
 */
export const SKINS = {
    beads: { form: 1, size: 0.021, deep: 1, plain: 0.9, tints: 0.16, dapples: 0.34 }, // Gila monster, Mexican beaded lizard
    gator: { form: 2, size: 0.027, deep: 1, plain: 0.9, tints: 0.12, dapples: 0.1 }, // alligator
    moss: { form: 3, size: 0.21, deep: 1, plain: 1, tints: 0, dapples: 0 }, // over moss that is painted there, and all down the back; size: of the picture of it, moss.webp
    chameleon: { form: 4, size: 0.0085, deep: 0.85, plain: 0.92, tints: 0.12, dapples: 0.72 }, // chameleon; dapples: how strong its bands are
    smooth: { form: 0, size: 0.03, deep: 0, plain: 0.95, tints: 0, dapples: 0 }, // newt
};

/** What each kind has by nature, if not what is painted on it. */
export const KIND_SKINS = { sandschnauz: 'beads', perlenauge: 'beads', seerosenschweif: 'gator', moosruecken: 'moss' };

/** What a wild one may be born with; none over what its kind is known by: cracks that glow, dots, stripes, stones, moss, fur. */
const KEPT = ['kohlebauch', 'plitschling', 'flackerschweif', 'kieselkopf', 'felsenpurzel', 'moosruecken', 'schneeflitz', 'pilzhuetchen'], BORN_WITH = ['chameleon', 'chameleon', 'beads', 'gator'];
export const skinsFor = (species) => (KEPT.includes(species) ? [] : BORN_WITH.filter((name) => name !== KIND_SKINS[species]));

/** -> one of SKINS or null. look.skin: a name or 'none' */
export const skinnedAs = ({ species, look }) => { const name = look?.skin ?? KIND_SKINS[species]; return Object.hasOwn(SKINS, name ?? '') ? SKINS[name] : null; };
