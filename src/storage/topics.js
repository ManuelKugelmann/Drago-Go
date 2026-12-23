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
import { leaves, turnPage, wipeToTurn } from '../page-turn.js';
import { openAsking, wall } from './asking.js';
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

const ROW_PX = 48; // a line to tick is at least this high

/** The pages with this grade's topics, a box to tick for each. scene: see asking.js. Resolves when the child is through; no topics, no page. */
export async function askTopics(grade, subjects, scene, { known = false } = {}) {
    const state = await ensureTopics(grade, { known });
    const topics = topicsFor(grade, subjects);
    if (!topics.length) return;
    const bySubject = [...new Set(topics.map(({ subject }) => subject))].map((subject) => topics.filter((topic) => topic.subject === subject)), had = new Set(state.had);
    const world = scene.ask({
        title: 'Was hattet ihr schon?',
        hint: 'Hake ab, was ihr in der Schule gelernt habt. Nur danach fragen dich die Drachen.',
        world: `${wall('<div class="page"><h3></h3><div class="page-lines"></div><small class="page-number"></small></div>')}
            <div class="asking-foot"><button type="button" class="secondary page-back">Zurück</button><button type="button" class="subjects-done"></button></div>`,
    });
    const page = world.querySelector('.page'), lines = page.querySelector('.page-lines'), next = world.querySelector('.subjects-done');
    let pages = [], at = 0, rows = 0;
    const isLast = () => at === pages.length - 1;

    function write() {
        const { group, items, part, of } = pages[at];
        page.querySelector('h3').textContent = SUBJECTS[bySubject[group][0].subject].name + (of > 1 ? ` ${part + 1}` : '');
        page.querySelector('.page-number').textContent = `Seite ${at + 1} von ${pages.length}`;
        lines.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
        lines.innerHTML = items.map(({ id, name }) => `<button type="button" class="topic-line" data-topic="${id}" aria-pressed="${had.has(id)}"><span class="topic-box">${kitMark('tick', '✓')}</span>${upper(name)}</button>`).join('');
        world.querySelector('.page-back').style.visibility = at ? '' : 'hidden';
        next.textContent = isLast() ? 'Fertig' : 'Umblättern';
    }
    /** As many lines as fit; the one that was on top stays in sight. */
    function fold() {
        const fit = Math.max(1, Math.floor(lines.clientHeight / ROW_PX));
        if (fit === rows) return;
        const top = pages[at]?.items[0];
        rows = fit;
        pages = leaves(bySubject, rows);
        at = Math.max(0, pages.findIndex(({ items }) => items.includes(top)));
        write();
    }
    function turn(forward) {
        if (forward ? isLast() : !at) return;
        turnPage(page, forward, () => { at += forward ? 1 : -1; write(); });
    }
    fold();
    wipeToTurn(page, turn);
    const watcher = new ResizeObserver(fold);
    watcher.observe(lines);
    next.focus({ preventScroll: true });
    await new Promise((resolve) => world.addEventListener('click', async (event) => {
        const line = event.target.closest('[data-topic]');
        if (line) {
            const on = line.getAttribute('aria-pressed') !== 'true';
            line.setAttribute('aria-pressed', String(on));
            return on ? had.add(line.dataset.topic) : had.delete(line.dataset.topic);
        }
        if (event.target.closest('.page-back')) return turn(false);
        if (!event.target.closest('.subjects-done') || world.dataset.done) return;
        if (!isLast()) return turn(true);
        world.dataset.done = 'yes';
        watcher.disconnect();
        await keep(withHad(state, topics.map(({ id }) => id), [...had]));
        resolve();
    }));
}

/** At the start of the game: one question when one is due. "Ja" opens the topic and brings a berry. */
export async function askDueTopic(grade, subjects) {
    const state = await ensureTopics(grade, { known: true });
    const topic = nextQuestion(state, subjects, today());
    if (!topic) return;
    const scene = openAsking();
    const world = scene.ask({
        title: `Habt ihr in der Schule schon ${topic.name} gehabt?`,
        world: `${wall('<div class="answers"></div>', 'short')}<div class="asking-foot"><button type="button" class="secondary topics-more">Mehr Themen ansehen</button></div>`,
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
                world: `${wall(gift ? `<img class="gift" src="${artPath('things/berry')}" alt=""><i class="ledge"></i>` : '', 'short')}<div class="asking-foot"><button type="button" class="subjects-done">Weiter</button></div>`,
            });
            thanks.querySelector('button').focus({ preventScroll: true });
            await new Promise((resolve) => thanks.querySelector('button').addEventListener('click', resolve, { once: true }));
        }
    }
    scene.close();
}
