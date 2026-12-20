// On-device storage for the whole game. Nothing leaves the device.
// Keys in use: `friends` (befriended dragons), `met` (spawns that already joined), `grade` (school grade 1–13),
// `subjects` (the foreign languages the child learns), `topics` (what of the running school year the class has had),
// `stars` (all stars ever earned; only grows), `garden` (finished garden steps and the chosen looks).
import { createStore } from './store.js';
import { idbBackend } from './idb.js';

export const { load, save, update } = createStore(idbBackend);
