// The goals of the day on the ledge of the home: a notice board with a little lantern for each goal on a string across it, lit when it is reached.
import { SIGNS } from '../data/base.js';
import { lights } from '../kit/lights.js';
import { questKeeper } from '../quests/watch.js';

/** board: the button that shows it (thing 'goals' of things.js). Asks how far the day is and hangs the lanterns. */
export async function lightGoals(board) {
    const { goals } = await questKeeper.view(), string = lights(goals.length), done = goals.filter((goal) => goal.done).length;
    string.all(goals.map((goal) => (goal.done ? 'lit' : '')));
    board.querySelector('.lights')?.remove();
    board.append(string.node);
    board.setAttribute('aria-label', `${SIGNS.goals}: ${done} von ${goals.length} geschafft`);
}
