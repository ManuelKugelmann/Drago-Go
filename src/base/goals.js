// The goals of the day on the ledge of the home: a notice board with a little lantern for each goal on a string across it, lit when it is reached.
import { SIGNS } from '../data/base.js';
import { lights } from '../kit/lights.js';
import { createFlame } from '../quests/flame-view.js';
import { flame, questKeeper } from '../quests/watch.js';

const FIRE = 46; // px, as wide as the bowl beside the board
let fire = null;

/** board: the button that shows it (thing 'goals' of things.js). Asks how far the day is, hangs the lanterns and lights the fire of learning beside it. */
export async function lightGoals(board) {
    const [{ goals }, burning] = await Promise.all([questKeeper.view(), flame()]), string = lights(goals.length), done = goals.filter((goal) => goal.done).length;
    string.all(goals.map((goal) => (goal.done ? 'lit' : '')));
    board.querySelector('.lights')?.remove();
    fire?.stop();
    fire = createFlame(FIRE);
    board.querySelector('.flame')?.remove();
    board.append(string.node, fire.node);
    fire.show(burning);
    fire.start();
    board.setAttribute('aria-label', `${SIGNS.goals}: ${done} von ${goals.length} geschafft`);
}
