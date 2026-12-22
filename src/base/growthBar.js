// How a dragon grows: from this level, along the bar, to the next one. Tapped, the dragon says what is missing.
import { growthText } from '../data/base.js';
import { kitMark } from '../kit/kit.js';
import { element } from './dom.js';

/** tell(text): shows what the dragon says. -> { node, show(resident) } */
export function growthBar(tell) {
    const node = element('button', 'base-growth');
    node.type = 'button';
    const from = element('span'), bar = element('span', 'base-bar'), fill = element('span'), to = element('span');
    bar.append(fill);
    node.append(from, bar, to);
    let line = '';
    node.addEventListener('click', () => tell(line));
    return {
        node,
        /** days: how long it has been with the child, in words. */
        show({ level, progress, tasksLeft }, days) {
            line = `${days} ${growthText(level, tasksLeft)}`;
            from.textContent = `Stufe ${level}`;
            to.innerHTML = tasksLeft ? `${level + 1}` : kitMark('star', '★');
            fill.style.width = `${Math.round(progress * 100)}%`;
            node.setAttribute('aria-label', `Stufe ${level}. ${line}`);
        },
    };
}
