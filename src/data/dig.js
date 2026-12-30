// "Steinschatz": a cut through the ground. What the child reckons per grade, the kinds of ground with their layers in true
// order, and what is found in them. Depths are made up for each round; the order of the layers and what lies in which is not.
// Every sentence about a find stands on two web pages of different owners, named beside it.

/**
 * top, bottom: the cut in metres below the ground (above it: below zero); step: what the marker moves by; edge: where layers
 * and read flags may lie; tick: the marks of the scale; label: which marks carry a number; apart: steps between two finds at least; far: how far a find
 * lies from its flag; hard: how many of the plain sums carry or borrow (with heights: go through the ground); kinds: the eight
 * clues of a round (rules.js); heights: numbers are heights with a sign, the ground is 0.
 * Number pairs, products and dividing, in grades 1 to 4 (the owner, 2026-12-25: "Focus on verliebte zahlen and basic 1×1", "division under 100"):
 * pairs: what a find's depth and what is left below it may be made of; rows: the rows of the times table; tens: a product is so many times as deep.
 * Where a grade has two bands, chance picks one for a round.
 */
const TABLES = { top: 0, bottom: 100, step: 1, edge: 5, tick: 5, label: 10, apart: 2, far: [12, 48], hard: 1, pairs: 1, rows: [3, 4, 5, 6, 7, 8, 9], tens: 1,
    kinds: ['below', 'above', 'pair', 'row', 'row', 'row', 'shareBelow', 'shareAbove'],
    source: 'LehrplanPLUS Grundschule M3/4 1.2: Einmaleins und seine Umkehrung sicher anwenden' };
export const DIG_BANDS = [
    { fromGrade: 1, top: 0, bottom: 20, step: 1, edge: 1, tick: 1, label: 5, apart: 1, far: [2, 8], pairs: 1,
        kinds: ['below', 'below', 'above', 'readBelow', 'readAbove', 'pair', 'pair', 'pair'],
        source: 'LehrplanPLUS Grundschule M1/2 1.2: im Zahlenraum bis 20 addieren und subtrahieren' },
    { fromGrade: 2, needs: 'math:range', top: 0, bottom: 100, step: 1, edge: 5, tick: 5, label: 10, apart: 2, far: [6, 38], hard: 1, pairs: 1, rows: [2, 5, 10], tens: 1,
        kinds: ['below', 'above', 'readBelow', 'readAbove', 'pair', 'row', 'row', 'shareBelow'],
        source: 'LehrplanPLUS Grundschule M1/2 1.2: im Zahlenraum bis 100 addieren und subtrahieren, Kernaufgaben des Einmaleins und ihre Umkehrung' },
    { ...TABLES, fromGrade: 3 },
    { fromGrade: 3, needs: 'math:range', top: 0, bottom: 1000, step: 5, edge: 10, tick: 50, label: 100, apart: 2, far: [35, 380], hard: 2, pairs: 50, rows: [2, 3, 4, 5, 6, 7, 8, 9], tens: 10,
        kinds: ['below', 'below', 'above', 'above', 'pair', 'pair', 'row', 'row'],
        source: 'LehrplanPLUS Grundschule M3/4 1.2 und 3.2: Grundrechenarten im Zahlenraum bis zur Million; Längen vergleichen und ordnen' },
    { ...TABLES, fromGrade: 4 },
    { fromGrade: 4, top: 0, bottom: 1000, step: 5, edge: 10, tick: 50, label: 100, apart: 2, far: [35, 280], hard: 1, pairs: 5, rows: [3, 4, 6, 7, 8, 9], tens: 10,
        kinds: ['below', 'above', 'downUp', 'upDown', 'middle', 'pair', 'row', 'row'],
        source: 'LehrplanPLUS Grundschule M3/4 1.2 und 3.2: Grundrechenarten im Zahlenraum bis zur Million; Längen vergleichen und ordnen' },
    { fromGrade: 5, needs: 'math:negativeSums', heights: true, top: -200, bottom: 800, step: 5, edge: 10, tick: 50, label: 100, apart: 2, far: [35, 380], hard: 3,
        kinds: ['below', 'below', 'below', 'below', 'above', 'above', 'above', 'downUp'],
        source: 'LehrplanPLUS Gymnasium M5 1.1 und 1.2: Sachsituationen mit negativen ganzen Zahlen; Addition und Subtraktion ganzer Zahlen' },
];

const WIKI = 'https://de.wikipedia.org/wiki/', LFU = 'https://www.lfu.bayern.de/', GEOTOPE = `${LFU}geologie/bayerns_schoenste_geotope/`;
const GROUND = 'https://www.wissen.de/bildwb/die-boeden-vielschichtiger-untergrund', STONES = 'https://www.wissen.de/bildwb/mineralien-und-gesteine-die-bausteine-der-erdkruste';

/**
 * Kinds of ground. layers from the top down: the: article, share: how thick beside the others; sources: where that order
 * is stated. No place has a real name, and which one comes up is chance: never where the child is.
 */
export const DIG_PLACES = [
    { id: 'gravel', name: 'Schotterebene', layers: [
        { id: 'soil', name: 'Erde', the: 'Die', share: 2 }, { id: 'gravel', name: 'Kies', the: 'Der', share: 3 },
        { id: 'pudding', name: 'Nagelfluh', the: 'Die', share: 2 }, { id: 'flinz', name: 'Flinz', the: 'Der', share: 2 },
        { id: 'seasand', name: 'Meeressand', the: 'Der', share: 2 }, { id: 'deeplime', name: 'Kalkstein', the: 'Der', share: 2 }],
    sources: [`${WIKI}Münchner_Schotterebene`, 'https://verein-dachauer-moos.de/landschaft/lage-und-entstehung.html', `${GEOTOPE}18`, `${WIKI}Molassebecken`,
        `${LFU}wasser/grundwasservorkommen/grundwasserleiter/index.htm`] },
    { id: 'lime', name: 'Kalkberge', layers: [
        { id: 'soil', name: 'Erde', the: 'Die', share: 1 }, { id: 'slab', name: 'Plattenkalk', the: 'Der', share: 4 },
        { id: 'lime', name: 'Kalkstein', the: 'Der', share: 2 }, { id: 'sandstone', name: 'Sandstein', the: 'Der', share: 2 },
        { id: 'clay', name: 'Ton', the: 'Der', share: 2 }],
    sources: [`${WIKI}Geologie_der_Fränkischen_Alb`, `${GEOTOPE}74/index.htm`, 'https://www.fsvf.de/natur/geologie'] },
    { id: 'granite', name: 'Granitberge', layers: [
        { id: 'soil', name: 'Waldboden', the: 'Der', share: 1 }, { id: 'grus', name: 'Grus', the: 'Der', share: 1 },
        { id: 'granite', name: 'Granit', the: 'Der', share: 8 }],
    sources: ['https://www.naturparkwelten.de/granit.html', `${WIKI}Granit`] },
];

/**
 * What is found: fact is one true sentence, stated on each of the two pages in sources (read 2026-12-23). once: nobody finds two of it in a round.
 * The ids are kept on children's devices (storage key `finds`): never rename one.
 */
export const DIG_FINDS = [
    { id: 'humus', place: 'gravel', layer: 'soil', name: 'Humus', fact: 'Dunkle Erde aus verrotteten Pflanzen und Tieren.',
        sources: [`${LFU}boden/was_sind_boeden/bodenaufbau/index.htm`, GROUND] },
    { id: 'loam', place: 'gravel', layer: 'soil', name: 'Lehm', fact: 'Eine Mischung aus Sand, feinem Schluff und Ton.',
        sources: [`${WIKI}Lehm`, GROUND] },
    { id: 'pebble', place: 'gravel', layer: 'gravel', name: 'Kieselstein', fact: 'Wasser hat ihn gerollt und rund geschliffen.',
        sources: [`${WIKI}Flussbett`, 'https://www.geothermie.de/bibliothek/lexikon-der-geothermie/s/schotter'] },
    { id: 'pudding', place: 'gravel', layer: 'pudding', name: 'Nagelfluh', fact: 'Kies, den Kalk zu festem Stein verklebt hat.',
        sources: [`${WIKI}Nagelfluh`, 'https://www.ubahnbau-muenchen.de/der-muenchner-baugrund'] },
    { id: 'sharktooth', place: 'gravel', layer: 'seasand', name: 'Haizahn', fact: 'Vor etwa 20 Millionen Jahren lebten in Bayern Haie im Meer.',
        sources: ['https://www.innovations-report.de/fachgebiete/biowissenschaften-chemie/bericht-170/', 'https://epub.ub.uni-muenchen.de/22321/'] },
    { id: 'hotwater', place: 'gravel', layer: 'deeplime', once: true, name: 'Heißes Wasser', fact: 'Tief im Kalkstein ist heißes Wasser. Es heizt Häuser.',
        sources: ['https://www.swm.de/unternehmen/magazin/energie/tiefengeothermie-muenchen-interview', `${LFU}wasser/thermische_nutzung/thermalwassernutzung/index.htm`] },
    { id: 'dendrite', place: 'lime', layer: 'slab', name: 'Dendrit', fact: 'Kein Fossil! Eisen und Mangan wachsen wie kleine Farne.',
        sources: [`${WIKI}Dendrit_(Kristallographie)`, 'https://www.steine-und-minerale.de/artikel.php?topic=4&ID=87'] },
    { id: 'firstbird', place: 'lime', layer: 'slab', once: true, name: 'Urvogel', fact: 'Alle Urvögel, die man kennt, lagen in solchem Plattenkalk.',
        sources: [`${WIKI}Solnhofener_Plattenkalk`, `${GEOTOPE}71`] },
    { id: 'sealily', place: 'lime', layer: 'slab', name: 'Seelilie', fact: 'Ein Tier, keine Pflanze! Verwandt mit Seestern und Seeigel.',
        sources: ['https://scilogs.spektrum.de/mente-et-malleo/die-seelilie-encrinus-liliiformis-fossil-des-jahres-2019/', `${WIKI}Seelilien_und_Haarsterne`] },
    { id: 'ammonite', place: 'lime', layer: 'lime', name: 'Ammonit', fact: 'Ein Meerestier mit Spiralschale, verwandt mit Tintenfischen.',
        sources: [`${WIKI}Ammoniten`, 'https://www.wissen.de/ammoniten'] },
    { id: 'ironstone', place: 'lime', layer: 'sandstone', name: 'Eisensandstein', fact: 'Brauner Sandstein mit viel Eisen darin.',
        sources: [`${GEOTOPE}74/index.htm`, `${WIKI}Geologie_der_Fränkischen_Alb`] },
    { id: 'belemnite', place: 'lime', layer: 'clay', name: 'Donnerkeil', fact: 'Der harte Kern eines Tieres, das wie ein Tintenfisch aussah.',
        sources: [`${WIKI}Belemniten`, 'https://www.bgs.ac.uk/discoveringGeology/time/fossilfocus/belemnite.html'] },
    { id: 'grus', place: 'granite', layer: 'grus', name: 'Granitgrus', fact: 'So zerfällt Granit mit der Zeit: zu grobem Sand.',
        sources: ['https://www.naturparkwelten.de/granit.html', `${WIKI}Granit`] },
    { id: 'granite', place: 'granite', layer: 'granite', name: 'Granit', fact: 'Feldspat, Quarz und Glimmer, die drei vergess ich nimmer!',
        sources: ['https://uol.de/icbm/geooekologie/lehre/gesteinsgalerie/granit', STONES] },
    { id: 'feldspar', place: 'granite', layer: 'granite', name: 'Feldspat', fact: 'Kein Mineral gibt es in der Erdkruste öfter.',
        sources: [`${WIKI}Quarz`, 'https://www.vulkane.net/blogmobil/wiki/quarz/'] },
    { id: 'quartz', place: 'granite', layer: 'granite', name: 'Quarz', fact: 'Im Bayerischen Wald ist ein Gang aus weißem Quarz 150 km lang.',
        sources: [`${WIKI}Pfahl_(Bayerischer_Wald)`, `${GEOTOPE}1`] },
    { id: 'mica', place: 'granite', layer: 'granite', name: 'Glimmer', fact: 'Glimmer zerfällt in dünne, glänzende Blättchen.',
        sources: [STONES, `${WIKI}Glimmergruppe`] },
    { id: 'crystal', place: 'granite', layer: 'granite', name: 'Bergkristall', fact: 'Bergkristall ist Quarz, klar wie Glas.',
        sources: ['https://uni-tuebingen.de/de/87354', `${WIKI}Quarz`] },
];
/** Finds that one sentence may fit alike (hard as quartz, full of grains): never offered beside each other. */
export const DIG_ALIKE = [['quartz', 'crystal', 'feldspar'], ['granite', 'grus', 'ironstone'], ['humus', 'loam'], ['ammonite', 'belemnite']];
// Of the exercise book: the chapter a find dug up at the right depth counts for, by the kind of its clue (the ones with two steps: by the first);
// where the numbers are heights with a sign, all of them are sums of whole numbers.
export const DIG_CHAPTERS = {
    below: 'math:plus', above: 'math:minus', downUp: 'math:plus', upDown: 'math:minus', middle: 'math:plus', readBelow: 'math:numberLine', readAbove: 'math:numberLine',
    pair: 'math:numberPairs', row: 'math:times', shareBelow: 'math:divide', shareAbove: 'math:divide', heights: 'math:negativeSums',
};

export const DIG_TEXT = {
    told: (far, down) => `Der Fund liegt ${far} ${down ? 'unter' : 'über'} der Fahne.`,
    read: (far, down) => `Lies die Fahne ab. Der Fund liegt ${far} ${down ? 'tiefer' : 'höher'}.`,
    downUp: (down, up) => `Von der Fahne ${down} tiefer, dann ${up} höher.`,
    upDown: (up, down) => `Von der Fahne ${up} höher, dann ${down} tiefer.`,
    middle: 'Der Fund liegt genau in der Mitte zwischen den Fahnen.',
    pair: (far) => `Unter dem Fund ${/^1\s/.test(far) ? 'ist' : 'sind'} es noch ${far} bis ganz unten.`,
    row: (count, each) => `${count} Leitern zu je ${each} reichen genau bis zum Fund.`,
    solved: (sum, depth) => `${sum}. Der Fund lag bei ${depth}.`,
    dig: 'Graben!',
    right: ['Gefunden!', 'Genau hier!', 'Volltreffer!'],
    wrong: (depth) => `Hier ist nichts. Der Fund lag bei ${depth}.`,
    ask: 'Kennst du den Fund noch? Wie heißt er?',
    riddle: 'Da klebt noch Erde dran! Rate mal: Was ist das?',
    named: (name) => `Richtig, das ist: ${name}!`,
    misnamed: (name) => `Das ist: ${name}.`,
    on: 'Weiter',
    shelf: (count) => `Funde (${count})`,
    shelfTitle: (count, all) => `Deine Funde: ${count} von ${all}`,
    shelfShut: 'Weiter graben',
    leafBack: 'Die Bretter davor',
    leafOn: 'Die nächsten Bretter',
    unknown: 'Dieser Platz ist noch frei. Grab weiter!',
    shelfEmpty: 'Noch steht nichts im Regal. Grab weiter!',
    lost: (right, all, name) => `${right} von ${all} Funden lagen richtig. ${name} gräbt gern noch einmal mit dir.`,
    up: 'höher',
    down: 'tiefer',
};
