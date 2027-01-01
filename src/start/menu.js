// What can be changed, behind the three dots of the start screen: name, school and class, how far the class is, languages; begin anew; and for whoever builds the game its own pages.
// It is a page of the exercise book, like the first questions.
import { NAMELESS } from '../data/players.js';
import { beginAnew } from '../storage/anew.js';
import { openAsking, wall } from '../storage/asking.js';
import { className, schoolOf, validGrade } from '../storage/grade-value.js';
import { askGrade } from '../storage/grade.js';
import { askLine } from '../storage/page.js';
import { currentName } from '../storage/players-value.js';
import { getPlayers } from '../storage/players.js';
import { askPlayer } from '../storage/playersPanel.js';
import { ensureSchool } from '../storage/school.js';
import { woodenSign } from '../storage/sign.js';
import { load } from '../storage/storage.js';
import { CHOICE_FROM_GRADE, SWITCHES } from '../storage/subjects-value.js';
import { askSubjects, ensureSubjects } from '../storage/subjects.js';
import { askTopics } from '../storage/topics.js';

const line = ([value, name, about]) => ({ value, words: `${name}<small>${about}</small>` });
const WORKSHOP = [['games', 'Alle Spiele', 'und Abenteuer'], ['dragons', 'Alle Drachen', 'nebeneinander'], ['questions', 'Alle Fragen', 'mit Antworten'], ['kit', 'Baukasten', 'ein Drache aus Teilen'], ['form', 'Drache in 3D', 'von allen Seiten'], ['tempo', 'So flüssig läuft es', 'misst alle Orte'], ['voice', 'Vorlesen', 'mit der Stimme des Geräts']];

/** Begin anew: asked once more, and "no" comes first. */
async function askAnew(scene) {
    const world = scene.ask({ title: 'Wirklich neu anfangen?', hint: 'Alle deine Drachen und Sterne gehen dann weg. Man kann sie nicht zurückholen.', world: wall('<div class="answers"></div>', 'short') }), signs = world.querySelector('.answers');
    signs.append(woodenSign('Nein, behalten', { answer: 'no' }), woodenSign('Ja, neu anfangen', { answer: 'yes' }, { quiet: true }));
    signs.querySelector('button').focus({ preventScroll: true });
    const yes = await new Promise((resolve) => signs.addEventListener('click', (event) => { const sign = event.target.closest('[data-answer]'); if (sign) resolve(sign.dataset.answer === 'yes'); }));
    if (yes) await beginAnew();
}

/** workshop: whether the pages for building the game can be opened from here. Resolves when it is closed. -> the name of such a page, or null */
export async function openMenu({ workshop = false } = {}) {
    const scene = openAsking();
    let page = null;
    while (!page) {
        const grade = validGrade(await load('grade', null)), school = await ensureSchool(grade), subjects = grade && await ensureSubjects(grade), class_ = schoolOf(school);
        const learns = SWITCHES.filter(({ id }) => subjects?.[id]).map(({ name }) => name).join(' und ');
        const lines = [
            ['name', 'Mein Name', currentName(getPlayers()) || NAMELESS],
            grade && ['class', class_.adult ? 'Meine Stufe' : 'Schule und Klasse', class_.adult ? className(school, grade) : `${class_.name}, ${className(school, grade)}`],
            grade && !class_.adult && ['topics', 'Wie weit seid ihr?', 'alle Themen'],
            grade >= CHOICE_FROM_GRADE && ['subjects', 'Sprachen', learns || 'nur Deutsch'],
            grade && ['anew', 'Neu anfangen', 'alles von vorn'],
            workshop && ['workshop', 'Werkstatt', 'Seiten zum Prüfen'],
        ].filter(Boolean).map(line);
        const wish = await askLine(scene, { title: 'Was möchtest du ändern?', hint: 'Tippe auf eine Zeile.', heading: 'Einstellungen', lines, boxes: false, back: true });
        if (wish === null) break;
        if (wish === 'name') await askPlayer({ onlyName: true, back: true, scene });
        else if (wish === 'class') await askGrade(scene);
        else if (wish === 'topics') await askTopics(grade, subjects, scene, { back: true });
        else if (wish === 'subjects') await askSubjects(grade, scene, { back: true });
        else if (wish === 'anew') await askAnew(scene);
        else page = await askLine(scene, { title: 'Was möchtest du prüfen?', hint: 'Diese Seiten sind für alle, die das Spiel bauen.', heading: 'Werkstatt', lines: WORKSHOP.map(line), boxes: false, back: true });
    }
    scene.close();
    return page;
}
