// Which school the child goes to, stored on the device as `school` for every player: chosen before the class, on a page of the exercise book. The task engine goes by it (tasks/school.js).
import { load, save } from './storage.js';
import { SCHOOLS } from '../data/schools.js';
import { setSchool } from '../tasks/school.js';
import { schoolFor } from './grade-value.js';
import { askLine } from './page.js';

const KEY = 'school';

export async function keepSchool(id) {
    await save(KEY, id);
    setSchool(id);
}

/** Makes the stored school the one the running game goes by. grade: the stored class, or null. -> its id, or null */
export async function ensureSchool(grade) {
    const id = grade === null ? null : schoolFor(await load(KEY, null), grade);
    setSchool(id);
    return id;
}

const about = ({ adult, classes }) => (adult ? 'zwei Stufen' : `${classes[0]}. bis ${classes.at(-1)}. Klasse`);

/** -> the id; null: the way back. A tap leads on. */
export const askSchool = (scene, now, { title = 'Auf welche Schule gehst du?', back = false } = {}) => askLine(scene, {
    title, hint: 'Dann passen die Aufgaben zu dir.', heading: 'Meine Schule', back, now, direct: true,
    lines: SCHOOLS.map((school) => ({ value: school.id, words: `${school.name}<small>${about(school)}</small>` })),
});
