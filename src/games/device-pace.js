// The pace of a game on this device (pace.js): it begins one step lower where the device is known to be slow
// (fidelity.js), and a game that had to step down twice in one round tells the device so.
import { fidelity, lighten } from '../fidelity.js';
import { createPace, FIRST_WHEN_LIGHT, tellsDevice } from './pace.js';

/** -> { level, add(ms) } as createPace */
export function createDevicePace() {
    const first = fidelity() === 'light' ? FIRST_WHEN_LIGHT : 0, pace = createPace(first), add = pace.add.bind(pace);
    pace.add = (ms) => {
        const down = add(ms);
        if (down && tellsDevice(first, pace.level)) lighten();
        return down;
    };
    return pace;
}
