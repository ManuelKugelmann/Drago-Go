// A question as it is shown: what belongs together stays on one line. Pure.
const HELD = '\u00a0'; // a space where no line ends
/** "8-mal", "f′(x)" and a short bracket of a sum, "(5x − 15)", stay in one piece. */
const kept = (text) => text.replace(/(\d)-(?=mal )/g, '$1\u2011').replace(/f′(?=\()/g, 'f′\u2060').replace(/\([\dxp²³ +·:−]{3,12}\)/g, (bracket) => bracket.replaceAll(' ', HELD))
    .replace(/(\p{L}) ([-+·:−]) (?=\d)/gu, `$1 $2${HELD}`).replace(/(\d) (?=\p{Lu}\p{Ll}{2,11}(?!\p{L}))/gu, `$1${HELD}`);

/** A sum as it is asked: with " = ?" behind it, unless it has its question mark inside ("37 + ? = 100"). */
export const asked = (sum) => (sum.includes('?') ? sum : `${sum} = ?`);
const sum = (question) => asked(question).replace(' = ?', `${HELD}=${HELD}?`);

/** A gap goes with the word behind it ("___ Eis"), and "= ?" with what stands before it. What is asked and the sentence it is about (two spaces between them in the data) have a line each. */
export const questionText = (task) => kept(task.input === 'choice' ? task.question : sum(task.question)).replace(/___ (?=\S)/g, `___${HELD}`).replace(/ {2,}/g, '\n');
/** A task with its answer where that belongs to a sum: "7 · 8 = 56"; what is asked in words stays as it is. */
export const answeredText = (task) => (task.input === 'choice' ? questionText(task).replace(/(=\s)\?$/, (_, is) => is + task.answer) : kept(sum(task.question).replace('?', task.answer)).replace(/ {2,}/g, '\n'));
/** Why it is so (task.why), with every sum in it on one line. */
export const whyText = (task) => kept(task.why).replace(/(?<=[\d)ˣ]) ([-+·:−=]) (?=[−(\d]|eˣ)/g, `${HELD}$1${HELD}`);
