// Dragons that stand side by side in a cavern play with each other (dragons/together/). A dragon on a visit plays with those who live there.
import { rowOf } from '../dragons/together/games.js';
import { pictured } from '../dragons/together/pictures.js';
import { playTogether } from '../dragons/together/play.js';
import { WALK_SPEED } from './wander.js';

/** spots() -> where all stand now, [{ id, room, x }]; ready(id): it is well, awake and has nothing else to do; entryOf(id), unitOf(): as in walks.js. -> { playing(id), breakOff(), stop() } */
export function startPlaying({ spots, ready, entryOf, unitOf }) {
    let row = [];
    const game = playTogether(() => {
        row = rowOf(spots(), ready, Math.random).map(({ id }) => {
            const { button, picture } = entryOf(id), has = (name) => (on) => button.classList.toggle(name, on);
            return { id, live: pictured({ picture, turn: has('base-turned'), walk: has('base-walking') }), node: button, facing: button.classList.contains('base-turned') ? 'left' : 'right', pace: WALK_SPEED * unitOf() };
        });
        return row;
    });
    return { ...game, playing: (id) => row.some((mate) => mate.id === id && mate.other) };
}
