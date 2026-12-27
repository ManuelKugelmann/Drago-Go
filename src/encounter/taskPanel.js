// The task a dragon asks, where it is met, at home and in the adventure: the question, which the dragon says itself (it goes into its bubble), and pebbles with numbers to write the
// answer (tasks/entry.js), or stones with words to tap.
import './answers.css';
import { afterKey, shownNumber } from '../tasks/entry.js';
import { answeredText, questionText, whyText } from '../tasks/question.js';
import { check, newTask, remembered } from '../tasks/tasks.js';
import { asked, closed } from '../storage/learned.js';
import { kitMark } from '../kit/kit.js';
import { BACK_SIGN } from '../games/pad.js';
import { again as shake, arrive, hop, right as cheer } from '../motion.js';

let recent = []; // the last few tasks, with any dragon, so the same one does not come twice in a row

/**
 * onAnswer(correct, input): after every answer, input: what was tapped or typed; what follows is up to the caller. onClose(): the child puts the task away.
 * -> { node: the answers, question: what the dragon says, ask(): a new task, again(input): the same one once more, showRight(), explain(next): how it is worked out, lock(on) }
 */
export function createTaskPanel({ subject, grade, onAnswer, onClose }) {
    const node = document.createElement('div');
    node.className = 'encounter-task';
    node.hidden = true;
    node.tabIndex = -1; // takes the focus when a task comes, so Enter means the task
    node.innerHTML = `
        <button type="button" class="encounter-away secondary" aria-label="Aufgabe weglegen">✕</button>
        <div class="encounter-write">
            <button type="button" data-key="−" aria-label="Minus">−</button>
            <div class="encounter-entry" role="group" aria-label="Deine Antwort"></div>
            <button type="button" data-key="," aria-label="Komma">,</button>
        </div>
        <div class="encounter-choices" hidden></div>
        <div class="encounter-pad">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}
            <button type="button" data-key="back" class="secondary" aria-label="Löschen">${BACK_SIGN}</button>
            <button type="button" data-key="0">0</button>
            <button type="button" data-key="ok" aria-label="Fertig">${kitMark('tick', '✓')}</button>
        </div>
        <button type="button" class="encounter-on" hidden>Weiter</button>`;
    const question = document.createElement('p');
    question.className = 'encounter-question';
    question.setAttribute('role', 'status');
    const $ = (selector) => node.querySelector(selector);
    let task = null, entry = [''], at = 0, locked = false, solved = false; // entry: a text for every number of the answer, at: the one that is written; solved: the last answer was the right one

    /** The board with what is written so far: every number has its place, and between them stands what belongs there ("Rest", "h", the line of a fraction). */
    function showEntry(right = false) {
        const board = $('.encounter-entry'), { between } = task.entry;
        board.replaceChildren(...entry.flatMap((text, n) => {
            const field = document.createElement(entry.length > 1 ? 'button' : 'output');
            field.className = 'encounter-number';
            field.textContent = shownNumber(text) || '\u00a0';
            if (entry.length > 1) {
                field.type = 'button';
                field.classList.toggle('on', n === at && !right);
                field.setAttribute('aria-label', `${n + 1}. Zahl: ${text || 'leer'}`);
                field.addEventListener('click', () => { if (!locked) { at = n; showEntry(); } });
            }
            return [between[n], field];
        }), between[entry.length]);
        board.classList.toggle('right', right);
    }
    const choice = (text) => [...$('.encounter-choices').children].find((button) => button.textContent === text);
    const answer = (input) => {
        if (locked || !input.length) return;
        solved = check(task, input);
        onAnswer(solved, input);
    };

    function press(key) {
        if (locked || !task?.entry || (/[−,]/.test(key) && !task.entry.signs.includes(key))) return;
        if (key === 'ok') {
            const empty = entry.findIndex((text) => !/\d/.test(text));
            if (empty < 0) answer(entry);
            else if (entry.some(Boolean)) { at = empty; showEntry(); } // first the other number
            return;
        }
        if (key === 'back' && !entry[at] && at) at -= 1;
        entry[at] = afterKey(entry[at], key);
        showEntry();
    }
    for (const keys of node.querySelectorAll('.encounter-pad, .encounter-write')) {
        keys.addEventListener('click', (event) => {
            const key = event.target.closest('[data-key]')?.dataset.key;
            if (key) press(key);
        });
    }
    // numbers from a keyboard; Enter on a button is that button's own
    const typed = (event) => {
        if (node.hidden || event.ctrlKey || event.metaKey || event.altKey) return;
        const key = /^\d$/.test(event.key) ? event.key : { Backspace: 'back', '-': '−', ',': ',', '.': ',', Enter: event.target.closest?.('button') ? null : 'ok' }[event.key];
        if (key === 'ok' && node.classList.contains('encounter-explained')) $('.encounter-on').click();
        else if (key) press(key);
    };
    window.addEventListener('keydown', typed);
    $('.encounter-away').addEventListener('click', onClose);

    return {
        node,
        question,
        ask() {
            task = newTask({ subject: asked(subject), grade, random: Math.random, recent, closed: closed() });
            recent = remembered(recent, task);
            [entry, at, locked, solved] = [(task.entry?.numbers ?? ['']).map(() => ''), 0, false, false];
            const isChoice = !task.entry;
            question.textContent = questionText(task);
            node.classList.remove('encounter-explained');
            $('.encounter-on').hidden = true;
            // big type only for a short sum; a sentence to read is set smaller, a long one smaller still
            question.classList.toggle('long', task.input === 'choice' || task.question.length > 14);
            question.classList.toggle('wordy', task.question.length > 36);
            $('.encounter-choices').hidden = !isChoice;
            $('.encounter-pad').hidden = isChoice;
            $('.encounter-write').hidden = isChoice;
            for (const sign of ['−', ',']) $(`[data-key='${sign}']`).hidden = !task.entry?.signs.includes(sign);
            $('.encounter-choices').replaceChildren(...(isChoice ? task.choices : []).map((text) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = text;
                button.addEventListener('click', () => answer(text));
                return button;
            }));
            arrive([...$('.encounter-choices').children]);
            if (task.entry) showEntry();
        },
        again(input) {
            const tapped = task.entry ? null : choice(input);
            if (tapped) tapped.disabled = true; // this one it is not
            shake(tapped ?? $('.encounter-entry'));
            [entry, at] = [entry.map(() => ''), 0];
            if (task.entry) showEntry();
        },
        /** The right answer, where the child looks: the choice lit, or the number in the entry. The child's own right answer hops with sparks, one that is only shown hops. */
        showRight() {
            const shown = task.entry ? $('.encounter-entry') : choice(task.answer);
            shown?.classList.add('right');
            if (task.entry) {
                entry = [...task.entry.numbers];
                showEntry(true);
            }
            if (shown) (solved ? cheer : hop)(shown);
        },
        /** After the last miss: the right answer, and in the bubble the sum with its answer and how one gets there. "Weiter" lies where the answers were; next(): the child has read it. */
        explain(next) {
            locked = true;
            this.showRight();
            const why = document.createElement('span'), on = $('.encounter-on'), free = task.entry ? $('.encounter-pad') : [...$('.encounter-choices').children].findLast((button) => button.textContent !== task.answer);
            why.className = 'encounter-why';
            why.textContent = whyText(task);
            question.textContent = answeredText(task);
            question.classList.toggle('wordy', question.textContent.length > 36);
            question.append(why);
            node.classList.add('encounter-explained');
            on.hidden = false;
            on.style.top = `${free.offsetTop + (free.offsetHeight - on.offsetHeight) / 2}px`;
            on.onclick = next;
            arrive([on]);
        },
        lock(on) { locked = on; },
        leave() { window.removeEventListener('keydown', typed); },
    };
}
