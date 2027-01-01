// How old a wild dragon is, and how it differs from others of its kind: not all of them are children, and not all look the same. Both are told by its
// own number, so the same dragon is as old on the map, when it is met, and when it joins: then this is the experience it brings along (growth.js). Pure.
import { EYE_SHAPES } from '../data/dragonEyeShapes.js';
import { COATS, STYLES, WILD_ELEMENTS } from '../data/dragonElements.js';
import { BORN, wingTypesOf } from '../data/dragonBuilds.js';
import { GROWN } from '../data/dragonHeads.js';
import { BORN_HEADS, OTHER_HEADED } from '../data/dragonHeadShapes.js';
import { LASHES } from '../data/dragonLashes.js';
import { SPECIES } from '../data/dragons.js';
import { MANE_COLOURS } from '../data/dragonManes.js';
import { coatOf, marksFor } from '../data/dragonMarks.js';
import { SHAPES } from '../data/dragonShapes.js';
import { BUILDS, STATURES } from '../data/dragonStatures.js';
import { HORNS, hornsFor, thingsFor, WING_SHAPES, WINGS } from '../data/dragonWears.js';
import { baseFor, grownFor } from '../dragons/painted/heads/place.js';
import { backFinsFor } from '../dragons/painted/backs/place.js';
import { clawsFor } from '../dragons/painted/claws/place.js';
import { finsFor } from '../dragons/painted/fins/place.js';
import { irisesFor } from '../dragons/painted/irises/place.js';
import { skinsFor } from '../data/dragonSkins.js';
import { snoutsFor } from '../dragons/painted/snout.js';
import { tipsFor } from '../dragons/painted/tails/place.js';
import { builtAtBirth, mushroomAtBirth, sortAtBirth, typicalAtBirth, wingsLike } from '../dragons/form/born.js';
import { variedAtBirth } from '../dragons/form/varied.js';
import { looksOf, paintingOf } from '../dragons/kinds.js';
import { hashText, seeded } from '../dragons/random.js';
import { growthOf, OLD_FROM, OLDEST } from './growth.js';

/** Out of a hundred, and with how much experience: two in five are children, one in three is young, one in five grown; none of those is at the top level: each can still grow. A few are old and wise. */
const KINDS = [[42, 0, 45], [32, 270, 600], [20, 860, 1000], [6, 70000, OLDEST]];

/** seed: the number of the dragon itself (map/tag.js), alone: the child has no dragon yet: it can watch its first friend grow up, so an old one is a child then. -> experience */
export function wildXp(seed, alone = false) {
    const chance = seeded((seed ^ hashText('age')) >>> 0), share = chance() * 100;
    let below = 0;
    const found = KINDS.find(([many]) => (below += many) > share), [, from, to] = !found || (alone && found[2] > OLD_FROM) ? KINDS[0] : found;
    return Math.round(from + (to - from) * chance());
}

/** -> 0 a hatchling … 1 fully grown … 2 very old, for its picture */
export const wildGrowth = (seed, alone) => growthOf({ xp: wildXp(seed, alone) }).growth;

/** So many out of a hundred are a rare find in the colours of an element, so many of the others another coat, so many of those without the colours of their kind in one of the other styles, so many another shape, so many large horns, so many of those without them another head (dragonHeads.js), so many of those that are left horns like an animal's, so many of the rest the head their kind starts from, with small buds instead of its painted horns, so many larger or smaller wings, so many another shape of wings, so many another stature, so many another shape of eyes, so many another end of the tail, so many fins (of the water dragons more), so many a fin along the back (of the water dragons more, and mostly a sail), so many other claws (of the water dragons more, and mostly webbed feet, which no other has; hooves have only the others), so many light eyes with an upright pupil, so many another muzzle, so many another skin, so many wear something, and so many have a marking on their skin. The rest is as painted. */
const IN_ELEMENT = 12.5, IN_COAT = 35, IN_STYLE = 60, IN_SHAPE = 50, HORNED = 25, HEADED = 35, ANIMAL = 40, BUDDED = 75, WINGED = 30, WING_SHAPED = 25, WING_TYPED = 60, WING_CLAWED = 30, BUILT = 45, EYED = 40, LASHED = 35, TAILED = 45, FINNED = { water: 50, others: 25 }, BACKED = { water: 45, others: 30 }, CLAWED = { water: 50, others: 30 }, IRISED = 20, SNOUTED = 45, SKINNED = 28, DRESSED = 0 /* until the parts of a head grow together: what joins keeps its look */, MARKED = 20;
/** Wings no claw can sit on. */
const CLAWLESS = ['butterfly', 'dragonfly', 'stubs'];
/** Longer horns would pull at a cap and at a flower. */
const UNFIT = { pilzhuetchen: ['longHorned'], kaktuskralle: ['longHorned'] };

const categoryOf = (kind) => SPECIES.find(({ id }) => id === kind)?.category;

/** One of the names, or undefined for the share that has none. what: each choice has its own chance, so a new one changes none of the others. */
function pickOf(names, share, seed, what) {
    const chance = seeded((seed ^ hashText(what)) >>> 0);
    return names.length && chance() * 100 < share ? names[Math.floor(chance() * names.length)] : undefined;
}

/** What one with a mane has of its own besides the look of its family (data/dragonManes.js): all else would break its one colour or grow through its mane. */
const FREE = ['wings', 'wingShape', 'wingClaws', 'eyeCut', 'pupilSize', 'irisSize', 'tongue', 'marks'];
const fits = (key, value, { wingType, element }) => FREE.includes(key) && (key !== 'marks' || (coatOf({ marks: value }) && !MANE_COLOURS[element].patches)) && (key !== 'wingClaws' || !CLAWLESS.includes(wingType));
/** The look of its family it has is told by the painting that one is built on. */
const wildManed = (seed, { species, look }, born) => ({ painted: species, ...Object.fromEntries(Object.entries(wildLook(seed, species, born) ?? {}).filter(([key, value]) => fits(key, value, look))) });

/** born: how many are built like their kind, how many go on four legs and have another neck. -> how it differs from the painting of its species: { element?, style?, shape?, horns?, wings?, wingShape?, wingType?, wingClaws?, stature?, eyes?, lashes?, tail?, fins?, back?, claws?, iris?, snout?, head?, wears?, skin?, marks?, gait?, neck? } and what it has of its own beside its build (dragonVaried.js: ridge?, crest?, plume?, spurs?, skirt?, coat?, ears?, pupils?, pupilSize?, irisSize?, eyeCut?, teeth?, tongue?) (data/dragonElements.js, dragonShapes.js, dragonStatures.js, dragonEyeShapes.js, dragonLashes.js, dragonTailTips.js, dragonFins.js, dragonBackFins.js, dragonClaws.js, dragonIrisColours.js, dragonSnouts.js, dragonHeadShapes.js, dragonWears.js, dragonSkins.js, dragonMarks.js), or null. It is kept with a dragon that joins, so what is added later never changes one that is at home. */
export function wildLook(seed, kind, born = BORN) {
    const looks = looksOf(kind);
    if (looks) return wildManed(seed, pickOf(looks, 100, seed, 'maned'), born);
    const species = paintingOf(kind); // what suits it depends on the painting
    const typical = typicalAtBirth(seed, kind, born), grows = { ...mushroomAtBirth(seed, species), ...sortAtBirth(seed, species) };
    const element = pickOf(WILD_ELEMENTS, IN_ELEMENT, seed, 'element');
    const style = element ? undefined : pickOf(COATS, IN_COAT, seed, 'coat') ?? pickOf(Object.keys(STYLES).filter((name) => !COATS.includes(name)), IN_STYLE, seed, 'style'); // an element is seen best in its own colours
    const large = pickOf(hornsFor(species), HORNED, seed, 'horns');
    // large horns are not made longer still
    const shape = pickOf(Object.keys(SHAPES).filter((name) => !UNFIT[species]?.includes(name) && !(large && name === 'longHorned')), IN_SHAPE, seed, 'shape');
    const sets = shape === 'longHorned' ? [] : grownFor(species).filter((name) => !Object.hasOwn(HORNS, name)), base = baseFor(species);
    const animal = pickOf(sets.filter((name) => GROWN[name].animal), ANIMAL, seed, 'animal horns'), curled = animal === 'ram' && shape === 'roundCheeked'; // beside round cheeks they look like the ears of an ape
    const headed = large ?? pickOf(sets.filter((name) => !GROWN[name].animal), HEADED, seed, 'head') ?? (curled ? pickOf(sets.filter((name) => GROWN[name].animal && name !== 'ram'), 100, seed, 'not curled') : animal);
    const horns = headed ?? (shape === 'longHorned' || !base ? undefined : pickOf([base], BUDDED, seed, 'buds'));
    const wings = pickOf(Object.keys(WINGS), WINGED, seed, 'wings'), wingShape = wings === 'small' ? undefined : pickOf(Object.keys(WING_SHAPES), WING_SHAPED, seed, 'wing shape'); // small and narrow would be stubs
    const wingType = wingsLike(typical ? typical.wingType : pickOf(born.shown ? wingTypesOf(kind) : [], WING_TYPED, seed, 'wing type'), grows.sort);
    const stature = BUILDS.includes(shape) ? undefined : typical ? typical.stature : pickOf(Object.keys(STATURES), BUILT, seed, 'stature');
    const eyes = pickOf(Object.keys(EYE_SHAPES), EYED, seed, 'eyes'), lashes = pickOf(Object.keys(LASHES), LASHED, seed, 'lashes');
    const tail = pickOf(tipsFor(species), TAILED, seed, 'tail');
    const fins = pickOf(finsFor(species), FINNED[categoryOf(kind)] ?? FINNED.others, seed, 'fins');
    const swims = categoryOf(kind) === 'water', back = pickOf(backFinsFor(species).flatMap((name) => (swims && name === 'sail' ? [name, name, name] : [name])), swims ? BACKED.water : BACKED.others, seed, 'back');
    const kinds = clawsFor(species), claws = pickOf(!kinds.length ? [] : swims ? ['webbed', 'webbed', 'webbed', 'long'] : kinds.filter((name) => name !== 'webbed'), swims ? CLAWED.water : CLAWED.others, seed, 'claws');
    const iris = pickOf(irisesFor(species), IRISED, seed, 'iris');
    const skull = shape === 'snouty' || !born.shown ? undefined : pickOf(Object.hasOwn(BORN_HEADS, kind) ? [BORN_HEADS[kind]] : [], OTHER_HEADED, seed, 'skull'); // it has a muzzle of its own
    const snout = shape === 'snouty' || skull ? undefined : pickOf(snoutsFor(species), SNOUTED, seed, 'snout');
    const wears = pickOf(thingsFor(species, { horns }), DRESSED, seed, 'wears'), skin = born.shown ? pickOf(skinsFor(species), SKINNED, seed, 'skin') : undefined, marks = skin === 'chameleon' ? undefined : pickOf(marksFor(species), MARKED, seed, 'marks'), built = typical ? { ...(typical.gait && { gait: typical.gait }), ...(typical.neck && { neck: typical.neck }) } : builtAtBirth(seed, species, stature, born);
    const clawed = (wingType && !CLAWLESS.includes(wingType)) || (!wingType && (built.gait || built.neck)), wingClaws = pickOf(clawed ? ['thumb', 'thumb', 'fingers'] : [], WING_CLAWED, seed, 'wing claws'); // only one that is a 3D form on every device already
    const look = { ...(element && { element }), ...(style && { style }), ...(shape && { shape }), ...(horns && { horns }), ...(wings && { wings }), ...(wingShape && { wingShape }), ...(wingType && { wingType }), ...(wingClaws && { wingClaws }), ...(stature && { stature }), ...(eyes && { eyes }), ...(lashes && { lashes }), ...(tail && { tail }), ...(fins && { fins }), ...(back && { back }), ...(claws && { claws }), ...(iris && { iris }), ...(snout && { snout }), ...(skull && { head: skull }), ...(wears && { wears }), ...(skin && { skin }), ...(marks && { marks }), ...grows, ...built };
    const all = { ...look, ...(born.shown && variedAtBirth(seed, species, categoryOf(kind), { ...look, ...SPECIES.find(({ id }) => id === kind)?.look })) };
    return Object.keys(all).length ? all : null;
}
