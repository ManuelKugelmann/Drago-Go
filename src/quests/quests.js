// The notice board with today's goals. It only shows; counting happens in watch.js from app start.
import './quests.css';
import { FIRST_DAY, QUEST_BERRIES } from '../data/quests.js';
import { on } from '../events.js';
import { starsFor } from '../garden/stars.js';
import { kitMark } from '../kit/kit.js';
import { sayTo } from '../storage/players.js';
import { questKeeper } from './watch.js';

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

function goalRow(goal) {
    const row = element('li', `quests-goal${goal.done ? ' quests-done' : ''}`);
    const bar = element('div', 'quests-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(goal.target));
    bar.setAttribute('aria-valuenow', String(goal.count));
    const fill = element('span', '');
    fill.style.width = `${Math.round(100 * goal.count / goal.target)}%`;
    bar.append(fill);
    const mark = element('span', 'quests-mark', '');
    if (goal.done) mark.innerHTML = kitMark('tick', '✓');
    row.append(mark, element('p', 'quests-text', goal.text),
        element('p', 'quests-count', goal.done ? 'Geschafft!' : `${goal.count} von ${goal.target}`), bar);
    return row;
}

const rewardText = () => {
    const stars = starsFor('quest');
    const berries = QUEST_BERRIES === 1 ? '1 Beere' : `${QUEST_BERRIES} Beeren`;
    return stars > 0 ? `Für jedes Ziel bekommst du ${stars === 1 ? '1 Stern' : `${stars} Sterne`} und ${berries}. Mit Sternen machst du Höhle und Garten schöner.` : `Für jedes Ziel bekommst du ${berries}.`;
};
const daysText = (days) => (days === 1 ? 'An einem Tag hast du schon alle Ziele geschafft.' : `An ${days} Tagen hast du schon alle Ziele geschafft.`);

/** Opens the board over the current screen. Resolves when the child closes it. */
export function openQuests() {
    return new Promise((done) => {
        const screen = element('div', 'quests');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        const header = element('header', 'quests-header');
        const close = element('button', 'quests-close secondary', 'Zurück');
        close.type = 'button';
        header.append(element('h2', '', 'Ziele für heute'), close);
        const boardNode = element('div', 'quests-board');
        const hello = element('p', 'quests-hello');
        const list = element('ul', 'quests-list');
        const says = element('p', 'quests-says');
        const days = element('p', 'quests-days');
        boardNode.append(hello, list, says);
        screen.append(header, boardNode, days);

        async function show() {
            const view = await questKeeper.view();
            if (!screen.isConnected) return;
            hello.textContent = view.first && !view.full ? sayTo(FIRST_DAY.welcome) : '';
            if (hello.textContent) hello.insertAdjacentHTML('afterbegin', `${kitMark('star', '★')} `);
            hello.hidden = hello.textContent === '';
            list.replaceChildren(...view.goals.map(goalRow));
            says.textContent = view.full ? 'Alle Ziele geschafft! Morgen hängen neue hier.' : rewardText();
            days.textContent = view.fullDays > 0 ? daysText(view.fullDays) : '';
        }
        const stop = on('quests:changed', () => show().catch((error) => console.warn(error)));
        close.addEventListener('click', () => {
            stop();
            screen.remove();
            done();
        });
        document.body.append(screen);
        show().catch((error) => console.warn(error));
    });
}
