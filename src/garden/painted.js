// The painted pictures of what was built in the garden (public/art/garden/things/, made by scripts/paint-garden.py).
// Each is fetched when it is first needed; until then, and without the picture, the thing is drawn (shapes/).
// In winter snow lies on them (winter.js).
import { artPath } from '../art.js';
import { GROWN, snowed } from './winter.js';

const there = new Map(), asked = new Map(); // name -> address, name -> the asking for it
const nameOf = (stepId, lookId) => `garden/things/${stepId}-${lookId}`, keyOf = (name, winter) => (winter ? `${name} in snow` : name);

/** Address of a painted thing that has arrived, else ''. */
export const thingArt = (stepId, lookId, winter = false) => there.get(keyOf(nameOf(stepId, lookId), winter)) ?? '';

/** Fetches the pictures of [[stepId, lookId]]. Resolves with true when a new one has arrived. */
export async function fetchThings(things, winter = false) {
    const before = there.size;
    await Promise.all(things.map(([stepId, lookId]) => {
        const name = nameOf(stepId, lookId), key = keyOf(name, winter), image = new Image();
        if (!asked.has(key)) {
            image.fetchPriority = 'high'; // before the dragons: they can come a moment later
            image.src = artPath(name);
            asked.set(key, image.decode().then(() => (winter ? snowed(image, GROWN.includes(stepId)) : image.src)).then((address) => { there.set(key, address); }, () => { asked.delete(key); }));
        }
        return asked.get(key);
    }));
    return there.size > before;
}
