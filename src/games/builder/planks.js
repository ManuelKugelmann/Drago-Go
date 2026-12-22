// What stands on the planks of a pile: numbers, tasks of the child's grade, or number words. Pure.
import { BUILDER_BY_GRADE, BUILDER_WORD_UNITS } from '../../data/builder.js';
import { GEMS_NUMBER_WORDS } from '../../data/curriculum.js';
import { RANGE_TOPIC } from '../../data/lovers.js';
import { NUMBER_WORDS } from '../../data/numberwords.js';
import { mathsTask } from '../../tasks/maths.js';
import { shuffled } from '../../tasks/chance.js';

export const LONGEST = 9; // signs a plank in the pile has room for
const DRAWS = 700; // tasks looked through for the lengths of a pile

export const gradeNumber = (grade) => Math.round(Number(grade)) || 1;

/** 1.25 -> "1,25" */
export const numberText = (value) => String(Math.round(value * 1000) / 1000).replace('.', ',');

/** How the lengths are written on the `turn`-th bridge a child builds. closed: topics the class has not had yet. */
export function lookFor({ subject, grade, turn, gap, closed = [] }) {
    const number = gradeNumber(grade), words = GEMS_NUMBER_WORDS.findLast((row) => row.from <= number);
    if (NUMBER_WORDS[subject] && words) {
        const units = BUILDER_WORD_UNITS.filter((unit) => unit * gap <= words.max);
        return { unit: units[turn % units.length], write: 'words' };
    }
    const reached = closed.includes(RANGE_TOPIC) ? number - 1 : number; // larger numbers have not come up yet
    const { looks } = BUILDER_BY_GRADE.findLast((row) => row.from <= reached) ?? BUILDER_BY_GRADE[0];
    return looks[turn % looks.length];
}

// Tasks of the grade by their answer, as many as DRAWS turn up.
function tasksByAnswer(values, { grade, random, closed }) {
    const found = new Map(values.map((value) => [value, []]));
    for (let i = 0; i < DRAWS; i++) {
        const { question, answer, input } = mathsTask(grade, random, closed);
        const list = input === 'number' && question.length <= LONGEST ? found.get(Number(answer)) : null;
        if (list && !list.includes(question)) list.push(question);
    }
    return found;
}

/** The pile of a level, shuffled: [{ cells, value, text }]. Lengths no task was found for say their number outright. */
export function dress(level, look, { subject, grade, random, closed = [] }) {
    const values = level.pile.map((cells) => cells * look.unit);
    const tasks = look.write === 'tasks' ? tasksByAnswer(values, { grade, random, closed }) : null;
    const pile = level.pile.map((cells, index) => {
        const value = values[index];
        const text = look.write === 'words' ? NUMBER_WORDS[subject][value] : tasks?.get(value).pop();
        return { cells, value, text: text ?? numberText(value) };
    });
    return shuffled(random, pile);
}
