// What comes after a task that was missed and explained: the next one is of the same kind, so the child tries at once what it has just read; and where a kind had to be explained
// again without a right answer in between, the dragon tells a step of its lesson, too (data/lessons.js). Pure; the one of this session is in src/storage/learned.js.
import { LESSONS } from '../data/lessons.js';
import { chaptersOf } from './chapters.js';

const STEPS_FROM = 2; // so often explained: then a step of the lesson comes with it

/** -> { right(chapter), missed(chapter) -> a step of its lesson, or null, take(subject, grade) -> the chapter (tasks/chapters.js) the next task is to be of, or null: once } */
export function createPractice() {
    const times = new Map(); // chapter id -> so often explained since the child was right in it
    let waits = null;
    return {
        right(chapter) { times.delete(chapter); },
        missed(chapter) {
            if (!chapter) return null;
            const many = (times.get(chapter) ?? 0) + 1, steps = LESSONS[chapter.split(':')[1]] ?? [];
            times.set(chapter, many);
            waits = chapter;
            return many >= STEPS_FROM && steps.length ? steps[(many - STEPS_FROM) % steps.length] : null;
        },
        take(subject, grade) {
            const id = waits;
            waits = null;
            return id ? chaptersOf(subject, grade).find((chapter) => chapter.id === id) ?? null : null;
        },
    };
}
