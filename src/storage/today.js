const DAY_MS = 86400000;

/** Today as a day number in local time. */
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DAY_MS);
