// When in the school year a class usually comes to a topic (data/topics.js), as a share of the year: 0 the first of September, 0.4 New Year, 1 July. It is only
// a guess for a child of whom nothing is known yet: what it says itself always counts more. What is not listed here comes evenly spread over the year, in the
// order of the curriculum; what only goes on from the class before (more spellings, more grammar) does so from autumn (GOES_ON).
// LehrplanPLUS names no months; the weeks are those of the yearly plans of a primary school (Lower Saxony, classes 1 to 4);
// those of even and odd, doubling, places, riddles, chance and squares are our own guess.
//
// Maths in the classes 5 to 13: the parts of the year in LehrplanPLUS (Gymnasium) in their order, each with the lessons it names for it, and the topics
// that begin in it, evenly spread over it. That schools keep to this order is an assumption, too.
export const MATHS_LESSONS = {
    5: [[12, ['rounding', 'romanNumbers', 'minusLine']], [18, ['negativeSums']], [14, ['gridPoint', 'angleRead', 'triangleKinds', 'quadrilaterals']], [20, ['primes', 'counting', 'negativeTimes', 'power']], [14, ['terms']], [18, ['unitsComma', 'ruleOfThree']], [16, ['rectangles', 'surfaces']]],
    6: [[13, ['shownFraction', 'inCommon', 'shortenFraction']], [11, ['decimalLine']], [15, ['fractionSums', 'decimalSums']], [14, ['fractionTimes', 'fractionDivide', 'decimalTimes', 'decimalDivide', 'periodic', 'powerBelow', 'powersOfTen']], [15, ['linkedTerms']], [12, ['areas']], [12, ['volumes']],
        [20, ['percent', 'percentTurned', 'percentPoints', 'charts', 'mean', 'frequency']]],
    7: [[13, ['matchTerm']], [24, ['expand', 'binomial']], [12, ['mirroredPoint']], [9, ['angles', 'polygons']], [17, ['equation', 'wordEquation', 'pricePercent', 'interest']], [8, ['dataValues', 'quartiles', 'boxPlot']], [29, ['congruent']]],
    8: [[8, ['proportions', 'functionValue']], [16, ['lineTerm', 'slope', 'equationWithSigns', 'lineCross', 'inequality']], [13, ['poleLine']], [13, ['fractionTerms', 'fractionEquation']], [14, ['laplace']], [10, ['equationPair']], [10, ['circles', 'circleParts']]],
    9: [[17, ['squareRoot', 'rootTerms']], [18, ['quadraticValue', 'vertex', 'parabolaTerm', 'squareEquation', 'discriminant']], [18, ['threeEquations', 'parabolaUses']], [8, ['fourField']], [14, ['similar']], [9, ['rootPower']], [11, ['pythagoras']], [9, ['rightTriangleRatio']], [8, ['triangleRules']]],
    10: [[18, ['growth', 'logValue']], [15, ['stages']], [17, ['radians', 'angleValue', 'waves', 'waveTerm']], [12, ['manyZeros', 'symmetry']], [22, ['solids', 'pointedSurfaces']]],
    11: [[14, ['movedGraph', 'limits']], [15, ['asymptotes']], [15, ['given', 'independent']], [19, ['averageRate', 'tangentSlope', 'derivative', 'tangent']], [18, ['turning', 'inflection']]],
    12: [[8, ['antiderivative']], [20, ['chains', 'logRules']], [5, ['waveSlope']], [22, ['expectedValue', 'choose', 'spread']], [8, ['significance']], [12, ['quotientRule']], [17, ['rootsAndLogs']], [20, ['betweenPoints', 'vectorLength', 'dotProduct', 'crossProduct']]],
    13: [[26, ['integral', 'integralRules']], [14, ['sigma']], [24, ['spaceLines', 'planes', 'planeAngle']], [20, ['foundParameter', 'calculusUsed']]],
};
/** Languages: the parts of a year run side by side in LehrplanPLUS, so a class soon goes on with what it knows already. */
export const GOES_ON = 0.08;
const BEGINS = 0.05, ENDS = { 13: 0.75 }; // school begins in the middle of September; the last class has its examinations in spring
const fromLessons = (parts, ends = 1) => {
    const all = parts.reduce((sum, [lessons]) => sum + lessons, 0);
    let before = 0;
    return Object.fromEntries(parts.flatMap(([lessons, kinds]) => {
        const begins = kinds.map((kind, i) => [`math:${kind}`, BEGINS + (ends - BEGINS) * (before + (lessons * i) / kinds.length) / all]);
        before += lessons;
        return begins;
    }));
};

// A language begins with its grammar; the simple past and the third form come later in the year (our own guess).
const LANGUAGES = {
    5: { 'english:grammar': GOES_ON, 'english:irregularPast': 0.55 },
    6: { 'english:participle': 0.35 },
    8: { 'italian:italianGrammar': GOES_ON },
};

export const USUAL_FROM = {
    1: { 'math:range': 0.3, 'math:evenOdd': 0.5, 'math:doubling': 0.6, 'math:overTen': 0.7 },
    2: { 'math:range': 0.25, 'math:placeValue': 0.25, 'math:shapes': 0.25, 'math:riddle': 0.35, 'math:stories': 0.4, 'math:money': 0.5, 'math:times': 0.55, 'math:divide': 0.7, 'math:timeSpans': 0.8, 'math:lengths': 0.85, 'math:chance': 0.9, 'german:spelling': GOES_ON },
    3: { 'math:range': 0.25, 'math:squares': 0.45, 'math:timesTens': 0.55, 'math:writtenPlus': 0.6, 'math:remainder': 0.7, 'math:writtenMinus': 0.75, 'math:weights': 0.85, 'math:litres': 0.9 },
    4: { 'math:range': 0.35, 'math:writtenTimes': 0.4, 'math:largeNumbers': 0.45, 'math:everydayFractions': 0.6, 'math:writtenDivide': 0.65 },
    ...Object.fromEntries(Object.entries(MATHS_LESSONS).map(([grade, parts]) => [grade, { ...fromLessons(parts, ENDS[grade]), ...LANGUAGES[grade] }])),
};
