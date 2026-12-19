// On-device storage for the whole game. Nothing leaves the device.
// Keys in use: `friends` (befriended dragons), `met` (spawns that already joined), `grade` (school grade 1–13).
import { createStore } from './store.js';
import { idbBackend } from './idb.js';

export const { load, save, update } = createStore(idbBackend);
