// "Was lernst du?": after the grade the child says which foreign languages it learns, by taking the school books: what it takes stands in
// its school bag at the foot of the wall, and the bag is what goes on. Stored on the device
// as `subjects`; a save without it gets the defaults of the grade without being asked.
import './subjects.css';
import { load, save } from './storage.js';
import { setLearned } from './learned.js';
import { isAdult } from '../tasks/school.js';
import { SUBJECTS } from '../data/dragons.js';
import { ALWAYS, SWITCHES, CHOICE_FROM_GRADE, subjectsFor } from './subjects-value.js';
import { kitMark } from '../kit/kit.js';
import { land } from '../motion.js';
import { wall } from './asking.js';

const KEY = 'subjects';

/** Loads the choice for this grade and makes it the one the running game uses. */
export async function ensureSubjects(grade) {
    const subjects = subjectsFor(await load(KEY, null), grade);
    setLearned(subjects);
    return subjects;
}

const DROP_MS = 170; // until a book has reached the bottom of the bag
const cover = (name) => `<span class="book-title">${name}</span>${kitMark('tick', '✓')}`;

/** scene: see asking.js; back: whether there is a way back. Resolves with the choice, or null for the way back. Grades without a choice are not asked. */
export async function askSubjects(grade, scene, { back = false } = {}) {
    const subjects = await ensureSubjects(grade);
    if (grade < CHOICE_FROM_GRADE) return subjects;
    let leave = null;
    const world = scene.ask({
        title: 'Was lernst du?',
        back: back ? () => leave(null) : null,
        hint: isAdult() ? 'Tippe an, welche Sprachen du lernen möchtest.' : 'Tippe an, welche Sprachen du in der Schule hast.',
        world: `${wall(`<div class="books">
                ${ALWAYS.map((id) => `<div class="school-book" data-book="${id}">${cover(SUBJECTS[id].name)}</div>`).join('')}
                <i class="ledge"></i>
                ${SWITCHES.map(({ id, name }) => `<button type="button" class="school-book" data-book="${id}" data-subject="${id}" aria-pressed="${subjects[id]}">${cover(name)}</button>`).join('')}
                <i class="ledge"></i>
            </div>`)}
            <div class="asking-foot"><button type="button" class="subjects-done school-bag">
                ${[...ALWAYS, ...SWITCHES.map(({ id }) => id)].map((id) => `<i data-book="${id}"></i>`).join('')}<span>Fertig</span>
            </button></div>`,
    });
    const bag = world.querySelector('.school-bag');
    const pack = (id, taken) => bag.querySelector(`[data-book="${id}"]`).classList.toggle('out', !taken);
    for (const { id } of SWITCHES) pack(id, subjects[id]);
    bag.focus({ preventScroll: true });
    return new Promise((resolve) => {
        leave = resolve;
        world.addEventListener('click', async (event) => {
            const book = event.target.closest('[data-subject]');
            if (book) {
                const taken = book.getAttribute('aria-pressed') !== 'true';
                book.setAttribute('aria-pressed', String(taken));
                pack(book.dataset.subject, taken);
                if (taken) land(bag, { delay: DROP_MS });
                return;
            }
            if (!event.target.closest('.subjects-done') || world.dataset.done) return;
            world.dataset.done = 'yes';
            const chosen = Object.fromEntries([...world.querySelectorAll('[data-subject]')].map((each) => [each.dataset.subject, each.getAttribute('aria-pressed') === 'true']));
            await save(KEY, chosen);
            setLearned(chosen);
            resolve(chosen);
        });
    });
}
