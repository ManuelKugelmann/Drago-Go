// What there is to do today. The work about the house goes round, two pieces of it every day: market, water, cooking, clearing up ...; the third thing of the day goes round, too: learning, going out,
// playing, an adventure (src/quests/rules.js). The order here is the order in which they come. How many sums there are in it is never told: they are a part of every one of these things.
// picture: what is seen in its lantern (public/art/), 'dragon': the shadow of a kind the child has not met; at: where the child does it, 'home' or out on the 'map'
// go:      where a tap on it leads at home (src/base/base.js)
// page:    the picture of it that gets its colours the nearer the goal is: a painting (public/art/), the middle of the piece that is seen and its height, and where the thing
//          stands, [x, foot, height], all in shares; thing: another one than in the lantern
// event:   the event that counts towards the goal (src/events.js)
// sum:     the event's field that is added up; without it every event counts as one
// only:    fields the event must carry with these values to count ({ game: 'gems' }: only that mini-game)
// needs:   what must be true when the day starts, so the goal can be reached that day:
//          'friend' (a dragon lives with the child), 'hungry' (one of them can be fed),
//          'game' (a mini-game is on offer), 'room' (the berry basket has room), 'meal' (somebody would eat and something is in the basket), 'field' (a bed can be watered), 'ripe' (one can be harvested),
//          'market', 'library', 'sea' (the child knows the way there: data/unlocks.js, the tunnel to the adventure),
//          'litter' (something lies about in a cavern), 'crystal' (a place a dragon may enter still hides its glitter crystal), 'gems' ("Drachensteine" is on offer), 'tidy' (the shelves are)
// outside: the child has to go out for it; a day asks for one such goal at most, if it can
// chore:   a piece of work about the house
// berries: what it gives besides the stars of every goal: berries are only had for tasks
// aim:     the goal in two or three words, for a call; unit: what is counted, after "von 5"
// wish:    how a dragon asks for it (src/quests/telling.js); part(count, target): what it says on the way there, at the counts of `tells`
// first:   only ever asked on the very first day (FIRST_DAY below), never drawn for a later day
export const QUESTS = [
    // the round of the work about the house
    { id: 'market-1', chore: true, picture: 'things/list', page: { place: 'game-market', x: 0.34, y: 0.36, much: 0.5, thing: 'things/basket', stands: [0.5, 0.93, 0.34] }, at: 'home', go: 'market', text: 'Geh auf den Markt', aim: 'auf den Markt gehen', wish: 'Heute ist Markttag! Gehen wir zusammen hin?', event: 'market:dealt', target: 1, needs: ['friend', 'market'] },
    { id: 'water-1', chore: true, picture: 'farm/can', page: { place: 'encounter-field', y: 0.5, much: 0.5, stands: [0.52, 0.88, 0.34] }, at: 'home', go: 'farm', text: 'Hol Wasser fürs Beet', aim: 'die Beete gießen', wish: 'Holen wir heute Wasser für den Drachenacker? Er liegt hinter dem Garten.', event: 'farm:water', target: 1, needs: ['field'] },
    { id: 'cook-1', chore: true, picture: 'things/pot', page: { place: 'cave-pantry', y: 0.55, much: 0.5, stands: [0.5, 0.86, 0.34] }, at: 'home', go: 'pot', text: 'Koche ein Essen', aim: 'zusammen kochen', wish: 'Kochen wir heute zusammen? Der Topf steht in der Küche.', event: 'meal:cooked', target: 1, needs: ['meal'] },
    { id: 'clear-1', chore: true, picture: 'things/material-stone', page: { place: 'cave-mountain', y: 0.62, much: 0.6, stands: [0.5, 0.86, 0.24] }, at: 'home', go: 'clear', text: 'Räume in einer Höhle auf', aim: 'eine Höhle aufräumen', wish: 'In einer Höhle liegt etwas herum. Räumen wir es heute weg?', event: 'clear:away', target: 1, needs: ['litter'] },
    { id: 'harvest-1', chore: true, picture: 'farm/currants', page: { place: 'encounter-field', y: 0.5, much: 0.5, thing: 'farm/currants-ripe', stands: [0.52, 0.9, 0.6] }, at: 'home', go: 'farm', text: 'Ernte auf dem Acker', aim: 'die Ernte', wish: 'Auf dem Drachenacker ist etwas reif. Ernten wir es heute?', event: 'farm:harvest', target: 1, needs: ['ripe'] },
    { id: 'tidy-1', chore: true, picture: 'things/toy-tidy', page: { place: 'game-tidy', y: 0.55, much: 0.66, stands: [0.5, 0.86, 0.42] }, at: 'home', go: 'tidy', text: 'Räume die Regale ein', aim: 'die Regale einräumen', wish: 'Räumen wir heute zusammen die Regale ein?', event: 'game:won', only: { game: 'tidy' }, target: 1, needs: ['tidy'] },
    { id: 'feed-1', chore: true, picture: 'things/bowl', page: { place: 'cave-forest', y: 0.6, much: 0.56, stands: [0.5, 0.86, 0.22] }, at: 'home', go: 'feed', text: 'Füttere einen Drachen', aim: 'einen Drachen füttern', wish: 'Einer von uns hat Hunger. Gibst du ihm heute eine Beere?', event: 'dragon:fed', target: 1, needs: ['hungry'] },
    // the round of everything else
    { id: 'lesson-1', picture: 'things/book-red', page: { place: 'deep/library-wide-behind', x: 0.5, y: 0.56, much: 0.62, thing: 'things/slate', stands: [0.5, 0.88, 0.42] }, at: 'home', go: 'lesson', text: 'Lerne Neues in der Bücherei', aim: 'etwas Neues lernen', wish: 'Lernen wir heute etwas Neues? In der Bücherei zeige ich es dir.', event: 'lesson:done', target: 1, needs: ['friend', 'library'], berries: 2 },
    { id: 'find-1', picture: 'dragon', page: { place: 'encounter-forest', y: 0.5, much: 0.62, stands: [0.52, 0.86, 0.5] }, at: 'map', text: 'Finde einen neuen Drachen', aim: 'ein neuer Drache', wish: 'Gehen wir heute raus? Draußen wartet ein neuer Drache auf uns.', event: 'friend:new', target: 1, needs: [], outside: true },
    { id: 'learn-1', picture: 'things/slate', page: { place: 'encounter-meadow', x: 0.45, y: 0.5, much: 0.5, stands: [0.52, 0.86, 0.4] }, at: 'home', go: 'learn', text: 'Lerne mit einem Drachen', aim: 'zusammen lernen', wish: 'Einer von uns will heute mit dir lernen. Machst du mit?', event: 'run:done', target: 1, needs: ['friend'], berries: 2 },
    { id: 'island-1', picture: 'things/crystal-cave', page: { place: 'encounter-river', x: 0.5, y: 0.47, much: 0.5, stands: [0.5, 0.88, 0.4] }, at: 'home', go: 'island', text: 'Schaffe ein Aben\u00adteuer', aim: 'ein Abenteuer', wish: 'Gehen wir heute auf ein Abenteuer?', event: 'island:done', target: 1, needs: ['friend', 'sea'] },
    { id: 'game-1', picture: 'things/toy-ball', page: { place: 'cave-play', y: 0.55, much: 0.6, stands: [0.5, 0.86, 0.3] }, at: 'home', go: 'play', text: 'Gewinne ein Spiel', aim: 'ein Spiel gewinnen', wish: 'Gewinnst du heute ein Spiel mit mir?', event: 'game:won', target: 1, needs: ['game'] },
    { id: 'berries-5', picture: 'things/berry', page: { place: 'encounter-meadow', x: 0.62, y: 0.52, much: 0.46, thing: 'encounter/berry-bush', stands: [0.5, 0.84, 0.46] }, at: 'map', text: 'Pflücke 5 Beeren', aim: '5 Beeren', unit: 'Beeren', wish: 'Pflücken wir heute draußen 5 Beeren?', part: (count) => `Schon ${count} von 5 Beeren im Korb!`, tells: [3], event: 'berries:picked', sum: 'count', target: 5, needs: ['room'], outside: true },
    { id: 'gems-1', picture: 'things/toy-gems', page: { place: 'cave-mountain', y: 0.62, much: 0.6, stands: [0.5, 0.86, 0.32] }, at: 'home', go: 'gems', text: 'Gewinne Drachen\u00adsteine', aim: 'Drachensteine gewinnen', wish: 'Gewinnen wir heute eine Runde Drachensteine?', event: 'game:won', only: { game: 'gems' }, target: 1, needs: ['gems'] },
    { id: 'walk-600', picture: 'things/map', page: { place: 'encounter-meadow', x: 0.4, y: 0.5, much: 0.5, thing: 'things/map', stands: [0.5, 0.88, 0.4] }, at: 'map', text: 'Laufe 600 Meter', aim: '600 Meter', unit: 'Metern', wish: 'Laufen wir heute 600 Meter zusammen?', part: (count) => `Schon ${count} von 600 Metern sind wir gelaufen!`, tells: [200, 400], event: 'walk:stretch', sum: 'meters', target: 600, needs: [], outside: true },
    { id: 'crystal-1', picture: 'things/crystal-2', page: { place: 'cave-mountain', y: 0.55, much: 0.62, stands: [0.5, 0.88, 0.42] }, at: 'home', go: 'island', text: 'Such den großen Glutkristall', aim: 'ein großer Glutkristall', wish: 'Im Abenteuer ist ein großer Glutkristall versteckt. Suchen wir ihn heute?', event: 'secret:found', target: 1, needs: ['crystal', 'sea'] },
    { id: 'find-first', picture: 'dragon', page: { place: 'encounter-forest', y: 0.5, much: 0.62, stands: [0.52, 0.86, 0.5] }, at: 'map', text: 'Finde einen Drachen', aim: 'ein Drache', wish: 'Draußen auf der Karte wartet ein Drache auf dich.', event: 'friend:new', target: 1, needs: [], outside: true, first: true },
];

/**
 * The very first day of a child without a dragon: these goals in this order instead of a draw, so the board
 * shows what to do first. `welcome` is what the dragon says that day; {name}: the child's.
 */
export const FIRST_DAY = {
    goals: ['find-first', 'learn-1', 'berries-5'],
    welcome: 'Hallo {you}! Schön, dass du da bist. Drei Laternen warten heute auf dich.',
};

/** Goals of a day, and how many of them are work about the house. The stars every goal gives come through earnStars('quest'). */
export const QUESTS_PER_DAY = 3, CHORES_PER_DAY = 2;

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
    title: 'Heute zu tun',
    way: (count, target) => `${count} von ${target}`,
    gives: (stars) => `Tippe auf eine Laterne, dann gehen wir hin. Für jede bekommst du ${stars} Sterne!`,
    more: 'Mit Sternen machst du unser Zuhause schöner.',
    full: 'Alle Laternen leuchten! Ein neuer Stern steht am Himmel. Morgen ist etwas anderes dran.',
    done: 'Diese Laterne leuchtet schon. Toll gemacht!',
    nights: (days) => (days === 1 ? 'Der Stern oben ist für einen Tag, an dem alle Laternen geleuchtet haben.' : `Die ${days} Sterne oben sind für ${days} Tage, an denen alle Laternen geleuchtet haben.`),
};

/** What the dragons say about the goals of the day (src/quests/telling.js). */
export const GOAL_WORDS = {
    done: (aim, berries) => `${aim[0].toUpperCase()}${aim.slice(1)} – geschafft! Eine Laterne leuchtet${berries ? `, und ${berries} Beeren sind im Korb` : ''}.`,
    call: (aim) => `Heute dran: ${aim}!`,
    onWay: (count, target, unit) => `Schon ${count} von ${target} ${unit}!`,
    full: 'Alle drei Laternen leuchten! Das war ein toller Tag mit dir.',
    where: 'Am Brett vorn in der Höhle steht, was heute zu tun ist.',
};
