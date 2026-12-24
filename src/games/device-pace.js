// The pace of a game on this device (pace.js): it begins at the step of detail the game found out the last time
// (fidelity.js keeps one for every game), and every step down in a round is kept for the next.
import { detail, lower } from '../fidelity.js';
import { watchSpeed } from '../speed.js';
import { createPace } from './pace.js';

/** game: its name in speed-value.js, where its pace is noted down, and its part in fidelity.js. -> { level, add(ms) } as createPace */
export function createDevicePace(game) {
    const pace = createPace(detail(game)), add = pace.add.bind(pace), noteGap = watchSpeed(game);
    pace.add = (ms) => {
        noteGap(ms);
        const down = add(ms);
        if (down) lower(game);
        return down;
    };
    return pace;
}