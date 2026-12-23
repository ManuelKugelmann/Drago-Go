// A question as it is shown: what belongs together stays on one line. Pure.
const HELD = '\u00a0'; // a space where no line ends

/** A gap goes with the word behind it ("___ Eis"), and a sum with its question mark. */
export const questionText = (task) => (task.input === 'choice' ? task.question : `${task.question} =${HELD}?`).replace(/___ (?=\S)/g, `___${HELD}`);
