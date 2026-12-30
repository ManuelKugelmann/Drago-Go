// The questions of a chapter on growing up (data/growing.js) and the one that opens it, on the page of the exercise book: the child reads, picks one, and reads why. No dragon, no lamp, and nothing is counted, stored or told to the rest of the game.
import './lesson.css';
import './quiet.css';
import { element } from '../base/dom.js';
import { LESSON_TEXT as TEXT } from '../data/lessonText.js';
import { fitWords } from '../fit-words.js';
import { reply } from '../kit/reply.js';
import { arrive } from '../motion.js';

/** questions: [{ question, answer, choices, why }]; tries: so often the child may pick; missed: what is said when it did not find the answer; last: the words after the last question, if there are any; onStep(which, all): with the last words it is one more, onDone(right): the child is through; how many questions it knew. -> { board: what stands on the page, parts: what stands below it, start(), fit(), leave() }, as teach() of lesson.js */
export function askQuietly({ questions, tries = 2, missed = '', last = [], onStep = () => {}, onDone }) {
    const board = element('div', 'lesson-board undrawn'), lines = element('div', 'lesson-lines'), hand = element('div', 'lesson-hand quiet-hand'), choices = element('div', 'encounter-choices wordy'), on = element('button', 'lesson-on', TEXT.onward);
    on.type = 'button';
    lines.setAttribute('role', 'status');
    board.append(element('div', 'lesson-draw'), lines);
    hand.append(choices, on);
    reply(on);
    let at = -1, misses = 0, right = 0;

    const write = (...texts) => { lines.replaceChildren(...texts.filter(Boolean)); fit(); };
    const asked = () => element('p', 'lesson-line long now', questions[at].question);
    function fit() { fitWords(lines); for (const slab of choices.children) fitWords(slab); }
    function goOn() {
        [at, misses] = [at + 1, 0];
        const one = questions[at];
        if (at > questions.length || (!one && !last.length)) { onDone(right); return; }
        choices.hidden = !one;
        on.hidden = Boolean(one);
        onStep(at + 1, questions.length);
        if (!one) { write(...last.map((line) => element('p', 'lesson-line long now', line))); return; }
        choices.replaceChildren(...one.choices.map((text) => Object.assign(element('button', '', text), { type: 'button' })));
        write(asked());
        for (const button of choices.children) reply(button);
        arrive([...choices.children]);
    }
    function answered(slab) {
        const { answer, why } = questions[at];
        if (slab.textContent === answer) right += 1;
        else if ((misses += 1) < tries) {
            slab.disabled = true;
            write(asked(), element('small', '', TEXT.quietOff));
            return;
        }
        write(asked(), element('p', 'lesson-line long now quiet-right', answer), element('small', '', why), slab.textContent !== answer && missed && element('small', '', missed));
        choices.hidden = true;
        on.hidden = false;
        arrive([on]);
    }
    hand.addEventListener('click', ({ target }) => {
        const hit = target.closest('button');
        if (hit === on) goOn();
        else if (hit && !hit.disabled) answered(hit);
    });
    return { board, parts: [hand], start: goOn, fit, leave() {} };
}
