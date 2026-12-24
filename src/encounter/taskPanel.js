// The task a dragon asks, where it is met, at home and in the adventure: the question, which the dragon says itself (it goes into its bubble), and stones with the answers to tap or with numbers.
import './answers.css';
import { questionText } from '../tasks/question.js';
import { check, newTask, remembered } from '../tasks/tasks.js';
import { asked, closed } from '../storage/learned.js';
import { kitMark } from '../kit/kit.js';
import { BACK_SIGN } from '../games/pad.js';
import { again as shake, arrive, hop, right as cheer } from '../motion.js';

const MAX_DIGITS = 5;
let recent = []; // the last few tasks, with any dragon, so the same one does not come twice in a row

/**
 * onAnswer(correct): after every answer; what follows is up to the caller. onClose(): the child puts the task away.
 * -> { node: the answers, question: what the dragon says, ask(): a new task, again(input): the same one once more, showRight(), lock(on) }
 */
export function createTaskPanel({ subject, grade, onAnswer, onClose }) {
    const node = document.createElement('div');
    node.className = 'encounter-task';
    node.hidden = true;
    node.tabIndex = -1; // takes the focus when a task comes, so Enter means the task
    node.innerHTML = `
        <button type="button" class="encounter-away secondary" aria-label="Aufgabe weglegen">✕</button>
        <output class="encounter-entry" aria-label="Deine Antwort"></output>
        <div class="encounter-choices" hidden></div>
        <div class="encounter-pad">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}
            <button type="button" data-key="back" class="secondary" aria-label="Löschen">${BACK_SIGN}</button>
            <button type="button" data-key="0">0</button>
            <button type="button" data-key="ok" aria-label="Fertig">${kitMark('tick', '✓')}</button>
        </div>`;
    const question = document.createElement('p');
    question.className = 'encounter-question';
    question.setAttribute('role', 'status');
    const $ = (selector) => node.querySelector(selector);
    let task = null, entry = '', locked = false, solved = false; // solved: the last answer was the right one

    function showEntry(right = false) {
        $('.encounter-entry').textContent = entry || ' ';
        $('.encounter-entry').classList.toggle('right', right);
    }
    const choice = (text) => [...$('.encounter-choices').children].find((button) => button.textContent === text);
    const answer = (input) => {
        if (locked || input === '') return;
        solved = check(task, input);
        onAnswer(solved, input);
    };

    function press(key) {
        if (locked || task?.input === 'choice') return;
        if (key === 'ok') { answer(entry); return; }
        entry = key === 'back' ? entry.slice(0, -1) : (entry + key).slice(0, MAX_DIGITS);
        showEntry();
    }
    $('.encounter-pad').addEventListener('click', (event) => {
        const key = event.target.closest('[data-key]')?.dataset.key;
        if (key) press(key);
    });
    // numbers from a keyboard; Enter on a button is that button's own
    const typed = (event) => {
        if (node.hidden || event.ctrlKey || event.metaKey || event.altKey) return;
        const key = /^\d$/.test(event.key) ? event.key : { Backspace: 'back', Enter: event.target.closest?.('button') ? null : 'ok' }[event.key];
        if (key) press(key);
    };
    window.addEventListener('keydown', typed);
    $('.encounter-away').addEventListener('click', onClose);

    return {
        node,
        question,
        ask() {
            task = newTask({ subject: asked(subject), grade, random: Math.random, recent, closed: closed() });
            recent = remembered(recent, task);
            entry = '';
            locked = false;
            solved = false;
            const isChoice = task.input === 'choice';
            question.textContent = questionText(task);
            // big type only for a short sum; a sentence to read is set smaller, a long one smaller still
            question.classList.toggle('long', isChoice || task.question.length > 14);
            question.classList.toggle('wordy', task.question.length > 36);
            $('.encounter-choices').hidden = !isChoice;
            $('.encounter-pad').hidden = isChoice;
            $('.encounter-entry').hidden = isChoice;
            $('.encounter-choices').replaceChildren(...(isChoice ? task.choices : []).map((text) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = text;
                button.addEventListener('click', () => answer(text));
                return button;
            }));
            arrive([...$('.encounter-choices').children]);
            showEntry();
        },
        again(input) {
            const tapped = choice(input);
            if (tapped) tapped.disabled = true; // this one it is not
            shake(tapped ?? $('.encounter-entry'));
            entry = '';
            showEntry();
        },
        /** The right answer, where the child looks: the choice lit, or the number in the entry. The child's own right answer hops with sparks, one that is only shown hops. */
        showRight() {
            const shown = task.input === 'choice' ? choice(task.answer) : $('.encounter-entry');
            shown?.classList.add('right');
            if (task.input !== 'choice') {
                entry = task.answer;
                showEntry(true);
            }
            if (shown) (solved ? cheer : hop)(shown);
        },
        lock(on) { locked = on; },
        leave() { window.removeEventListener('keydown', typed); },
    };
}
