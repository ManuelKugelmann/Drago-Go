// The pace of a game on this device (pace.js): it begins one step lower where the device is known to be slow
// (fidelity.js), and a game that had to step down twice in one round tells the device so.
import { fidelity, lighten } from '../fidelity.js';
import { watchSpeed } from '../speed.js';
import { createPace, FIRST_WHEN_LIGHT, tellsDevice } from './pace.js';

/** game: its name in speed-value.js, where its pace is noted down. -> { level, add(ms) } as createPace */
export function createDevicePace(game) {
    const first = fidelity() === 'light' ? FIRST_WHEN_LIGHT : 0, pace = createPace(first), add = pace.add.bind(pace), noteGap = watchSpeed(game);
    pace.add = (ms) => {
        noteGap(ms);
        const down = add(ms);
        if (down && tellsDevice(first, pace.level)) lighten();
        return down;
    };
    return pace;
}
