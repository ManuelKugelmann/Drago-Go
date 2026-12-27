// The question at a piece: one of the child's own subject and year, with two to five answers beside it. Pure: chance comes from the injected `random`.
import { shuffled } from '../tasks/chance.js';
import { ambiguous } from '../tasks/oneRight.js';
import { questionText, solved, whyText } from '../tasks/question.js';
import { newTask, taskKey } from '../tasks/tasks.js';

export const LONGEST = 64, LONGEST_ANSWER = 16; // letters that can be read at a glance on a small phone
const DRAWS = 40;

/** Numbers a child gets by a slip: the neighbour in the times table, one, two or ten too many. The likeliest first. */
function slips(question, right) {
    const [, a, b] = question.match(/^(\d+) · (\d+)$/) ?? [], rows = a ? [Number(a), Number(b)] : [], ten = right > 20 ? [10] : [];
    return [...rows, 1, ...ten, 2, 3, ...rows.map((row) => 2 * row), 4, 5].flatMap((step) => [right + step, right - step]).filter((one, i, all) => one >= 0 && one !== right && all.indexOf(one) === i);
}

function answersTo(random, task, many) {
    if (task.input === 'choice') return shuffled(random, [task.answer, ...shuffled(random, task.choices.filter((one) => one !== task.answer)).slice(0, many - 1)]);
    const right = Number(task.answer), near = shuffled(random, slips(task.question, right).slice(0, many + 2)).slice(0, many - 1);
    return shuffled(random, [right, ...near]).map(String); // where the right one lies among them tells nothing
}

/** many: how many answers there shall be (games/how-many.js); fewer where a question has no more. -> { text, answers, right: index, shown: the question with its answer, how: one gets there, for whoever has missed it, key } */
export function drawQuestion({ subject, grade, random, recent, closed, many }) {
    let task = null;
    for (let draw = 0; draw < DRAWS; draw++) {
        task = newTask({ subject, grade, random, recent, closed });
        const words = task.choices ?? [];
        if (task.question.length <= LONGEST && words.every((one) => one.length <= LONGEST_ANSWER) && (task.input === 'number' || !ambiguous(task))) break;
    }
    const answers = answersTo(random, task, many);
    return { text: questionText(task), answers, right: answers.indexOf(task.answer), shown: task.input === 'number' ? solved(task.question, task.answer) : null, how: whyText(task), key: taskKey(task) };
}
