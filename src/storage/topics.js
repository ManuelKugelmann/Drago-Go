// The topics of the running school year: what the class has had is stored on the device as `topics`.
// They are ticked on the pages of an exercise book, one for each subject ("Was hattet ihr schon?"); every few days, at the start of the game,
// there is one question.
import './topics.css';
import { load, save, update } from './storage.js';
import { setClosed } from './learned.js';
import { SUBJECTS } from '../data/dragons.js';
import { START_FOOD, addFood } from '../care/food.js';
import { topicsFor, topicsState, allHad, closedTopics, nextQuestion, answered, withHad } from './topics-value.js';
import { kitMark } from '../kit/kit.js';
import { artPath } from '../art.js';
import { openAsking } from './asking.js';
import { woodenSign } from './sign.js';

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

const upper = (name) => name[0].toUpperCase() + name.slice(1);

/** The pages with this grade's topics, a box to tick for each. scene: see asking.js. Resolves when the child is through; no topics, no page. */
export async function askTopics(grade, subjects, scene, { known = false } = {}) {
    const state = await ensureTopics(grade, { known });
    const topics = topicsFor(grade, subjects);
    if (!topics.length) return;
    const pages = [...new Set(topics.map(({ subject }) => subject))], had = new Set(state.had);
    let at = 0;
    await new Promise((resolve) => {
        function open() {
            const subject = pages[at], last = at === pages.length - 1;
            const world = scene.ask({
                title: 'Was hattet ihr schon?',
                hint: 'Hake ab, was ihr in der Schule gelernt habt. Nur danach fragen dich die Drachen.',
                world: `<div class="page"><h3>${SUBJECTS[subject].name}</h3><div class="page-lines">
                        ${topics.filter((topic) => topic.subject === subject).map(({ id, name }) => `<button type="button" class="topic-line" data-topic="${id}" aria-pressed="${had.has(id)}"><span class="topic-box">${kitMark('tick', '✓')}</span>${upper(name)}</button>`).join('')}
                    </div></div>
                    <div class="asking-foot">${at > 0 ? '<button type="button" class="secondary page-back">Zurück</button>' : ''}<button type="button" class="subjects-done">${last ? 'Fertig' : 'Umblättern'}</button></div>`,
            });
            world.querySelector('.subjects-done').focus({ preventScroll: true });
            world.addEventListener('click', async (event) => {
                const line = event.target.closest('[data-topic]');
                if (line) {
                    const on = line.getAttribute('aria-pressed') !== 'true';
                    line.setAttribute('aria-pressed', String(on));
                    return on ? had.add(line.dataset.topic) : had.delete(line.dataset.topic);
                }
                if (event.target.closest('.page-back')) { at--; return open(); }
                if (!event.target.closest('.subjects-done') || world.dataset.done) return;
                if (!last) { at++; return open(); }
                world.dataset.done = 'yes';
                await keep(withHad(state, topics.map(({ id }) => id), [...had]));
                resolve();
            });
        }
        open();
    });
}

/** At the start of the game: one question when one is due. "Ja" opens the topic and brings a berry. */
export async function askDueTopic(grade, subjects) {
    const state = await ensureTopics(grade, { known: true });
    const topic = nextQuestion(state, subjects, today());
    if (!topic) return;
    const scene = openAsking();
    const world = scene.ask({
        title: `Habt ihr in der Schule schon ${topic.name} gehabt?`,
        world: '<div class="answers"></div><div class="asking-foot"><button type="button" class="secondary topics-more">Mehr Themen ansehen</button></div>',
    });
    world.querySelector('.answers').append(woodenSign('Ja', { answer: 'yes' }), woodenSign('Noch nicht', { answer: 'no' }));
    const answer = await new Promise((resolve) => world.addEventListener('click', (event) => {
        if (event.target.closest('.topics-more')) resolve('more');
        else if (event.target.closest('[data-answer]')) resolve(event.target.closest('[data-answer]').dataset.answer);
    }));
    if (answer === 'more') await askTopics(grade, subjects, scene);
    else {
        const { state: next, gift } = answered(state, topic.id, answer === 'yes', today());
        await keep(next);
        if (gift) await update('food', START_FOOD, (have) => addFood(have, 1));
        if (answer === 'yes') {
            const thanks = scene.ask({
                title: 'Super!',
                hint: `Ab jetzt fragen dich die Drachen auch danach.${gift ? ' Dafür bekommst du eine Beere.' : ''}`,
                world: `${gift ? `<img class="gift" src="${artPath('things/berry')}" alt="">` : ''}<div class="asking-foot"><button type="button" class="subjects-done">Weiter</button></div>`,
            });
            thanks.querySelector('button').focus({ preventScroll: true });
            await new Promise((resolve) => thanks.querySelector('button').addEventListener('click', resolve, { once: true }));
        }
    }
    scene.close();
}
