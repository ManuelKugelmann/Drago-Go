// The pool of daily goals. Three are drawn each day (src/quests/rules.js).
// event:   the event that counts towards the goal (src/events.js)
// sum:     the event's field that is added up; without it every event counts as one
// only:    fields the event must carry with these values to count ({ game: 'gems' }: only that mini-game)
// needs:   what must be true when the day starts, so the goal can be reached that day:
//          'friend' (a dragon lives with the child), 'hungry' (one of them can be fed),
//          'game' (a mini-game is on offer), 'room' (the berry basket has room),
//          'crystal' (a place a dragon may enter still hides its glitter crystal), 'gems' ("Drachensteine" is on offer)
// outside: the child has to go out for it; a day asks for one such goal at most, if it can
// urgent:  always among the day's goals when it can be reached (a hungry dragon comes before any draw)
// first:   only ever asked on the very first day (FIRST_DAY below), never drawn for a later day
export const QUESTS = [
    { id: 'find-1', text: 'Finde einen neuen Drachen', event: 'friend:new', target: 1, needs: [], outside: true },
    { id: 'find-first', text: 'Finde einen Drachen', event: 'friend:new', target: 1, needs: [], outside: true, first: true },
    { id: 'berries-5', text: 'Pflücke 5 Beeren', event: 'berries:picked', sum: 'count', target: 5, needs: ['room'], outside: true },
    { id: 'walk-600', text: 'Laufe 600 Meter', event: 'walk:stretch', sum: 'meters', target: 600, needs: [], outside: true },
    { id: 'tasks-3', text: 'Löse 3 Aufgaben', event: 'task:solved', target: 3, needs: [] },
    { id: 'tasks-6', text: 'Löse 6 Aufgaben', event: 'task:solved', target: 6, needs: ['friend'] },
    { id: 'tasks-10', text: 'Löse 10 Aufgaben', event: 'task:solved', target: 10, needs: ['friend'] },
    { id: 'game-1', text: 'Gewinne ein Spiel', event: 'game:won', target: 1, needs: ['game'] },
    { id: 'game-2', text: 'Gewinne zwei Spiele', event: 'game:won', target: 2, needs: ['game'] },
    { id: 'feed-1', text: 'Füttere einen Drachen', event: 'dragon:fed', target: 1, needs: ['hungry'], urgent: true },
    { id: 'gems-1', text: 'Gewinne Drachensteine', event: 'game:won', only: { game: 'gems' }, target: 1, needs: ['gems'] },
    { id: 'island-1', text: 'Schaffe ein Abenteuer', event: 'island:done', target: 1, needs: ['friend'] },
    { id: 'crystal-1', text: 'Finde einen Glitzerkristall', event: 'secret:found', target: 1, needs: ['crystal'] },
];

/**
 * The very first day of a child without a dragon: these goals in this order instead of a draw, so the board
 * shows what to do first. `welcome` is what Funkel says on the board that day; {name}: the child's.
 */
export const FIRST_DAY = {
    goals: ['find-first', 'game-1', 'berries-5'],
    welcome: 'Hallo{name}! Ich bin Funkel, der kleine Stern. Schaffst du heute drei Ziele?',
};

/** What every finished goal gives. The stars come through earnStars('quest'). */
export const QUEST_BERRIES = 2;
/** Goals drawn per day. */
export const QUESTS_PER_DAY = 3;
