// What the page of all dragons (dragons.js) can lay side by side, as data. Pure.
import { BREASTS } from '../data/dragonBreasts.js';
import { AGES as AGE_WORDS } from '../data/condition.js';
import { AURAS } from '../data/dragonAuras.js';
import { DRESSING } from '../data/dragonDressing.js';
import { ELEMENTS, STYLES } from '../data/dragonElements.js';
import { GROWN } from '../data/dragonHeads.js';
import { HEAD_SHAPES } from '../data/dragonHeadShapes.js';
import { LASHES } from '../data/dragonLashes.js';
import { BACK_FINS } from '../data/dragonBackFins.js';
import { CLAWS } from '../data/dragonClaws.js';
import { FINS } from '../data/dragonFins.js';
import { EARS, GROWTHS, MATERIALS, SORTS, TINTS } from '../data/dragonGrowths.js';
import { MARKS } from '../data/dragonMarks.js';
import { NECKS } from '../data/dragonNecks.js';
import { MOODS } from '../data/dragonMoods.js';
import { SHAPES } from '../data/dragonShapes.js';
import { EYE_DOMES, EYE_SEATS } from '../data/dragonEyeSeats.js';
import { EYEBALLS } from '../data/dragonEyeballs.js';
import { EYE_CUTS } from '../data/dragonEyeCuts.js';
import { IRIS_SIZES, PUPILS, PUPIL_SIZES } from '../data/dragonPupils.js';
import { EYE_SHAPES } from '../data/dragonEyeShapes.js';
import { IRIS_COLOURS } from '../data/dragonIrisColours.js';
import { MANE_EYES, MANE_TINTS, MANED_KINDS } from '../data/dragonManes.js';
import { TAIL_TIPS } from '../data/dragonTailTips.js';
import { TEETH } from '../data/dragonTeeth.js';
import { TONGUES } from '../data/dragonTongues.js';
import { SKINS } from '../data/dragonSkins.js';
import { SNOUTS } from '../data/dragonSnouts.js';
import { STATURES } from '../data/dragonStatures.js';
import { HORNS, WINGS, WING_SHAPES } from '../data/dragonWears.js';
import { CAP_TINTS, MUSHROOMS } from '../data/dragonMushrooms.js';
import { WING_ROOTS } from '../data/dragonWingRoots.js';
import { WING_CLAWS, WING_TYPES } from '../data/dragonWingTypes.js';

const share = (value) => `${Math.round(value * 100)} %`;
const aged = (growth) => growth > 1 ? `alt, ${share(growth - 1)}` : `${AGE_WORDS.find(({ below }) => growth < below).name}, ${share(growth)}`;

/** How old a dragon is where the columns do not tell it. */
export const AGES = [{ name: 'jung', growth: 0 }, { name: 'halb groß', growth: 0.5 }, { name: 'groß', growth: 1 }, { name: 'alt und weise', growth: 2 }];

/** The names of the moods for the people who build the game. */
const MOOD_NAMES = { calm: 'ruhig', happy: 'froh', proud: 'stolz', curious: 'neugierig', shy: 'schüchtern', sleepy: 'müde', grumpy: 'brummig' };

/** And of the elements and the ways to wear them. */
const ELEMENT_NAMES = { fire: 'Feuer', ice: 'Eis', earth: 'Erde', light: 'Licht', lightning: 'Blitz', poison: 'Gift', metal: 'Metall', wood: 'Holz', plasma: 'Plasma', night: 'Nacht', rainbow: 'Regenbogen', tide: 'Wassermähne', blaze: 'Feuermähne', dune: 'Sandmähne', grove: 'Blütenmähne', lagoon: 'Lagune', abyss: 'Tiefsee', pearl: 'Perlmutt', cinder: 'Schlacke', amber: 'Bernstein', russet: 'Rostrot', salt: 'Salz', canyon: 'Schlucht', steppe: 'Steppe', autumn: 'Herbst', birch: 'Birke', pine: 'Kiefer' };
const STYLE_NAMES = { soft: 'zart', deep: 'kräftig', forward: 'Farbton vor', backward: 'Farbton zurück', dark: 'dunkel', sandy: 'sandfarben', silver: 'silbergrau' };
const SHAPE_NAMES = { sturdy: 'kräftig', slender: 'schlank', snouty: 'lange Schnauze', bigEyed: 'große Augen', longHorned: 'lange Hörner', roundCheeked: 'Pausbacken' };
const SNOUT_NAMES = { fox: 'Fuchs', lizard: 'Echse', badger: 'Dachs', hooked: 'Schnabel', gecko: 'Gecko', ram: 'Widder', crocodile: 'Krokodil', platypus: 'Schnabeltier', seahorse: 'Seepferdchen', deer: 'Reh', upturned: 'Stupsnase', tapir: 'Tapir', falcon: 'Falkenschnabel', tortoise: 'Schildkrötenschnabel' };
const MANE_NAMES = { water: 'Wasser', fire: 'Feuer', sand: 'Sand', forest: 'Wald' };
const IRIS_NAMES = { amber: 'Bernstein', green: 'grün', ice: 'eisblau', sea: 'meerblau', honey: 'honig', hazel: 'haselbraun', moss: 'moosgrün', jade: 'jadegrün', dusk: 'abendblau', gold: 'goldgelb' };
const EYE_NAMES = { bold: 'kühn', dreamy: 'verträumt', gentle: 'sanft', almond: 'mandelförmig', narrow: 'schmal', drooping: 'hängend', slanted: 'schräg', heavy: 'schwere Lider' }, STATURE_NAMES = { long: 'lang', stocky: 'stämmig', tall: 'hochbeinig', swan: 'langhalsig', small: 'klein und flink' };
const MARK_NAMES = { fawn: 'Rehkitz', tiger: 'Tiger', leopard: 'Leopard', dapples: 'Tupfen', stripes: 'Streifen', rosettes: 'Rosetten', heart: 'Herz', star: 'Stern', snowflake: 'Schneeflocke' };
const DRESSING_NAMES = { cap: 'Pilzhut', flower: 'Blüte', wreath: 'Mooskranz', pebbles: 'Kiesel', butterfly: 'Schmetterling', shell: 'Muschel', acorns: 'Eicheln', iceCrystals: 'Eiskristalle', feather: 'Feder' };
const WING_SHAPE_NAMES = { narrow: 'schmale Flügel' };
const WING_TYPE_NAMES = { fingers: 'Fledermaus', feathers: 'Federn', butterfly: 'Schmetterling', dragonfly: 'Libelle', fins: 'Flossen', leaves: 'Blätter', oak: 'Eichenblätter', willow: 'Weidenblätter', ginkgo: 'Ginkgo', fronds: 'Hirschzunge', shards: 'Kristallklingen', rose: 'Wüstenrose', crystal: 'Kristall', stubs: 'Stummel' };
const NECK_NAMES = { mammal: 'unten am Schädel (Säugetier)', snake: 'hinten am Schädel (Schlange)', raptor: 'tief nach vorn (Laufvogel)' }, BREAST_NAMES = { bird: 'schmal (Vogel)', lean: 'schlank', broad: 'breit' };
const ROOT_NAMES = { feathers: 'Federn', down: 'Flaum', fur: 'Fell', scales: 'Schuppen', leaves: 'Blätter', fringe: 'Fransen' };
const TAIL_NAMES = { spade: 'Pfeilspitze', fan: 'Fächer', club: 'Keule', tuft: 'Quaste' };
const FIN_NAMES = { cheek: 'Backenflossen' }, BACK_FIN_NAMES = { sail: 'Segel', plates: 'Zacken' }, CLAW_NAMES = { long: 'lange Krallen', webbed: 'Schwimmhäute', hooves: 'Hufe' };
const HORN_NAMES = { big: 'große Hörner', buds: 'Knospen', slate: 'Schieferhörner', comb: 'Stirnhorn und Kamm', crown: 'drei Hörner und Platte', shield: 'Nackenschild', antlers: 'Geweih', ram: 'Widderhörner', ibex: 'Steinbockhörner', antelope: 'Antilopenhörner', bull: 'Stierhörner', storm: 'Blitzgeweih', moon: 'Mondsichel', stars: 'Sternenhörner', rainbow: 'Regenbogenhörner' }, WING_NAMES = { large: 'große Flügel', small: 'kleine Flügel' };

const CUT_NAMES = { almond: 'Mandel', anime: 'Anime', manga: 'Manga', drop: 'Tropfen', deer: 'Reh', moon: 'Halbmond', dragon: 'Drache', reptile: 'Echse' };
const SEAT_NAMES = { hunter: 'Jäger', keen: 'nach vorn', watchful: 'schräg', grazer: 'seitlich' };
const DOME_NAMES = { flat: 'keine', raised: 'erhöht', domed: 'Krokodil' };
const BALL_NAMES = { ball: 'Kugel', tall: 'hoch', wide: 'breit', squashed: 'flach' };
const PUPIL_NAMES = { round: 'rund', oval: 'länglich', slit: 'wie eine Katze' }, SIZE_NAMES = { small: 'klein', middle: 'mittel', large: 'groß', full: 'ohne Weiß' };
const LASH_NAMES = { short: 'kurz', long: 'lang', swept: 'geschwungen', scales: 'Schuppen', feathers: 'Federn' };
const TEETH_NAMES = { none: 'ohne (Schildkröte)', small: 'klein (Gecko)', flat: 'flach (Hirsch)', gnaw: 'Nagezähne (Hase)', hunter: 'Raubtier (Fuchs)', fangs: 'Eckzähne (Fledermaus)', fish: 'viele spitze (Hecht)', gator: 'große (Alligator)', tusks: 'Hauer (Wildschwein)' };
const TONGUE_NAMES = { round: 'rund (Hund)', broad: 'breit (Rind)', lancet: 'spitz (Reh)', thin: 'lang und schmal (Giraffe)', forked: 'gespalten (Waran)' };

const EAR_NAMES = { none: 'ohne', disc: 'Ohrscheibe (Echse)', laid: 'schmal angelegt', fox: 'Fuchs', fennec: 'Wüstenfuchs', lynx: 'Luchs', round: 'rund (Dachs)', tiny: 'winzig', deer: 'Hirsch', hare: 'Hase', hanging: 'hängend', bat: 'Fledermaus', leaf: 'Blatt', fin: 'Flosse', gills: 'Kiemenäste (Axolotl)' };
/** The parts that grow on its skin: name, names of their ways, name of what they are made of. */
const GROWN_PARTS = {
    ridge: ['Rückenkamm', { low: 'niedrig', high: 'hoch', sail: 'Segel', plates: 'Zacken', flowing: 'wehend', triple: 'drei Reihen', tiers: 'fünf Reihen', double: 'zwei Reihen' }, 'Rückenkamm aus'],
    crest: ['Schopf', { tuft: 'Büschel', comb: 'Kamm', mane: 'Mähne', swept: 'wehende Mähne' }, 'Schopf aus'],
    plume: ['Schwanzende', { fan: 'Fächer', fork: 'Gabel', tuft: 'Quaste', single: 'einzeln', spear: 'Speer', brush: 'Pinsel' }, 'Schwanzende aus'],
    spurs: ['Sporne', { heels: 'Fersen', joints: 'Fersen und Ellbogen', fringe: 'Fransen' }, 'Sporne aus'],
    skirt: ['Kragen und Ringe', { ruff: 'Halskrause', ruffs: 'zwei Halskrausen', collar: 'Kragen', hip: 'Rock', tail: 'Ringe am Schwanz', cuffs: 'Stulpen' }, 'Kragen aus'],
    coat: ['Bewuchs', { back: 'Rücken', mane: 'Hals', thighs: 'Schenkel und Schultern', all: 'überall' }, 'Bewuchs aus'],
    beard: ['Bart', { goatee: 'Ziegenbart', full: 'Vollbart', wise: 'Bart und Brauen', fine: 'Backenbart' }, 'Bart aus'],
};
const MATERIAL_NAMES = { moss: 'Moos', fern: 'Farn', feather: 'Federn', down: 'Flaum', fur: 'Fell', scale: 'Schuppen', thorn: 'Horn', leaf: 'Blätter', web: 'Schwimmhaut', veil: 'Schleierflosse', weed: 'Seegras', plate: 'Panzerplatten', gill: 'Kiemen', quills: 'Stacheln', beads: 'Perlschuppen', frill: 'Hautfalten', oak: 'Eichenlaub', maple: 'Ahornlaub', ginkgo: 'Ginkgoblätter', willow: 'Weidenblätter', fiddle: 'junger Farn', tongue: 'Hirschzungenfarn', maiden: 'Frauenhaarfarn', bracken: 'Adlerfarn', quartz: 'Kristallgruppe', spar: 'Kristallspitze', rose: 'Wüstenrose', shard: 'Kristallklingen', wave: 'Wellen', flame: 'Flammen', gust: 'Sandböen', sprig: 'Blütenzweige' };
const TINT_NAMES = { spring: 'frühlingsgrün', green: 'grün', olive: 'olivgrün', teal: 'blaugrün', gold: 'goldgelb', copper: 'kupferbraun', crimson: 'herbstrot', plum: 'pflaumenblau', clear: 'fast klar', amethyst: 'violett', rosy: 'rosa', honey: 'honiggelb', smoke: 'rauchbraun', aqua: 'türkis', sapphire: 'saphirblau', emerald: 'smaragdgrün', sand: 'sandfarben', surf: 'brandungsblau', foam: 'gischtweiß', lagoon: 'lagunengrün', ink: 'tintenblau', ember: 'glutorange', saffron: 'safrangelb', scarlet: 'scharlachrot', ash: 'aschgrau', blown: 'flugsandfarben', salt: 'salzweiß', umber: 'umbrabraun', sprout: 'sprossengrün', willowy: 'weidengrün' };
const AURA_NAMES = { none: 'nichts', embers: 'Funken', frost: 'Frostglitzer', drops: 'Tropfen', dust: 'Sandstaub', pollen: 'Blütenstaub', glints: 'Glimmer im Stein' };
const SKIN_NAMES = { none: 'wie gemalt', beads: 'Perlen (Krustenechse)', gator: 'Alligator', moss: 'Moos', chameleon: 'Chamäleon', smooth: 'glatt (Molch)' };
const MUSHROOM_NAMES = { fly: 'Fliegenpilz', panther: 'Pantherpilz', boletus: 'Steinpilz', chanterelle: 'Pfifferling', parasol: 'Parasol', morel: 'Morchel', russula: 'Täubling' };
const CAP_NAMES = { red: 'rot', orange: 'orangefarben', yellow: 'gelb', green: 'grün', blue: 'blau', violet: 'violett', chestnut: 'kastanienbraun', bronze: 'schwarzbraun', tan: 'hellbraun', grey: 'grau', cream: 'cremeweiß' };
const SKULL_NAMES = { monitor: 'Waran', gecko: 'Gecko', chameleon: 'Chamäleon', turtle: 'Schildkröte', crocodile: 'Krokodil', viper: 'Viper', iguana: 'Leguan', newt: 'Molch', agama: 'Agame', fox: 'Fuchs', badger: 'Dachs', deer: 'Reh', ibex: 'Steinbock', otter: 'Otter', seal: 'Robbe', bat: 'Fledermaus', bear: 'Bär', lynx: 'Luchs', ermine: 'Hermelin', hare: 'Hase', bull: 'Stier', mouse: 'Maus', marmot: 'Murmeltier', hedgehog: 'Igel' };
const NOTHING = { none: null }, GAIT_NAMES = { two: 'aufrecht', four: 'auf vier Beinen' };

/** What a dragon can be put together of (kit.js): { key: of its look, name, choices: [[name, value]] }. A new part stands here and is there. */
export const PARTS = [
    ['element', 'Element', ELEMENTS, ELEMENT_NAMES], ['style', 'Farbstil', STYLES, STYLE_NAMES], ['shape', 'Form', SHAPES, SHAPE_NAMES], ['stature', 'Statur', STATURES, STATURE_NAMES], ['gait', 'Haltung', GAIT_NAMES, GAIT_NAMES], ['neck', 'Hals', NECKS, NECK_NAMES], ['breast', 'Brust', BREASTS, BREAST_NAMES],
    ['head', 'Kopf nach', HEAD_SHAPES, SKULL_NAMES], ['snout', 'Schnauze', SNOUTS, SNOUT_NAMES], ['teeth', 'Zähne', TEETH, TEETH_NAMES], ['tongue', 'Zunge', TONGUES, TONGUE_NAMES], ['horns', 'Hörner', GROWN, HORN_NAMES], ['eyes', 'Augen', EYE_SHAPES, EYE_NAMES], ['eyeCut', 'Augenform', EYE_CUTS, CUT_NAMES], ['eyeSeat', 'Augenstellung', EYE_SEATS, SEAT_NAMES], ['eyeDome', 'Augenkuppel', EYE_DOMES, DOME_NAMES], ['eyeball', 'Augapfel', EYEBALLS, BALL_NAMES], ['pupils', 'Pupille', PUPILS, PUPIL_NAMES], ['pupilSize', 'Pupillengröße', PUPIL_SIZES, SIZE_NAMES], ['irisSize', 'Iris', IRIS_SIZES, SIZE_NAMES], ['lashes', 'Wimpern', LASHES, LASH_NAMES], ['iris', 'Augenfarbe', { ...IRIS_COLOURS, ...MANE_EYES }, IRIS_NAMES],
    ['sort', 'Blätter, Farne, Kristalle', Object.fromEntries(SORTS.map((sort) => [sort, sort])), MATERIAL_NAMES], ['sortTint', 'Farbe davon', { ...TINTS, ...MANE_TINTS }, TINT_NAMES],
    ['ears', 'Ohren', EARS, EAR_NAMES], ['mushroom', 'Pilz', MUSHROOMS, MUSHROOM_NAMES], ['capTint', 'Hutfarbe', CAP_TINTS, CAP_NAMES],
    ...Object.entries(GROWN_PARTS).flatMap(([part, [name, names, of]]) => [[part, name, { ...NOTHING, ...GROWTHS[part] }, { none: 'ohne', ...names }], [`${part}Of`, of, MATERIALS, MATERIAL_NAMES]]),
    ['fins', 'Flossen am Kopf', FINS, FIN_NAMES], ['back', 'Rücken', BACK_FINS, BACK_FIN_NAMES], ['tail', 'Schwanz', TAIL_TIPS, TAIL_NAMES], ['claws', 'Krallen', CLAWS, CLAW_NAMES],
    ['wingType', 'Flügelart', WING_TYPES, WING_TYPE_NAMES], ['wingClaws', 'Flügelkrallen', WING_CLAWS, { none: 'keine', thumb: 'eine', fingers: 'drei' }], ['roots', 'Flügelansatz', WING_ROOTS, ROOT_NAMES], ['wings', 'Flügelgröße', WINGS, WING_NAMES], ['wingShape', 'Flügelform', WING_SHAPES, WING_SHAPE_NAMES], ['marks', 'Muster', MARKS, MARK_NAMES], ['skin', 'Haut', { ...NOTHING, ...SKINS }, SKIN_NAMES], ['aura', 'Was es umgibt', { ...NOTHING, ...AURAS }, AURA_NAMES],
].map(([key, name, list, names]) => ({ key, name, choices: Object.keys(list).map((value) => [names[value] ?? value, value]) }));

const SEED = 20261222;
/** One of the many dragons of a kind, the same one every time. */
export const seedOf = (i) => (SEED + i * 7919) >>> 0;

/**
 * Each choice of columns: { id, name, columns: [{ name, seed?, look?, options }] }; look: what it wears (dragonElements.js), with a seed of its own it looks as it would on the map (care/wild.js), options are those of dragonStripSteps
 * (src/dragons/canvas.js), seed tells which dragon of the kind it is.
 */
export const AXES = [
    { id: 'one', name: 'Einzelne', columns: Array.from({ length: 8 }, (_, i) => ({ name: `Nr. ${i + 1}`, seed: seedOf(i), options: {} })) },
    { id: 'age', name: 'Alter', columns: [0, 0.3, 0.45, 0.6, 0.78, 1, 1.5, 2].map((growth) => ({ name: aged(growth), options: { growth } })) },
    { id: 'fed', name: 'Futter', columns: [0, 0.25, 0.65, 0.85, 1].map((fed) => ({ name: share(fed), options: { fed } })) },
    { id: 'mood', name: 'Stimmung', columns: Object.keys(MOODS).map((mood) => ({ name: MOOD_NAMES[mood] ?? mood, options: { mood } })) },
    { id: 'view', name: 'Blick', columns: [['zur Seite', 'side'], ['nach vorn', 'front'], ['schräg weg', 'halfBack'], ['von hinten', 'back']].map(([name, view]) => ({ name, options: { view } })) },
    { id: 'element', name: 'Element', columns: [{ name: 'gemalt', options: {} }, ...Object.keys(ELEMENTS).map((element) => ({ name: ELEMENT_NAMES[element] ?? element, look: { element }, options: {} }))] },
    { id: 'maned', name: 'Mähnen', columns: Object.entries(MANED_KINDS).flatMap(([name, kinds]) => kinds.map(({ species, look }, i) => ({ name: `${MANE_NAMES[name]} ${i + 1}`, look, painted: species, maned: name, options: {} }))) }, // maned: only a kind with this mane has that look; other kinds try them all
    { id: 'style', name: 'Farbstil', columns: [{ name: 'gemalt', options: {} }, ...Object.keys(STYLES).map((style) => ({ name: STYLE_NAMES[style] ?? style, look: { style }, options: {} }))] },
    { id: 'shape', name: 'Form', columns: [{ name: 'gemalt', options: {} }, ...Object.keys(SHAPES).map((shape) => ({ name: SHAPE_NAMES[shape] ?? shape, look: { shape }, options: {} }))] },
    { id: 'stature', name: 'Statur', columns: [{ name: 'gemalt', options: {} }, ...['side', 'front', 'back'].flatMap((view) => Object.keys(STATURES).map((stature) => ({ name: `${STATURE_NAMES[stature] ?? stature}${{ side: '', front: ', von vorn', back: ', von hinten' }[view]}`, look: { stature }, options: { view } })))] },
    { id: 'eyes', name: 'Augen', columns: [{ name: 'gemalt', options: {} }, ...[['', {}], [', sitzend', { pose: 'sit' }], [', von vorn', { view: 'front' }]].flatMap(([seen, options]) => Object.keys(EYE_SHAPES).map((eyes) => ({ name: `${EYE_NAMES[eyes] ?? eyes}${seen}`, look: { eyes }, options })))] },
    { id: 'snout', name: 'Schnauze', columns: [{ name: 'gemalt', options: {} }, ...[['', {}], [', sitzend', { pose: 'sit' }], [', von vorn', { view: 'front' }]].flatMap(([seen, options]) => Object.keys(SNOUTS).map((snout) => ({ name: `${SNOUT_NAMES[snout] ?? snout}${seen}`, look: { snout }, options })))] },
    { id: 'iris', name: 'Augenfarbe', columns: [{ name: 'gemalt', options: {} }, ...[['', {}], [', sitzend', { pose: 'sit' }], [', von vorn', { view: 'front' }]].flatMap(([seen, options]) => Object.keys(IRIS_COLOURS).map((iris) => ({ name: `${IRIS_NAMES[iris] ?? iris}${seen}`, look: { iris }, options })))] },
    { id: 'marks', name: 'Muster', columns: [{ name: 'gemalt', options: {} }, ...['side', 'back'].flatMap((view) => Object.keys(MARKS).map((marks) => ({ name: `${MARK_NAMES[marks] ?? marks}${view === 'back' ? ', von hinten' : ''}`, look: { marks }, options: { view } })))] },
    { id: 'wings', name: 'Flügel', columns: [{ name: 'gemalt', options: {} }, ...['side', 'back'].flatMap((view) => Object.keys(WINGS).map((wings) => ({ name: `${WING_NAMES[wings] ?? wings}${view === 'back' ? ', von hinten' : ''}`, look: { wings }, options: { view } }))), ...['side', 'front', 'back'].flatMap((view) => Object.keys(WING_SHAPES).map((wingShape) => ({ name: `${WING_SHAPE_NAMES[wingShape] ?? wingShape}${{ side: '', front: ', von vorn', back: ', von hinten' }[view]}`, look: { wingShape }, options: { view } })))] },
    { id: 'wingType', name: 'Flügelart', columns: [{ name: 'eigene', options: {} }, ...[['', {}], [', im Flug', { action: 'fly' }]].flatMap(([seen, options]) => Object.keys(WING_TYPES).map((wingType) => ({ name: `${WING_TYPE_NAMES[wingType] ?? wingType}${seen}`, look: { wingType }, options })))] },
    { id: 'tail', name: 'Schwanz', columns: [{ name: 'gemalt', options: {} }, ...[['', {}], [', sitzend', { pose: 'sit' }], [', von hinten', { view: 'back' }]].flatMap(([seen, options]) => Object.keys(TAIL_TIPS).map((tail) => ({ name: `${TAIL_NAMES[tail] ?? tail}${seen}`, look: { tail }, options })))] },
    { id: 'fins', name: 'Flossen', columns: [{ name: 'gemalt', options: {} }, ...[['', {}], [', sitzend', { pose: 'sit' }], [', von vorn', { view: 'front' }], [', von hinten', { view: 'back' }]].flatMap(([seen, options]) => Object.keys(FINS).map((fins) => ({ name: `${FIN_NAMES[fins] ?? fins}${seen}`, look: { fins }, options })))] },
    { id: 'back', name: 'Rückenflosse', columns: [{ name: 'gemalt', options: {} }, ...[['', {}], [', sitzend', { pose: 'sit' }], [', schräg von hinten', { view: 'halfBack' }], [', von hinten', { view: 'back' }]].flatMap(([seen, options]) => Object.keys(BACK_FINS).map((back) => ({ name: `${BACK_FIN_NAMES[back] ?? back}${seen}`, look: { back }, options })))] },
    { id: 'claws', name: 'Krallen', columns: [{ name: 'gemalt', options: {} }, ...[['', {}], [', sitzend', { pose: 'sit' }], [', von vorn', { view: 'front' }]].flatMap(([seen, options]) => Object.keys(CLAWS).map((claws) => ({ name: `${CLAW_NAMES[claws] ?? claws}${seen}`, look: { claws }, options })))] },
    { id: 'head', name: 'Kopf', columns: [{ name: 'gemalt', options: {} }, ...['side', 'front', 'back'].flatMap((view) => Object.keys(GROWN).map((horns) => ({ name: `${HORN_NAMES[horns] ?? horns}${{ side: '', front: ', von vorn', back: ', von hinten' }[view]}`, look: { horns }, options: { view } })))] },
    { id: 'wears', name: 'Schmuck', columns: [{ name: 'gemalt', options: {} }, ...Object.keys(HORNS).map((horns) => ({ name: HORN_NAMES[horns] ?? horns, look: { horns }, options: {} })), ...Object.keys(DRESSING).filter((thing) => !DRESSING[thing].grows).map((wears) => ({ name: DRESSING_NAMES[wears] ?? wears, look: { wears }, options: {} }))] },
];

/** What a live dragon can be asked for: buttons of the page. set: options of mountDragon(); action: its actions; speed: heights a second it goes on the spot. */
export const LIVE = [
    { name: 'Stimmung', set: Object.keys(MOODS).map((mood) => [MOOD_NAMES[mood] ?? mood, { mood }]) },
    { name: 'Blick', set: [['rechts', 'right'], ['links', 'left'], ['vorn', 'front'], ['hinten', 'back'], ['schräg rechts', 'backRight'], ['schräg links', 'backLeft']].map(([name, facing]) => [name, { facing }]) },
    { name: 'Haltung', set: [['steht', 'stand'], ['sitzt', 'sit'], ['liegt', 'lie']].map(([name, pose]) => [name, { pose }]) },
    { name: 'Augen', set: [['zum Kind', 'child'], ['vor die Füße', { x: 0.5, y: 1 }], ['nach oben', { x: 0.2, y: -1 }], ['hinter sich', { x: -1, y: 0 }], ['umher', null]].map(([name, look]) => [name, { look }]) },
    { name: 'Bewegung', action: [['freut sich', 'happy'], ['spricht', 'talk'], ['frisst', 'eat'], ['winkt', 'wave'], ['schlüpft', 'hatch'], ['spielt', 'play'], ['pustet', 'puff'], ['jagt den Schwanz', 'spin'], ['duckt sich und springt', 'pounce'], ['staunt', 'startle'], ['schaut sich um', 'peek']] },
    { name: 'Gang', speed: [['geht', 0.4], ['läuft', 1.2], ['rennt', 2.6], ['bleibt stehen', 0]] },
];
