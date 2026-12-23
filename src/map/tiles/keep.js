// Under which address the service worker keeps a piece of the map. Used by vite.config.js, which writes it into the worker as
// text: it must not use anything from outside.

/** The address without the day the map was made: a new one comes every week, and offline the pieces of the last walk must still be found. */
export const keptAs = async ({ request }) => request.url.replace(new RegExp('/planet/[^/]+/'), '/planet/');
