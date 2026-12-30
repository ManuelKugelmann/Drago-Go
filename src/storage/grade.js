// The first questions after the name: which class, which subjects, how far the class has come. Asked once on first start, stored on the device,
// changeable later. In a new school year there is one question more: whether the child is in the next class now.
import { load, save } from './storage.js';
import { beginOrder } from '../unlock/unlock.js';
import { GRADES, classColumns, validGrade } from './grade-value.js';
import { getPlayers } from './players.js';
import { hasChosenName } from './players-value.js';
import { askPlayer } from './playersPanel.js';
import { askSubjects, ensureSubjects } from './subjects.js';
import { askTopics, askDueTopic, ensureTopics } from './topics.js';
import { ensureChapters } from './chapters.js';
import { openAsking, wall } from './asking.js';
import { pageLine, pageOn, rule } from './page.js';
import { woodenSign } from './sign.js';
import { schoolYearNow } from './today.js';

const KEY = 'grade', YEAR_KEY = 'gradeYear'; // the class, and the school year in which the child said so
const OLD_KEY = 'age'; // asked until 30 Dec 2026: what the game does not need it does not keep
const keep = (grade) => Promise.all([save(KEY, grade), save(YEAR_KEY, schoolYearNow())]);

const HINT = 'Dann passen die Aufgaben zu dir.';

/** The class, ticked on a page of the exercise book like the topics after it. -> the class; null: it has one already and leaves it as it is */
function askClass(scene, now) {
    let chosen = now, leave = null;
    const world = scene.ask({
        title: 'In welche Klasse gehst du?',
        hint: HINT,
        world: pageOn('Meine Klasse'),
        back: now === null ? null : () => leave(null),
    });
    const lines = world.querySelector('.page-lines');
    lines.classList.add('classes');
    lines.innerHTML = GRADES.map((grade) => pageLine('grade', grade, grade === now, `${grade}.<i> Klasse</i>`)).join('');
    const fold = new ResizeObserver(() => {
        const columns = classColumns(lines.clientHeight);
        lines.classList.toggle('many', columns > 2);
        rule(lines, Math.ceil(GRADES.length / columns), columns);
    });
    fold.observe(lines);
    (lines.querySelector('[aria-pressed="true"]') ?? lines.firstElementChild).focus({ preventScroll: true });
    return new Promise((resolve) => {
        leave = resolve;
        world.addEventListener('click', async (event) => {
            const line = event.target.closest('[data-grade]');
            if (line) {
                if (chosen === null) scene.say(HINT);
                chosen = Number(line.dataset.grade);
                for (const each of lines.children) each.setAttribute('aria-pressed', each === line);
                return;
            }
            if (!event.target.closest('.subjects-done') || world.dataset.done) return;
            if (chosen === null) return scene.say('Tippe zuerst auf deine Klasse.');
            world.dataset.done = 'yes';
            await keep(chosen);
            resolve(chosen);
        });
    }).finally(() => fold.disconnect());
}

/** Asks for the class and what follows from it; resolves with the class. */
export async function askGrade(scene = openAsking()) {
    const before = validGrade(await load(KEY, null)), grade = await askClass(scene, before);
    if (grade === null) { scene.close(); return before; }
    const subjects = await askSubjects(grade, scene);
    await askTopics(grade, subjects, scene);
    await ensureChapters(grade);
    scene.close();
    return grade;
}

/** A new school year has begun since the child said its class. -> the class it is in now; nothing of that has come up yet, so nobody asks how far it is */
async function askNextClass(before) {
    const scene = openAsking(), world = scene.ask({ title: `Ein neues Schuljahr! Bist du jetzt in der ${before + 1}. Klasse?`, hint: HINT, world: wall('<div class="answers"></div>', 'short') }), signs = world.querySelector('.answers');
    signs.append(woodenSign('Ja', { answer: 'yes' }), woodenSign('Andere Klasse', { answer: 'other' }, { quiet: true }));
    signs.querySelector('button').focus({ preventScroll: true });
    const answer = await new Promise((resolve) => signs.addEventListener('click', (event) => { const sign = event.target.closest('[data-answer]'); if (sign) resolve(sign.dataset.answer); }));
    const grade = (answer === 'yes' ? before + 1 : await askClass(scene, before)) ?? before;
    await keep(grade);
    if (grade !== before) await askSubjects(grade, scene);
    scene.close();
    return grade;
}

/** Whether the child said its class in an earlier school year; what was stored without its year counts from now on. */
async function isLastYears(grade) {
    const since = await load(YEAR_KEY, null), now = schoolYearNow();
    if (since === null) await save(YEAR_KEY, now);
    return since !== null && since < now && grade < GRADES.at(-1);
}

// The stored grade, or the child's answer when none is stored yet.
export async function ensureGrade() {
    if (await load(OLD_KEY, null) !== null) await save(OLD_KEY, null);
    let stored = validGrade(await load(KEY, null));
    if (stored === null) {
        await beginOrder(); // before the first question: who stops in the middle of them goes on as a new child
        const scene = openAsking();
        if (!hasChosenName(getPlayers())) await askPlayer({ onlyName: true, scene });
        return askGrade(scene);
    }
    const moves = await isLastYears(stored);
    if (moves) stored = await askNextClass(stored);
    const subjects = await ensureSubjects(stored);
    await ensureChapters(stored);
    if (moves) await ensureTopics(stored); // one question a day is enough
    else await askDueTopic(stored, subjects);
    return stored;
}
