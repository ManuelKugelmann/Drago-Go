// When in the school year a class usually comes to a topic (data/topics.js), as a share of the year: 0 the first of September, 0.4 New Year, 1 July. It is only
// a guess for a child of whom nothing is known yet: what it says itself always counts more. What is not listed here comes evenly spread over the year, in the
// order of the curriculum. LehrplanPLUS names no months; the weeks are those of the yearly plans of a primary school (Lower Saxony, classes 1 to 4);
// those of even and odd, doubling, places, riddles, chance and squares are our own guess.
export const USUAL_FROM = {
    1: { 'math:range': 0.3, 'math:evenOdd': 0.5, 'math:doubling': 0.6, 'math:overTen': 0.7 },
    2: { 'math:range': 0.25, 'math:placeValue': 0.25, 'math:shapes': 0.25, 'math:riddle': 0.35, 'math:stories': 0.4, 'math:money': 0.5, 'math:times': 0.55, 'math:divide': 0.7, 'math:timeSpans': 0.8, 'math:lengths': 0.85, 'math:chance': 0.9 },
    3: { 'math:range': 0.25, 'math:squares': 0.45, 'math:timesTens': 0.55, 'math:remainder': 0.7, 'math:weights': 0.85, 'math:litres': 0.9 },
    4: { 'math:range': 0.35, 'math:largeNumbers': 0.45, 'math:everydayFractions': 0.6 },
};
