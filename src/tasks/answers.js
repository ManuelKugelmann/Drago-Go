// The two ways a maths task is answered: typed on the number pad, or tapped from three choices.
import { shuffled } from './chance.js';

// The pads take digits only, so typed answers are whole numbers from 0 up.
// The screens add " = ?" to a typed question themselves, unless it has its question mark inside (asked() in question.js).
export function typed(question, answer) {
    return { question, answer: String(answer), input: 'number' };
}

// `wrong` lists candidate wrong answers, most typical mistake first. The first two that differ from
// the right answer and from each other are used, so the three choices are always distinct.
// A tapped question is shown as it is, so it must be complete.
export function tapped(random, question, answer, wrong) {
    const others = [...new Set(wrong)].filter((each) => each !== answer).slice(0, 2);
    return { question, answer, input: 'choice', choices: shuffled(random, [answer, ...others]) };
}
