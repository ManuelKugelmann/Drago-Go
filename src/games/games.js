// The mini-games a child can play with a dragon. This file must stay free of screens and styles
// (they are loaded when a game is played), so the list can be read and tested anywhere.
// art: the painted picture behind the game (public/art/), where one exists; without it the plain ground shows. A game that paints its own
//   place over the whole window (Zahlenmauer, Wörter sortieren, Buchstaben-Brücke, Satz-Baumeister) names the painting of that place: it
//   hangs behind the end of the round and is what a portal shows; a wide window gets the wide one (ACROSS in place.js).
// end: a painting at the height of the eye, for a game whose board is seen from above, or whose picture is a wall without a floor: before it the dragon stands large, at the
//   end of a round and when it asks about leaving. A dragon seen from the side on a ground seen from above would stand in two pictures at once, before a wall it would float.
//   Both follow the hour, or neither: when the other one is hung up (shell.js), it does not take away the light the first one had.
// sky: the picture has sky over its ground; a wide window, which shows only a band of it, shows the lower one (shell.css).
// inside: a room, a cave, the page of a book: it does not follow the hour outside (hour.js).
// parts: the name with | where it may break on a narrow phone.
// A new game is one line in GAMES plus its folder src/games/<id>/ – see docs/minigames.md.
import { answered, heard } from '../kit/heard.js';
import { asked } from '../storage/learned.js';
import { createFresh } from './fresh.js';

export const GAMES = [
    { id: 'pyramid', art: 'deep/field-behind', sky: true, name: 'Zahlenmauer', parts: 'Zahlen|mauer', subjects: ['math'], fromGrade: 1, load: () => import('./pyramid/pyramid.js') },
    { id: 'compare', art: 'encounter-town', name: 'Was ist mehr?', subjects: ['math'], fromGrade: 1, load: () => import('./compare/compare.js') },
    { id: 'lovers', art: 'encounter-town', name: 'Verliebte Zahlen', subjects: ['math'], fromGrade: 1, load: () => import('./lovers/lovers.js') },
    { id: 'articles', art: 'sort/meadow', sky: true, name: 'Wörter sortieren', parts: 'Wörter sor|tieren', subjects: ['german', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./articles/articles.js') },
    { id: 'trio', art: 'encounter-desert', name: 'Rechen-Trio', subjects: ['math'], fromGrade: 1, load: () => import('./trio/trio.js') },
    { id: 'clock', art: 'game-clock', end: 'encounter-town', sky: true, name: 'Uhrenturm', parts: 'Uhren|turm', subjects: ['math'], fromGrade: 1, load: () => import('./clock/clock.js') },
    { id: 'gems', art: 'ground-temple', end: 'cave-mountain', inside: true, name: 'Drachensteine', parts: 'Drachen|steine', subjects: ['math', 'german', 'english', 'italian'], fromGrade: 2, load: () => import('./gems/gems.js') },
    { id: 'pairs', art: 'game-pairs', end: 'cave-play', inside: true, name: 'Drachen-Paare', subjects: ['math', 'german', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./pairs/pairs.js') },
    { id: 'path', art: 'game-path', end: 'encounter-water', name: 'Zahlenweg', parts: 'Zahlen|weg', subjects: ['math'], fromGrade: 1, load: () => import('./path/path.js') },
    { id: 'maze', art: 'cave-mountain', inside: true, name: 'Rechenhöhle', parts: 'Rechen|höhle', subjects: ['math'], fromGrade: 1, load: () => import('./maze/maze.js') },
    { id: 'kitchen', art: 'cave-pantry', inside: true, name: 'Drachenküche', parts: 'Drachen|küche', subjects: ['math'], fromGrade: 1, load: () => import('./kitchen/kitchen.js') },
    { id: 'sudoku', art: 'ground-moss', end: 'encounter-forest', name: 'Sudoku', subjects: ['math'], fromGrade: 1, load: () => import('./sudoku/sudoku.js') },
    { id: 'bridge', art: 'bridge/far', sky: true, name: 'Buchstaben-Brücke', parts: 'Buch|staben-Brücke', subjects: ['german', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./bridge/bridge.js') },
    { id: 'sentence', art: 'encounter-mountain', sky: true, name: 'Satz-Baumeister', parts: 'Satz-Bau|meister', subjects: ['german', 'english', 'italian'], fromGrade: 2, fromGradeFor: { english: 5, italian: 6 }, load: () => import('./sentence/sentence.js') },
    { id: 'story', art: 'ground-page', end: 'deep/library-behind', inside: true, name: 'Drachengeschichten', parts: 'Drachen|geschich|ten', subjects: ['german', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./story/story.js') },
    { id: 'builder', art: 'game-bridge', name: 'Brückenbauer', parts: 'Brücken|bauer', subjects: ['math', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./builder/builder.js') },
    { id: 'ride', art: 'game-ride', sky: true, name: 'Reihen-Rutsch', subjects: ['math'], fromGrade: 2, load: () => import('./ride/ride.js') },
    { id: 'race', art: 'game-ride', name: 'Drachenflug', parts: 'Drachen|flug', subjects: ['math', 'german', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./race/race.js') },
    { id: 'ember', art: 'game-ember', name: 'Funkenfluss', parts: 'Funken|fluss', subjects: ['math', 'german', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./ember/ember.js') },
    { id: 'treasure', art: 'ground-beach', end: 'cave-desert', name: 'Schatzkarte', parts: 'Schatz|karte', subjects: ['math'], fromGrade: 1, load: () => import('./treasure/treasure.js') },
    { id: 'hike', art: 'ground-moss', end: 'encounter-meadow', name: 'Wanderkarte', parts: 'Wander|karte', subjects: ['math', 'german', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./hike/hike.js') },
    { id: 'double', art: 'encounter-ice', name: 'Schneeball-Doppel', parts: 'Schnee|ball-Doppel', subjects: ['math'], fromGrade: 1, load: () => import('./double/double.js') },
    { id: 'dig', art: 'start', name: 'Steinschatz', parts: 'Stein|schatz', subjects: ['math'], fromGrade: 1, load: () => import('./dig/dig.js') },
    { id: 'tidy', art: 'game-tidy', sky: true, inside: true, name: 'Aufräumhöhle', parts: 'Aufräum|höhle', subjects: ['math'], fromGrade: 1, load: () => import('./tidy/tidy.js') },
    { id: 'gears', art: 'game-tidy', sky: true, inside: true, name: 'Räderwerk', parts: 'Räder|werk', subjects: ['math'], fromGrade: 1, load: () => import('./gears/gears.js') },
    { id: 'slice', art: 'cave-pantry', inside: true, name: 'Obstsalat', parts: 'Obst|salat', subjects: ['math', 'german', 'english', 'italian'], fromGrade: 1, fromGradeFor: { english: 3, italian: 3 }, load: () => import('./slice/slice.js') },
];

/** text: words with the name of the game `id` in them, or the name itself -> the same, with soft hyphens where that name may break on a narrow phone. */
export function jointed(text, id) {
    const game = GAMES.find((each) => each.id === id);
    return game?.parts ? text.replace(game.name, game.parts.replaceAll('|', '\u00ad')) : text;
}

// The games that fit the dragon's subject and the grade. Like the tasks, a subject that has no
// game for this grade gets the maths games, so there is always something to play. A dragon whose subject
// the child does not learn plays the games of the subject it asks instead.
export function gamesFor(friend, grade) {
    const number = Math.round(Number(grade)) || 1;
    // `fromGradeFor` gives a subject a later start than the game's own `fromGrade`.
    const fits = (subject) => GAMES.filter((game) => game.subjects.includes(subject) && (game.fromGradeFor?.[subject] ?? game.fromGrade) <= number);
    const own = fits(asked(friend.subject));
    return own.length > 0 ? own : fits('math');
}

// Opens the game full-screen over everything else. Resolves with { won, ended (played to its end, not left), there, made? } when it closes, or with
// { won: false, missing: true } when the game could not be loaded.
// Winning is reported, not stored: the caller decides what a won round is worth.
// leg: the game is one short piece of a way (data/legs.js): one board, one bridge or one slope, without an end page. `there` says whether it was done.
// What the world gives a game, and what the game gives back (each game takes only its own):
//   crossing: who goes over the bridge of a Brückenbauer leg: 'cart' (the wagon is loaded first), anything else on foot.
//   cargo: [{ kind, count }], the child's own goods (ids of GOODS in data/market.js, counted in baskets) that lie ready for the wagon of Brückenbauer.
//   fruits: [kind, …], the child's own harvest that flies in Obstsalat (of GOODS: fig, nut, berry; others are left out), filled up with the game's own fruit.
// made: what a round that was played to its end has made, where a game says so; of the last such round of this opening. Obstsalat: { bowl: the pieces of fruit in the bowls that were made }.
export async function playGame(id, { friend, grade, leg = false, crossing = null, cargo = null, fruits = null }) {
    const game = GAMES.find((each) => each.id === id);
    if (!game) return { won: false };
    heard();
    let parts;
    try {
        parts = await Promise.all([import('./shell.js'), game.load(), import('../storage/storage.js')]);
    } catch {
        // after an update the old page asks for files that are gone, and offline they cannot be fetched anew
        answered();
        return { won: false, missing: true };
    }
    const [{ openShell }, screen, store] = parts;
    // the games this child has played right once: those explain themselves no more. Never in the way of playing.
    const seen = await store.load('gamesSeen', {}).catch(() => ({}));
    const learned = () => store.update('gamesSeen', {}, (have) => ({ ...have, [id]: true })).catch(() => {});
    // what came in the last rounds of each game: the next one brings something else (fresh.js)
    const shown = await store.load('gamesShown', {}).catch(() => ({}));
    const fresh = createFresh(shown?.[id] ?? []), keepShown = () => store.update('gamesShown', {}, (have) => ({ ...have, [id]: fresh.seen })).catch(() => {});
    return openShell(game, screen, { friend: { ...friend, subject: asked(friend.subject) }, grade, seen: seen?.[id] === true, learned, fresh, keepShown, leg, world: { crossing, cargo, fruits } });
}
