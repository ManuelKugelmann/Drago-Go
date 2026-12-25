// "Satz-Baumeister" screen: loose word tiles below, the places of the sentence above. A tap lays a tile on
// the next free place, a tap on a laid tile takes it back. A full line is checked by itself; a wrong order
// says which word belongs elsewhere, and after the second one the game says so and shows the sentence with its
// rule, long enough to read. No tile is ever marked right or wrong.
import './sentence.css';
import { lights } from '../../kit/lights.js';
import { again, arrive, fly, land, right as cheer } from '../../motion.js';
import { pause, READ_MISSED } from '../../pause.js';
import { CHECKS, NEEDED, ROUND, isRight, isWon, mistake, newRound, written } from './rules.js';

const READ = 1500; // ms to read a right sentence
const READ_A_TILE = 250; // ms more for every tile of a sentence the game had to show
const BACK = 1600; // ms a wrong order stays before the tiles go back

const capital = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

export const options = { strips: true };

export function start(stage, { friend, grade, random, fresh, say, glad, watch, finish, teach }) {
    const { sentences } = newRound({ subject: friend.subject, grade, random, fresh });
    let current = 0, right = 0, misses = 0, locked = false;
    let laid = []; // per place: the bank tile lying there, or null
    let goalTold = false; // the number to reach is said once, with the first sentence whose line is not the one of a first play

    const board = document.createElement('div');
    board.className = 'sentence';
    board.innerHTML = `
        <p class="sentence-meaning sheet"></p>
        <div class="sentence-line"></div>
        <div class="sentence-bank"></div>`;
    const way = lights(sentences.length); // a lamp for every sentence
    way.node.classList.add('sentence-dots');
    board.prepend(way.node);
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
        const last = document.createElement('span'); // the end mark never stands alone in a row
        last.className = 'sentence-last';
        last.append(places.pop(), end);
        line.replaceChildren(...places, last);
    }

    function show() {
        const sentence = sentences[current];
        way.now(current);
        misses = 0;
        laid = Array(sentence.places).fill(null);
        meaning.textContent = sentence.meaning ? `„${sentence.meaning}“` : '';
        meaning.hidden = !sentence.meaning;
        line.className = 'sentence-line';
        bank.replaceChildren(...sentence.loose.map((text) => tile('sentence-tile', text)));
        arrive([...bank.children]);
        drawLine();
        say(goalTold || teach.active ? `Baue den Satz! (${current + 1} von ${sentences.length})` : `Baue den Satz! Schaffst du ${NEEDED} von ${sentences.length}?`);
        goalTold ||= !teach.active;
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
        way.set(current, byChild ? 'lit' : 'low');
        line.className = `sentence-line ${byChild ? 'right' : 'shown'}`;
        const whole = document.createElement('p');
        whole.className = 'sentence-whole';
        // a sentence the game shows is the first right order; the child's own order stays as laid
        whole.textContent = byChild ? written([...sentence.fixed, ...laid.slice(sentence.fixed.length).map((button) => button.textContent)], sentence.end) : sentence.solved;
        line.replaceChildren(whole);
        bank.replaceChildren();
        if (byChild) { cheer(line); fly(line, way.lamp(current)); glad(); }
        say(byChild ? 'Richtig gebaut!' : `So heißt der Satz. ${sentence.hint}`);
        pause(board, byChild ? READ : READ_MISSED + READ_A_TILE * sentence.places, next);
    }

    // what is out of place in the child's own order, without marking a tile
    function hintFor(sentence, texts) {
        const { tile, after, place } = mistake(sentence, texts);
        if (!after) return `Der Satz fängt mit „${capital(tile)}“ an.`;
        return `„${tile}“ kommt gleich nach „${place === 1 ? capital(after) : after}“.`;
    }

    function check() {
        const sentence = sentences[current];
        const texts = [...sentence.fixed, ...laid.slice(sentence.fixed.length).map((button) => button.textContent)];
        locked = true;
        if (isRight(sentence, texts)) return solved(true);
        misses += 1;
        again(line);
        if (misses >= CHECKS) {
            say('Das war knifflig. Ich zeige dir den Satz.');
            return setTimeout(() => { if (board.isConnected) solved(false); }, BACK);
        }
        say(`Noch nicht ganz. ${hintFor(sentence, texts)} Noch ein Versuch!`);
        setTimeout(() => { if (board.isConnected) takeBack(); }, BACK);
    }

    function next() {
        locked = false;
        current += 1;
        if (current < sentences.length) return show();
        const won = isWon(right);
        finish(won, won ? undefined : `${right} von ${ROUND} Sätzen richtig gebaut. ${friend.name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`);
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
        const put = line.querySelector(`[data-place="${place}"]`);
        land(put);
        watch(put);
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
