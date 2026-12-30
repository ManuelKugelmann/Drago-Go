// A lesson on the page of the exercise book: a dragon shows step by step how it is done, the drawing and the lines grow, and the child writes what is missing (its steps: plan.js).
// Nothing is lost by a wrong answer: the first time the dragon helps, the second time it writes the answer in itself and the child goes on.
import '../encounter/answers.css';
import '../base/world/bubbles.css';
import './lesson.css';
import { element } from '../base/dom.js';
import { LESSON_TEXT as TEXT } from '../data/lessonText.js';
import { speak } from '../dragons/speech.js';
import { drawWritten, showSigns, writing } from '../encounter/written.js';
import { fitWords } from '../fit-words.js';
import { figureOf } from '../kit/figure.js';
import { reply } from '../kit/reply.js';
import { seenOf } from '../kit/seen.js';
import { mouthIn, speaks } from '../kit/speaks.js';
import { pictureOf } from '../kit/task-picture.js';
import { again, arrive, right } from '../motion.js';
import { READ_RIGHT, pause } from '../pause.js';
import { inTurn } from '../tasks/chance.js';
import { afterPress, blank, fits, keyOf } from '../tasks/entry.js';
import { isWide } from './plan.js';

const TRIES = 2, WORDY = 13; // letters of a slab that needs a line of its own

/** Words side by side; what stands between two stars is written in red. */
function wordsOf(rows) {
    const table = element('div', 'lesson-words'), size = { columns: Math.max(...rows.map((row) => row.length)), lines: rows.length, letters: Math.max(...rows.map((row) => row.join('   ').replace(/\*/g, '').length)) };
    for (const [name, many] of Object.entries(size)) table.style.setProperty(`--${name}`, many);
    table.append(...rows.map((row) => { const line = element('p', ''); line.append(...row.map((word) => { const cell = element('span', ''); cell.append(...word.split('*').map((part, n) => (n % 2 ? element('b', '', part) : part))); return cell; })); return line; }));
    return table;
}
const GRAPHS = ['plane', 'curve', 'turn', 'written', 'dial']; // drawings something is read off or worked out on, square by square: they get more of the page
const drawn = (draw) => (!draw ? [] : draw.figure ? [figureOf(draw.figure)] : draw.seen ? [seenOf(draw.seen, draw.solved)] : draw.picture ? [pictureOf(draw.picture)] : [wordsOf(draw.words)]);

/**
 * steps: of plan.js. live: the dragon that shows it. root: a tap anywhere on it goes on after a right answer. onStep(done, all), onAlone(): the child has solved its own task, onDone(): "Üben" at the end.
 * -> { board: what stands on the page, parts: what stands below it (the dragon's words, what one answers with), start(), fit(): after the window has changed, leave() }
 */
export function teach({ steps, live, root, onStep, onAlone, onDone }) {
    const board = element('div', 'lesson-board'), draw = element('div', 'lesson-draw'), lines = element('div', 'lesson-lines'), bubble = element('div', 'world-bubble lesson-bubble'), says = element('p', 'world-says'), hand = element('div', 'lesson-hand');
    hand.innerHTML = `${writing()}<div class="encounter-choices"></div><button type="button" class="lesson-on"></button>`;
    says.setAttribute('role', 'status');
    bubble.append(says);
    speaks(bubble, () => mouthIn(root.querySelector('.lessons-dragon'), bubble));
    board.append(draw, lines);
    board.classList.toggle('undrawn', !steps.some((step) => step.draw));
    board.classList.toggle('graph', steps.some(({ draw }) => GRAPHS.includes((draw?.seen ?? draw?.figure)?.kind)));
    const signs = steps.some(({ ask }) => ask?.entry?.signs.length), pad = hand.querySelector('.encounter-pad'), choices = hand.querySelector('.encounter-choices'), on = hand.querySelector('.lesson-on');
    pad.append(...hand.querySelectorAll('.encounter-write > button'));
    hand.querySelector('.encounter-write').remove();
    reply(on);
    hand.classList.toggle('signed', signs);
    const high = signs || steps.some(({ ask }) => ask?.choices);
    hand.classList.toggle('high', high);
    board.classList.toggle('low', high);
    const praise = inTurn(Math.random);
    let at = -1, step = null, gap = null, written = null, misses = 0, open = false;

    const say = (text) => { says.textContent = text; fitWords(bubble); speak(live, text); };
    const show = (what) => draw.replaceChildren(...drawn(what));
    function fit() { fitWords(bubble); fitWords(lines); for (const slab of choices.children) fitWords(slab); }

    const lineNode = ({ before, after, long, answer }) => {
        const line = element('p', `lesson-line now${long ? ' long' : ''}`);
        gap = element('span', 'lesson-gap');
        if (answer !== undefined) { gap.textContent = answer; gap.classList.add('right'); }
        line.append(before, ...(step.ask || answer !== undefined ? [gap] : []), after);
        return line;
    };
    const write = (solved = false) => {
        if (step.ask.entry) drawWritten(gap, step.ask.entry, written, { right: solved, onPick: (n) => { if (open) { written = { ...written, at: n }; write(); } } });
        else { gap.textContent = solved ? step.ask.answer : '\u00a0'; gap.classList.toggle('right', solved); }
        fitWords(lines);
    };

    function goOn() {
        if (!steps[at + 1]) { onDone(); return; }
        [at, misses] = [at + 1, 0];
        step = steps[at];
        const { ask, line, note, given, above } = step;
        onStep(at + 1, steps.length);
        show(step.draw);
        lines.replaceChildren(...(given ? [element('p', `lesson-line given${isWide(given) ? ' long' : ''}`, given)] : []), ...above.map((text) => element('p', `lesson-line${isWide(text) ? ' long' : ''}`, text)), ...(line ? [lineNode(line)] : []), ...(note ? [element('small', '', note)] : []));
        pad.hidden = !ask?.entry;
        choices.hidden = !ask?.choices;
        on.hidden = Boolean(ask);
        on.textContent = TEXT.onward;
        if (ask?.entry) { written = blank(ask.entry); showSigns(pad, ask.entry); }
        choices.classList.toggle('wordy', Boolean(ask?.choices?.some((text) => text.length > WORDY)));
        choices.replaceChildren(...(ask?.choices ?? []).map((text) => Object.assign(element('button', '', text), { type: 'button' })));
        if (ask) write();
        fit();
        for (const button of choices.children) reply(button);
        say(step.say);
        open = Boolean(ask);
        arrive([ask?.entry ? pad : ask ? choices : on]);
    }
    function solved() {
        open = false;
        if (step.ask.entry) written = { texts: step.ask.entry.numbers.map((number) => number.replace(/\u00a0/g, '')), at: 0 };
        write(true);
    }
    /** solved with help or without: the next step comes by itself; after the last one there are tasks to go on with. */
    function answered(correct) {
        if (correct) {
            solved();
            right(gap);
            if (step.alone) onAlone();
            const last = !steps[at + 1];
            live.action('happy');
            say(last ? TEXT.end : praise(TEXT.right));
            if (last) end(); else pause(root, READ_RIGHT, () => { if (step) goOn(); });
            return;
        }
        misses += 1;
        if (misses < TRIES) {
            again(gap);
            if (step.ask.entry) { written = blank(step.ask.entry); write(); }
            if (step.ask.helped) show(step.ask.helped);
            say(step.ask.help ?? TEXT.off);
            return;
        }
        solved();
        if (step.ask.solved) show(step.ask.solved);
        say(step.ask.why ?? TEXT.solved);
        end(steps[at + 1] ? TEXT.onward : TEXT.practise);
    }
    function end(words = TEXT.practise) {
        pad.hidden = choices.hidden = true;
        on.hidden = false;
        on.textContent = words;
        arrive([on]);
    }
    function press(key) {
        if (!open || !step.ask.entry) return;
        written = afterPress(step.ask.entry, written, key);
        write();
        if (written.ready) answered(fits({ question: '', entry: step.ask.entry }, written.texts));
    }

    hand.addEventListener('click', (event) => {
        const hit = event.target.closest('button');
        if (!hit) return;
        if (hit === on) goOn();
        else if (hit.dataset.key) press(hit.dataset.key);
        else if (open && !hit.disabled) { hit.disabled = hit.textContent !== step.ask.answer; answered(!hit.disabled); }
    });
    const typed = (event) => {
        const key = keyOf(event.key);
        if (!key || !open || event.target.closest?.('button') && event.key === 'Enter' && !event.target.dataset.key) return;
        if (!step.ask.entry) return;
        event.preventDefault();
        press(key);
    };
    window.addEventListener('keydown', typed);
    return { board, parts: [bubble, hand], start: goOn, fit, leave() { step = null; open = false; window.removeEventListener('keydown', typed); } };
}
