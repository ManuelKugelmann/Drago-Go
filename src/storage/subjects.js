// "Was lernst du?": after the grade the child says which foreign languages it learns, by taking the school books. Stored on the device
// as `subjects`; a save without it gets the defaults of the grade without being asked.
import './subjects.css';
import { load, save } from './storage.js';
import { setLearned } from './learned.js';
import { SUBJECTS } from '../data/dragons.js';
import { ALWAYS, SWITCHES, CHOICE_FROM_GRADE, subjectsFor } from './subjects-value.js';
import { kitMark } from '../kit/kit.js';
import { wall } from './asking.js';

const KEY = 'subjects';

/** Loads the choice for this grade and makes it the one the running game uses. */
export async function ensureSubjects(grade) {
    const subjects = subjectsFor(await load(KEY, null), grade);
    setLearned(subjects);
    return subjects;
}

const cover = (name) => `<span class="book-title">${name}</span>${kitMark('tick', '✓')}`;

/** scene: see asking.js. Resolves with the choice. Grades without a choice are not asked. */
export async function askSubjects(grade, scene) {
    const subjects = await ensureSubjects(grade);
    if (grade < CHOICE_FROM_GRADE) return subjects;
    const world = scene.ask({
        title: 'Was lernst du?',
        hint: 'Tippe an, welche Sprachen du in der Schule hast.',
        world: `${wall(`<div class="books">
                ${ALWAYS.map((id) => `<div class="book" data-book="${id}">${cover(SUBJECTS[id].name)}</div>`).join('')}
                <i class="ledge"></i>
                ${SWITCHES.map(({ id, name }) => `<button type="button" class="book" data-book="${id}" data-subject="${id}" aria-pressed="${subjects[id]}">${cover(name)}</button>`).join('')}
                <i class="ledge"></i>
            </div>`)}
            <div class="asking-foot"><button type="button" class="subjects-done">Fertig</button></div>`,
    });
    world.querySelector('.subjects-done').focus({ preventScroll: true });
    return new Promise((resolve) => {
        world.addEventListener('click', async (event) => {
            const book = event.target.closest('[data-subject]');
            if (book) return book.setAttribute('aria-pressed', String(book.getAttribute('aria-pressed') !== 'true'));
            if (!event.target.closest('.subjects-done') || world.dataset.done) return;
            world.dataset.done = 'yes';
            const chosen = Object.fromEntries([...world.querySelectorAll('[data-subject]')].map((each) => [each.dataset.subject, each.getAttribute('aria-pressed') === 'true']));
            await save(KEY, chosen);
            setLearned(chosen);
            resolve(chosen);
        });
    });
}
