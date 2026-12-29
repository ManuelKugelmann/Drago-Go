// The pool of daily goals. Three are drawn each day (src/quests/rules.js).
// picture: what is seen in its lantern (public/art/), 'dragon': the shadow of a kind the child has not met; at: where the child does it, 'home' or out on the 'map'
// page:    the picture of it that gets its colours the nearer the goal is: a painting (public/art/), the middle of the piece that is seen and its height, and where the thing
//          stands, [x, foot, height], all in shares; thing: another one than in the lantern
// event:   the event that counts towards the goal (src/events.js)
// sum:     the event's field that is added up; without it every event counts as one
// only:    fields the event must carry with these values to count ({ game: 'gems' }: only that mini-game)
// needs:   what must be true when the day starts, so the goal can be reached that day:
//          'friend' (a dragon lives with the child), 'hungry' (one of them can be fed),
//          'game' (a mini-game is on offer), 'room' (the berry basket has room),
//          'short' (something to eat has to be bought), 'meal' (somebody would eat and something is in the basket), 'field' (a bed can be watered),
//          'crystal' (a place a dragon may enter still hides its glitter crystal), 'gems' ("Drachensteine" is on offer), 'tidy' (the shelves are)
// outside: the child has to go out for it; a day asks for one such goal at most, if it can
// chore:   a piece of work about the house; one of these that can be reached is among the goals of every day, too
// daily:   one of these is among the goals of every day: tasks come first in this game
// aim:     the goal in two or three words, for a call; unit: what is counted, after "von 10"
// wish:    how a dragon asks for it (src/quests/telling.js); part(count, target): what it says on the way there, at the counts of `tells`
// first:   only ever asked on the very first day (FIRST_DAY below), never drawn for a later day
const tasks = (count, target) => (target - count === 1 ? 'Nur noch eine Aufgabe, dann leuchtet unsere Laterne!' : `Schon ${count} von ${target} Aufgaben! Weiter so!`);
const SCHOOL = { place: 'encounter-meadow', x: 0.45, y: 0.5, much: 0.5, stands: [0.52, 0.86, 0.4] };
export const QUESTS = [
    { id: 'find-1', picture: 'dragon', page: { place: 'encounter-forest', y: 0.5, much: 0.62, stands: [0.52, 0.86, 0.5] }, at: 'map', text: 'Finde einen neuen Drachen', aim: 'ein neuer Drache', wish: 'Gehen wir heute raus? Draußen wartet ein neuer Drache auf uns.', event: 'friend:new', target: 1, needs: [], outside: true },
    { id: 'find-first', picture: 'dragon', page: { place: 'encounter-forest', y: 0.5, much: 0.62, stands: [0.52, 0.86, 0.5] }, at: 'map', text: 'Finde einen Drachen', aim: 'ein Drache', wish: 'Draußen auf der Karte wartet ein Drache auf dich.', event: 'friend:new', target: 1, needs: [], outside: true, first: true },
    { id: 'berries-5', picture: 'things/berry', page: { place: 'encounter-meadow', x: 0.62, y: 0.52, much: 0.46, thing: 'encounter/berry-bush', stands: [0.5, 0.84, 0.46] }, at: 'map', text: 'Pflücke 5 Beeren', aim: '5 Beeren', unit: 'Beeren', wish: 'Pflücken wir heute draußen 5 Beeren?', part: (count) => `Schon ${count} von 5 Beeren im Korb!`, tells: [3], event: 'berries:picked', sum: 'count', target: 5, needs: ['room'], outside: true },
    { id: 'walk-600', picture: 'things/map', page: { place: 'encounter-meadow', x: 0.4, y: 0.5, much: 0.5, thing: 'things/map', stands: [0.5, 0.88, 0.4] }, at: 'map', text: 'Laufe 600 Meter', aim: '600 Meter', unit: 'Metern', wish: 'Laufen wir heute 600 Meter zusammen?', part: (count) => `Schon ${count} von 600 Metern sind wir gelaufen!`, tells: [200, 400], event: 'walk:stretch', sum: 'meters', target: 600, needs: [], outside: true },
    { id: 'tasks-5', picture: 'things/slate', page: SCHOOL, at: 'home', text: 'Löse 5 Aufgaben', aim: '5 Aufgaben', unit: 'Aufgaben', wish: 'Schaffen wir heute 5 Aufgaben zusammen?', part: tasks, tells: [3, 4], event: 'task:solved', target: 5, needs: [], daily: true },
    { id: 'tasks-10', picture: 'things/slate', page: SCHOOL, at: 'home', text: 'Löse 10 Aufgaben', aim: '10 Aufgaben', unit: 'Aufgaben', wish: 'Schaffen wir heute 10 Aufgaben zusammen?', part: tasks, tells: [5, 9], event: 'task:solved', target: 10, needs: ['friend'], daily: true },
    { id: 'tasks-20', picture: 'things/slate', page: SCHOOL, at: 'home', text: 'Löse 20 Aufgaben', aim: '20 Aufgaben', unit: 'Aufgaben', wish: 'Schaffen wir heute 20 Aufgaben zusammen?', part: tasks, tells: [5, 10, 15, 19], event: 'task:solved', target: 20, needs: ['friend'], daily: true },
    { id: 'game-1', picture: 'things/toy-ball', page: { place: 'cave-play', y: 0.55, much: 0.6, stands: [0.5, 0.86, 0.3] }, at: 'home', text: 'Gewinne ein Spiel', aim: 'ein Spiel gewinnen', wish: 'Gewinnst du heute ein Spiel mit mir?', event: 'game:won', target: 1, needs: ['game'] },
    { id: 'game-2', picture: 'things/toy-ball', page: { place: 'cave-play', y: 0.55, much: 0.6, stands: [0.5, 0.86, 0.3] }, at: 'home', text: 'Gewinne zwei Spiele', aim: 'zwei Spiele gewinnen', wish: 'Gewinnen wir heute zwei Spiele?', part: () => 'Noch ein Spiel gewinnen, dann leuchtet unsere Laterne!', tells: [1], event: 'game:won', target: 2, needs: ['game'] },
    { id: 'feed-1', picture: 'things/bowl', page: { place: 'cave-forest', y: 0.6, much: 0.56, stands: [0.5, 0.86, 0.22] }, at: 'home', text: 'Füttere einen Drachen', aim: 'einen Drachen füttern', wish: 'Einer von uns hat Hunger. Gibst du ihm heute eine Beere?', event: 'dragon:fed', target: 1, needs: ['hungry'], chore: true },
    { id: 'shop-1', picture: 'things/list', page: { place: 'game-market', x: 0.34, y: 0.36, much: 0.5, thing: 'things/basket', stands: [0.5, 0.93, 0.34] }, at: 'home', text: 'Kauf auf dem Markt ein', aim: 'einkaufen', wish: 'Der Vorrat geht zu Ende. Schreiben wir heute einen Einkaufszettel?', event: 'errand:done', target: 1, needs: ['short'], chore: true },
    { id: 'cook-1', picture: 'things/pot', page: { place: 'cave-pantry', y: 0.55, much: 0.5, stands: [0.5, 0.86, 0.34] }, at: 'home', text: 'Koche ein Essen', aim: 'zusammen kochen', wish: 'Kochen wir heute zusammen? Der Topf steht in der Küche.', event: 'meal:cooked', target: 1, needs: ['meal'], chore: true },
    { id: 'water-1', picture: 'farm/can', page: { place: 'encounter-field', y: 0.5, much: 0.5, stands: [0.52, 0.88, 0.34] }, at: 'home', text: 'Hol Wasser fürs Beet', aim: 'die Beete gießen', wish: 'Holen wir heute Wasser für den Drachenacker? Er liegt hinter dem Garten.', event: 'farm:water', target: 1, needs: ['field'], chore: true },
    { id: 'tidy-1', picture: 'things/toy-tidy', page: { place: 'game-tidy', y: 0.55, much: 0.66, stands: [0.5, 0.86, 0.42] }, at: 'home', text: 'Räume die Regale auf', aim: 'aufräumen', wish: 'Räumen wir heute zusammen auf?', event: 'game:won', only: { game: 'tidy' }, target: 1, needs: ['tidy'], chore: true },
    { id: 'gems-1', picture: 'things/toy-gems', page: { place: 'cave-mountain', y: 0.62, much: 0.6, stands: [0.5, 0.86, 0.32] }, at: 'home', text: 'Gewinne Drachen\u00adsteine', aim: 'Drachensteine gewinnen', wish: 'Gewinnen wir heute eine Runde Drachensteine?', event: 'game:won', only: { game: 'gems' }, target: 1, needs: ['gems'] },
    { id: 'island-1', picture: 'things/crystal-cave', page: { place: 'encounter-river', x: 0.5, y: 0.47, much: 0.5, stands: [0.5, 0.88, 0.4] }, at: 'home', text: 'Schaffe ein Aben\u00adteuer', aim: 'ein Abenteuer', wish: 'Gehen wir heute auf ein Abenteuer?', event: 'island:done', target: 1, needs: ['friend'] },
    { id: 'crystal-1', picture: 'things/crystal-2', page: { place: 'cave-mountain', y: 0.55, much: 0.62, stands: [0.5, 0.88, 0.42] }, at: 'home', text: 'Finde einen Glitzer\u00adkristall', aim: 'ein Glitzerkristall', wish: 'Im Abenteuer ist ein Glitzerkristall versteckt. Suchen wir ihn heute?', event: 'secret:found', target: 1, needs: ['crystal'] },
];

/**
 * The very first day of a child without a dragon: these goals in this order instead of a draw, so the board
 * shows what to do first. `welcome` is what the dragon says that day; {name}: the child's.
 */
export const FIRST_DAY = {
    goals: ['find-first', 'tasks-10', 'berries-5'],
    welcome: 'Hallo{name}! Schön, dass du da bist. Schaffst du heute drei Ziele?',
};

/** What a finished goal of tasks gives: berries are only had for tasks. The stars every goal gives come through earnStars('quest'). */
export const QUEST_BERRIES = 2;
/** Goals drawn per day. */
export const QUESTS_PER_DAY = 3;

/** What is said about the ember crystal of learning (src/quests/crystal.js). */
export const CRYSTAL_TEXT = {
    name: 'Glutkristall',
    none: 'Löse heute eine Aufgabe, dann wächst hier dein eigener Glutkristall.',
    frozen: (ice) => `Dein Kristall ist eingefroren. ${ice === 1 ? 'Eine richtige Antwort' : `${ice === 2 ? 'Zwei' : 'Drei'} richtige Antworten`}, und das Eis ist weg!`,
    days: (days) => `Dein Kristall wächst mit jedem Lerntag: ${days === 1 ? 'Heute ist der erste!' : `schon ${days}!`} Jede richtige Antwort lädt ihn auf.`,
    full: (days) => `Dein Kristall ist ganz aufgeladen! ${days === 1 ? 'Morgen wächst er weiter.' : `Er wächst schon seit ${days} Lerntagen.`}`,
    waits: (days) => `${days === 1 ? 'Ein Lerntag' : `${days} Lerntage`}! Mit einer Aufgabe wächst dein Kristall heute weiter.`,
};

/** What is said at the camp. */
export const QUEST_TEXT = {
    title: 'Ziele für heute',
    way: (count, target) => `${count} von ${target}`,
    gives: (stars, berries) => `Für jede Laterne bekommst du ${stars} Sterne, für die mit Aufgaben auch ${berries} Beeren!`,
    more: 'Mit Sternen machst du Höhle und Garten schöner.',
    full: 'Alle Laternen leuchten! Ein neuer Stern steht am Himmel. Morgen gibt es neue Ziele.',
    done: 'Diese Laterne leuchtet schon. Toll gemacht!',
    nights: (days) => (days === 1 ? 'Der Stern oben ist für einen Tag, an dem alle Laternen geleuchtet haben.' : `Die ${days} Sterne oben sind für ${days} Tage, an denen alle Laternen geleuchtet haben.`),
};

/** What the dragons say about the goals of the day (src/quests/telling.js). */
export const GOAL_WORDS = {
    done: (berries) => (berries ? `Ziel geschafft! Unsere Laterne in der Bücherei leuchtet, und ${berries} Beeren sind im Korb.` : 'Ziel geschafft! Unsere Laterne in der Bücherei leuchtet.'),
    call: (aim) => `Unser Ziel: ${aim}!`,
    onWay: (count, target, unit) => `Schon ${count} von ${target} ${unit}!`,
    full: 'Alle drei Laternen leuchten! Das war ein toller Tag mit dir.',
    where: 'In der Bücherei hängen unsere Laternen. Jede ist ein Ziel für heute.',
};
