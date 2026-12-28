import { schoolYear, yearGone } from './topics-value.js';

const DAY_MS = 86400000;

/** Today as a day number in local time. */
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DAY_MS);

/** How much of the school year is over today (topics-value.js). */
export const goneNow = () => { const now = new Date(); return yearGone(now.getMonth(), now.getDate()); };

/** The school year of today, by the year in which it began. */
export const schoolYearNow = () => { const now = new Date(); return schoolYear(now.getFullYear(), now.getMonth()); };
