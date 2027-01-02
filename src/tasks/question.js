// A question as it is shown: what belongs together stays on one line. Pure.
import { whole } from './notation.js';

const HELD = '\u00a0'; // a space where no line ends
const NAMES = '(?:€|%|°C|ct|[cdkm]?m|k?g|t|m?l|h|min|s|Uhr|Liter|[JKNVW])', UNIT = `(?=${NAMES}(?![\\p{L}\\d]))`, UNITS = new RegExp(`(\\d) ${UNIT}`, 'gu'), UNIT_FIRST = new RegExp(`^ ${UNIT}`, 'u');
/** A unit stays with its number, and with the gap for one, in whose place a line is cut in two; a scale ("1 : 50") is one thing. */
export const withUnits = (text) => text.replace(UNITS, `$1${HELD}`).replace(UNIT_FIRST, HELD).replace(/(?<![\d,.])1 : (?=\d)/g, `1${HELD}:${HELD}`);
const SUM = /[^ ]+(?: [-+−·:=]\u00a0[^ ]+)+/g, SHORT = 18; // letters
/** What is said with a number in it: "5 richtig", "6 von 8" and "12 Zügen" stay in one piece; a long word may go to the next line. A short sum stays whole, "4 + 3 = 7"; a longer one is cut in two before a sign only. */
export const heldNumbers = (text) => withUnits(text).replace(/(\d) (?=\p{L}{2,10}(?!\p{L}))/gu, `$1${HELD}`).replace(/( |\u00a0)(von|mal) (?=\d)/g, `$1$2${HELD}`)
    .replace(/([ \u00a0][-+−·:=]) (?=[\d(−√]|\p{L}(?!\p{L}))/gu, `$1${HELD}`)
    .replace(SUM, (sum) => (sum.replace(/[.,;:!?]+$/, '').length <= SHORT ? sum.replaceAll(' ', HELD) : sum));
/** "14 €", "8-mal", "7-Eck", "1-€-Münze", "y-Wert", "f′(x)", a point "(3 | −2)" or "(−5|−5|−3)", "p = 0,25" and a short bracket of a sum, "(5x − 15)", stay in one piece. */
const kept = (text) => withUnits(text).replace(/(\d)-(?=mal |Eck\b)/g, '$1\u2011').replace(/(\d)-€-/g, '$1\u2011€\u2011').replace(/(^|[^\p{L}\d])([nxyz])-(?=\p{Lu})/gu, '$1$2\u2011').replace(/f′(?=\()/g, 'f′\u2060').replace(/\|(?=[\u00a0−\d])/g, '|\u2060').replace(/(^|[^\p{L}\d])(\p{L}) = (?=−?\d)/gu, `$1$2${HELD}=${HELD}`).replace(/\([\dxp²³ +·:−]{3,12}\)/g, (bracket) => bracket.replaceAll(' ', HELD))
    .replace(/(\p{L}) ([-+·:−]) (?=\d)/gu, `$1 $2${HELD}`).replace(/(\d) (?=\p{Lu}\p{Ll}{2,11}(?!\p{L}))/gu, `$1${HELD}`);

/** In maths tasks a number has a gap from a thousand on ("3 405"), as in notation.js; elsewhere it may be a year. task: anything with the task's `chapter`, a gate or a stone of a game, too. The digits of the binary system are no thousands. */
export const grouped = (task, text) => (task.chapter?.startsWith('math:') && task.chapter !== 'math:binary' ? text.replace(/(^|[^\d,.])(\d{4,})(?!\d)/g, (_, before, digits) => before + whole(Number(digits))) : text);

/** A sum as it is asked: with " = ?" behind it, unless it has its question mark inside ("37 + ? = 100"). */
export const asked = (sum) => (sum.includes('?') ? sum : `${sum} = ?`);
const sum = (question) => asked(question).replace(' = ?', `${HELD}=${HELD}?`);

/** A gap goes with the word behind it ("___ Eis"), "= ?" and the dots of a cut sentence with what stands beside them. What is asked and the sentence it is about (two spaces between them in the data) have a line each. */
export const questionText = (task) => kept(grouped(task, task.input === 'choice' ? task.question : sum(task.question))).replace(/___ (?=\S)/g, `___${HELD}`).replace(/ {2,}/g, '\n').replace(/(^|\s)… /g, `$1…${HELD}`).replace(/ …(?=\n|$)/g, `${HELD}…`).replace(/(?<=\d,) \?/g, `${HELD}?`);
/** The answer in its gap ("37 + 63 = 100", "Abstand = √17"), or behind a question in words ("Wie viele cm für 240? 12"). */
const answered = (text, answer) => (/(^|[\s√])\?/.test(text) ? text.replace(/(^|[\s√])\?/, (_, before) => before + answer) : `${text}${HELD}${answer}`);
/** A task with its answer where that is a number: "7 · 8 = 56"; what is asked in words and picked stays as it is. */
export const answeredText = (task) => (task.input === 'choice' ? questionText(task).replace(/(=\s)\?$/, (_, is) => is + task.answer) : kept(grouped(task, answered(sum(task.question), task.answer))).replace(/ {2,}/g, '\n'));
/** A sign of a sum, behind a number or its unit. */
const SIGN = new RegExp(`(?<=[\\d)ˣ]|\\d${HELD}${NAMES}) ([-+·:−=]) (?=[−(\\d]|eˣ)`, 'g');
/** What is explained in sentences, a step of a lesson for instance, with every sum in it on one line; a very long one may go on in the next, from a "=" on. */
export const explained = (text) => kept(text).replace(SIGN, `${HELD}$1${HELD}`).replace(/[^ \n]{25,}/g, (long) => long.replace(/\u00a0=/g, (is, at) => (at < 12 ? is : ' =')));
/** Why it is so (task.why). */
export const whyText = (task) => explained(grouped(task, task.why));
