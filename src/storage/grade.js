// Grade entry: asked once on first start, stored on the device, changeable later.
import './grade.css';
import { load, save } from './storage.js';
import { GRADES, validGrade } from './grade-value.js';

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
            if (!button) return;
            const grade = Number(button.dataset.grade);
            await save(KEY, grade);
            panel.remove();
            resolve(grade);
        });
        document.body.append(panel);
        panel.querySelector('button').focus();
    });
}

// The stored grade, or the answer to the panel when none is stored yet.
export async function ensureGrade() {
    return validGrade(await load(KEY, null)) ?? askGrade();
}
