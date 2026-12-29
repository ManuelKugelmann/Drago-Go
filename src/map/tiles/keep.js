// Under which address the service worker (src/sw.js) keeps a piece of the map.

/** The address without the day the map was made: a new one comes every week, and offline the pieces of the last walk must still be found. */
export const keptAs = async ({ request }) => request.url.replace(new RegExp('/planet/[^/]+/'), '/planet/');
