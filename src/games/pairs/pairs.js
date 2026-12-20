// "Drachen-Paare" screen: a board of face-down cards. Two cards are turned; if they belong together they
// stay open, otherwise both are shown for a moment and turn back.
import './pairs.css';
import { showFitted } from '../fit.js';
import { closed } from '../../storage/learned.js';
import { columnsFor, isPair, newBoard, rating } from './rules.js';

const LOOK = 1300; // ms to read two cards that do not belong together

export function start(stage, { friend, grade, random, say, finish, teach }) {
    let first = null; // the card turned first in this turn
    let turns = 0, found = 0, locked = false;

    const grid = document.createElement('div');
    grid.className = 'pairs';
    // one card laid out as on the board to come: which words can be read on it
    grid.style.setProperty('--columns', columnsFor(friend.subject, grade));
    const probe = document.createElement('button');
    probe.className = 'pairs-card open';
    grid.append(probe);
    stage.append(grid);
    const board = newBoard({ subject: friend.subject, grade, random, fits: (word) => showFitted(probe, word), closed: closed() });
    probe.remove();
    grid.style.setProperty('--columns', board.columns);
    const count = document.createElement('p');
    count.className = 'pairs-count';
    const buttons = board.cards.map((card, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `pairs-card pairs-${card.side}`;
        button.dataset.index = index;
        button.setAttribute('aria-label', `Karte ${index + 1}, verdeckt`);
        return button;
    });
    grid.append(...buttons);

    const showCount = () => { count.textContent = `${found} von ${board.pairs} Paaren · ${turns} ${turns === 1 ? 'Zug' : 'Züge'}`; };

    function turnUp(button, card) {
        button.classList.add('open');
        showFitted(button, card.text);
        button.setAttribute('aria-label', card.text);
    }

    function turnDown(button, index) {
        button.textContent = '';
        button.style.fontSize = '';
        button.classList.remove('open', 'miss');
        button.setAttribute('aria-label', `Karte ${index + 1}, verdeckt`);
    }

    function end() {
        if (!grid.isConnected) return;
        const stars = rating(turns, board);
        if (stars === 1) finish(false, `Alle Paare gefunden, in ${turns} Zügen! Schaffst du es in ${board.limit}? Dann freut sich ${friend.name} richtig.`);
        else finish(true, stars === 3 ? `Alle Paare in nur ${turns} Zügen! ${friend.name} staunt.` : `Alle Paare gefunden! ${friend.name} freut sich.`);
    }

    grid.addEventListener('click', (event) => {
        const button = event.target.closest('.pairs-card');
        if (!button || locked || button.classList.contains('open')) return;
        const index = Number(button.dataset.index), card = board.cards[index];
        turnUp(button, card);
        teach.point(null);
        if (!first) { first = { button, card, index }; return; }
        const other = first;
        first = null;
        turns += 1;
        if (isPair(other.card, card)) {
            teach.done();
            found += 1;
            button.classList.add('found');
            other.button.classList.add('found');
            say(found < board.pairs ? 'Ein Paar!' : 'Geschafft!');
            showCount();
            if (found === board.pairs) { locked = true; setTimeout(end, LOOK); }
            return;
        }
        button.classList.add('miss');
        other.button.classList.add('miss');
        say('Die gehören nicht zusammen. Merk sie dir!');
        showCount();
        locked = true;
        setTimeout(() => {
            if (!grid.isConnected) return; // the game was closed during the pause
            turnDown(button, index);
            turnDown(other.button, other.index);
            locked = false;
        }, LOOK);
    });

    stage.append(count, grid);
    say(board.prompt);
    teach.point(buttons[0], `Tippe zwei Karten an und dreh sie um. ${board.prompt}`);
    showCount();
}
