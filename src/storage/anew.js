// The one who is playing begins anew: their save is emptied and they are asked for a name, school and class like a new child. Other players on the device keep what is theirs.
import { wipe } from './idb.js';
import { forgetMe } from './players.js';
import { pretend } from './storage.js';

/** The page loads itself anew after that. */
export async function beginAnew() {
    pretend(); // whatever still wants to store something comes too late
    await wipe();
    forgetMe();
    location.reload();
}
