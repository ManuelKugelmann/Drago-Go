// The task a dragon asks, where it is met, at home and in the adventure: the question, which the dragon says itself (it goes into its bubble), and pebbles with numbers to write the
// answer (tasks/entry.js), or words the child can say, each in a balloon (kit/reply.js).
import './answers.css';
import { afterPress, blank, keyOf } from '../tasks/entry.js';
import { isSign } from '../tasks/notation.js';
import { answeredText, explained, questionText, whyText } from '../tasks/question.js';
import { picturesFor } from '../tasks/language.js';
import { check, newTask, remembered } from '../tasks/tasks.js';
import { emit } from '../events.js';
import { figureOf, helpOf } from '../kit/figure.js';
import { reply } from '../kit/reply.js';
import { seenOf, sheetBegun } from '../kit/seen.js';
import { fetchSome, isThere, pictureOf } from '../kit/task-picture.js';
import { TASK_TEXT } from '../data/taskWords.js';
import { dayOf } from '../quests/rules.js';
import { asked, closed, practice } from '../storage/learned.js';
import { drawWritten, showSigns, writing } from './written.js';
import { again as shake, arrive, hop, right as cheer } from '../motion.js';

const SHORT = 8; // letters: answers of a word are written larger
const TAIL = 20; // px a balloon's tail hangs under it
let recent = []; // the last few tasks, with any dragon, so the same one does not come twice in a row

/**
 * only: the one chapter that is asked (tasks/chapters.js). onAnswer(correct, input): after every answer, input: what was tapped or typed; what follows is up to the caller.
 * -> { node: the answers, question: what the dragon says, ask(own): a new task, or this one of the place where it is asked, again(input): the same one once more, showRight(), explain(next, turned): how it is worked out, lock(on), chapter() }
 */
export function createTaskPanel({ subject, grade, only = null, onAnswer }) {
    const node = document.createElement('div');
    node.className = 'encounter-task';
    node.hidden = true;
    node.tabIndex = -1; // takes the focus when a task comes, so Enter means the task
    node.innerHTML = `
        <div class="encounter-choices" hidden></div>
        ${writing()}
        <button type="button" class="encounter-on" hidden>Weiter</button>`;
    const question = document.createElement('p');
    question.className = 'encounter-question';
    question.setAttribute('role', 'status');
    const $ = (selector) => node.querySelector(selector);
    reply($('.encounter-on'));
    reply($('.encounter-entry'), { whole: true });
    let task = null, written = null, locked = false, solved = false, first = true; // solved: the last answer was the right one; first: this task was not missed yet

    const showEntry = (right = false) => drawWritten($('.encounter-entry'), task.entry, written, { right, onPick(at) { if (!locked) { written = { ...written, at }; showEntry(); } } });
    const choice = (text) => [...$('.encounter-choices').children].find((button) => button.textContent === text);
    const answer = (input) => {
        if (locked || !input.length) return;
        solved = check(task, input);
        const over = solved && practice.right(task.chapter, { first, day: dayOf(Date.now()), fact: task.fact, typed: Boolean(task.entry) });
        if (solved) emit('task:right', { chapter: task.chapter });
        onAnswer(solved, input, over);
    };

    function press(key) {
        if (locked || !task?.entry) return;
        const next = afterPress(task.entry, written, key);
        if (next.ready) return answer(next.texts);
        written = next;
        showEntry();
    }
    for (const keys of node.querySelectorAll('.encounter-pad, .encounter-write')) {
        keys.addEventListener('click', (event) => {
            const key = event.target.closest('[data-key]')?.dataset.key;
            if (key) press(key);
        });
    }
    /** What is asked and the sentence it is about, each by itself: only so the browser gives each its lines of about the same length, and no last word stands alone. */
    const write = (text) => question.replaceChildren(...text.split('\n').flatMap((words) => {
        const line = document.createElement('span');
        line.className = 'encounter-line';
        line.textContent = words;
        return [line, ' '];
    }));
    /** What the question is about, below its words: a painted thing, or something drawn. */
    const showSeen = (solved) => question.append(...(task.picture ? [pictureOf(task.picture)] : []), ...(task.seen ? [seenOf(task.seen, solved)] : []));
    /** Words that help or explain, below the question; beside a painted thing, if it asks about one: below that the bubble would take the room of the dragon that speaks. */
    const addWords = (words) => {
        const picture = question.querySelector('.task-picture');
        if (!picture) return question.append(words);
        const row = document.createElement('span');
        row.className = 'task-beside';
        row.append(picture, words);
        question.append(row);
    };
    // numbers from a keyboard; Enter on a button is that button's own
    const typed = (event) => {
        if (node.hidden || event.ctrlKey || event.metaKey || event.altKey) return;
        const key = event.key === 'Enter' && event.target.closest?.('button') ? null : keyOf(event.key);
        if (key === 'ok' && node.classList.contains('encounter-explained')) $('.encounter-on').click();
        else if (key) press(key);
    };
    window.addEventListener('keydown', typed);
    fetchSome(picturesFor(asked(subject), grade));

    return {
        node,
        question,
        ask(own = null) {
            const about = asked(subject), shut = closed();
            task = own ?? newTask({ subject: about, grade, random: Math.random, recent, closed: shut, only: only ? practice.within(only, grade, { random: Math.random }) : practice.take(about, grade, { random: Math.random, closed: shut }), shown: isThere });
            first = true;
            recent = remembered(recent, task);
            [written, locked, solved] = [task.entry && blank(task.entry), false, false];
            const isChoice = !task.entry;
            write(questionText(task));
            showSeen(false);
            node.classList.remove('encounter-explained');
            $('.encounter-on').hidden = true;
            // big type only for a short sum; a sentence to read is set smaller, a long one smaller still
            question.classList.toggle('long', task.input === 'choice' || task.question.length > 14);
            question.classList.toggle('wordy', task.question.length > 36);
            node.classList.toggle('with-sums', about === 'math');
            $('.encounter-choices').hidden = !isChoice;
            $('.encounter-pad').hidden = isChoice;
            $('.encounter-write').hidden = isChoice;
            showSigns(node, task.entry);
            $('.encounter-choices').replaceChildren(...(isChoice ? task.choices : []).map((text) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = text;
                button.classList.toggle('is-sign', isSign(text));
                button.addEventListener('click', () => answer(text));
                return button;
            }));
            const said = [...$('.encounter-choices').children];
            for (const button of said) reply(button);
            $('.encounter-choices').classList.toggle('short', isChoice && task.choices.every((text) => text.length <= SHORT));
            arrive(said);
            if (task.entry) showEntry();
        },
        /** Not this answer: the same task once more, with its drawing or a line that helps, if it has one (the bubble grows with it). */
        again(input) {
            const help = first && helpOf(task, 'encounter-why');
            if (first) sheetBegun(question, task.seen);
            if (help) addWords(help);
            first = false;
            const tapped = task.entry ? null : choice(input);
            if (tapped) tapped.disabled = true; // this one it is not
            shake(tapped ?? $('.encounter-entry'));
            if (!task.entry) return;
            written = blank(task.entry);
            showEntry();
        },
        /** The right answer, where the child looks: the choice lit, or the number in the entry. The child's own right answer hops with sparks, one that is only shown hops. */
        showRight() {
            const shown = task.entry ? $('.encounter-entry') : choice(task.answer);
            shown?.classList.add('right');
            if (task.entry) {
                written = { texts: task.entry.numbers, at: 0 };
                showEntry(true);
            }
            if (shown) (solved ? cheer : hop)(shown);
        },
        /**
         * After the last miss: the right answer, and in the bubble the sum with its answer and how one gets there. "Weiter" lies where the answers were; next(): the child has read it.
         * next(another): another, if the next task is of another kind, as this one was explained often enough for now. Where this kind had to be explained before (tasks/practice.js), a tip about all of its kind follows on a page of its own; turned(tip): the child has gone on to it, the bubble is another; what the dragon said above the sum before belongs to that.
         */
        explain(next, turned = () => {}) {
            locked = true;
            this.showRight();
            const tip = practice.missed(task.chapter, dayOf(Date.now()), task), why = document.createElement('span'), on = $('.encounter-on'), choices = $('.encounter-choices');
            why.className = 'encounter-why';
            why.textContent = whyText(task);
            const text = answeredText(task);
            write(text);
            question.classList.toggle('wordy', text.length > 36);
            showSeen(true);
            addWords(why);
            if (task.figure) question.append(figureOf(task.figure));
            node.classList.add('encounter-explained');
            on.hidden = false;
            if (task.entry) on.style.top = `${$('.encounter-pad').offsetTop + ($('.encounter-pad').offsetHeight - on.offsetHeight) / 2}px`;
            else { // at the lower end of the room for the answers, or at the upper one where the right answer stands down there
                const right = choice(task.answer), low = choices.offsetTop + choices.offsetHeight - on.offsetHeight;
                on.style.top = `${right && right.offsetTop + right.offsetHeight + TAIL > low && right.offsetTop > on.offsetHeight ? choices.offsetTop : low}px`;
            }
            const go = () => next(!only && practice.rests());
            on.onclick = !tip ? go : () => {
                question.textContent = TASK_TEXT.tip;
                question.classList.remove('wordy');
                question.classList.add('long'); // a heading, not a short sum
                why.textContent = explained(tip);
                question.append(why);
                on.onclick = go;
                turned(tip);
                arrive([on]);
            };
            arrive([on]);
        },
        lock(on) { locked = on; },
        /** The chapter (tasks/chapters.js) of the task that is asked: its id. */
        chapter: () => task.chapter,
        leave() { window.removeEventListener('keydown', typed); },
    };
}
