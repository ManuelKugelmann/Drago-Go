// The figure of a sum (tasks/figures.js) as a piece of a page: under the words in a dragon's bubble, and in the exercise book.
import './figure.css';
import { drawnFigure } from '../tasks/figure-drawing.js';
import { hintOf } from '../tasks/figures.js';
import { whyText } from '../tasks/question.js';

export function figureOf(figure) {
    const node = document.createElement('span');
    node.className = 'figure-place';
    node.innerHTML = drawnFigure(figure);
    return node;
}

/** What helps after the first miss of a task: its drawing with a "?" for the answer, a line of this class, or null. */
export function helpOf(task, className) {
    if (task.figure) return figureOf(hintOf(task.figure));
    return task.hint ? Object.assign(document.createElement('span'), { className, textContent: whyText({ ...task, why: task.hint }) }) : null;
}
