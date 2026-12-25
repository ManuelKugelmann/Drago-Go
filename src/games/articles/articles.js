// "Wörter sortieren" screen: a word, three bins, tap the right one. After every tap the right bin
// is shown, so a wrong tap still teaches; then the next word comes – after a wrong tap later, or on a tap.
import './articles.css';
import { showFitted } from '../fit.js';
import { lights } from '../../kit/lights.js';
import { again, arrive, fly, hop, right as cheer } from '../../motion.js';
import { pause, READ_RIGHT, READ_MISSED } from '../../pause.js';
import { tapOn } from '../hand.js';
import { WORDS, NEEDED, newRound, isRight, isWon } from './rules.js';

export const options = { strips: true };

export function start(stage, { friend, grade, random, fresh, say, nod, finish, teach }) {
    const { prompt, items } = newRound({ subject: friend.subject, grade, random, fresh });
    let current = 0;
    let right = 0;
    let locked = false;

    const board = document.createElement('div');
    board.className = 'sort';
    board.innerHTML = `
        <p class="sort-word"></p>
        <div class="sort-bins"></div>`;
    const way = lights(items.length); // a lamp for every word
    way.node.classList.add('sort-dots');
    board.prepend(way.node);
    const word = board.querySelector('.sort-word');
    const bins = board.querySelector('.sort-bins');

    function show() {
        const item = items[current];
        way.now(current);
        showFitted(word, item.word);
        word.classList.remove('solved');
        bins.replaceChildren(...item.bins.map((text) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'sort-bin';
            button.textContent = text;
            return button;
        }));
        arrive([...bins.children]);
        say(current === 0 ? `${prompt} Schaffst du ${NEEDED} von ${items.length}?` : `${prompt} (${current + 1} von ${items.length})`);
        teach.point(null, undefined, tapOn(...bins.children)); // one of them
    }

    function answer(button) {
        const item = items[current];
        const correct = isRight(item, button.textContent);
        teach.done();
        if (correct) right += 1;
        way.set(current, correct ? 'lit' : 'low');
        button.classList.add('picked');
        const home = [...bins.children].find((each) => each.textContent === item.right);
        home.classList.add('right');
        // right: the bin hops and sends a star to the row; wrong: it shakes its head and the right one shows itself
        if (correct) { cheer(button); fly(button, way.lamp(current)); nod(); } else { again(button); hop(home, { delay: 250 }); }
        showFitted(word, item.solved);
        word.classList.add('solved');
        say(correct ? `Richtig!${item.why ? ` ${item.why}` : ''}` : item.why ?? 'Schau, so ist es richtig.');
        locked = true;
        pause(board, correct ? READ_RIGHT : READ_MISSED, next);
    }

    function next() {
        locked = false;
        current += 1;
        if (current < items.length) return show();
        const won = isWon(right);
        finish(won, won ? undefined : `${right} von ${WORDS} richtig. ${friend.name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`);
    }

    bins.addEventListener('click', (event) => {
        const button = event.target.closest('.sort-bin');
        if (button && !locked) answer(button);
    });

    stage.append(board);
    show();
}
