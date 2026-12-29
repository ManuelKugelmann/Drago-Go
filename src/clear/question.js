// The question at a piece: one of the child's own subject and year. A number is written, words are picked out of two to five. Pure: chance comes from the injected `random`.
import { shuffled } from '../tasks/chance.js';
import { ambiguous } from '../tasks/oneRight.js';
import { answeredText, questionText, whyText } from '../tasks/question.js';
import { newTask, taskKey } from '../tasks/tasks.js';

export const LONGEST = 64, LONGEST_ANSWER = 16; // letters that can be read at a glance on a small phone
const DRAWS = 40;

/**
 * many: how many answers there shall be to pick from (games/how-many.js); fewer where a question has no more. only: the one chapter that is asked, or null (tasks/chapters.js).
 * shown(art): whether a painted thing can be seen now; without it nothing is asked about pictures or drawings (`task.picture`, `task.seen`).
 * -> { text, entry: how the answer is written (tasks/entry.js), or null and answers, right: index, shown: the question with its answer, how: one gets there, for whoever has missed it, key, task }
 */
export function drawQuestion({ subject, grade, random, recent, closed, many, only = null, shown }) {
    let task = null;
    for (let draw = 0; draw < DRAWS; draw++) {
        task = newTask({ subject, grade, random, recent, closed, only, shown });
        const words = task.choices ?? [];
        if (task.question.length <= LONGEST && words.every((one) => one.length <= LONGEST_ANSWER) && (task.entry || !ambiguous(task))) break;
    }
    const answers = task.entry ? [] : shuffled(random, [task.answer, ...shuffled(random, task.choices.filter((one) => one !== task.answer)).slice(0, many - 1)]);
    return { text: questionText(task), entry: task.entry ?? null, answers, right: answers.indexOf(task.answer), shown: task.entry ? answeredText(task) : null, how: whyText(task), key: taskKey(task), task };
}
