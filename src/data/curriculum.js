// Which maths a grade (Jahrgangsstufe) gets, as data: task kind -> weight (how often it comes).
// The order of topics follows the Bavarian LehrplanPLUS (Grundschule 1–4, Gymnasium from 5);
// only what fits a quick answer is in. The owner's brief – times tables, plus/minus up to 1000 –
// stays the larger part in grades 1 to 4. Owner, 2026-12-25: "Focus on verliebte zahlen and basic 1×1", "Inversion of 1×1, too .. division under 100".
// Gymnasium Mathematik, read on lehrplanplus.bayern.de in December 2026 (12 and 13: "erhöhtes Anforderungsniveau"):
// 5: whole numbers with signs, powers. 6: fractions and decimals in all four operations (1.3, 1.4), percent (3).
// 7: terms and binomial formulas (1.2), linear equations (3). 8: functions (1, 2), Laplace experiments (5).
// 9: square roots (1), quadratic functions and equations (2), powers with rational exponents (5), Pythagoras (6),
// sin, cos, tan at the right triangle (7.1). 10: exponential growth and logarithm (1), sine and cosine function (3).
// 11: difference quotient and derivative of polynomials (4.1). 12: binomial distribution (2), vectors and the
// dot product (5). 13: the definite integral (1).
// `max` is the largest number in plus/minus tasks. `tensTimesTens`: 40 · 60 as well as 30 · 7.
// `rows`: the times-table rows whose reversals a grade divides by – grade 2 has the core rows and the squares only
// (LehrplanPLUS GS Mathematik 1/2, 1.2: rows 1, 2, 5, 10, the squares, and their reversals; 3/4, 1.2: all rows, division with
// remainder, and the tables carried to larger numbers, 6 · 4 -> 60 · 4).
// `apart`: plus and minus stay on their side of the ten (13 + 4, 17 − 4); what goes over it (8 + 5, 13 − 5) is a kind of its own, overTen. In a school year of class 1 the numbers
// to 20 come before Christmas, over the ten one goes in spring (yearly plan of a Grundschule: weeks 13 to 17 and 24 to 32). from 0: what class 1 asks before any of that.
// Written arithmetic (1.2 of 3/4): plus and minus by the end of class 3 (ISB, "Einführung der schriftlichen Subtraktion"), times and divided in class 4 (the plan has one list for both classes).
// Quantities, shapes and word problems (areas 2 and 3 of the same plan) are placed in src/data/tasks/maths-1-4.js.
export const MATHS_BY_GRADE = [
    { from: 0, max: 10, kinds: { numberPairs: 2.2, neighbours: 0.4, largerSmaller: 0.3, plus: 1, minus: 1, series: 0.3, dots: 0.6, numberLine: 0.2, clock: 0.3, coins: 0.3, seenShapes: 0.3, tallies: 0.2, patterns: 0.3 } },
    { from: 1, max: 20, apart: true, kinds: { numberPairs: 5.2, neighbours: 0.4, largerSmaller: 0.4, plus: 1.2, minus: 1.2, series: 0.4, evenOdd: 0.3, doubling: 0.6, overTen: 1.2, dots: 0.7, numberLine: 0.2, clock: 0.4, coins: 0.4, seenShapes: 0.3, tallies: 0.3, patterns: 0.3, mirrors: 0.2 } },
    { from: 2, max: 100, rows: [1, 2, 5, 10], kinds: { numberPairs: 3.1, placeValue: 0.4, neighbours: 0.3, largerSmaller: 0.3, plus: 1.5, minus: 1.5, overTen: 0.7, evenOdd: 0.15, doubling: 0.4, series: 0.4, riddle: 0.3, chance: 0.25, times: 6, divide: 3.9, money: 0.6, lengths: 0.6, timeSpans: 0.6, shapes: 0.4, stories: 0.8, dots: 0.4, tensAndOnes: 0.3, numberLine: 0.3, clock: 0.5, coins: 0.4, seenShapes: 0.2, tallies: 0.4, patterns: 0.2, mirrors: 0.3, unitSquares: 0.25, cubes: 0.25 } },
    { from: 3, max: 1000, kinds: { numberPairs: 2.5, placeValue: 0.4, neighbours: 0.2, largerSmaller: 0.3, plus: 1.5, minus: 1.5, doubling: 0.3, series: 0.4, riddle: 0.4, chance: 0.3, squares: 0.4, times: 6.3, divide: 5.7, remainder: 0.7, timesTens: 0.7, writtenPlus: 0.3, writtenMinus: 0.3, money: 0.6, lengths: 0.6, timeSpans: 0.6, weights: 0.4, litres: 0.3, shapes: 0.3, stories: 0.8, tensAndOnes: 0.2, numberLine: 0.3, clock: 0.4, coins: 0.3, tallies: 0.4, mirrors: 0.3, unitSquares: 0.1, cubes: 0.3, cubeNet: 0.25, enlarged: 0.25 } },
    { from: 4, max: 1000, tensTimesTens: true, kinds: { numberPairs: 2.1, placeValue: 0.3, plus: 2.2, minus: 2.2, writtenPlus: 0.25, writtenMinus: 0.25, writtenTimes: 0.35, writtenDivide: 0.35, series: 0.3, riddle: 0.4, chance: 0.2, squares: 0.3, times: 5.4, divide: 4.9, remainder: 1, timesTens: 1, largeNumbers: 0.7, money: 0.5, lengths: 0.5, timeSpans: 0.5, weights: 0.4, litres: 0.3, everydayFractions: 0.4, shapes: 0.2, stories: 0.8, tallies: 0.4, mirrors: 0.2, cubes: 0.3, cubeNet: 0.3, enlarged: 0.3 } },
    { from: 5, max: 1000, tensTimesTens: true, kinds: { plus: 1, minus: 1, writtenPlus: 0.4, writtenMinus: 0.4, writtenTimes: 0.6, writtenDivide: 0.6, times: 2, divide: 2, remainder: 1, timesTens: 1, largeNumbers: 1, negativeSums: 2, power: 2, primes: 1.5, terms: 2, negativeTimes: 1, unitsComma: 2, ruleOfThree: 1.5, rectangles: 2, quadrilaterals: 1, counting: 1, minusLine: 1, gridPoint: 1.2, angleRead: 0.8, cubeNet: 0.5, surfaces: 1, triangleKinds: 0.8, rounding: 1, romanNumbers: 0.4 } },
    { from: 6, max: 1000, kinds: { times: 1, divide: 1, negativeSums: 1, power: 1, terms: 1, unitsComma: 1, rectangles: 1, shortenFraction: 2, fractionSums: 2, decimalSums: 2, fractionTimes: 1, fractionDivide: 1, decimalTimes: 1, decimalDivide: 1, powerBelow: 1, areas: 2, volumes: 2, ruleOfThree: 1, percent: 1.5, percentTurned: 1.5, percentPoints: 1, mean: 1.5, frequency: 0.8, charts: 1, minusLine: 0.4, gridPoint: 0.5, shownFraction: 1.3, decimalLine: 1.2, cubes: 0.4, linkedTerms: 1.5, surfaces: 0.8, powersOfTen: 1, rounding: 0.7, inCommon: 0.7, periodic: 0.6 } },
    { from: 7, max: 1000, kinds: { negativeSums: 1, negativeTimes: 2, fractionSums: 1, fractionTimes: 1, decimalSums: 1, decimalTimes: 1, areas: 1, volumes: 1, percent: 1.5, percentTurned: 1.5, power: 1, expand: 2, binomial: 1, angles: 2, equation: 3, wordEquation: 1.5, dataValues: 1.5, quartiles: 1, congruent: 1, shownFraction: 0.4, mirroredPoint: 1.2, matchTerm: 1.2, boxPlot: 0.6, linkedTerms: 0.5, surfaces: 0.5, triangleKinds: 1, polygons: 1, pricePercent: 1, interest: 0.8, powersOfTen: 0.4 } },
    { from: 8, max: 1000, kinds: { negativeTimes: 1, percent: 1, percentTurned: 1, power: 1, expand: 1, equation: 1.5, wordEquation: 1, equationWithSigns: 2, shortenFraction: 1, binomial: 1, angles: 1, functionValue: 2, proportions: 1, slope: 1.5, lineCross: 1.5, ruleOfThree: 1, laplace: 2, frequency: 0.8, equationPair: 2, circles: 2, inequality: 1.5, fractionTerms: 1.5, fractionEquation: 1.5, mirroredPoint: 0.5, matchTerm: 0.6, lineTerm: 1.5, poleLine: 0.8, surfaces: 0.4, triangleKinds: 0.3, polygons: 0.5, pricePercent: 1, interest: 0.8, powersOfTen: 0.4, circleParts: 0.7 } },
    { from: 9, max: 1000, kinds: { equationWithSigns: 1, equationPair: 1, circles: 1, functionValue: 1, slope: 1, lineCross: 1, binomial: 1, laplace: 1, frequency: 0.4, squareRoot: 2, squareEquation: 1, quadraticValue: 2, similar: 1.5, rootPower: 1, pythagoras: 2, rightTriangleRatio: 2, vertex: 1.5, fourField: 1, triangleRules: 1.5, lineTerm: 0.4, parabolaTerm: 1.5, parabolaUses: 1.5, threeEquations: 0.8, rootTerms: 1.5, pricePercent: 0.4, interest: 0.6, polygons: 0.3, powersOfTen: 0.4, circleParts: 0.3, discriminant: 1 } },
    { from: 10, max: 1000, kinds: { equationWithSigns: 1, functionValue: 1, binomial: 1, laplace: 1, squareRoot: 1, squareEquation: 1, quadraticValue: 1, rootPower: 1, pythagoras: 1, rightTriangleRatio: 1, logValue: 2, growth: 2.5, stages: 2, radians: 1, angleValue: 1.5, manyZeros: 1.5, solids: 2, waves: 1.5, symmetry: 1, parabolaTerm: 0.4, waveTerm: 1.2, parabolaUses: 0.5, threeEquations: 0.3, rootTerms: 0.5, interest: 0.3, discriminant: 0.4, pointedSurfaces: 1 } },
    { from: 11, max: 1000, kinds: { equationWithSigns: 1, quadraticValue: 1, pythagoras: 1, logValue: 1, growth: 1, angleValue: 1, radians: 0.5, manyZeros: 1, solids: 0.5, asymptotes: 2, given: 2, slope: 1.5, averageRate: 1.5, derivative: 3, tangent: 1.5, turning: 2, inflection: 1, independent: 1, waveTerm: 0.3, tangentSlope: 1.3, movedGraph: 1.5, limits: 1.5 } },
    { from: 12, max: 1000, kinds: { logValue: 0.5, angleValue: 0.5, slope: 0.5, given: 1, asymptotes: 1, turning: 1.5, inflection: 0.5, tangent: 0.5, derivative: 1.5, antiderivative: 2, chains: 3, quotientRule: 1, expectedValue: 1.5, choose: 1.5, spread: 1.5, logRules: 1.5, significance: 1, betweenPoints: 1.5, dotProduct: 2, vectorLength: 1.5, crossProduct: 1.5, tangentSlope: 0.5, movedGraph: 0.3, limits: 0.4, waveSlope: 1, rootsAndLogs: 1.5 } },
    { from: 13, max: 1000, kinds: { logValue: 0.5, angleValue: 0.5, derivative: 1, chains: 1.5, antiderivative: 1.5, integral: 3, integralRules: 1.5, logRules: 1, choose: 0.5, expectedValue: 1, spread: 1, sigma: 1.5, significance: 0.5, betweenPoints: 0.7, dotProduct: 1.5, vectorLength: 1, crossProduct: 0.5, spaceLines: 1.5, planes: 1.5, planeAngle: 1, waveSlope: 0.5, rootsAndLogs: 0.6, foundParameter: 1.5, calculusUsed: 1.5 } },
];

// What only other schools have in their plans (data/schools.js says from which class): how often it comes in its first year there, in the second and so on; the last number stays.
export const MATHS_ELSEWHERE = { binary: [0.7, 0.2], kites: [1, 0.4, 0.2], rightAngles: [0.8, 0.8, 0.3], gridDistance: [1, 0.5], mixtures: [1, 0.8, 0.4], packed: [0.8, 0.4] };

export const HIGHEST_GRADE = 13;

// Which language tasks a grade gets, per subject. A grade below the first row has no tasks in that
// subject yet and gets maths instead.
// German (LehrplanPLUS Deutsch): nouns with article, plural, the kinds of word and first spelling in
// grades 1/2; tenses and cases in 3/4; harder spelling from 5.
// English starts in grade 3 in Bavaria; grammar from grade 5 follows the Gymnasium plan.
// Italian is a beginner's subject in every grade: at school it starts in grade 8 at the earliest,
// but a dragon that wants Italian should have something to ask a younger child too.
export const LANGUAGE_BY_GRADE = {
    german: [
        { from: 1, kinds: { alphabet: 1.5, pictureWord: 2, pictureSentence: 2, pictureSound: 3, article: 3, syllables: 2, vowel: 2, rhyme: 2 } },
        { from: 2, kinds: { alphabet: 1, dictionary: 1, endMark: 1.5, pictureWord: 1, pictureSentence: 1, pictureSound: 1, article: 2, plural: 2, wordKind: 1, spelling: 2, syllables: 1, vowel: 1, rhyme: 1, opposite: 1, compound: 1, personForm: 1 } },
        { from: 3, kinds: { dictionary: 1, endMark: 0.5, sentenceKind: 1, quoteMarks: 1.5, joinWord: 1, wordField: 1, wordBreak: 1, article: 1, plural: 1, wordKind: 2, spelling: 2, tenseTime: 1, capital: 2, opposite: 1, compound: 1, personForm: 1, verbForm: 1, comparison: 1, wordFamily: 1 } },
        { from: 4, kinds: { idiom: 0.7, dictionary: 1, sentenceKind: 1, quoteMarks: 1.5, joinWord: 1, wordField: 1, wordBreak: 1, wordKind: 1, spelling: 2, tenseTime: 2, caseGap: 2, capital: 1, opposite: 1, compound: 1, verbForm: 2, comparison: 1, wordFamily: 1, sentencePart: 2 } },
        { from: 5, kinds: { idiom: 0.7, textKind: 0.7, dictionary: 0.7, sentenceKind: 0.7, quoteMarks: 1.5, joinWord: 1.5, wordField: 1, wordBreak: 1, wordKind: 1, verbForm: 1, wordKindMore: 3, spelling: 3, tense: 2, caseGap: 2, sentencePartMore: 3, comma: 3 } },
        { from: 6, kinds: { idiom: 1, proverb: 0.7, relativeWord: 1, attribute: 1, textKind: 0.7, argument: 0.7, dictionary: 0.5, quoteMarks: 1, joinWord: 1, wordBreak: 0.5, wordKindMore: 2, spelling: 3, tense: 1, caseGap: 1, sentencePartMore: 2, comma: 2, clauseKind: 2, passive: 2, dasDass: 2, foreignWord: 1, figure: 1 } },
        { from: 7, kinds: { idiom: 0.7, proverb: 0.7, relativeWord: 1, attribute: 1, apartOrNot: 1.5, textKind: 0.7, argument: 1, quoteMarks: 0.5, joinWord: 0.7, wordKindMore: 1, spelling: 3, tense: 1, sentencePartMore: 1, comma: 2, clauseKind: 2, passive: 1, dasDass: 2, foreignWord: 2, figure: 2, subjunctive: 2 } },
        { from: 8, kinds: { idiom: 0.5, proverb: 0.5, relativeWord: 0.5, attribute: 0.7, apartOrNot: 1, argument: 0.7, spelling: 3, tense: 1, comma: 2, clauseKind: 1, passive: 1, dasDass: 1, foreignWord: 3, figure: 2, subjunctive: 2 } },
        { from: 9, kinds: { apartOrNot: 0.7, spelling: 2, tense: 1, comma: 2, clauseKind: 1, passive: 1, dasDass: 1, foreignWord: 3, figure: 1, subjunctive: 2, term: 3, styleDevice: 2 } },
        { from: 10, kinds: { spelling: 2, tense: 1, comma: 2, clauseKind: 1, passive: 1, foreignWord: 3, figure: 1, subjunctive: 2, term: 4, styleDevice: 2, register: 2, nominalisation: 2 } },
        { from: 12, kinds: { spelling: 1, tense: 1, comma: 2, clauseKind: 1, passive: 1, foreignWord: 3, figure: 1, subjunctive: 2, term: 6, styleDevice: 2, register: 2, nominalisation: 2 } },
    ],
    english: [
        { from: 3, kinds: { words: 3, englishPicture: 1.5, topic: 2, colourDay: 1, numberWord: 1.5, phrase: 1 } },
        { from: 4, kinds: { words: 3, englishPicture: 1, englishSentence: 2, topic: 2, colourDay: 1, numberWord: 1, phrase: 2 } },
        { from: 5, kinds: { words: 1, moreWords: 3, grammar: 4, irregularPast: 2 } },
        { from: 6, kinds: { moreWords: 3, grammar: 5, irregularPast: 2, participle: 2 } },
        { from: 7, kinds: { moreWords: 3, grammar: 5, irregularPast: 1, participle: 2 } },
        { from: 9, kinds: { moreWords: 2, upperWords: 2, grammar: 5, irregularPast: 1, participle: 1 } },
        { from: 11, kinds: { moreWords: 1, upperWords: 4, grammar: 6, irregularPast: 1, participle: 1 } },
    ],
    italian: [
        { from: 3, kinds: { italianWords: 3, italianPicture: 1.5, italianTopic: 1.5, italianColourDay: 1, italianNumber: 1.5, italianPhrase: 1 } },
        { from: 4, kinds: { italianWords: 3, italianPicture: 1, italianSentence: 1, italianTopic: 1, italianColourDay: 1, italianNumber: 1, italianPhrase: 2 } },
        { from: 5, kinds: { italianWords: 3, italianMoreWords: 1, italianPicture: 1, italianSentence: 1, italianTopic: 1, italianColourDay: 1, italianNumber: 1, italianPhrase: 2, italianArticle: 2 } },
        { from: 6, kinds: { italianWords: 3, italianMoreWords: 1.5, italianPicture: 1, italianSentence: 1, italianTopic: 1, italianColourDay: 1, italianNumber: 1, italianPhrase: 1, italianArticle: 2, italianPlural: 2, italianVerb: 2 } },
        { from: 8, kinds: { italianWords: 3, italianMoreWords: 2, italianTopic: 1, italianColourDay: 1, italianNumber: 1, italianPhrase: 1, italianArticle: 2, italianPlural: 2, italianVerb: 2, italianGrammar: 4 } },
        { from: 9, kinds: { italianWords: 2, italianMoreWords: 3, italianTopic: 1, italianNumber: 1, italianPhrase: 1, italianArticle: 1, italianPlural: 1, italianVerb: 2, italianGrammar: 6 } },
    ],
};

// "Was ist mehr?" (src/games/compare): which kinds of pairs a grade compares, kind -> weight.
export const COMPARE_BY_GRADE = [
    { from: 1, kinds: { sums: 1 } },
    { from: 2, kinds: { sums: 2, products: 2, productAndSum: 1 } },
    { from: 3, kinds: { sums: 1, products: 2, productAndSum: 1, quotients: 1 } },
    { from: 5, kinds: { products: 1, quotients: 1, negatives: 2, powers: 2 } },
    { from: 6, kinds: { negatives: 1, powers: 1, fractions: 3, decimals: 2, chains: 2, percents: 1 } },
    { from: 7, kinds: { signs: 2, fractions: 2, decimals: 1, chains: 2, percents: 3 } },
    { from: 8, kinds: { signs: 2, fractions: 2, powers: 1, percents: 3 } },
    { from: 9, kinds: { signs: 1, powers: 1, percents: 1, roots: 6 } },
    { from: 10, kinds: { roots: 2, logs: 4, angles: 3 } },
];

// "Uhrenturm" (src/games/clock): which times a grade meets. step: minutes between the times that come
// (30 = whole and half hours, 15 = quarters, 5 = every five minutes). afternoon: share of clocks that show a
// time after noon in 24-hour digits (0 = none yet).
export const CLOCK_BY_GRADE = [
    { from: 1, step: 30, afternoon: 0 },
    { from: 2, step: 15, afternoon: 0 },
    { from: 3, step: 5, afternoon: 0.3 },
    { from: 4, step: 5, afternoon: 0.5 },
    { from: 5, step: 5, afternoon: 0.5, reckoned: 0.5, longest: 150 },
    { from: 7, step: 5, afternoon: 0.5, reckoned: 1, longest: 330, back: 0.4 },
    { from: 8, step: 5, afternoon: 0.5, reckoned: 1, longest: 600, back: 0.4, drives: 0.4 },
];

// "Zahlenweg" (src/games/path): the boards a grade meets. max: largest number on a cell when adding. longest: stones of the way a board is built around,
// where that is fewer than usual. Class 1 never adds past what it has had (10 or 20: src/tasks/reach.js): the target lies within it, and a stone that would go past it cannot be stepped on.
// modes: sum = add up to the target, multiples = step only on numbers of one times-table row,
// signed = cells add or take away. From class 5 on (LehrplanPLUS): below = the same, and the way arrives below 0; large = a row of 11 to 19;
// squares, primes = step only on square numbers, on primes. needs: the topic a class must have had for a mode (src/data/topics.js); until then it is left out.
export const PATH_BY_GRADE = [
    { from: 1, max: 4, longest: 5, modes: { sum: 1 } },
    { from: 2, max: 9, modes: { sum: 1 } },
    { from: 3, max: 9, modes: { sum: 2, multiples: 2 } },
    { from: 4, max: 20, modes: { sum: 1, multiples: 1, signed: 2 } },
    { from: 5, max: 20, modes: { signed: 1, below: 2, large: 2, squares: 1.5, primes: 1.5 }, needs: { below: 'math:negativeSums', squares: 'math:power', primes: 'math:primes' } },
    { from: 7, max: 20, modes: { below: 3, large: 1, squares: 2, primes: 2 }, needs: { below: 'math:negativeSums', squares: 'math:power', primes: 'math:primes' } }, // not the boards of last year: below 0 more often, no way that stays above it
];

// "Drachensteine" (src/games/gems): which numbers lie on the stones and how they may be written.
// boards: what the four boards of a run ask for. 'pairs': two neighbours that make a round number together ("verliebte Zahlen"),
// 'rows': products of the times tables, 'back': the way back ("56:7"), 'mixed': the same number written in all ways, 'sums': three that add up.
// pairs: { whole, step: the numbers are multiples of it, couples: so many of them lie there }, one after the other on a board. core: only these rows, and dividing by them.
// Owner, 2026-12-25: "Tile based games like match-3 ... Focus on verliebte zahlen and basic 1×1", "Inversion of 1×1, too .. division under 100".
// max: largest value of a stone on a mixed board. forms: plus = "4+2", minus = "9−3", times = "2·3", divide = "12:2".
// sums: boards where three stones add up to a goal. stones and goals: [smallest, largest, step].
// Few different stones and round numbers on purpose: a board must offer about ten moves, or the search
// for one takes a child dozens of additions.
const FROM_FIVE = { pairs: [], max: 60, forms: ['plus', 'minus', 'times', 'divide'], sums: { stones: [50, 700, 50], goals: [750, 1000, 50] } };
export const GEMS_BY_GRADE = [
    { from: 2, boards: ['pairs', 'rows', 'back', 'pairs'], pairs: [{ whole: 20, step: 1, couples: 6 }, { whole: 100, step: 10, couples: 4 }], core: [2, 5, 10], forms: ['plus', 'minus'] },
    { from: 3, boards: ['rows', 'pairs', 'back', 'rows'], pairs: [{ whole: 100, step: 1, couples: 6 }, { whole: 50, step: 1, couples: 5 }], forms: ['plus', 'minus', 'times'] },
    { from: 4, boards: ['rows', 'back', 'pairs', 'mixed'], pairs: [{ whole: 100, step: 1, couples: 6 }, { whole: 1000, step: 50, couples: 5 }], max: 60, forms: ['plus', 'minus', 'times', 'divide'] },
    { from: 5, boards: ['powers', 'back', 'sums', 'below'], ...FROM_FIVE },
    { from: 6, boards: ['parts', 'powers', 'sums', 'below'], ...FROM_FIVE },
    { from: 7, boards: ['signed', 'parts', 'sums', 'powers'], ...FROM_FIVE },
    { from: 9, boards: ['roots', 'signed', 'parts', 'powers'], ...FROM_FIVE },
    { from: 10, boards: ['logs', 'signed', 'parts', 'roots'], ...FROM_FIVE },
];

// Kinds of maths tasks that take several steps of reckoning, many numbers to keep in mind or much to read (a trapezium, the mean of five numbers, a riddle):
// they are not asked where time runs, in "Drachenflug" and "Funkenfluss". On the task sheet and in the exercise book they come as ever.
export const SEVERAL_STEPS = ['math:binary', 'math:periodic', 'math:kites', 'math:circleParts', 'math:pointedSurfaces', 'math:gridDistance', 'math:mixtures', 'math:discriminant', 'math:areas', 'math:volumes', 'math:surfaces', 'math:polygons', 'math:pricePercent', 'math:interest', 'math:mean', 'math:frequency', 'math:wordEquation', 'math:inCommon', 'math:dataValues', 'math:ruleOfThree', 'math:proportions', 'math:percentTurned', 'math:angles', 'math:similar',
    'math:solids', 'math:stages', 'math:given', 'math:chains', 'math:planes', 'math:spread', 'math:riddle', 'math:chance', 'math:squares',
    'math:counting', 'math:charts', 'math:triangleRules', 'math:quartiles', 'math:fourField', 'math:congruent',
    'math:independent', 'math:quotientRule', 'math:significance', 'math:crossProduct', 'math:integralRules', 'math:planeAngle', 'math:linkedTerms', 'math:parabolaUses', 'math:limits', 'math:threeEquations', 'math:foundParameter', 'math:calculusUsed'];

// Boards of "Drachensteine" with numbers as words, for English and Italian dragons: the largest number by grade.
export const GEMS_NUMBER_WORDS = [{ from: 3, max: 20 }, { from: 4, max: 100 }];

// German words whose kind cannot be read off the ending: nouns that look like verbs, adjectives on -en.
// On the word boards of "Drachensteine" from this grade on.
// From this grade the German word boards of "Drachensteine" ask for the kinds of word of the Gymnasium
// (rows: WORDS_BY_KIND in german-secondary.js) and "Drachen-Paare" pairs a foreign word with its meaning.
export const GERMAN_GAMES_LATER_FROM = 6;
// From this grade the word games of an English dragon lean on the words that start here or later, as the
// tasks do with their weights: only a few earlier words a round.
export const ENGLISH_GAMES_UPPER_FROM = 9;
export const GEMS_LATER_KINDS = [['Pronomen', 'Pronomen'], ['Präpositionen', 'Präposition'], ['Konjunktionen', 'Konjunktion'], ['Adverbien', 'Adverb']]; // name on the board, group of the rows
export const GEMS_TRICKY_WORDS = { from: 3, Nomen: ['Essen', 'Leben', 'Lachen', 'Kuchen', 'Regen', 'Wagen', 'Ofen'], Adjektive: ['golden', 'offen', 'trocken', 'selten'] };
