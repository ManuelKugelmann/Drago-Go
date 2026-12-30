// A sum whose answer is laid down piece by piece (buckets at the well, logs in the fire, ladles in the pot): whether so many are right, and what is said then. After a miss it is worked out, and the child puts right what lies there.
import { element } from '../base/dom.js';
import { emit } from '../events.js';
import { again as shake, hop, right as cheer } from '../motion.js';
import { READ_RIGHT, pause, toRead } from '../pause.js';
import { dayOf } from '../quests/rules.js';
import { practice } from '../storage/learned.js';
import { factIn } from '../tasks/facts.js';
import { heldNumbers } from '../tasks/question.js';

const LOOK_MS = 1600; // at the most so long nothing can be laid after a miss

/** A sum is never broken between two lines, nor is one short word or number left over for the last one. */
const whole = (text) => text.replace(/ (?=[\u00b7:=+\u2212%] ?)|(?<=[\u00b7:=+\u2212]) /g, '\u00a0').replace(/ (\S{1,3})$/, '\u00a0$1');
/** The sentences of a text, each in a line of its own. */
export const lines = (text) => text.split(/(?<=\.) /).map(whole);
/** Writes them into the box of whoever speaks, one under the other; the last one is the important one. A long one is broken in its middle. */
export const tellIn = (says, said) => says.replaceChildren(...said.map((line, i) => element(i < said.length - 1 ? 'span' : 'b', '', heldNumbers(line))));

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
                if (sum.chapter) { practice.right(sum.chapter, { first: !missed, day, fact: factIn(sum.how) }); emit('task:right', { chapter: sum.chapter }); }
                cheer(go);
                told(whole(sum.how), words.right);
                pause(screen, READ_RIGHT * 1.4, done);
                return;
            }
            if (!missed) practice.missed(sum.chapter, day, null, factIn(sum.how));
            missed = true;
            shake(go);
            told(...lines(sum.text), whole(sum.how));
            pause(screen, Math.min(LOOK_MS, toRead(sum.how)), () => { locked = false; });
        },
    };
}
