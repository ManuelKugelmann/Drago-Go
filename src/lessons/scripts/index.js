// Which chapter of the exercise book has lessons of its own; several for one chapter take turns by chance. Every other chapter is taught out of its steps and tasks (plan.js).
import { smallS, yesterdayEd } from './english.js';
import { clapping, commaBefore, largeLetter, moreAndMost, moreThanOne, rightArticle, threeKinds, whenItIs, whichOrThat } from './german.js';
import { fullHour, halfPast, largestFirst, onceAround, overTheHour, toTheMinute } from './measures.js';
import { alikeRows, backOverTheTen, fromFive, goesOn, leftOver, minusInParts, nextDoor, noughtAway, openSide, overTheTen, pairOfTen, placesOf, plusInParts, sharedOut, twiceAndHalf } from './numbers.js';
import { acrossNought, firstForOne, firstThings, longestSide, sameBottom, steepness, tenPerCent, timesItself, xAlone } from './upper.js';

const SCRIPTS = {
    'math:numberPairs': () => [pairOfTen],
    'math:overTen': () => [overTheTen, backOverTheTen],
    'math:doubling': () => [twiceAndHalf],
    'math:neighbours': () => [nextDoor],
    'math:plus': () => [plusInParts],
    'math:minus': () => [minusInParts],
    'math:series': () => [goesOn],
    'math:largerSmaller': () => [openSide],
    'math:placeValue': () => [placesOf],
    'math:times': (grade) => (grade < 3 ? [alikeRows, fromFive] : [fromFive]),
    'math:divide': () => [sharedOut],
    'math:remainder': () => [leftOver],
    'math:timesTens': () => [noughtAway],
    'math:clock': (grade) => [{ 1: fullHour, 2: halfPast }[grade] ?? toTheMinute],
    'math:coins': () => [largestFirst],
    'math:timeSpans': () => [overTheHour],
    'math:squares': () => [onceAround],
    'math:terms': () => [firstThings],
    'math:negativeSums': () => [acrossNought],
    'math:ruleOfThree': () => [firstForOne],
    'math:power': () => [timesItself],
    'math:percent': () => [tenPerCent],
    'math:fractionSums': () => [sameBottom],
    'math:equation': () => [xAlone],
    'math:pythagoras': () => [longestSide],
    'math:derivative': () => [steepness],
    'german:article': () => [rightArticle],
    'german:syllables': () => [clapping],
    'german:plural': () => [moreThanOne],
    'german:capital': () => [largeLetter],
    'german:wordKind': () => [threeKinds],
    'german:comparison': () => [moreAndMost],
    'german:tenseTime': () => [whenItIs],
    'german:dasDass': () => [whichOrThat],
    'german:comma': (grade) => (grade < 8 ? [commaBefore] : []), // later on all the rules are shown
    'english:grammar': (grade) => (grade < 6 ? [smallS, yesterdayEd] : []),
};
export const TAUGHT = Object.keys(SCRIPTS);
/** -> the scripts of a chapter for this class, none if it has none */
export const scriptsOf = ({ subject, kind }, grade) => SCRIPTS[`${subject}:${kind}`]?.(grade) ?? [];
