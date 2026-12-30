// The chapters of a school year: every kind of task a grade asks, and the words of a foreign language in groups. How full a chapter is says how often the child has been
// right in it. Pure; src/storage/chapters.js keeps it on the device.
import { LANGUAGE_BY_GRADE } from '../data/curriculum.js';
import { NATURE_CHAPTERS, NATURE_SUBJECT } from '../data/natureLessons.js';
import { READING, READING_FROM, READING_NAME } from '../data/reading.js';
import { KIND_NAMES } from '../data/topics.js';
import { MATHS, levelOf, topicsOf } from './topics.js';
import { isWords, unitsOf } from './units.js';

/** So many right answers fill a chapter; it has LAMPS lamps. */
export const FULL = 20, LAMPS = 5;

/**
 * -> [{ id, subject, kind, name, topic: the id of the topic of this year it is (tasks/topics.js), or null; words: the German words of a chapter of words, else null }], in the order of
 * the curriculum: first what is new this year, then what is practised from before, then the words. NATURE_SUBJECT: the same chapters in every grade, no dragon asks them by itself
 */
export function chaptersOf(subject, grade) {
    if (subject === NATURE_SUBJECT) return Object.entries(NATURE_CHAPTERS).map(([kind, { name }]) => ({ id: `${subject}:${kind}`, subject, kind, name, topic: null, words: null }));
    const level = levelOf(subject, grade);
    if (!level || (subject !== MATHS && !LANGUAGE_BY_GRADE[subject])) return [];
    const topics = topicsOf(subject, grade), kinds = Object.keys(level.kinds).filter((kind) => !isWords(kind));
    const all = kinds.map((kind) => ({ id: `${subject}:${kind}`, subject, kind, name: KIND_NAMES[kind], topic: topics.find((topic) => topic.kind === kind)?.id ?? null, words: null }));
    return [...all.filter(({ topic }) => topic), ...all.filter(({ topic }) => !topic), ...unitsOf(subject, grade).map((unit) => ({ ...unit, subject, topic: null }))];
}

/** Reading is a chapter, too, but not one of chaptersOf(): no dragon asks tasks of it, its lamps light up with the answers in the stories (games/story/). null where a class has none */
export const readingChapter = (subject, grade) => (grade >= READING_FROM[subject] ? { id: `${subject}:${READING}`, subject, kind: READING, name: READING_NAME, topic: null, words: null } : null);

/** The chapter of an id if this grade has it, else null. */
export function chapterOf(id, grade) {
    const [subject] = String(id).split(':'), all = [...chaptersOf(subject, grade), readingChapter(subject, grade)];
    return all.find((chapter) => chapter?.id === id) ?? null;
}

/** For games with small sums, or where a right answer may be a lucky one: only every second right answer of a chapter counts. -> (id) => does this one count? */
export function everySecond() {
    const seen = {};
    return (id) => { seen[id] = (seen[id] ?? 0) + 1; return seen[id] % 2 === 0; };
}

/** How many lamps burn: the first one with the first right answer, the last one only when it is full. */
export const lampsOf = (right) => (right <= 0 ? 0 : right >= FULL ? LAMPS : Math.max(1, Math.floor((right / FULL) * LAMPS)));

/** How many chapters of words are open: as many as the school year has come to, one at least, and always the next one after those that are full. gone: 0..1 of the school year */
export function openUnits(units, right, gone) {
    let open = Math.min(units.length, Math.max(1, Math.ceil(units.length * gone)));
    while (open < units.length && units.slice(0, open).every(({ id }) => (right[id] ?? 0) >= FULL)) open += 1;
    return open;
}
