// The first questions after the name: which school and class, which subjects, how far the class has come. Asked once on first start, stored on the device,
// changeable later. In a new school year there is one question more: whether the child is in the next class now.
import { load, save } from './storage.js';
import { beginOrder } from '../unlock/unlock.js';
import { className, goesOn, schoolOf, validGrade } from './grade-value.js';
import { askSchool, ensureSchool, keepSchool } from './school.js';
import { getPlayers } from './players.js';
import { hasChosenName } from './players-value.js';
import { askPlayer } from './playersPanel.js';
import { askSubjects, ensureSubjects } from './subjects.js';
import { askTopics, askDueTopic, ensureTopics } from './topics.js';
import { ensureChapters } from './chapters.js';
import { openAsking, wall } from './asking.js';
import { askLine } from './page.js';
import { woodenSign } from './sign.js';
import { schoolYearNow } from './today.js';

const KEY = 'grade', YEAR_KEY = 'gradeYear'; // the class, and the school year in which the child said so
const OLD_KEY = 'age'; // asked until 30 Dec 2026: what the game does not need it does not keep
const keepGrade = (grade) => Promise.all([save(KEY, grade), save(YEAR_KEY, schoolYearNow())]);

/** On two pages of the exercise book, like the topics after them: first the school, then one of its classes. before: the stored class or null, grade: the one that is ticked. -> the class; null: it leaves it as it is */
async function askClass(scene, before, { grade = before, title, back = before !== null } = {}) {
    let school = await ensureSchool(before);
    for (;;) {
        school = await askSchool(scene, school, { title, back });
        if (school === null) return null;
        const { classes, about, adult } = schoolOf(school);
        const picked = await askLine(scene, {
            title: adult ? 'Wie viel möchtest du lernen?' : 'In welche Klasse gehst du?', hint: 'Dann passen die Aufgaben zu dir.', heading: adult ? 'Meine Stufe' : 'Meine Klasse',
            back: true, now: classes.includes(grade) ? grade : null, missing: adult ? 'Tippe zuerst auf eine Zeile.' : 'Tippe zuerst auf deine Klasse.',
            lines: classes.map((each) => ({ value: each, words: adult ? `${className(school, each)}<small>${about[each]}</small>` : `${each}.<i> Klasse</i>` })),
        });
        if (picked === null) continue;
        await Promise.all([keepSchool(school), keepGrade(picked)]);
        return picked;
    }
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
    const scene = openAsking(), world = scene.ask({ title: `Ein neues Schuljahr! Bist du jetzt in der ${before + 1}. Klasse?`, hint: 'Dann passen die Aufgaben zu dir.', world: wall('<div class="answers"></div>', 'short') }), signs = world.querySelector('.answers');
    signs.append(woodenSign('Ja', { answer: 'yes' }), woodenSign('Andere Klasse', { answer: 'other' }, { quiet: true }));
    signs.querySelector('button').focus({ preventScroll: true });
    const answer = await new Promise((resolve) => signs.addEventListener('click', (event) => { const sign = event.target.closest('[data-answer]'); if (sign) resolve(sign.dataset.answer); }));
    const next = before + 1, school = await ensureSchool(before);
    let grade = next;
    if (answer !== 'yes') grade = await askClass(scene, before) ?? before;
    else if (!schoolOf(school).classes.includes(next)) grade = await askClass(scene, before, { grade: next, title: 'Auf welche Schule gehst du jetzt?', back: false }); // after the fourth class
    await keepGrade(grade);
    if (grade !== before) await askSubjects(grade, scene);
    scene.close();
    return grade;
}

/** Whether the child said its class in an earlier school year; what was stored without its year counts from now on. */
async function isLastYears(grade, school) {
    const since = await load(YEAR_KEY, null), now = schoolYearNow();
    if (since === null) await save(YEAR_KEY, now);
    return since !== null && since < now && goesOn(school, grade);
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
    const moves = await isLastYears(stored, await ensureSchool(stored));
    if (moves) stored = await askNextClass(stored);
    const subjects = await ensureSubjects(stored);
    await ensureChapters(stored);
    if (moves) await ensureTopics(stored); // one question a day is enough
    else await askDueTopic(stored, subjects);
    return stored;
}
