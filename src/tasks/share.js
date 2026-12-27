// The balance between playing and tasks: one number, the seconds of play that no task has earned yet. Pure; src/between.js measures the time.
import { SHARE } from '../data/share.js';

const EARNS = (1 - SHARE.tasks) / SHARE.tasks; // s of play for every s of tasks

export const START = -SHARE.first;

/** owed after so many seconds more, of which `task` (0..1) went into tasks */
export const spent = (owed, seconds, task) => Math.max(-SHARE.ahead, Math.min(SHARE.most, owed + seconds * (1 - task) - seconds * task * EARNS));

/** How many tasks come in between now. */
export const tasksDue = (owed) => (owed < SHARE.due ? 0 : owed < SHARE.longFrom ? SHARE.run : SHARE.long);

/** Whether somebody is there: s since the last touch, and whether a task is on the screen */
export const isThere = (idle, task) => idle <= (task > 0 ? SHARE.idle.task : SHARE.idle.play);
