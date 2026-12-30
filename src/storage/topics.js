// How far the class has come in the topics of the running school year, stored on the device as `topics`.
// It is written on the pages of an exercise book, one for each subject ("Wie weit seid ihr?"): every line is one of three things, and a tap
// makes it the next one. Under its name stands an example (data/topicSamples.js). Where the child has said nothing yet, it says what a class has usually had by then. Every few days, at the start of the game, there is one question.
import './topics.css';
import { load, save, update } from './storage.js';
import { setClosed } from './learned.js';
import { SUBJECTS } from '../data/dragons.js';
import { START_FOOD, addFood } from '../care/food.js';
import { STAGES, answered, forTasks, nextQuestion, sampleOf, stageOf, topicsFor, topicsState, withGuess, withStages } from './topics-value.js';
import { kitMark } from '../kit/kit.js';
import { artPath } from '../art.js';
import { cornersOf, leaves, turnPage, wipeToTurn } from '../page-turn.js';
import { openAsking, wall } from './asking.js';
import { woodenSign } from './sign.js';
import { goneNow, today } from './today.js';

const KEY = 'topics';
const SAYS = { not: 'noch nicht', now: 'gerade dran', can: 'kann ich' }, PRESSED = { not: 'false', now: 'mixed', can: 'true' };

const guessed = (state) => withGuess(state, goneNow(), today());

async function keep(state) {
    await save(KEY, state);
    setClosed(forTasks(guessed(state)));
    return state;
}

/** Loads what the child has said about the topics of this grade and makes the running game go by it. */
export const ensureTopics = async (grade) => keep(topicsState(await load(KEY, null), grade, today()));

/** The child has filled the chapter of a topic (chapters.js): it can do it, and nobody asks any more. */
export async function topicDone(id) {
    const state = await load(KEY, null);
    if (state && stageOf(state, id) !== 'can') await keep(withStages(state, { [id]: 'can' }, today()));
}

/** How far the class has come in a topic: 'not', 'now' or 'can'. grade: the child's */
export async function stagesNow(grade) {
    const state = guessed(await ensureTopics(grade));
    return (id) => stageOf(state, id);
}

const upper = (name) => name[0].toUpperCase() + name.slice(1);

const ROW_PX = 62, LOW_ROW_PX = 54; // a line is at least this high: two rows for a long name and what is said about it; on a low page they are written smaller
const FEWEST = 5; // a page is ruled for so many lines at least, if they fit: few topics are not spread over all of it
const TWO_COLUMNS_PX = 410; // in a low window, where fewer fit, a page so wide has two columns

/** The pages with this grade's topics. scene: see asking.js. Resolves when the child is through; no topics, no page. */
export async function askTopics(grade, subjects, scene) {
    const state = await ensureTopics(grade), likely = guessed(state);
    const topics = topicsFor(grade, subjects);
    if (!topics.length) return;
    const bySubject = [...new Set(topics.map(({ subject }) => subject))].map((subject) => topics.filter((topic) => topic.subject === subject)), stages = Object.fromEntries(topics.map(({ id }) => [id, stageOf(likely, id)]));
    const world = scene.ask({
        title: 'Wie weit seid ihr?',
        hint: 'Stimmt das so? Tippe auf eine Zeile, um sie zu ändern.',
        world: `${wall('<div class="page"><h3></h3><div class="page-lines"></div><small class="page-number"></small></div>')}
            <div class="asking-foot"><button type="button" class="subjects-done"></button></div>`,
        back: () => turn(false),
    });
    const page = world.querySelector('.page'), lines = page.querySelector('.page-lines'), next = world.querySelector('.subjects-done');
    const longest = Math.max(...bySubject.map((group) => group.length));
    let pages = [], at = 0, rows = 0, columns = 1;
    const isLast = () => at === pages.length - 1;

    function write() {
        const { group, items } = pages[at];
        page.querySelector('h3').textContent = SUBJECTS[bySubject[group][0].subject].name;
        page.querySelector('.page-number').textContent = pages.length > 1 ? `Seite ${at + 1} von ${pages.length}` : '';
        lines.style.gridTemplate = `repeat(${rows}, minmax(0, 1fr)) / repeat(${columns}, minmax(0, 1fr))`; // equal shares, whatever is written in them
        lines.innerHTML = items.map(({ id, name }) => `<button type="button" class="topic-line" data-topic="${id}" aria-pressed="${PRESSED[stages[id]]}"><span class="topic-box">${kitMark('tick', '✓')}</span><span>${upper(name)}<small><i>${sampleOf(id, grade)}</i><b>${SAYS[stages[id]]}</b></small></span></button>`).join('');
        for (const small of lines.querySelectorAll('small')) small.classList.toggle('tight', small.lastElementChild.offsetTop > small.firstElementChild.offsetTop); // both parts do not stand in one line
        world.querySelector('.asking-back').style.visibility = at ? '' : 'hidden';
        next.textContent = isLast() ? 'Fertig' : 'Weiter';
        corners(at, pages.length);
    }
    /** As many lines as fit; the one that was on top stays in sight. */
    function fold() {
        const low = lines.clientHeight < ROW_PX * FEWEST, wide = low && lines.clientWidth >= TWO_COLUMNS_PX ? 2 : 1;
        const fit = Math.max(1, Math.floor(lines.clientHeight / (low && wide === 1 ? LOW_ROW_PX : ROW_PX)));
        lines.classList.toggle('low', low);
        lines.classList.toggle('two', wide > 1);
        const even = Math.ceil(longest / Math.ceil(longest / fit)), high = wide > 1 ? fit : Math.max(even, Math.min(fit, FEWEST)); // the pages of the longest subject are about equally full
        if (high === rows && wide === columns) return;
        const top = pages[at]?.items[0];
        [rows, columns] = [high, wide];
        pages = leaves(bySubject, rows * columns);
        at = Math.max(0, pages.findIndex(({ items }) => items.includes(top)));
        write();
    }
    function turn(forward) {
        if (forward ? isLast() : !at) return;
        turnPage(page, forward, () => { at += forward ? 1 : -1; write(); });
    }
    const corners = cornersOf(page, turn);
    fold();
    wipeToTurn(page, turn);
    const watcher = new ResizeObserver(fold);
    watcher.observe(lines);
    next.focus({ preventScroll: true });
    await new Promise((resolve) => world.addEventListener('click', async (event) => {
        const line = event.target.closest('[data-topic]');
        if (line) {
            const id = line.dataset.topic, stage = stages[id] = STAGES[(STAGES.indexOf(stages[id]) + 1) % STAGES.length];
            line.setAttribute('aria-pressed', PRESSED[stage]);
            line.querySelector('small b').textContent = SAYS[stage];
            return;
        }
        if (!event.target.closest('.subjects-done') || world.dataset.done) return;
        if (!isLast()) return turn(true);
        world.dataset.done = 'yes';
        watcher.disconnect();
        await keep(withStages(state, stages, today()));
        resolve();
    }));
}

/** At the start of the game: one question when one is due: whether the class has had something (a "Ja" opens the topic and brings a berry), or whether the child can do it by now. */
export async function askDueTopic(grade, subjects) {
    const state = await ensureTopics(grade);
    const topic = nextQuestion(state, subjects, today());
    if (!topic) return;
    const scene = openAsking();
    const world = scene.ask({
        title: topic.can ? `Kannst du ${topic.name} schon gut?` : `Habt ihr in der Schule schon ${topic.name} gehabt?`,
        hint: `Zum Beispiel: ${sampleOf(topic.id, grade)}`,
        world: `${wall('<div class="answers"></div>', 'short')}<div class="asking-foot"><button type="button" class="secondary topics-more">Mehr Themen ansehen</button></div>`,
    });
    world.querySelector('.answers').append(woodenSign('Ja', { answer: 'yes' }), woodenSign('Noch nicht', { answer: 'no' }));
    const answer = await new Promise((resolve) => world.addEventListener('click', (event) => {
        if (event.target.closest('.topics-more')) resolve('more');
        else if (event.target.closest('[data-answer]')) resolve(event.target.closest('[data-answer]').dataset.answer);
    }));
    if (answer === 'more') await askTopics(grade, subjects, scene);
    else {
        const { state: next, gift } = answered(state, topic, answer === 'yes', today());
        await keep(next);
        if (gift) await update('food', START_FOOD, (have) => addFood(have, 1));
        if (answer === 'yes') {
            const thanks = scene.ask({
                title: 'Super!',
                hint: `${topic.can ? 'Dann mischen die Drachen jetzt alles.' : 'Ab jetzt fragen dich die Drachen auch danach.'}${gift ? ' Dafür bekommst du eine Beere.' : ''}`,
                world: `${wall(gift ? `<img class="gift" src="${artPath('things/berry')}" alt=""><i class="ledge"></i>` : '', 'short')}<div class="asking-foot"><button type="button" class="subjects-done">Weiter</button></div>`,
            });
            thanks.querySelector('button').focus({ preventScroll: true });
            await new Promise((resolve) => thanks.querySelector('button').addEventListener('click', resolve, { once: true }));
        }
    }
    scene.close();
}
