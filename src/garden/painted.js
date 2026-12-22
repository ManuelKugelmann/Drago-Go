// The painted pictures of what was built in the garden (public/art/garden/things/, made by scripts/paint-garden.py).
// Each is fetched when it is first needed; until then, and without the picture, the thing is drawn (shapes/).
import { artPath } from '../art.js';

const there = new Set(), asked = new Map();
const nameOf = (stepId, lookId) => `garden/things/${stepId}-${lookId}`;

/** Address of a painted thing that has arrived, else ''. */
export const thingArt = (stepId, lookId) => (there.has(nameOf(stepId, lookId)) ? artPath(nameOf(stepId, lookId)) : '');

/** Fetches the pictures of [[stepId, lookId]]. Resolves with true when a new one has arrived. */
export async function fetchThings(things) {
    const before = there.size;
    await Promise.all(things.map(([stepId, lookId]) => {
        const name = nameOf(stepId, lookId);
        if (!asked.has(name)) asked.set(name, Object.assign(new Image(), { src: artPath(name) }).decode().then(() => { there.add(name); }, () => { asked.delete(name); }));
        return asked.get(name);
    }));
    return there.size > before;
}
