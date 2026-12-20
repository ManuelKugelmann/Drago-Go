// Task engine. Pure: all chance comes from the injected `random`, so the same draws give the same task.
import { mathsTask } from './maths.js';
import { languageTask } from './language.js';

const REDRAWS = 4; // how often a task that was asked a moment ago is drawn again before it is taken anyway
const REMEMBERED = 6;

/** What makes two tasks the same task for the child. */
export const taskKey = (task) => `${task.question}|${task.answer}`;

/** The `recent` to pass to the next newTask: the keys of the last tasks asked, this one included. */
export const remembered = (recent, task) => [...(recent ?? []), taskKey(task)].slice(-REMEMBERED);

// Maths and any unknown subject get maths.
// recent (optional): from `remembered` – a task asked a moment ago is not asked again while another one comes up.
// Without `recent` exactly one task is drawn.
export function newTask({ subject, grade, random, recent }) {
    const draw = () => languageTask(subject, grade, random) ?? mathsTask(grade, random);
    let task = draw();
    for (let again = 0; again < REDRAWS && recent?.includes(taskKey(task)); again++) task = draw();
    return task;
}

// 'choice': the tapped answer must be the right one.
// 'number': accepts what a child types – a number or digits, with spaces or leading zeros.
// Never throws.
export function check(task, input) {
    const text = String(input ?? '').trim();
    if (task.input === 'choice') return text === task.answer;
    return /^\d+$/.test(text) && Number(text) === Number(task.answer);
}
