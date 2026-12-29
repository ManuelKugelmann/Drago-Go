// On-device storage for the whole game. Nothing leaves the device. Each player on the device (players.js) has
// a save of their own; the list of players itself is in local storage.
// Keys in use: `friends` (befriended dragons), `met` (spawns that already joined), `grade` (school grade 1–13),
// `subjects` (the foreign languages the child learns), `topics` (what of the running school year the class has had), `explore` (the dragon that is exploring today),
// `builder` (rounds won in "Brückenbauer", which picks its next bridges), `encounterCamera` (whether the camera picture stands behind a dragon that is met),
// `stars` (all stars ever earned; only grows), `garden` (finished garden steps and the chosen looks),
// `gamesSeen` (games played right once: they explain themselves no more), `gamesShown` (what came in the last rounds of each game),
// `materials` (stone, wood, crystal and fibre in the purse, src/care/materials.js), `rubble` (what was cleared away today, src/clear/daily.js),
// `finds` (what was dug up in "Steinschatz": { [find id]: true }; only grows),
// `chapters` (how often the child was right in every chapter of its school year, src/storage/chapters-value.js),
// `questionsNoted` (for whoever checks the content: questions noted as wrong on the page ?questions, src/dev/questions.js).
import { createStore } from './store.js';
import { idbBackend } from './idb.js';

export const { load, save, update, pretend } = createStore(idbBackend); // pretend(): for a page of the people who build the game that opens everything by itself (src/dev/tempo.js)
