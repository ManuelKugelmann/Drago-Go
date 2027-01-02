// Where a map that comes with the game lies in the browser's store: the service worker (src/sw.js) has put it there under its address and its revision. Who does not
// name the revision makes the browser look through all the files of the game, which takes more than half a second. Pure.

/** address: of the file; revision: the one of this build (vite.config.js) */
export const keptUnder = (address, revision) => `${address}?__WB_REVISION__=${revision}`;
