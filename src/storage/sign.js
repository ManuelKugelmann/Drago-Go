// A wooden sign on a hook to tap: names on the wall of the players, answers to a question.
import './sign.css';

/** data: what the button carries as data attributes; quiet: a sign that is no name. */
export function woodenSign(text, data = {}, { className = '', quiet = false } = {}) {
    const sign = document.createElement('button');
    sign.type = 'button';
    sign.className = `name-sign ${quiet ? 'quiet ' : ''}${className}`.trim();
    sign.textContent = text;
    Object.assign(sign.dataset, data);
    return sign;
}
