// Task engine. Pure: all chance comes from the injected `random`, so the same draws give the same task.
import { fits } from './entry.js';
import { mathsTask } from './maths.js';
import { languageTask } from './language.js';
import { MATHS } from './topics.js';

const REDRAWS = 4; // how often a task that was asked a moment ago is drawn again before it is taken anyway
const ALIKE = 20; // how often one is drawn anew that is not like the one that was missed
const REMEMBERED = 24;

/** What makes two tasks the same task for the child. */
export const taskKey = (task) => `${task.question}|${task.answer}`;

/** The `recent` to pass to the next newTask: the keys of the last tasks asked, this one included. */
export const remembered = (recent, task) => [...(recent ?? []), taskKey(task)].slice(-REMEMBERED);

// Maths and any unknown subject get maths.
// recent (optional): from `remembered` – a task asked a moment ago is not asked again while another one comes up; where all have been, the one longest ago.
// Without `recent` exactly one task is drawn.
// closed (optional): topics of this grade the class has not had yet – those are not asked (src/tasks/topics.js).
// only (optional): one chapter (src/tasks/chapters.js); nothing else is asked, whatever the subject is. only.draw(grade, random): it brings tasks of its own (drawable in nature.js);
// only.like(task): whether it is of the sort that is wanted (practice.js).
export function newTask({ subject, grade, random, recent, closed, only }) {
    const about = only?.subject ?? subject;
    const one = () => only?.draw?.(grade, random) ?? languageTask(about, grade, random, closed, only) ?? mathsTask(grade, random, closed, only?.subject === MATHS ? only : null);
    const draw = () => {
        let task = one();
        for (let again = 0; only?.like && again < ALIKE && !only.like(task); again++) task = one();
        return task;
    };
    const asked = (task) => recent?.lastIndexOf(taskKey(task)) ?? -1;
    let task = draw(), when = asked(task);
    for (let again = 0; again < REDRAWS && when >= 0; again++) {
        const other = draw(), then = asked(other);
        if (then < when) [task, when] = [other, then];
    }
    return task;
}

// 'choice': the tapped answer must be the right one, or one the task names as right, too (task.also).
// 'number': accepts what a child types – a number or digits, with spaces or leading zeros.
// A list of texts is what was typed, one for every number of the answer (task.entry).
// Never throws.
export function check(task, input) {
    if (Array.isArray(input)) return Boolean(task.entry) && fits(task, input);
    const text = String(input ?? '').trim();
    if (task.input === 'choice') return text === task.answer || (task.also ?? []).includes(text);
    return /^\d+$/.test(text) && Number(text) === Number(task.answer);
}
