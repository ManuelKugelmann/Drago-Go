// Grade entry: asked once on first start, after the name, stored on the device, changeable later. The subjects and the
// topics of the running school year follow the grade.
import './grade.css';
import { load, save } from './storage.js';
import { GRADES, validGrade } from './grade-value.js';
import { getPlayers } from './players.js';
import { hasChosenName } from './players-value.js';
import { askName } from './playersPanel.js';
import { askSubjects, ensureSubjects } from './subjects.js';
import { askTopics, askDueTopic } from './topics.js';

const KEY = 'grade';

// Shows the full-screen panel and resolves with the grade the child taps.
export function askGrade() {
    return new Promise((resolve) => {
        const panel = document.createElement('div');
        panel.className = 'grade-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
        panel.setAttribute('aria-labelledby', 'grade-title');
        panel.innerHTML = `
            <h2 id="grade-title">In welche Klasse gehst du?</h2>
            <p>Dann bekommst du Aufgaben, die zu dir passen.</p>
            <div class="grade-grid">
                ${GRADES.map((grade) => `<button type="button" data-grade="${grade}" aria-label="${grade}. Klasse">${grade}.</button>`).join('')}
            </div>
        `;
        panel.addEventListener('click', async (event) => {
            const button = event.target.closest('[data-grade]');
            if (!button || panel.dataset.chosen) return;
            panel.dataset.chosen = 'yes'; // a second tap while the grade is saved must not ask twice
            const grade = Number(button.dataset.grade);
            const before = validGrade(await load(KEY, null));
            await save(KEY, grade);
            panel.remove();
            const subjects = await askSubjects(grade);
            // the same grade again on a save from before topics existed: it keeps everything it was asked
            await askTopics(grade, subjects, { known: before === grade });
            resolve(grade);
        });
        document.body.append(panel);
        panel.querySelector('button').focus();
    });
}

// The stored grade, or the answer to the panel when none is stored yet.
export async function ensureGrade() {
    const stored = validGrade(await load(KEY, null));
    if (stored === null) {
        if (!hasChosenName(getPlayers())) await askName();
        return askGrade();
    }
    await askDueTopic(stored, await ensureSubjects(stored));
    return stored;
}
