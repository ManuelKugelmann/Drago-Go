// The painted pictures of what was built in the garden (public/art/garden/things/, made by scripts/paint-garden.py).
// Each is fetched when it is first needed; until then, and without the picture, the thing is drawn (shapes/).
import { artPath } from '../art.js';

const there = new Map(), asked = new Map(); // name -> address, name -> the asking for it
const nameOf = (stepId, lookId) => `garden/things/${stepId}-${lookId}`;

/** Address of a painted thing that has arrived, else ''. */
export const thingArt = (stepId, lookId) => there.get(nameOf(stepId, lookId)) ?? '';

/** Fetches the pictures of [[stepId, lookId]]. Resolves with true when a new one has arrived. */
export async function fetchThings(things) {
    const before = there.size;
    await Promise.all(things.map(([stepId, lookId]) => {
        const name = nameOf(stepId, lookId), image = new Image();
        if (!asked.has(name)) {
            image.fetchPriority = 'high'; // before the dragons: they can come a moment later
            image.src = artPath(name);
            asked.set(name, image.decode().then(() => { there.set(name, image.src); }, () => { asked.delete(name); }));
        }
        return asked.get(name);
    }));
    return there.size > before;
}
