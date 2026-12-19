// Task engine. Pure: all chance comes from the injected `random`, so the same draws give the same task.
import { arithmeticTask } from './arithmetic.js';
import { languageTask } from './language.js';

// Maths and any unknown subject get arithmetic.
export function newTask({ subject, grade, random }) {
    return languageTask(subject, grade, random) ?? arithmeticTask(grade, random);
}

// 'choice': the tapped answer must be the right one.
// 'number': accepts what a child types – a number or digits, with spaces or leading zeros.
// Never throws.
export function check(task, input) {
    const text = String(input ?? '').trim();
    if (task.input === 'choice') return text === task.answer;
    return /^\d+$/.test(text) && Number(text) === Number(task.answer);
}
