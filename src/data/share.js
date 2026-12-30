// How much of the time in the game belongs to tasks (rules in src/tasks/share.js). Owner, 2026-12-27: three quarters; when too few are done, some are shown in between.
export const SHARE = {
    tasks: 0.75,
    first: 90, // s of play that nobody has to earn, when the game is opened
    due: 90, // s of play too much from which on tasks come
    most: 150, // s of play too much that are remembered: nobody works off a whole afternoon
    ahead: 180, // s of play that can be earned ahead
    rest: 30, // s until tasks come in between again, whatever happened
    run: 5, long: 10, // tasks in one run; so many when `longFrom` s are owed
    longFrom: 120,
    idle: { play: 20, task: 75 }, // s without a touch after which nobody is there any more; over a hard task one thinks longer
};

// What a screen is, by its class: how much of the time in it is a task, 0 to 1. The first one that fits counts; a screen that is not here counts as neither.
export const SCREENS = [
    ['.home-task, .encounter-asking', 1],
    ['.lessons', 1], // reading how something is done
    ['.market', 0.7], // most of a visit is reckoning: what the harvest brings, what is to be paid, coin by coin
    ['.encounter, .adventure, .base, .garden, .farm, .land, .book', 0], // the adventure asks its tasks on the task sheet over it
];
/** Places in which tasks may come in between; the home and the map say it themselves (mayAsk in src/between.js). */
export const WAITING = '.garden, .farm, .land, .book';
/** A question that is open in one of these places. */
export const QUESTION = '.clear-ask:not([hidden], .farm-seeds)';

// How much of a round is spent on questions: lovers, articles, compare, pairs, trio, clock, path and maze estimated from the length of a round, the others by the coder from what a round asks.
export const GAMES_SHARE = {
    pyramid: 0.9, compare: 0.8, lovers: 0.85, articles: 0.85, trio: 0.6, clock: 0.85, gems: 0.5, pairs: 0.5, path: 0.8, maze: 0.6, kitchen: 0.8, sudoku: 1, bridge: 0.8, sentence: 0.85,
    story: 0.9, builder: 0.65, ride: 0.5, race: 0.6, ember: 0.65, treasure: 0.85, double: 0.44, dig: 0.75, tidy: 0.75, slice: 0.7, gears: 0.8, hike: 0.75,
};

export const BETWEEN_TEXT = { hello: 'Erst ein paar Aufgaben, dann geht es hier weiter!' };
