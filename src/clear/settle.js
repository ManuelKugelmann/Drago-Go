// A sum whose answer is laid down piece by piece (buckets at the pump, logs in the fire, ladles in the pot): whether so many are right, and what is said then. After a miss it is worked out, and the child puts right what lies there.
import { emit } from '../events.js';
import { again as shake, hop, right as cheer } from '../motion.js';
import { READ_RIGHT, pause, toRead } from '../pause.js';
import { dayOf } from '../quests/rules.js';
import { practice } from '../storage/learned.js';

const LOOK_MS = 1600; // at the most so long nothing can be laid after a miss

/** The sentences of a text, each in a line of its own. */
export const lines = (text) => text.split(/(?<=\.) /);

/**
 * sum: { text, how, chapter }, many: the right number; words: { right, none, ask }; go: the button that settles it, add: what is tapped to lay something down; told(...lines): the last one is the important one.
 * onAnswer(right): at once; done(): after a right one was read. -> { locked(), check(count) }
 */
export function createSettle({ screen, sum, many, words, go, add, told, onAnswer, done }) {
    let locked = false, missed = false;
    return {
        locked: () => locked,
        check(count) {
            if (locked) return;
            if (!count) { hop(add); told(words.none, words.ask); return; }
            const right = count === many, day = dayOf(Date.now());
            locked = true;
            onAnswer(right);
            emit(right ? 'kitchen:right' : 'kitchen:off');
            if (right) {
                if (sum.chapter) { practice.right(sum.chapter, { first: !missed, day }); emit('task:right', { chapter: sum.chapter }); }
                cheer(go);
                told(sum.how, words.right);
                pause(screen, READ_RIGHT * 1.4, done);
                return;
            }
            if (!missed) practice.missed(sum.chapter, day);
            missed = true;
            shake(go);
            told(...lines(sum.text), sum.how);
            pause(screen, Math.min(LOOK_MS, toRead(sum.how)), () => { locked = false; });
        },
    };
}
