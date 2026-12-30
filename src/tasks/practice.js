// What comes after a task that was missed and explained: the next one is of the same kind and, where that has several sorts, with the same rule
// behind it or the same step of the lesson, so the child tries at once what it has just read; where a kind had to be explained
// again without a right answer in between, the dragon tells a step of its lesson, too (data/lessons.js), and after the third time in a row it rests: the next tasks are of other kinds. And the kind is kept: it is asked more often, on the days that follow
// as well, until the child is right in it at the first try, the last time on another day. Pure; the one of the running game is in src/storage/learned.js, src/storage/chapters.js
// keeps `weak` on the device: { chapter id: { left: so many right answers more, day: when it was missed } }.
import { LESSONS } from '../data/lessons.js';
import { FITTING_STEPS } from '../data/tasks/tips.js';
import { pick } from './chance.js';
import { chaptersOf } from './chapters.js';
import { fittingStep } from './help.js';
import { endings } from './notation.js';
import { MATHS } from './topics.js';

const STEPS_FROM = 2; // so often explained: then a step of the lesson comes with it
const REST_AFTER = 3, REST = 3; // so often explained in a row: then so many tasks are of other kinds, not of any that is hard just now
const LEFT = 3, SHARE = 0.3; // right answers it takes; of the tasks, while there is something to be practised

/** The stored value made whole. */
export const weakOf = (stored) => Object.fromEntries(Object.entries(stored && typeof stored === 'object' ? stored : {})
    .filter(([, one]) => Number.isInteger(one?.day) && one.left >= 1 && one.left <= LEFT).map(([id, { left, day }]) => [id, { left, day }]));

export function createPractice() {
    const times = new Map(); // chapter id -> so often explained since the child was right in it
    let waits = null, rests = null, weak = {}, kept = () => {}; // rests: { id, tasks: how many more are of other kinds }
    const change = (id, one) => {
        const { [id]: _, ...others } = weak;
        weak = one ? { ...others, [id]: one } : others;
        kept(weak);
    };
    /** The chapters (chapters.js) that have to be practised, without what the class has not had yet (closed: as for newTask); what was missed longest ago comes first. */
    const weakIn = (subject, grade, closed) => chaptersOf(subject, grade).filter(({ id, topic }) => id in weak && !closed.includes(id) && !closed.includes(topic)).sort((a, b) => weak[a.id].day - weak[b.id].day);
    return {
        weakIn,
        /** What was missed on the days before. onChange(weak): it has to be stored. */
        keep(stored, onChange) { weak = stored; kept = onChange; times.clear(); waits = rests = null; },
        /** Whether what was missed last rests now: the next task is of another kind. */
        rests: () => !waits && rests?.tasks === REST,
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
        /** task: { question, answer, why } of what was missed, where a step is to be told. -> a step of its lesson, or null */
        missed(chapter, day, task = null) {
            if (!chapter) return null;
            const many = (times.get(chapter) ?? 0) + 1, kind = chapter.split(':')[1], steps = (LESSONS[kind] ?? []).map(endings), others = steps.filter((one) => one !== task?.hint);
            times.set(chapter, many);
            const enough = many % REST_AFTER === 0;
            waits = enough ? null : { id: chapter, rule: task?.rule, step: task && FITTING_STEPS[kind] ? fittingStep(kind, task) : undefined };
            if (enough) rests = { id: chapter, tasks: REST };
            change(chapter, { left: LEFT, day });
            const step = many < STEPS_FROM || !others.length ? null : FITTING_STEPS[kind] ? steps[task && fittingStep(kind, task)] : others[(many - STEPS_FROM) % others.length];
            return !step || task?.why?.includes(step) || task?.hint === step ? null : step; // not what has just been said
        },
        /** Missed in a game, where nothing was explained: a dragon asks that kind next and more often, but it is no step towards a rest. */
        missedInGame(chapter, day) { waits = { id: chapter }; change(chapter, { left: LEFT, day }); },
        /** -> the chapter (chapters.js) the next task is to be of (with `rule` or `like` as newTask takes them), or null: any. closed: as for newTask */
        take(subject, grade, { random, closed }) {
            const missed = waits;
            waits = null;
            if (missed) {
                const chapter = chaptersOf(subject, grade).find(({ id }) => id === missed.id) ?? null;
                if (chapter && missed.rule) return { ...chapter, rule: missed.rule };
                // in the languages the step often says the answer (a noun, a verb)
                return chapter && subject === MATHS && missed.step !== undefined ? { ...chapter, like: (task) => fittingStep(chapter.kind, task) === missed.step } : chapter;
            }
            if (rests?.id.startsWith(`${subject}:`)) {
                const others = chaptersOf(subject, grade).filter(({ id, topic }) => id !== rests.id && !(id in weak) && !closed.includes(id) && !closed.includes(topic));
                rests = rests.tasks > 1 ? { ...rests, tasks: rests.tasks - 1 } : null;
                if (others.length) return pick(random, others);
            }
            if (!Object.keys(weak).length || random() >= SHARE) return null;
            const open = weakIn(subject, grade, closed);
            return open.length ? pick(random, open) : null;
        },
    };
}
