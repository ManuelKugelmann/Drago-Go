// A right answer at a place outside the home: it counts for the dragon that came along, or, when nobody did, for the child alone.
import { emit } from '../events.js';
import { earnStars } from '../garden/earn.js';
import { load, update } from '../storage/storage.js';
import { createKeeper } from './keeper.js';

/** friend: the dragon, or null. -> learned(), called at every right answer */
export async function createLearner(friend) {
    const keeper = friend && await createKeeper({ load, update, earnStars, emit });
    return () => {
        if (keeper) return keeper.learned(friend.id, 'task', Date.now()).catch((error) => console.warn(error));
        earnStars('task');
        emit('task:solved', { friendId: null });
    };
}
