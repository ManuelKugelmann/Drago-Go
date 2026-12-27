// The pool of daily goals. Three are drawn each day (src/quests/rules.js).
// picture: what is seen in its lantern (public/art/), 'dragon': the shadow of a kind the child has not met; at: where the child does it, 'home' or out on the 'map'
// event:   the event that counts towards the goal (src/events.js)
// sum:     the event's field that is added up; without it every event counts as one
// only:    fields the event must carry with these values to count ({ game: 'gems' }: only that mini-game)
// needs:   what must be true when the day starts, so the goal can be reached that day:
//          'friend' (a dragon lives with the child), 'hungry' (one of them can be fed),
//          'game' (a mini-game is on offer), 'room' (the berry basket has room),
//          'crystal' (a place a dragon may enter still hides its glitter crystal), 'gems' ("Drachensteine" is on offer)
// outside: the child has to go out for it; a day asks for one such goal at most, if it can
// urgent:  always among the day's goals when it can be reached (a hungry dragon comes before any draw)
// daily:   one of these is among the goals of every day: tasks come first in this game
// first:   only ever asked on the very first day (FIRST_DAY below), never drawn for a later day
export const QUESTS = [
    { id: 'find-1', picture: 'dragon', at: 'map', text: 'Finde einen neuen Drachen', event: 'friend:new', target: 1, needs: [], outside: true },
    { id: 'find-first', picture: 'dragon', at: 'map', text: 'Finde einen Drachen', event: 'friend:new', target: 1, needs: [], outside: true, first: true },
    { id: 'berries-5', picture: 'things/berry', at: 'map', text: 'Pflücke 5 Beeren', event: 'berries:picked', sum: 'count', target: 5, needs: ['room'], outside: true },
    { id: 'walk-600', picture: 'things/map', at: 'map', text: 'Laufe 600 Meter', event: 'walk:stretch', sum: 'meters', target: 600, needs: [], outside: true },
    { id: 'tasks-5', picture: 'things/slate', at: 'home', text: 'Löse 5 Aufgaben', event: 'task:solved', target: 5, needs: [], daily: true },
    { id: 'tasks-10', picture: 'things/slate', at: 'home', text: 'Löse 10 Aufgaben', event: 'task:solved', target: 10, needs: ['friend'], daily: true },
    { id: 'tasks-20', picture: 'things/slate', at: 'home', text: 'Löse 20 Aufgaben', event: 'task:solved', target: 20, needs: ['friend'], daily: true },
    { id: 'game-1', picture: 'things/toy-ball', at: 'home', text: 'Gewinne ein Spiel', event: 'game:won', target: 1, needs: ['game'] },
    { id: 'game-2', picture: 'things/toy-ball', at: 'home', text: 'Gewinne zwei Spiele', event: 'game:won', target: 2, needs: ['game'] },
    { id: 'feed-1', picture: 'things/bowl', at: 'home', text: 'Füttere einen Drachen', event: 'dragon:fed', target: 1, needs: ['hungry'], urgent: true },
    { id: 'gems-1', picture: 'things/toy-gems', at: 'home', text: 'Gewinne Drachen\u00adsteine', event: 'game:won', only: { game: 'gems' }, target: 1, needs: ['gems'] },
    { id: 'island-1', picture: 'things/crystal-cave', at: 'home', text: 'Schaffe ein Aben\u00adteuer', event: 'island:done', target: 1, needs: ['friend'] },
    { id: 'crystal-1', picture: 'things/crystal-2', at: 'home', text: 'Finde einen Glitzer\u00adkristall', event: 'secret:found', target: 1, needs: ['crystal'] },
];

/**
 * The very first day of a child without a dragon: these goals in this order instead of a draw, so the board
 * shows what to do first. `welcome` is what Funkel says that day; {name}: the child's.
 */
export const FIRST_DAY = {
    goals: ['find-first', 'tasks-10', 'berries-5'],
    welcome: 'Hallo{name}! Ich bin Funkel, der kleine Stern. Schaffst du heute drei Ziele?',
};

/** What a finished goal of tasks gives: berries are only had for tasks. The stars every goal gives come through earnStars('quest'). */
export const QUEST_BERRIES = 2;
/** Goals drawn per day. */
export const QUESTS_PER_DAY = 3;

/** What is said about the flame of learning (src/quests/flame.js). */
export const FLAME_TEXT = {
    name: 'Lernfeuer',
    none: 'Löse heute eine Aufgabe, dann brennt hier dein eigenes Feuer.',
    frozen: (ice) => `Dein Feuer ist eingefroren. ${ice === 1 ? 'Eine richtige Antwort' : `${ice === 2 ? 'Zwei' : 'Drei'} richtige Antworten`}, und das Eis ist weg!`,
    days: (days) => `Dein Feuer wächst mit jedem Lerntag. ${days === 1 ? 'Heute ist der erste!' : `Schon ${days}!`}`,
    waits: (days) => `${days === 1 ? 'Ein Lerntag' : `${days} Lerntage`}! Mit einer Aufgabe wächst dein Feuer heute weiter.`,
};

/** What is said at the camp. */
export const QUEST_TEXT = {
    title: 'Ziele für heute',
    gives: (stars, berries) => `Für jede Laterne bekommst du ${stars} Sterne, für die mit Aufgaben auch ${berries} Beeren!`,
    more: 'Mit Sternen machst du Höhle und Garten schöner.',
    full: 'Alle Laternen leuchten! Ein neuer Stern steht am Himmel. Morgen gibt es neue Ziele.',
    done: 'Diese Laterne leuchtet schon. Toll gemacht!',
    nights: (days) => (days === 1 ? 'Der Stern oben ist für einen Tag, an dem alle Laternen geleuchtet haben.' : `Die ${days} Sterne oben sind für ${days} Tage, an denen alle Laternen geleuchtet haben.`),
};
