// The schools a player can go to, and what is different there. The tables of curriculum.js are those of Grundschule (1 to 4) and Gymnasium (from 5); for the other
// schools stands here in which class something comes, so far as the game asks it.
// Every class of LehrplanPLUS was read on 30 Dec 2026: lehrplanplus.bayern.de/fachlehrplan/<mittelschule|realschule>/<class>/<mathematik|deutsch|englisch>.
// Mittelschule: the Regelklasse for 5 to 9, class 10 is the Mittlere-Reife-Klasse. Realschule: mathematics of the groups II and III; group I has some of it a year earlier.

/**
 * classes: which numbers can be picked (`grade`, by which everything goes); names: what they are called where it is not "7. Klasse", about: what stands under it.
 * Adults pick a level: grade 7 stands for what one needs every day, grade 10 for what goes as far as the Mittlere Reife. Nothing is closed for them, and nobody asks about their school.
 */
export const SCHOOLS = [
    { id: 'primary', name: 'Grundschule', classes: [1, 2, 3, 4] },
    { id: 'mittelschule', name: 'Mittelschule', classes: [5, 6, 7, 8, 9, 10] },
    { id: 'realschule', name: 'Realschule', classes: [5, 6, 7, 8, 9, 10] },
    { id: 'gymnasium', name: 'Gymnasium', classes: [5, 6, 7, 8, 9, 10, 11, 12, 13] },
    { id: 'adult', name: 'Ich bin erwachsen', classes: [7, 10], names: { 7: 'Grundlagen', 10: 'Erweitert' }, about: { 7: 'Prozente, Dreisatz, Rechtschreibung', 10: 'auch Gleichungen, Funktionen' }, adult: true },
];

/**
 * What is new in mathematics from class 5 on (kinds of curriculum.js), class by class in the order of LehrplanPLUS. What a school does not name does not come there; what
 * classes 1 to 4 have goes on as everywhere. The number behind a line: the parts of the plan it stands for.
 */
export const MATHS_YEARS = {
    mittelschule: {
        5: ['rounding', 'terms', 'minusLine', 'negativeSums', 'angleRead', 'triangleKinds', 'rectangles', 'unitsComma', 'charts'], // 1, 2, 3, 4, 5, 6
        6: ['shownFraction', 'shortenFraction', 'decimalLine', 'fractionSums', 'decimalSums', 'fractionTimes', 'fractionDivide', 'decimalTimes', 'decimalDivide', 'linkedTerms', 'gridPoint', 'quadrilaterals', 'volumes', 'surfaces', 'mean'], // 1, 3, 4, 5, 6
        7: ['percent', 'percentTurned', 'negativeTimes', 'angles', 'areas', 'dataValues', 'matchTerm', 'expand', 'equation', 'ruleOfThree'], // 1, 2, 3, 4, 6, 7, 8
        8: ['pricePercent', 'percentPoints', 'squareRoot', 'circles', 'equationWithSigns', 'wordEquation', 'frequency', 'packed', 'circleParts', 'mixtures'], // 1, 2, 3 to 5, 7, 8
        9: ['interest', 'power', 'powerBelow', 'powersOfTen', 'proportions', 'pythagoras', 'polygons', 'laplace'], // 1, 2, 3, 4, 6; pyramid and cone (5) come in 10, together with the sphere, as one topic
        10: ['rootPower', 'logValue', 'growth', 'similar', 'rightTriangleRatio', 'angleValue', 'solids', 'stages', 'counting', 'slope', 'functionValue', 'lineCross', 'lineTerm', 'equationPair', 'binomial',
            'squareEquation', 'fractionEquation', 'quadraticValue', 'vertex', 'parabolaTerm', 'parabolaUses'], // 1 to 7
    },
    realschule: {
        5: ['rounding', 'romanNumbers', 'binary', 'terms', 'power', 'primes', 'inCommon', 'counting', 'minusLine', 'negativeSums', 'negativeTimes', 'quadrilaterals', 'gridPoint', 'angleRead', 'unitsComma', 'ruleOfThree', 'rectangles', 'charts'], // 1 to 6
        6: ['shownFraction', 'shortenFraction', 'decimalLine', 'fractionSums', 'decimalSums', 'fractionTimes', 'fractionDivide', 'decimalTimes', 'decimalDivide', 'linkedTerms', 'mirroredPoint', 'triangleKinds', 'areas', 'surfaces', 'volumes', 'matchTerm',
            'percent', 'periodic', 'kites'], // 1 to 6
        7: ['powerBelow', 'powersOfTen', 'angles', 'expand', 'equation', 'wordEquation', 'inequality', 'proportions', 'percentTurned', 'pricePercent', 'interest', 'percentPoints', 'mean', 'dataValues'], // 1, 2, 4, 5, 6
        8: ['congruent', 'binomial', 'equationWithSigns', 'fractionEquation', 'slope', 'rightAngles', 'frequency'], // 1, 3, 4, 5, 6
        9: ['squareRoot', 'rootTerms', 'similar', 'pythagoras', 'gridDistance', 'rightTriangleRatio', 'circles', 'circleParts', 'functionValue', 'lineTerm', 'lineCross', 'equationPair', 'laplace'], // 1 to 7
        10: ['angleValue', 'triangleRules', 'solids', 'pointedSurfaces', 'logValue', 'growth', 'quadraticValue', 'vertex', 'parabolaTerm', 'squareEquation', 'discriminant', 'parabolaUses', 'stages'], // 1 to 5
    },
};

/** Kinds of language tasks that come in another class than at the Gymnasium; null: not at all. */
export const LANGUAGES_COME_IN = {
    mittelschule: {
        term: 10, styleDevice: 10, register: null, // the names of what a text does are for certain only in 9 and 10 (D9 and D10, 2.2)
        participle: 7, // the present perfect (E7)
        relativeWord: 7, // (D7, 4.2)
        attribute: 8, // (D8, 4.2)
    },
    realschule: {
        attribute: 7, // (D7, 4.2)
    },
};

/** The same for the tenses (`group` of the kind `tense`): the first class has three of them there (M5, 4.2), these come a year later (M6, 4.2). */
export const TENSES_COME_IN = { mittelschule: { Plusquamperfekt: 6, 'Futur I': 6 } };

const never = (...kinds) => Object.fromEntries(kinds.map((kind) => [kind, null]));
/** The same for the rules of English grammar (`rule` in data/tasks/). */
export const RULES_COME_IN = {
    mittelschule: {
        progressive: 6, objectForm: 6, canYou: 6, will: 6, comparative: 6, goodBetter: 6, asAs: 6, forbidden: 7, participle: 7, neverEver: 7, already: 7, haveHas: 7, longComparative: 7, should: 7, ownPronoun: 7,
        manyMuch: 7, whoWhich: 8, goingTo: 8, sinceFor: 8, perfectOrPast: 8, timetable: 8, self: 8, adverb: 8, hard: 8, well: 8, pastProgressive: 9, ifWill: 9, might: 9, gerundAfter: 9, gerundPreposition: 9,
        ifWould: 10, ifWouldHave: 10, pastPerfect: 10, perfectProgressive: 10, perfectSince: 10, moreAdverb: 10, passive: 10, passiveNow: 10, reported: 10, whether: 10, told: 10, usedTo: 10, infinitiveAfter: 10, whose: 10,
        ...never('tag', 'although', 'gerundSubject', 'commaWho', 'whichAll', 'wouldOften', 'participleIng', 'participleThird', 'emphaticDo', 'toPreposition', 'rememberTo', 'indirectOrder', 'tasteGood', 'adverbBefore',
            'unless', 'tooTo', 'soSuch', 'boredBoring', 'soDoI', 'fewerLess', 'eitherOr', 'despite'),
    },
    realschule: {
        objectForm: 5, gerundSubject: 5, someAny: 6, ownPronoun: 6, forbidden: 7, ifWill: 7, whoWhich: 7, sinceFor: 7, might: 7, tag: 7, self: 8,
        ...never('wouldOften', 'emphaticDo', 'rememberTo'),
    },
};

/** Of which class the English words are: the course is slower at the Mittelschule. LehrplanPLUS lists no words by class; so far behind is our own guess. */
export const WORDS_OF = { mittelschule: { 9: 8, 10: 9 } };

/** Examples (topicSamples.js) for what is new again in every class, where another school has something else then. */
export const SCHOOL_SAMPLES = {
    mittelschule: { 'english:grammar+': { 6: 'bigger than', 7: 'I have seen it.', 8: 'the boy who …', 9: 'If it rains, …', 10: 'If I had time, …' } },
};

/** What adults are asked, by their level; subjects that are not listed go by the class. */
export const ADULT_ROWS = {
    math: [
        { from: 7, max: 1000, kinds: { times: 1, divide: 1, unitsComma: 1.5, ruleOfThree: 2, proportions: 0.5, percent: 2, percentTurned: 2, percentPoints: 1, pricePercent: 1.5, interest: 0.7, mean: 1, frequency: 0.5, charts: 1, dataValues: 0.5, shownFraction: 0.5, shortenFraction: 1,
            fractionSums: 1, decimalSums: 1.5, decimalTimes: 1, decimalDivide: 1, negativeSums: 1, terms: 1, rectangles: 1, areas: 0.7, volumes: 1, surfaces: 0.5, equation: 1, wordEquation: 0.7, counting: 0.5, rounding: 1, romanNumbers: 0.3, mixtures: 0.5, packed: 0.5 } },
        { from: 10, max: 1000, kinds: { percent: 0.7, percentTurned: 0.7, percentPoints: 0.7, pricePercent: 1, interest: 1, ruleOfThree: 0.7, proportions: 0.7, fractionTimes: 0.7, negativeTimes: 0.7, power: 0.7, dataValues: 0.7, expand: 1, binomial: 1, equationWithSigns: 1.5, wordEquation: 1,
            equationPair: 1, inequality: 0.7, fractionEquation: 0.7, functionValue: 1, slope: 1, lineCross: 1, squareRoot: 0.7, rootTerms: 0.5, powersOfTen: 0.7, squareEquation: 1, quadraticValue: 1, vertex: 0.7, angles: 0.7, pythagoras: 1.5,
            rightTriangleRatio: 1, similar: 1, circles: 1, solids: 1, laplace: 1, frequency: 0.7, stages: 1, growth: 1.5, logValue: 0.7, mixtures: 0.5, periodic: 0.3, circleParts: 0.5, pointedSurfaces: 0.5, discriminant: 0.6, gridDistance: 0.5, rightAngles: 0.4, binary: 0.3 } },
    ],
    german: [
        { from: 7, kinds: { idiom: 0.5, proverb: 0.5, relativeWord: 1, apartOrNot: 1.5, argument: 0.5, quoteMarks: 0.7, joinWord: 1, spelling: 3, comma: 3, dasDass: 2, foreignWord: 2, caseGap: 2, tense: 1, wordKindMore: 1, clauseKind: 1, passive: 1, subjunctive: 1, figure: 1 } },
        { from: 10, kinds: { attribute: 0.5, apartOrNot: 1, argument: 0.5, spelling: 2, comma: 2, dasDass: 1, foreignWord: 3, nominalisation: 2, register: 2, subjunctive: 2, passive: 1, clauseKind: 1, figure: 1, styleDevice: 1, term: 1 } },
    ],
};
