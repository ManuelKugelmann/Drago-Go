// The first questions after the name: how old, which class, which subjects, how far the class has come. Asked once on first start, stored on the
// device, changeable later. The class is proposed from the age on two signs; for any other one there is a path of stones up the hill. In a new school year there
// is one question more: whether the child is in the next class now.
import { load, save } from './storage.js';
import { GRADES, validGrade } from './grade-value.js';
import { classesAt } from './age-value.js';
import { askAge, knownAge } from './age.js';
import { getPlayers } from './players.js';
import { hasChosenName } from './players-value.js';
import { askPlayer } from './playersPanel.js';
import { askSubjects, ensureSubjects } from './subjects.js';
import { askTopics, askDueTopic, ensureTopics } from './topics.js';
import { ensureChapters } from './chapters.js';
import { openAsking, wall } from './asking.js';
import { woodenSign } from './sign.js';
import { askStone } from './stones.js';
import { schoolYearNow } from './today.js';

const KEY = 'grade', YEAR_KEY = 'gradeYear'; // the class, and the school year in which the child said so
const TITLE = 'In welche Klasse gehst du?';
const keep = (grade) => Promise.all([save(KEY, grade), save(YEAR_KEY, schoolYearNow())]);

const askAnyClass = (scene, now) => askStone(scene, {
    title: TITLE,
    hint: 'Tippe auf deinen Stein. Dann passen die Aufgaben zu dir.',
    stones: GRADES.map((grade) => ({ value: grade, text: `${grade}.`, name: `${grade}. Klasse` })),
    now, back: now !== null, keep,
});

/** -> the class; null: it has one already and leaves it as it is */
async function askClass(scene, age, now) {
    const likely = classesAt(age);
    if (now !== null && !likely.includes(now)) return askAnyClass(scene, now);
    const world = scene.ask({ title: TITLE, hint: 'Dann passen die Aufgaben zu dir.', world: wall('<div class="answers classes"></div>') }), signs = world.querySelector('.answers');
    signs.append(...likely.map((grade) => woodenSign(`${grade}. Klasse`, { grade })), woodenSign('Andere Klasse', { grade: 'other' }, { quiet: true }));
    if (now !== null) signs.querySelector(`[data-grade="${now}"]`).setAttribute('aria-pressed', 'true');
    signs.querySelector('button').focus({ preventScroll: true });
    const answer = await new Promise((resolve) => signs.addEventListener('click', (event) => {
        const sign = event.target.closest('[data-grade]');
        if (sign) resolve(sign.dataset.grade);
    }));
    if (answer === 'other') return askAnyClass(scene, now);
    await keep(Number(answer));
    return Number(answer);
}

/** Asks for age and class and what follows from them; resolves with the class. */
export async function askGrade(scene = openAsking()) {
    const before = validGrade(await load(KEY, null)), age = await askAge(scene, { back: before !== null });
    const grade = age === null ? null : await askClass(scene, age, before);
    if (grade === null) { scene.close(); return before; }
    const subjects = await askSubjects(grade, scene);
    await askTopics(grade, subjects, scene);
    await ensureChapters(grade);
    scene.close();
    return grade;
}

/** A new school year has begun since the child said its class. -> the class it is in now; nothing of that has come up yet, so nobody asks how far it is */
async function askNextClass(before) {
    const scene = openAsking(), world = scene.ask({ title: `Ein neues Schuljahr! Bist du jetzt in der ${before + 1}. Klasse?`, hint: 'Dann passen die Aufgaben zu dir.', world: wall('<div class="answers"></div>', 'short') }), signs = world.querySelector('.answers');
    signs.append(woodenSign('Ja', { answer: 'yes' }), woodenSign('Andere Klasse', { answer: 'other' }, { quiet: true }));
    signs.querySelector('button').focus({ preventScroll: true });
    const answer = await new Promise((resolve) => signs.addEventListener('click', (event) => { const sign = event.target.closest('[data-answer]'); if (sign) resolve(sign.dataset.answer); }));
    const grade = (answer === 'yes' ? before + 1 : await askAnyClass(scene, before)) ?? before;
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
    let stored = validGrade(await load(KEY, null));
    if (stored === null) {
        const scene = openAsking();
        if (!hasChosenName(getPlayers())) await askPlayer({ onlyName: true, scene });
        return askGrade(scene);
    }
    const moves = await isLastYears(stored);
    if (moves) stored = await askNextClass(stored);
    const subjects = await ensureSubjects(stored);
    await ensureChapters(stored);
    if (moves) await ensureTopics(stored); // one question a day is enough
    else if (await knownAge() === null) { // a save from before the age was asked: this one question, and nothing else on this day
        const scene = openAsking();
        await askAge(scene);
        scene.close();
        await ensureTopics(stored);
    } else await askDueTopic(stored, subjects);
    return stored;
}
