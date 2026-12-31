// How far the class has come in the topics of the running school year, stored on the device as `topics`.
// It is written on the pages of an exercise book, one for each subject ("Wie weit seid ihr?"): every line is one of three things, and a tap
// makes it the next one. At the first start only maths is asked, on one page (askProgress). Under its name stands an example (data/topicSamples.js). Where the child has said nothing yet, it says what a class has usually had by then. Every few days, at the start of the game, there is one question.
import './topics.css';
import { load, save, update } from './storage.js';
import { setClosed } from './learned.js';
import { SUBJECTS } from '../data/dragons.js';
import { START_FOOD, addFood } from '../care/food.js';
import { STAGES, answered, forTasks, nextQuestion, sampleOf, stageOf, topicsFor, topicsState, withGuess, withList, withStages } from './topics-value.js';
import { elsewhere, reached, tapped } from './progress-value.js';
import { MATHS } from '../tasks/topics.js';
import { artPath } from '../art.js';
import { cornersOf, leaves, rowsFor, turnPage, wipeToTurn } from '../page-turn.js';
import { openAsking, wall } from './asking.js';
import { pageLine, pageOn, rule } from './page.js';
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

const ROW = 62 / 18, LOW_ROW = 54 / 18; // a line is at least this high, in heights of the writing: two rows for a long name and what is said about it; on a low page they are written smaller
const FEWEST = 5; // a page is ruled for so many lines at least, if they fit: few topics are not spread over all of it
const TWO_COLUMNS_PX = 410; // in a low window, where fewer fit, a page so wide has two columns

/** The pages with this grade's topics. scene: see asking.js; back: whether there is a way back from the first one. -> true when the child is through, false for the way back; no topics, no page. */
export async function askTopics(grade, subjects, scene, { back = false } = {}) {
    const state = topicsState(await load(KEY, null), grade, today()), topics = topicsFor(grade, subjects);
    const stages = topics.length ? await askStages(scene, grade, topics, guessed(state), { back }) : {};
    if (stages) await keep(topics.length ? withList(state, stages, today()) : state);
    return Boolean(stages);
}

/**
 * How far the class has come, with one tap: only maths, in the order of the year, the day of the year says where the class should be by now, and where it is instead a tap says; all other subjects follow
 * (progress-value.js). -> { asked: whether there was anything to ask, keep(): stores it, not before the child is through, for a class picked by mistake leaves nothing behind }, null: the way back
 */
export async function askProgress(grade, scene, { back = false } = {}) {
    const state = topicsState(await load(KEY, null), grade, today()), likely = guessed(state), all = topicsFor(grade), maths = all.filter(({ subject }) => subject === MATHS);
    if (!maths.length) return { asked: false, keep: () => keep(state) };
    const before = Object.fromEntries(maths.map(({ id }) => [id, stageOf(likely, id)])), stages = await askStages(scene, grade, maths, likely, { back, along: true });
    if (!stages) return null;
    const moved = maths.some(({ id }) => stages[id] !== before[id]), gone = moved ? reached(maths, stages) : null;
    const others = all.filter((topic) => topic.subject !== MATHS), rest = moved ? elsewhere(others, gone) : Object.fromEntries(others.map(({ id }) => [id, stageOf(likely, id)]));
    return { asked: true, keep: () => keep({ ...withList(state, { ...rest, ...stages }, today()), ...(moved && { ahead: gone - goneNow() }) }) };
}

/** The pages themselves. likely: the state that stands on them at first. along: one list in the order of the year, a tap says how far the class is in it, and one page is enough. -> { id: stage }, null: the way back */
async function askStages(scene, grade, topics, likely, { back = false, along = false }) {
    const bySubject = [...new Set(topics.map(({ subject }) => subject))].map((subject) => topics.filter((topic) => topic.subject === subject)), stages = Object.fromEntries(topics.map(({ id }) => [id, stageOf(likely, id)]));
    let leave = null;
    const world = scene.ask({
        title: along ? 'Wie weit seid ihr in Mathe?' : 'Wie weit seid ihr?',
        hint: along ? 'Stimmt das so? Sonst tippe auf das, was ihr gerade macht.' : 'Stimmt das so? Tippe auf eine Zeile, um sie zu ändern.',
        world: pageOn('', { numbered: true }),
        back: () => (at ? turn(false) : leave()),
    });
    const page = world.querySelector('.page'), lines = page.querySelector('.page-lines'), next = world.querySelector('.subjects-done');
    let pages = [], at = 0, rows = 0, columns = 1;
    const isLast = () => at === pages.length - 1;

    function write() {
        const { group, items } = pages[at];
        page.querySelector('h3').textContent = SUBJECTS[bySubject[group][0].subject].name;
        page.querySelector('.page-number').textContent = pages.length > 1 ? `Seite ${at + 1} von ${pages.length}` : '';
        rule(lines, rows, columns);
        lines.innerHTML = items.map(({ id, name }) => pageLine('topic', id, PRESSED[stages[id]], `${upper(name)}<small><i>${sampleOf(id, grade)}</i><b>${SAYS[stages[id]]}</b></small>`)).join('');
        for (const small of lines.querySelectorAll('small')) small.classList.toggle('tight', small.lastElementChild.offsetTop > small.firstElementChild.offsetTop); // both parts do not stand in one line
        world.querySelector('.asking-back').style.visibility = at || back ? '' : 'hidden';
        next.textContent = isLast() && !along ? 'Fertig' : 'Weiter';
        corners(at, pages.length);
    }
    /** As many lines as fit; the one that was on top stays in sight. */
    function fold() {
        const pen = parseFloat(getComputedStyle(lines).fontSize), low = lines.clientHeight < ROW * pen * FEWEST, wide = low && lines.clientWidth >= TWO_COLUMNS_PX ? 2 : 1;
        const fit = Math.max(1, Math.floor(lines.clientHeight / ((low && wide === 1 ? LOW_ROW : ROW) * pen)));
        lines.classList.toggle('low', low);
        lines.classList.toggle('two', wide > 1);
        const high = wide > 1 ? fit : rowsFor(bySubject.map((group) => group.length), fit, FEWEST);
        if (high === rows && wide === columns) return;
        const top = pages[at]?.items[0];
        [rows, columns] = [high, wide];
        pages = leaves(bySubject, rows * columns);
        const now = along && !top ? topics.findLast(({ id }) => stages[id] !== 'not') : top; // where the class is now is seen first
        at = Math.max(0, pages.findIndex(({ items }) => items.includes(now)));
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
    const through = await new Promise((resolve) => {
        leave = () => resolve(false);
        world.addEventListener('click', (event) => {
            const line = event.target.closest('[data-topic]');
            if (line) {
                const { topic: id } = line.dataset;
                Object.assign(stages, along ? tapped(topics, stages, id) : { [id]: STAGES[(STAGES.indexOf(stages[id]) + 1) % STAGES.length] });
                for (const each of lines.children) {
                    const stage = stages[each.dataset.topic];
                    each.setAttribute('aria-pressed', PRESSED[stage]);
                    each.querySelector('small b').textContent = SAYS[stage];
                }
            } else if (event.target.closest('.subjects-done')) {
                if (isLast() || along) resolve(true); else turn(true);
            }
        });
    });
    watcher.disconnect();
    return through ? stages : null;
}

/** At the start of the game: one question when one is due: whether the class has had something (a "Ja" opens the topic and brings a berry), or whether the child can do it by now. */
export async function askDueTopic(grade, subjects, scene = null) {
    const state = await ensureTopics(grade);
    const topic = nextQuestion(state, subjects, today());
    if (!topic) return;
    scene ??= openAsking();
    const world = scene.ask({
        title: topic.can ? `Kannst du das schon gut: ${topic.name}?` : `War das in der Schule schon dran: ${topic.name}?`,
        hint: `Zum Beispiel: ${sampleOf(topic.id, grade)}`,
        world: `${wall('<div class="answers"></div>', 'short')}<div class="asking-foot"><button type="button" class="secondary topics-more">Mehr Themen ansehen</button></div>`,
    });
    world.querySelector('.answers').append(woodenSign('Ja', { answer: 'yes' }), woodenSign('Noch nicht', { answer: 'no' }));
    const answer = await new Promise((resolve) => world.addEventListener('click', (event) => {
        if (event.target.closest('.topics-more')) resolve('more');
        else if (event.target.closest('[data-answer]')) resolve(event.target.closest('[data-answer]').dataset.answer);
    }));
    if (answer === 'more') {
        if (!await askTopics(grade, subjects, scene, { back: true })) return askDueTopic(grade, subjects, scene);
    } else {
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
