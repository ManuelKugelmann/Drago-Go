// What comes after a task that was missed and explained: the next one is of the same kind, so the child tries at once what it has just read; where a kind had to be explained
// again without a right answer in between, the dragon tells a step of its lesson, too (data/lessons.js). And the kind is kept: it is asked more often, on the days that follow
// as well, until the child is right in it at the first try, the last time on another day. Pure; the one of the running game is in src/storage/learned.js, src/storage/chapters.js
// keeps `weak` on the device: { chapter id: { left: so many right answers more, day: when it was missed } }.
import { LESSONS } from '../data/lessons.js';
import { pick } from './chance.js';
import { chaptersOf } from './chapters.js';

const STEPS_FROM = 2; // so often explained: then a step of the lesson comes with it
const LEFT = 3, SHARE = 0.3; // right answers it takes; of the tasks, while there is something to be practised

/** The stored value made whole. */
export const weakOf = (stored) => Object.fromEntries(Object.entries(stored && typeof stored === 'object' ? stored : {})
    .filter(([, one]) => Number.isInteger(one?.day) && one.left >= 1 && one.left <= LEFT).map(([id, { left, day }]) => [id, { left, day }]));

export function createPractice() {
    const times = new Map(); // chapter id -> so often explained since the child was right in it
    let waits = null, weak = {}, kept = () => {};
    const change = (id, one) => {
        const { [id]: _, ...others } = weak;
        weak = one ? { ...others, [id]: one } : others;
        kept(weak);
    };
    return {
        /** What was missed on the days before. onChange(weak): it has to be stored. */
        keep(stored, onChange) { weak = stored; kept = onChange; times.clear(); waits = null; },
        isWeak: (chapter) => chapter in weak,
        /** first: at the first try; day: a number. -> whether the child has got over something that was hard for it before */
        right(chapter, { first, day }) {
            times.delete(chapter);
            const one = weak[chapter];
            if (!one || !first) return false;
            const left = one.left - 1, over = left < 1 && day !== one.day;
            if (over) change(chapter, null); else if (left >= 1) change(chapter, { ...one, left });
            return over;
        },
        /** -> a step of its lesson, or null */
        missed(chapter, day) {
            if (!chapter) return null;
            const many = (times.get(chapter) ?? 0) + 1, steps = LESSONS[chapter.split(':')[1]] ?? [];
            times.set(chapter, many);
            waits = chapter;
            change(chapter, { left: LEFT, day });
            return many >= STEPS_FROM && steps.length ? steps[(many - STEPS_FROM) % steps.length] : null;
        },
        /** -> the chapter (chapters.js) the next task is to be of, or null: any. closed: as for newTask */
        take(subject, grade, { random, closed }) {
            const id = waits;
            waits = null;
            if (!id && (!Object.keys(weak).length || random() >= SHARE)) return null;
            const open = chaptersOf(subject, grade).filter((chapter) => (id ? chapter.id === id : chapter.id in weak && !closed.includes(chapter.id) && !closed.includes(chapter.topic)));
            return open.length ? pick(random, open) : null;
        },
    };
}
