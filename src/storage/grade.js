// Grade entry: asked once on first start, after the name, stored on the device, changeable later: a path of stones up the hill, one for each
// class. The subjects and the topics of the running school year follow the grade.
import './path.css';
import { load, save } from './storage.js';
import { GRADES, validGrade } from './grade-value.js';
import { pathLine, stonePath } from './path-value.js';
import { getPlayers } from './players.js';
import { hasChosenName } from './players-value.js';
import { askPlayer } from './playersPanel.js';
import { askSubjects, ensureSubjects } from './subjects.js';
import { askTopics, askDueTopic } from './topics.js';
import { openAsking } from './asking.js';
import { asSignpost } from '../signpost.js';

const KEY = 'grade';

/** -> the class; null: it has one already and leaves it as it is */
function askStone(scene, now) {
    const stones = stonePath(GRADES.length), line = pathLine(stones);
    const world = scene.ask({
        title: 'In welche Klasse gehst du?',
        hint: 'Tippe auf deinen Stein. Dann passen die Aufgaben zu dir.',
        stones: stones.map((stone, i) => ({ ...stone, text: `${GRADES[i]}.`, lit: GRADES[i] === now })),
        world: `<svg class="path-way" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${line}"/><path d="${line}"/></svg>
            ${GRADES.map((grade, i) => `<button type="button" class="path-stone${grade === now ? ' now' : ''}" data-grade="${grade}" aria-label="${grade}. Klasse" style="left: ${stones[i].x.toFixed(1)}%; top: ${stones[i].y.toFixed(1)}%; --size: ${stones[i].size.toFixed(2)}">${grade}.</button>`).join('')}`,
    });
    if (now !== null) {
        world.insertAdjacentHTML('beforeend', '<button type="button" class="path-back" data-way-out>Zurück</button>');
        asSignpost(world.querySelector('.path-back'), { stands: true });
    }
    world.querySelector('button').focus({ preventScroll: true });
    return new Promise((resolve) => {
        world.addEventListener('click', async (event) => {
            if (event.target.closest('.path-back')) return resolve(null);
            const stone = event.target.closest('[data-grade]');
            if (!stone || world.dataset.chosen) return;
            world.dataset.chosen = 'yes'; // a second tap while the dragon hops must not ask twice
            world.querySelector('.now')?.classList.remove('now');
            stone.classList.add('now');
            const grade = Number(stone.dataset.grade);
            await Promise.all([save(KEY, grade), scene.hop(stone)]);
            resolve(grade);
        });
    });
}

/** Asks for the class and what follows from it; resolves with the grade the child taps. */
export async function askGrade(scene = openAsking()) {
    const before = validGrade(await load(KEY, null));
    const grade = await askStone(scene, before);
    if (grade === null) { scene.close(); return before; }
    const subjects = await askSubjects(grade, scene);
    // the same grade again on a save from before topics existed: it keeps everything it was asked
    await askTopics(grade, subjects, scene, { known: before === grade });
    scene.close();
    return grade;
}

// The stored grade, or the child's answer when none is stored yet.
export async function ensureGrade() {
    const stored = validGrade(await load(KEY, null));
    if (stored === null) {
        const scene = openAsking();
        if (!hasChosenName(getPlayers())) await askPlayer({ onlyName: true, scene });
        return askGrade(scene);
    }
    await askDueTopic(stored, await ensureSubjects(stored));
    return stored;
}
