// "Satz-Baumeister" screen: loose word tiles below, the places of the sentence above. A tap lays a tile on
// the next free place, a tap on a laid tile takes it back. A full line is checked by itself; a wrong order
// only says try again, and after the second one the game shows the sentence.
import './sentence.css';
import { CHECKS, NEEDED, ROUND, isRight, isWon, newRound, written } from './rules.js';

const READ = 1500; // ms to read a right sentence
const READ_SHOWN = 2600; // ms to read a sentence the game had to show
const BACK = 1100; // ms a wrong order stays before the tiles go back

const capital = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

export function start(stage, { friend, grade, random, say, finish, teach }) {
    const { sentences } = newRound({ subject: friend.subject, grade, random });
    let current = 0, right = 0, misses = 0, locked = false;
    let laid = []; // per place: the bank tile lying there, or null

    const board = document.createElement('div');
    board.className = 'sentence';
    board.innerHTML = `
        <div class="sentence-dots" aria-hidden="true"></div>
        <p class="sentence-meaning"></p>
        <div class="sentence-line"></div>
        <div class="sentence-bank"></div>`;
    const dots = Array.from({ length: sentences.length }, () => board.querySelector('.sentence-dots').appendChild(document.createElement('span')));
    const meaning = board.querySelector('.sentence-meaning');
    const line = board.querySelector('.sentence-line');
    const bank = board.querySelector('.sentence-bank');

    const tile = (className, text) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        button.textContent = text;
        return button;
    };

    // the line as it stands: pinned tiles, laid tiles, free places, the end mark
    function drawLine() {
        const sentence = sentences[current];
        const places = Array.from({ length: sentence.places }, (_, index) => {
            const text = index < sentence.fixed.length ? sentence.fixed[index] : laid[index]?.textContent;
            if (!text) { const free = document.createElement('span'); free.className = 'sentence-place'; return free; }
            const button = tile(index < sentence.fixed.length ? 'sentence-tile pinned' : 'sentence-tile', index === 0 ? capital(text) : text);
            button.dataset.place = index;
            button.disabled = index < sentence.fixed.length;
            return button;
        });
        const end = document.createElement('span');
        end.className = 'sentence-end';
        end.textContent = sentence.end;
        line.replaceChildren(...places, end);
    }

    function show() {
        const sentence = sentences[current];
        misses = 0;
        laid = Array(sentence.places).fill(null);
        meaning.textContent = sentence.meaning ? `„${sentence.meaning}“` : '';
        meaning.hidden = !sentence.meaning;
        line.className = 'sentence-line';
        bank.replaceChildren(...sentence.loose.map((text) => tile('sentence-tile', text)));
        drawLine();
        say(`Baue den Satz! (${current + 1} von ${sentences.length})`);
        if (teach.active) {
            const first = sentence.orders[0][sentence.fixed.length];
            teach.point([...bank.children].find((each) => each.textContent === first), 'Tippe die Wörter in der richtigen Reihenfolge an.');
        }
    }

    function takeBack() {
        for (const button of bank.children) button.classList.remove('laid');
        laid.fill(null);
        line.className = 'sentence-line';
        drawLine();
        locked = false;
    }

    function solved(byChild) {
        const sentence = sentences[current];
        if (byChild) { right += 1; teach.done(); }
        dots[current].className = byChild ? 'right' : 'shown';
        line.className = `sentence-line ${byChild ? 'right' : 'shown'}`;
        const whole = document.createElement('p');
        whole.className = 'sentence-whole';
        // a sentence the game shows is the first right order; the child's own order stays as laid
        whole.textContent = byChild ? written([...sentence.fixed, ...laid.slice(sentence.fixed.length).map((button) => button.textContent)], sentence.end) : sentence.solved;
        line.replaceChildren(whole);
        bank.replaceChildren();
        say(byChild ? 'Richtig gebaut!' : 'Schau, so heißt der Satz.');
        setTimeout(next, byChild ? READ : READ_SHOWN);
    }

    function check() {
        const sentence = sentences[current];
        locked = true;
        if (isRight(sentence, [...sentence.fixed, ...laid.slice(sentence.fixed.length).map((button) => button.textContent)])) return solved(true);
        misses += 1;
        if (misses >= CHECKS) return setTimeout(() => { if (board.isConnected) solved(false); }, BACK);
        line.classList.add('miss');
        say(`Noch nicht ganz. ${sentence.hint}`);
        setTimeout(() => { if (board.isConnected) takeBack(); }, BACK);
    }

    function next() {
        if (!board.isConnected) return; // the game was closed during the pause
        locked = false;
        current += 1;
        if (current < sentences.length) return show();
        const won = isWon(right);
        finish(won, won ? undefined : `${right} von ${ROUND} Sätzen richtig gebaut. Ab ${NEEDED} freut sich ${friend.name}. Nochmal?`);
    }

    bank.addEventListener('click', (event) => {
        const button = event.target.closest('.sentence-tile');
        if (!button || locked || button.classList.contains('laid')) return;
        const place = laid.findIndex((each, index) => index >= sentences[current].fixed.length && !each);
        if (place < 0) return;
        teach.point(null);
        laid[place] = button;
        button.classList.add('laid');
        drawLine();
        if (!laid.includes(null, sentences[current].fixed.length)) check();
    });

    line.addEventListener('click', (event) => {
        const button = event.target.closest('.sentence-tile');
        if (!button || locked || button.disabled) return;
        const place = Number(button.dataset.place);
        laid[place].classList.remove('laid');
        laid[place] = null;
        drawLine();
    });

    stage.append(board);
    show();
}
