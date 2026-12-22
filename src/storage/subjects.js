// "Was lernst du?": after the grade the child says which foreign languages it learns. Stored on the device
// as `subjects`; a save without it gets the defaults of the grade without being asked.
import './grade.css';
import './subjects.css';
import { load, save } from './storage.js';
import { setLearned } from './learned.js';
import { SWITCHES, CHOICE_FROM_GRADE, subjectsFor } from './subjects-value.js';
import { kitMark } from '../kit/kit.js';

const KEY = 'subjects';

/** Loads the choice for this grade and makes it the one the running game uses. */
export async function ensureSubjects(grade) {
    const subjects = subjectsFor(await load(KEY, null), grade);
    setLearned(subjects);
    return subjects;
}

// Shows the panel and resolves with the choice. Grades without a choice are not asked.
export async function askSubjects(grade) {
    const subjects = await ensureSubjects(grade);
    if (grade < CHOICE_FROM_GRADE) return subjects;
    return new Promise((resolve) => {
        const panel = document.createElement('div');
        panel.className = 'grade-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
        panel.setAttribute('aria-labelledby', 'subjects-title');
        panel.innerHTML = `
            <h2 id="subjects-title">Was lernst du?</h2>
            <p>Tippe an, welche Sprachen du in der Schule hast.</p>
            <div class="subjects-list">
                <span class="subjects-fixed">Mathe ${kitMark('tick', '✓')}</span>
                <span class="subjects-fixed">Deutsch ${kitMark('tick', '✓')}</span>
                ${SWITCHES.map(({ id, name }) => `<button type="button" class="subjects-switch" data-subject="${id}" aria-pressed="${subjects[id]}">${name}</button>`).join('')}
            </div>
            <button type="button" class="subjects-done">Fertig</button>
        `;
        panel.addEventListener('click', async (event) => {
            const toggle = event.target.closest('[data-subject]');
            if (toggle) {
                toggle.setAttribute('aria-pressed', String(toggle.getAttribute('aria-pressed') !== 'true'));
                return;
            }
            if (!event.target.closest('.subjects-done')) return;
            const chosen = Object.fromEntries([...panel.querySelectorAll('[data-subject]')].map((each) => [each.dataset.subject, each.getAttribute('aria-pressed') === 'true']));
            await save(KEY, chosen);
            setLearned(chosen);
            panel.remove();
            resolve(chosen);
        });
        document.body.append(panel);
        panel.querySelector('.subjects-done').focus();
    });
}
