// The two ways a maths task is answered: typed on the number pad, or tapped from three choices.
import { pick, shuffled } from './chance.js';

// The pads take digits only, so typed answers are whole numbers from 0 up.
// The screens add " = ?" to a typed question themselves, unless it has its question mark inside (asked() in question.js).
// why (of both): how one gets there, in one or two short sentences (why.js), for whoever has missed the task; figure: the same as a drawing (figures.js), where there is one.
/** fact: the key of a sum that is to be known by heart (facts.js). */
export function typed(question, answer, why, figure = null, fact = null) {
    return { question, answer: String(answer), input: 'number', why, ...(figure && { figure }), ...(fact && { fact }) };
}

// `wrong` lists candidate wrong answers, most typical mistake first. The first two that differ from
// the right answer and from each other are used, so the three choices are always distinct.
// A tapped question is shown as it is, so it must be complete.
export function tapped(random, question, answer, wrong, why, figure = null) {
    const others = [...new Set(wrong)].filter((each) => each !== answer).slice(0, 2);
    return { question, answer, input: 'choice', choices: shuffled(random, [answer, ...others]), why, ...(figure && { figure }) };
}

/** One out of rows that are written down: { text, forms: [right, wrong, wrong], why }. */
export function known(random, rows) {
    const { text, forms: [right, ...wrong], why } = pick(random, rows);
    return tapped(random, text, right, wrong, why);
}
