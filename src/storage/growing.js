// Which chapters on growing up (data/growing.js) this child has opened with a question: their names, on the device only, and nothing about how it went.
import { load, save } from './storage.js';

const KEY = 'growing';

/** -> the kinds that are open for good */
export const openedGrowing = async () => { const kept = await load(KEY, null); return Array.isArray(kept) ? kept : []; };

/** Opens one. -> as openedGrowing() */
export async function openGrowing(kind) {
    const opened = [...new Set([...await openedGrowing(), kind])];
    await save(KEY, opened).catch((error) => console.warn(error));
    return opened;
}
