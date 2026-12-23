// "Steinschatz": a cut through the ground. What the child reckons per grade, the kinds of ground with their layers in true
// order, and what is found in them. Depths are made up for each round; the order of the layers and what lies in which is not.
// The sentences about the finds and their sources come with the checked facts (devlog/research/geology-dig.md).

/**
 * top, bottom: the cut in metres below the ground (above it: below zero); step: what the marker moves by; edge: where layers
 * and read flags may lie; label: which marks carry a number; apart: steps between two finds at least; far: how far a find
 * lies from its flag; hard: how many of the plain sums carry or borrow (with heights: go through the ground); kinds: the six
 * clues of a round; heights: numbers are heights with a sign, the ground is 0.
 */
export const DIG_BANDS = [
    { fromGrade: 1, top: 0, bottom: 20, step: 1, edge: 1, label: 5, apart: 1, far: [2, 8],
        kinds: ['below', 'below', 'above', 'above', 'readBelow', 'readAbove'],
        source: 'LehrplanPLUS Grundschule M1/2 1.2: im Zahlenraum bis 20 addieren und subtrahieren' },
    { fromGrade: 2, needs: 'math:range', top: 0, bottom: 100, step: 1, edge: 5, label: 10, apart: 2, far: [6, 38], hard: 2,
        kinds: ['below', 'below', 'above', 'above', 'readBelow', 'readAbove'],
        source: 'LehrplanPLUS Grundschule M1/2 1.2: im Zahlenraum bis 100 addieren und subtrahieren' },
    { fromGrade: 3, needs: 'math:range', top: 0, bottom: 1000, step: 5, edge: 10, label: 100, apart: 2, far: [35, 380], hard: 3,
        kinds: ['below', 'below', 'below', 'above', 'above', 'above'],
        source: 'LehrplanPLUS Grundschule M3/4 1.2 und 3.2: Grundrechenarten im Zahlenraum bis zur Million; Längen vergleichen und ordnen' },
    { fromGrade: 4, top: 0, bottom: 1000, step: 5, edge: 10, label: 100, apart: 2, far: [35, 280], hard: 2,
        kinds: ['below', 'above', 'above', 'downUp', 'upDown', 'middle'],
        source: 'LehrplanPLUS Grundschule M3/4 1.2 und 3.2: Grundrechenarten im Zahlenraum bis zur Million; Längen vergleichen und ordnen' },
    { fromGrade: 5, needs: 'math:negativeSums', heights: true, top: -200, bottom: 800, step: 5, edge: 10, label: 100, apart: 2, far: [35, 380], hard: 3,
        kinds: ['below', 'below', 'below', 'above', 'above', 'downUp'],
        source: 'LehrplanPLUS Gymnasium M5 1.1 und 1.2: Sachsituationen mit negativen ganzen Zahlen; Addition und Subtraktion ganzer Zahlen' },
];

/** Kinds of ground. layers from the top down: the: article, share: how thick beside the others. No place has a real name. */
export const DIG_PLACES = [
    { id: 'gravel', name: 'Schotterebene', layers: [
        { id: 'soil', name: 'Erde', the: 'Die', share: 1 }, { id: 'gravel', name: 'Kies', the: 'Der', share: 3 },
        { id: 'loam', name: 'Lehm', the: 'Der', share: 1 }, { id: 'pudding', name: 'Nagelfluh', the: 'Die', share: 2 },
        { id: 'flinz', name: 'Flinz', the: 'Der', share: 2 }, { id: 'seasand', name: 'Meeressand', the: 'Der', share: 2 }] },
    { id: 'lime', name: 'Kalkberge', layers: [
        { id: 'soil', name: 'Erde', the: 'Die', share: 1 }, { id: 'slab', name: 'Plattenkalk', the: 'Der', share: 4 },
        { id: 'lime', name: 'Kalkstein', the: 'Der', share: 2 }, { id: 'sandstone', name: 'Sandstein', the: 'Der', share: 2 },
        { id: 'clay', name: 'Ton', the: 'Der', share: 2 }] },
    { id: 'granite', name: 'Granitberge', layers: [
        { id: 'soil', name: 'Waldboden', the: 'Der', share: 1 }, { id: 'grus', name: 'Grus', the: 'Der', share: 1 },
        { id: 'granite', name: 'Granit', the: 'Der', share: 8 }] },
];

/** What is found. The ids are kept on children's devices (storage key `finds`): never rename one. */
export const DIG_FINDS = [
    { id: 'humus', place: 'gravel', layer: 'soil', name: 'Humus' },
    { id: 'pebble', place: 'gravel', layer: 'gravel', name: 'Kieselstein' },
    { id: 'loam', place: 'gravel', layer: 'loam', name: 'Lehm' },
    { id: 'pudding', place: 'gravel', layer: 'pudding', name: 'Nagelfluh' },
    { id: 'marl', place: 'gravel', layer: 'flinz', name: 'Mergel' },
    { id: 'sharktooth', place: 'gravel', layer: 'seasand', name: 'Haizahn' },
    { id: 'dendrite', place: 'lime', layer: 'slab', name: 'Dendrit' },
    { id: 'firstbird', place: 'lime', layer: 'slab', name: 'Urvogel' },
    { id: 'sealily', place: 'lime', layer: 'slab', name: 'Seelilie' },
    { id: 'ammonite', place: 'lime', layer: 'lime', name: 'Ammonit' },
    { id: 'ironstone', place: 'lime', layer: 'sandstone', name: 'Eisensandstein' },
    { id: 'belemnite', place: 'lime', layer: 'clay', name: 'Donnerkeil' },
    { id: 'grus', place: 'granite', layer: 'grus', name: 'Granitgrus' },
    { id: 'granite', place: 'granite', layer: 'granite', name: 'Granit' },
    { id: 'feldspar', place: 'granite', layer: 'granite', name: 'Feldspat' },
    { id: 'quartz', place: 'granite', layer: 'granite', name: 'Quarz' },
    { id: 'mica', place: 'granite', layer: 'granite', name: 'Glimmer' },
    { id: 'crystal', place: 'granite', layer: 'granite', name: 'Bergkristall' },
];

export const DIG_TEXT = {
    first: 'Stell die Tiefe ein. Dann grabe!',
    below: (far) => `Der Fund liegt ${far} unter der Fahne.`,
    above: (far) => `Der Fund liegt ${far} über der Fahne.`,
    downUp: (down, up) => `Von der Fahne ${down} tiefer, dann ${up} höher.`,
    upDown: (up, down) => `Von der Fahne ${up} höher, dann ${down} tiefer.`,
    middle: 'Der Fund liegt genau in der Mitte zwischen den Fahnen.',
};
