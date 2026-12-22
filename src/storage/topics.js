// The topics of the running school year: what the class has had is stored on the device as `topics`.
// A list to tick them ("Was hattet ihr schon?") and, every few days at the start of the game, one question.
import './grade.css';
import './subjects.css';
import './topics.css';
import { load, save, update } from './storage.js';
import { setClosed } from './learned.js';
import { SUBJECTS } from '../data/dragons.js';
import { START_FOOD, addFood } from '../care/food.js';
import { topicsFor, topicsState, allHad, closedTopics, nextQuestion, answered, withHad } from './topics-value.js';
import { kitMark } from '../kit/kit.js';

const KEY = 'topics';
const DAY_MS = 86400000;

/** Today as a day number in local time. */
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DAY_MS);

async function keep(state) {
    await save(KEY, state);
    setClosed(closedTopics(state));
    return state;
}

/**
 * Loads the topics for this grade and makes them the ones the running game uses.
 * known: the grade was already stored before topics existed – such a save keeps everything it was asked.
 */
export async function ensureTopics(grade, { known = false } = {}) {
    const stored = await load(KEY, null);
    return keep(stored === null && known ? allHad(grade, today()) : topicsState(stored, grade, today()));
}

function panelOf(labelId, html) {
    const panel = document.createElement('div');
    panel.className = 'grade-panel topics-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', labelId);
    panel.innerHTML = html;
    document.body.append(panel);
    return panel;
}

/** The list of this grade's topics with a switch each. Resolves when the child is done; no topics, no panel. */
export async function askTopics(grade, subjects, { known = false } = {}) {
    const state = await ensureTopics(grade, { known });
    const topics = topicsFor(grade, subjects);
    if (!topics.length) return;
    await new Promise((resolve) => {
        const groups = [...new Set(topics.map(({ subject }) => subject))];
        const panel = panelOf('topics-title', `
            <h2 id="topics-title">Was hattet ihr schon?</h2>
            <p>Tippe an, was ihr in der Schule schon gelernt habt. Nur danach fragen dich die Drachen.</p>
            ${groups.map((subject) => `
                <h3>${SUBJECTS[subject].name}</h3>
                <div class="topics-list">
                    ${topics.filter((topic) => topic.subject === subject).map(({ id, name }) => `<button type="button" class="subjects-switch" data-topic="${id}" aria-pressed="${state.had.includes(id)}">${name[0].toUpperCase()}${name.slice(1)}</button>`).join('')}
                </div>`).join('')}
            <div class="topics-foot"><button type="button" class="subjects-done">Fertig</button></div>
        `);
        panel.addEventListener('click', async (event) => {
            const toggle = event.target.closest('[data-topic]');
            if (toggle) {
                toggle.setAttribute('aria-pressed', String(toggle.getAttribute('aria-pressed') !== 'true'));
                return;
            }
            if (!event.target.closest('.subjects-done') || panel.dataset.done) return;
            panel.dataset.done = 'yes';
            const on = [...panel.querySelectorAll('[data-topic][aria-pressed="true"]')].map((each) => each.dataset.topic);
            await keep(withHad(state, topics.map(({ id }) => id), on));
            panel.remove();
            resolve();
        });
        panel.querySelector('.subjects-done').focus({ preventScroll: true }); // a long list stays at its top
    });
}

/** At the start of the game: one question when one is due. "Ja" opens the topic and brings a berry. */
export async function askDueTopic(grade, subjects) {
    const state = await ensureTopics(grade, { known: true });
    const topic = nextQuestion(state, subjects, today());
    if (!topic) return;
    await new Promise((resolve) => {
        const panel = panelOf('topic-title', `
            <h2 id="topic-title">Habt ihr in der Schule schon ${topic.name} gehabt?</h2>
            <p>${SUBJECTS[topic.subject].name}</p>
            <div class="topics-answer">
                <button type="button" data-answer="yes">Ja</button>
                <button type="button" class="secondary" data-answer="no">Noch nicht</button>
            </div>
            <button type="button" class="secondary topics-more">Mehr Themen ansehen</button>
        `);
        panel.addEventListener('click', async (event) => {
            if (panel.dataset.done) return;
            const more = event.target.closest('.topics-more');
            const answer = event.target.closest('[data-answer]')?.dataset.answer;
            if (!more && !answer) return;
            panel.dataset.done = 'yes';
            if (more) {
                panel.remove();
                await askTopics(grade, subjects);
                return resolve();
            }
            const result = answered(state, topic.id, answer === 'yes', today());
            await keep(result.state);
            if (result.gift) await update('food', START_FOOD, (have) => addFood(have, 1));
            if (answer !== 'yes') {
                panel.remove();
                return resolve();
            }
            panel.innerHTML = `
                <h2 id="topic-title">Super!</h2>
                <p>Ab jetzt fragen dich die Drachen auch danach.${result.gift ? ` Dafür bekommst du eine Beere. ${kitMark('berry', '🫐')}` : ''}</p>
                <button type="button" class="subjects-done">Weiter</button>
            `;
            panel.querySelector('button').addEventListener('click', () => {
                panel.remove();
                resolve();
            });
            panel.querySelector('button').focus();
        });
        panel.querySelector('[data-answer]').focus();
    });
}
