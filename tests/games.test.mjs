import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';
import { GAMES, gamesFor, jointed, playGame } from '../src/games/games.js';
import { SUBJECTS } from '../src/data/dragons.js';

const ids = (games) => games.map((game) => game.id);

test('every game is complete: one line in GAMES, its folder with rules and screen', () => {
    assert.equal(new Set(ids(GAMES)).size, GAMES.length);
    for (const game of GAMES) {
        assert.ok(game.name && game.fromGrade >= 1 && typeof game.load === 'function', game.id);
        assert.ok(game.subjects.length > 0 && game.subjects.every((subject) => subject in SUBJECTS), game.id);
        // Styles are up to the game: a canvas game may have none.
        for (const file of ['rules.js', `${game.id}.js`]) {
            assert.ok(existsSync(new URL(`../src/games/${game.id}/${file}`, import.meta.url)), `${game.id}/${file}`);
        }
    }
    const folders = readdirSync(new URL('../src/games/', import.meta.url), { withFileTypes: true }).filter((entry) => entry.isDirectory());
    assert.deepEqual(folders.map((entry) => entry.name).sort(), ids(GAMES).sort(), 'a game folder is not in GAMES');
});

test('a long name may break on a narrow phone: its parts are the name, and none is longer than ten letters', () => {
    for (const game of GAMES) {
        const pieces = (game.parts ?? game.name).split(/[| ]|(?<=-)/);
        assert.equal((game.parts ?? game.name).replaceAll('|', ''), game.name, game.id);
        for (const piece of pieces) assert.ok(piece.length <= 10, `${game.name}: "${piece}" does not fit beside the dragon and "Zurück"`);
    }
});

test('what a dragon wishes to play may break at the joints of the name of the game', () => {
    assert.equal(jointed('Zahlennester', 'nests'), 'Zahlen\u00adnester');
    assert.equal(jointed('Zum Uhrenturm!', 'clock'), 'Zum Uhren\u00adturm!');
    assert.equal(jointed('Funken sammeln!', 'ember'), 'Funken sammeln!', 'words without the name stay as they are');
    assert.equal(jointed('Eine Aufgabe, ja?', undefined), 'Eine Aufgabe, ja?');
    for (const game of GAMES) assert.equal(jointed(game.name, game.id).replaceAll('\u00ad', ''), game.name, game.id);
    for (const game of GAMES) assert.doesNotMatch(jointed(game.name, game.id), /-\u00ad|\u00ad-/, `${game.id}: a hyphen breaks by itself, a soft one beside it shows as a second`);
});

test('a dragon gets the games of its subject from their grade on', () => {
    const maths = { subject: 'math' };
    assert.ok(ids(gamesFor(maths, 1)).includes('pyramid'));
    for (const grade of [1, 4, 13]) {
        for (const game of gamesFor(maths, grade)) assert.ok(game.subjects.includes('math') && game.fromGrade <= grade);
    }
    assert.deepEqual(gamesFor(maths, '3'), gamesFor(maths, 3));
    for (const grade of [undefined, null, '', 'abc', 0]) assert.deepEqual(gamesFor(maths, grade), gamesFor(maths, 1));
});

test('a dragon whose subject has no game yet plays the maths games', () => {
    for (const subject of Object.keys(SUBJECTS)) {
        for (const grade of [1, 5, 13]) {
            const games = gamesFor({ subject }, grade);
            assert.ok(games.length > 0, `${subject} grade ${grade}`);
            const own = games.every((game) => game.subjects.includes(subject));
            assert.ok(own || games.every((game) => game.subjects.includes('math')), subject);
        }
    }
    assert.ok(gamesFor({ subject: 'something-new' }, 2).length > 0);
});

test('a subject can join a game later than the game starts', () => {
    assert.ok(ids(gamesFor({ subject: 'german' }, 1)).includes('articles'));
    for (const subject of ['english', 'italian']) {
        assert.ok(!ids(gamesFor({ subject }, 2)).includes('articles'), `${subject} grade 2`);
        assert.ok(gamesFor({ subject }, 2).every((game) => game.subjects.includes('math')));
        assert.ok(ids(gamesFor({ subject }, 3)).includes('articles'), `${subject} grade 3`);
    }
    assert.ok(!ids(gamesFor({ subject: 'math' }, 5)).includes('articles'));
});

test('an unknown game is simply not won', async () => {
    assert.deepEqual(await playGame('no-such-game', { friend: { subject: 'math' }, grade: 1 }), { won: false });
});

test('a game that cannot be loaded is reported, not thrown', async () => {
    const { GAMES, playGame } = await import('../src/games/games.js');
    const game = GAMES[0], load = game.load;
    game.load = () => Promise.reject(new Error('chunk gone'));
    try {
        assert.deepEqual(await playGame(game.id, { friend: { subject: 'math' }, grade: 1 }), { won: false, missing: true });
    } finally {
        game.load = load;
    }
});
