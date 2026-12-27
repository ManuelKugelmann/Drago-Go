// A question as it is shown: what belongs together stays on one line. Pure.
const HELD = '\u00a0'; // a space where no line ends

/** A sum as it is asked: with " = ?" behind it, unless it has its question mark inside ("37 + ? = 100"). */
export const asked = (sum) => (sum.includes('?') ? sum : `${sum} = ?`);
/** The same with its answer: "37 + 63 = 100". */
export const solved = (sum, answer) => asked(sum).replace('?', answer);

/** A gap goes with the word behind it ("___ Eis"), and a sum with its question mark. What is asked and the sentence it is about (two spaces between them in the data) have a line each. */
export const questionText = (task) => (task.input === 'choice' ? task.question : asked(task.question).replace(' = ?', ` =${HELD}?`)).replace(/___ (?=\S)/g, `___${HELD}`).replace(/ {2,}/g, '\n');
