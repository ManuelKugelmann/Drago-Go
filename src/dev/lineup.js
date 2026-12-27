// For the people who build the game: every mini-game and every adventure place on one page, for each class and
// subject, without looking for a dragon first. Opened by ?games in the address, or by the button that the start
// screen shows with ?test. Nothing here is linked for children.
import './lineup.css';
import { ISLANDS, FINALE } from '../data/islands.js';
import { SPECIES, SUBJECTS } from '../data/dragons.js';
import { setArt } from '../art.js';
import { GAMES, playGame } from '../games/games.js';
import { setClosed, setLearned } from '../storage/learned.js';
import { combosOf, firstGrade } from './combos.js';

const TOP_GRADE = 13;

/** A dragon of this subject, always the same one. */
function dragonFor(subject) {
    const kind = SPECIES.find((one) => one.subject === subject);
    return { id: 'lineup', species: kind.id, name: kind.name, category: kind.category, subject, seed: 20261222, growth: 0.5 };
}

export function openLineup() {
    // Every subject and topic counts as learned while this page is used; it lives in memory only and ends with a reload.
    setLearned(Object.fromEntries(Object.keys(SUBJECTS).map((subject) => [subject, true])));
    setClosed([]);
    let grade = 3;
    const page = document.createElement('div');
    page.className = 'lineup';
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-labelledby', 'lineup-title');
    page.innerHTML = `
        <header>
            <h2 id="lineup-title">Alle Spiele</h2>
            <button type="button" class="lineup-dragons secondary">Alle Drachen</button>
            <button type="button" class="lineup-kit secondary">Drachen-Baukasten</button>
            <button type="button" class="lineup-questions secondary">Alle Fragen</button>
            <button type="button" class="lineup-form secondary">3D-Drachen</button>
            <button type="button" class="lineup-close secondary">Zurück</button>
        </header>
        <div class="lineup-grade">
            <button type="button" class="secondary" data-step="-1" aria-label="Eine Klasse tiefer">−</button>
            <strong role="status"></strong>
            <button type="button" class="secondary" data-step="1" aria-label="Eine Klasse höher">+</button>
        </div>
        <ul class="lineup-list"></ul>
        <h3>Abenteuer</h3>
        <ul class="lineup-list lineup-places"></ul>`;

    const card = (name, note, art) => {
        const item = document.createElement('li');
        const picture = document.createElement('span');
        picture.className = 'lineup-picture';
        if (art) setArt(picture, art);
        const words = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = name;
        const small = document.createElement('small');
        small.textContent = note;
        const buttons = document.createElement('div');
        buttons.className = 'lineup-buttons';
        words.append(title, small, buttons);
        item.append(picture, words);
        const add = (label, enabled, run) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.disabled = !enabled;
            button.addEventListener('click', run);
            buttons.append(button);
        };
        return { item, small, add };
    };

    function show() {
        page.querySelector('.lineup-grade strong').textContent = `${grade}. Klasse`;
        page.querySelector('.lineup-list').replaceChildren(...GAMES.map((game) => {
            const one = card(game.name, game.id, game.art);
            for (const { subject, from } of combosOf(game)) {
                one.add(from <= grade ? SUBJECTS[subject].name : `${SUBJECTS[subject].name} ab ${from}.`, from <= grade, async () => {
                    const { won, missing } = await playGame(game.id, { friend: dragonFor(subject), grade });
                    one.small.textContent = missing ? `${game.id}: nicht geladen` : `${game.id}: ${won ? 'gewonnen' : 'beendet'}`;
                });
            }
            return one.item;
        }));
    }
    page.querySelector('.lineup-grade').addEventListener('click', (event) => {
        const step = Number(event.target.closest('button')?.dataset.step);
        if (!step) return;
        grade = Math.min(TOP_GRADE, Math.max(1, grade + step));
        show();
    });
    page.querySelector('.lineup-places').append(...[...ISLANDS, FINALE].map((place) => {
        const one = card(place.name, place.id);
        for (const subject of Object.keys(SUBJECTS)) {
            one.add(SUBJECTS[subject].name, true, async () => {
                const { openAdventure } = await import('../adventure/adventure.js');
                await openAdventure({ friend: dragonFor(subject), grade: Math.max(grade, firstGrade(subject)), level: place.id });
            });
        }
        return one.item;
    }));
    page.querySelector('.lineup-dragons').addEventListener('click', async () => (await import('./dragons.js')).openDragons());
    page.querySelector('.lineup-kit').addEventListener('click', async () => (await import('./kit.js')).openKit());
    page.querySelector('.lineup-questions').addEventListener('click', async () => (await import('./questions.js')).openQuestions());
    page.querySelector('.lineup-form').addEventListener('click', async () => (await import('./form.js')).openForm());
    // a reload brings back the subjects and topics of the child
    page.querySelector('.lineup-close').addEventListener('click', () => {
        const address = new URL(location.href);
        address.searchParams.delete('games');
        location.replace(address);
    });
    show();
    document.body.append(page);
}
