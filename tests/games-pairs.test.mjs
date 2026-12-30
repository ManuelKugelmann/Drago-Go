import test from 'node:test';
import assert from 'node:assert/strict';
import { isPair, isWon, newBoard, rating } from '../src/games/pairs/rules.js';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { check } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const SUBJECTS = ['math', 'german', 'english', 'italian'];
const WORDS = [...NOUNS, ...VERBS, ...ADJECTIVES];
const boards = (subject, grade, count = 40) => { const random = seeded(grade * 13 + subject.length); return Array.from({ length: count }, () => newBoard({ subject, grade, random })); };

test('every board is whole: the right size, every card has a partner, any order of right pairs clears it', () => {
    for (const subject of SUBJECTS) {
        for (let grade = 1; grade <= 13; grade++) {
            for (const board of boards(subject, grade, 15)) {
                assert.ok(board.prompt);
                // German boards with articles and kinds are always the large one, those with foreign words the small one
                const small = /Fremdwort/.test(board.prompt) || (grade <= 2 && !/Artikel|Wortart/.test(board.prompt));
                assert.equal(/Fremdwort/.test(board.prompt), subject === 'german' && grade >= 6, `${subject} ${grade}: ${board.prompt}`);
                assert.equal(board.pairs, small ? 6 : 8);
                assert.equal(board.columns, small ? 3 : 4);
                assert.equal(board.limit, /Artikel|Wortart/.test(board.prompt) ? 16 : small ? 15 : 20);
                assert.equal(board.cards.length, board.pairs * 2);
                for (const card of board.cards) assert.ok(card.text.length > 0); // whether a word fits its card is measured in the page (fits)
                // take the first card and any card that belongs to it, again and again: nothing may be left over
                const left = [...board.cards];
                const random = seeded(grade);
                while (left.length) {
                    const first = left.shift();
                    const partners = left.filter((card) => isPair(first, card));
                    assert.ok(partners.length > 0, `${subject} ${grade}: "${first.text}" has no partner left`);
                    left.splice(left.indexOf(partners[Math.floor(random() * partners.length)]), 1);
                }
            }
        }
    }
});

test('two cards of the same side never belong together, nor a card with itself', () => {
    const board = newBoard({ subject: 'german', grade: 1, random: seeded(3) });
    const articles = board.cards.filter((card) => card.side === 'answer');
    assert.equal(isPair(articles[0], articles[0]), false);
    assert.equal(articles.some((a) => articles.some((b) => isPair(a, b))), false);
});

test('maths pairs are a term and its result, with no result twice', () => {
    for (const grade of [1, 2, 3, 4, 5, 6, 7, 9]) {
        for (const board of boards('math', grade)) {
            const asks = board.cards.filter((card) => card.side === 'ask');
            const answers = board.cards.filter((card) => card.side === 'answer');
            assert.equal(new Set(answers.map((card) => card.text)).size, board.pairs);
            for (const ask of asks) {
                const partner = answers.filter((card) => isPair(ask, card));
                assert.equal(partner.length, 1);
                assert.ok(check({ question: ask.text, answer: ask.value, input: 'number' }, partner[0].text));
            }
        }
    }
});

test('German pairs a word with its article, from grade 2 also with its kind; each group comes equally often', () => {
    const KIND_OF = new Map([...NOUNS.map((w) => [w.de, 'Nomen']), ...VERBS.map((w) => [w.de, 'Verb']), ...ADJECTIVES.map((w) => [w.de, 'Adjektiv'])]);
    const seen = new Set();
    for (const grade of [1, 2, 4]) {
        for (const board of boards('german', grade)) {
            const answers = board.cards.filter((card) => card.side === 'answer').map((card) => card.text);
            const byArticle = answers.every((text) => ['der', 'die', 'das'].includes(text));
            seen.add(`${grade}:${byArticle ? 'article' : 'kind'}`);
            for (const card of board.cards.filter((each) => each.side === 'ask')) {
                assert.equal(card.value, byArticle ? NOUNS.find((noun) => noun.de === card.text).article : KIND_OF.get(card.text), card.text);
            }
            const counts = Object.values(Object.groupBy(answers, (text) => text)).map((list) => list.length);
            assert.ok(Math.max(...counts) - Math.min(...counts) <= 1 && counts.length === 3, answers.join());
            assert.equal(new Set(board.cards.filter((each) => each.side === 'ask').map((card) => card.text)).size, board.pairs);
        }
    }
    assert.deepEqual([...seen].sort(), ['1:article', '2:article', '2:kind', '4:article', '4:kind']);
});

test('English and Italian pair a German word with its translation from grade 3, and play maths before', () => {
    for (const [subject, field] of [['english', 'en'], ['italian', 'it']]) {
        for (const board of boards(subject, 3)) {
            for (const card of board.cards) {
                const word = WORDS.find((each) => each.de === card.value);
                assert.equal(card.text, card.side === 'ask' ? word.de : word[field]);
            }
            assert.equal(new Set(board.cards.map((card) => card.text.toLowerCase())).size, board.cards.length, 'two cards read the same');
        }
        for (const board of boards(subject, 1, 5)) assert.match(board.prompt, /Aufgabe/);
    }
});

test('the board is always cleared in the end; it counts as won within two and a half turns a pair', () => {
    const board = { pairs: 6, limit: 15 };
    assert.ok(isWon(15, board) && !isWon(16, board));
    assert.deepEqual([6, 10, 11, 15, 16].map((turns) => rating(turns, board)), [3, 3, 2, 2, 1]);
});

// A turn is two cards. `knows`: can the player tell which cards belong together once seen? `remembers`: does it keep what it saw?
function play(board, random, { knows, remembers }) {
    const open = new Set(), seen = new Set();
    let turns = 0;
    const closed = () => board.cards.filter((card) => !open.has(card));
    while (open.size < board.cards.length) {
        turns += 1;
        const known = remembers ? closed().filter((card) => seen.has(card)) : [];
        let pair = null;
        if (knows) for (const a of known) for (const b of known) if (!pair && isPair(a, b)) pair = [a, b];
        if (!pair) {
            const fresh = closed().filter((card) => !seen.has(card));
            const first = (remembers && fresh.length ? fresh : closed())[Math.floor(random() * (remembers && fresh.length ? fresh : closed()).length)];
            seen.add(first);
            const partner = knows ? known.find((card) => isPair(first, card)) : null;
            const rest = closed().filter((card) => card !== first);
            pair = [first, partner ?? rest[Math.floor(random() * rest.length)]];
            seen.add(pair[1]);
        }
        if (isPair(pair[0], pair[1])) { open.add(pair[0]); open.add(pair[1]); }
    }
    return turns;
}

test('who knows the pairs wins nearly always; who taps without knowing or remembering does not', () => {
    for (const [subject, grade] of [['math', 2], ['math', 4], ['german', 1], ['german', 4], ['german', 6], ['german', 9], ['english', 3], ['english', 8]]) {
        const random = seeded(grade * 7 + subject.length);
        const share = (player) => {
            let won = 0;
            for (let i = 0; i < 300; i++) { const board = newBoard({ subject, grade, random }); if (isWon(play(board, random, player), board)) won += 1; }
            return won / 300;
        };
        const child = share({ knows: true, remembers: true }), tapper = share({ knows: false, remembers: false });
        assert.ok(child > 0.95, `${subject} ${grade}: a child who knows wins only ${child}`);
        assert.ok(tapper < 0.1, `${subject} ${grade}: tapping at random wins ${tapper}`);
    }
});

test('words that cannot be read on a card are left off, and the columns are known before the board', async () => {
    const { columnsFor } = await import('../src/games/pairs/rules.js');
    const fits = (word) => word.length <= 6;
    for (const subject of ['german', 'english', 'italian', 'math']) {
        for (const grade of [1, 2, 3, 4, 7]) {
            const random = seeded(grade * 7 + subject.length);
            for (let round = 0; round < 40; round++) {
                if (subject === 'german' && grade >= 6) continue; // foreign words are longer: own test
                const board = newBoard({ subject, grade, random, fits });
                assert.equal(board.columns, columnsFor(subject, grade), `${subject} ${grade}`);
                assert.equal(board.cards.length, board.pairs * 2);
                const words = board.cards.filter((card) => !/\d/.test(card.text) && !['der', 'die', 'das', 'Nomen', 'Verb', 'Adjektiv'].includes(card.text));
                for (const card of words) assert.ok(card.text.length <= 6, `${subject} ${grade}: ${card.text}`);
            }
        }
    }
});

test('a board asks about few words whether they fit: that is measured on the page and takes long', () => {
    for (const subject of ['german', 'english', 'italian']) {
        for (const grade of [1, 3, 5, 6, 8, 10]) {
            for (const [fits, most] of [[() => true, 40], [(word) => word.length % 2 === 0, 150]]) { // about every other word does not fit, however long the lists get
                const random = seeded(grade * 5 + subject.length);
                for (let round = 0; round < 30; round++) {
                    let asked = 0;
                    const board = newBoard({ subject, grade, random, shown: () => true, fits: (word) => { asked++; return fits(word); } });
                    assert.ok(asked <= most, `${subject} ${grade}: ${asked} words measured for ${board.pairs} pairs`);
                }
            }
        }
    }
});

test('where hardly a word fits a card the German board is still laid, with the shortest words of every group', () => {
    for (const fits of [() => false, (word) => word.length <= 3]) {
        for (const grade of [1, 2, 3, 4, 5]) {
            const random = seeded(grade * 5);
            for (let round = 0; round < 40; round++) {
                const board = newBoard({ subject: 'german', grade, random, fits });
                assert.equal(board.cards.length, 16);
                const asked = board.cards.filter((card) => card.side === 'ask');
                assert.equal(new Set(asked.map((card) => card.text)).size, 8, 'a word comes twice');
                for (const card of asked) assert.ok(card.text.length <= 6, `grade ${grade}: ${card.text} is not one of the shortest`);
            }
        }
    }
});

test('English pairs follow the bands of the tasks: later words from grade 5, no first words after it, enough short words', async () => {
    const { MORE_WORDS } = await import('../src/data/english.js');
    const later = MORE_WORDS.flat();
    const fits = (word) => word.length <= 7; // a card of the 4-column board holds less than this at 13 px
    for (const grade of [5, 6, 7, 8, 13]) {
        const random = seeded(grade);
        let usesLater = false, usesFirst = false;
        for (let round = 0; round < 60; round++) {
            const board = newBoard({ subject: 'english', grade, random, fits });
            assert.equal(board.cards.length, 16);
            assert.equal(new Set(board.cards.map((card) => card.text.toLowerCase())).size, 16, 'two cards read the same');
            for (const card of board.cards.filter((each) => each.side === 'ask')) {
                const word = later.find((each) => each.de === card.value);
                if (word) { usesLater = true; assert.ok((word.from ?? 1) <= grade, `grade ${grade}: ${word.de}`); }
                else { usesFirst = true; assert.ok(WORDS.some((each) => each.de === card.value)); }
            }
        }
        assert.ok(usesLater, `grade ${grade} uses the later words`);
        assert.equal(usesFirst, grade <= 5, `grade ${grade} first words`);
    }
});

test('German from grade 6 pairs a foreign word with its meaning, by the bands of the rows, on the board with wide cards', async () => {
    const { FOREIGN_WORDS } = await import('../src/data/german-secondary.js');
    const { columnsFor } = await import('../src/games/pairs/rules.js');
    const fits = (text) => text.split(' ').every((word) => word.length <= 12);
    for (const grade of [6, 7, 8, 10, 13]) {
        const random = seeded(grade * 3);
        const seen = new Set();
        for (let round = 0; round < 80; round++) {
            const board = newBoard({ subject: 'german', grade, random, fits });
            assert.equal(board.pairs, 6);
            assert.equal(board.columns, 3);
            assert.equal(board.columns, columnsFor('german', grade));
            assert.equal(board.limit, 15);
            assert.equal(new Set(board.cards.map((card) => card.text)).size, 12, 'two cards read the same');
            for (const card of board.cards) {
                const row = FOREIGN_WORDS.find((each) => each.word === card.value);
                assert.ok(row && (row.from ?? 1) <= grade, `grade ${grade}: ${card.value}`);
                assert.equal(card.text, card.side === 'ask' ? row.word : row.forms[0]);
                assert.ok(fits(card.text), card.text);
                seen.add(card.value);
            }
        }
        assert.ok(seen.size >= 20, `grade ${grade}: only ${seen.size} foreign words`);
    }
    assert.match(newBoard({ subject: 'german', grade: 5, random: seeded(1) }).prompt, /Artikel|Wortart/);
});

test('from grade 9 an English board leans on the words of the upper grades: one earlier pair at most', async () => {
    const { MORE_WORDS } = await import('../src/data/english.js');
    const later = MORE_WORDS.flat();
    const fits = (word) => word.length <= 9;
    for (const [grade, most] of [[8, 8], [9, 1], [11, 1], [13, 1]]) {
        const random = seeded(grade * 11);
        let early = 0, boards = 0;
        for (let round = 0; round < 80; round++) {
            const board = newBoard({ subject: 'english', grade, random, fits });
            assert.equal(board.cards.length, 16);
            const old = board.cards.filter((card) => card.side === 'ask' && (later.find((each) => each.de === card.value).from ?? 5) < 9).length;
            assert.ok(old <= most, `grade ${grade}: ${old} earlier pairs`);
            early += old; boards += 1;
        }
        if (grade >= 9) assert.ok(early > 0, 'an earlier word still comes now and then');
        else assert.equal(early, boards * 8);
    }
});

test('maths topics the class has not had yet stay off the cards', async () => {
    const { topicsOf } = await import('../src/tasks/topics.js');
    const terms = (board) => board.cards.map((card) => card.text);
    const closedOf = (grade) => topicsOf('math', grade).map(({ id }) => id);
    for (const grade of [4, 5, 6]) {
        const shut = newBoard({ subject: 'math', grade, random: seeded(grade), closed: closedOf(grade) });
        const open = newBoard({ subject: 'math', grade, random: seeded(grade) });
        assert.notDeepEqual(terms(shut), terms(open), `grade ${grade}: closing topics changes the cards`);
        // every topic closed: the cards of the grade below
        assert.deepEqual(terms(shut), terms(newBoard({ subject: 'math', grade: grade - 1, random: seeded(grade) })), `grade ${grade}`);
    }
});

test('classes 1 and 2, German: a board of painted things and their words, where the pictures can be shown', async () => {
    const { PICTURES } = await import('../src/data/pictures.js');
    const { picturesFor } = await import('../src/games/pairs/rules.js');
    const thingOf = new Map(PICTURES.map((thing) => [thing.picture, thing]));
    for (const grade of [1, 2]) {
        const random = seeded(grade + 40), fresh = undefined;
        const made = Array.from({ length: 60 }, () => newBoard({ subject: 'german', grade, random, fresh, shown: () => true }));
        const painted = made.filter((board) => board.prompt === 'Bild und Wort');
        assert.ok(painted.length >= 10 && painted.length < made.length, `grade ${grade}: ${painted.length} of ${made.length} boards show pictures, the others words`);
        for (const board of painted) {
            const pictures = board.cards.filter((card) => card.picture), words = board.cards.filter((card) => !card.picture);
            assert.deepEqual([board.pairs, board.columns, pictures.length, words.length], [6, 3, 6, 6]);
            assert.equal(board.limit, 15);
            for (const card of pictures) {
                const thing = thingOf.get(card.picture);
                assert.deepEqual([card.text, card.side, card.value], ['', 'ask', thing.word]);
                assert.ok(thing.beside, `${thing.word} could be said of another picture`);
                assert.equal(words.filter((word) => isPair(card, word)).length, 1, `${thing.word} has one word`);
                assert.ok(picturesFor('german', grade).includes(card.picture), 'what a board shows is fetched for it');
            }
            assert.deepEqual(words.map((card) => card.text).sort(), pictures.map((card) => card.value).sort());
            const marks = pictures.flatMap((card) => [...thingOf.get(card.picture).group]);
            assert.equal(new Set(marks).size, marks.length, `two things that could be taken for each other: ${pictures.map((card) => card.value)}`);
        }
        const all = new Set(painted.flatMap((board) => board.cards.filter((card) => card.picture).map((card) => card.value)));
        assert.ok(all.size >= 25, `${all.size} different things in ${painted.length} boards`);
    }
});

test('a board of pictures only where six can be shown and read; never from class 3 on, nor for another subject', async () => {
    const { PICTURES } = await import('../src/data/pictures.js');
    const { picturesFor } = await import('../src/games/pairs/rules.js');
    const never = (options, name) => { const random = seeded(9); for (let i = 0; i < 40; i++) assert.ok(newBoard({ random, ...options }).cards.every((card) => !card.picture), name); };
    never({ subject: 'german', grade: 1 }, 'nothing is known to be there');
    const five = PICTURES.filter(({ beside, group }) => beside && !group).slice(0, 5).map(({ picture }) => picture);
    never({ subject: 'german', grade: 2, shown: (picture) => five.includes(picture) }, 'five pictures are no board');
    const alike = PICTURES.filter(({ group }) => group.includes('1')).map(({ picture }) => picture); // more than six, all taken for each other
    assert.ok(alike.length > 6);
    never({ subject: 'german', grade: 1, shown: (picture) => alike.includes(picture) }, 'things that are taken for each other are no board');
    never({ subject: 'german', grade: 1, shown: () => true, fits: (word) => word.length <= 3 }, 'words that cannot be read');
    for (const [subject, grade] of [['german', 3], ['german', 6], ['english', 1], ['english', 4], ['italian', 3], ['math', 1]]) {
        never({ subject, grade, shown: () => true }, `${subject} ${grade}`);
        assert.deepEqual(picturesFor(subject, grade), []);
    }
    const six = [...five, PICTURES.filter(({ beside, group }) => beside && !group)[5].picture], random = seeded(2);
    const some = Array.from({ length: 20 }, () => newBoard({ subject: 'german', grade: 1, random, shown: (picture) => six.includes(picture) })).filter((board) => board.prompt === 'Bild und Wort');
    assert.ok(some.length >= 5 && some.every((board) => board.cards.filter((card) => card.picture).every((card) => six.includes(card.picture))), 'six are enough, and only they are shown');
});

test('maths: now and then a drawing and its number; the number is what the drawing alone shows', async () => {
    const { drawnKinds, lineOf } = await import('../src/games/pairs/drawn.js');
    const { createFresh } = await import('../src/games/fresh.js');
    const { inWords } = await import('../src/games/clock/rules.js');
    const divisor = (a, b) => (b ? divisor(b, a % b) : a);
    // worked out a second time, from the drawing alone
    const READ = {
        dots: ({ there }) => String(there),
        blocks: ({ hundreds, tens, ones }) => { assert.equal(hundreds, 0, 'no plates of a hundred on a stone'); return String(tens * 10 + ones); },
        dial: ({ hour, minute, fine }) => { assert.equal(fine, false); return inWords(hour * 60 + minute); },
        building: ({ towers }) => String(towers.flat().reduce((all, one) => all + one, 0)),
        angle: ({ degrees }) => `${degrees}°`,
        share: ({ of, there }) => `${there / divisor(there, of)}/${of / divisor(there, of)}`,
    };
    const PROMPTS = ['Punkte und Zahl', 'Zehner, Einer und Zahl', 'Uhr und Uhrzeit', 'Würfel und Anzahl', 'Winkel und Gradzahl', 'Anteil und Bruch'], met = new Set();
    for (let grade = 1; grade <= 12; grade++) {
        const random = seeded(grade * 5 + 2), fresh = createFresh(), made = Array.from({ length: 300 }, () => newBoard({ subject: 'math', grade, random, fresh, drawn: true }));
        const drawn = made.filter((board) => board.cards.some((card) => card.seen));
        if (!drawnKinds(grade).length) assert.equal(drawn.length, 0, `grade ${grade}: nothing drawn is asked there`);
        if (grade <= 7) assert.ok(drawn.length > 60, `grade ${grade}: ${drawn.length} of 300 boards are drawn`); // which kind in which class is the curriculum's matter
        assert.ok(drawn.length < 120, `grade ${grade}: ${drawn.length} of 300 boards are drawn, sums stay the main thing`);
        for (const board of drawn) { assert.ok(PROMPTS.includes(board.prompt), board.prompt); met.add(board.prompt); }
        for (const board of drawn) {
            assert.deepEqual([board.pairs, board.columns, board.limit, board.cards.length], [6, 3, 15, 12], `grade ${grade}`);
            const asks = board.cards.filter((card) => card.side === 'ask'), answers = board.cards.filter((card) => card.side === 'answer');
            assert.equal(new Set(answers.map((card) => card.value)).size, 6, `grade ${grade}: no number twice, a drawing fits one stone only`);
            for (const ask of asks) {
                assert.ok(ask.seen && ask.text === '' && ask.why, `grade ${grade}: a drawing without words, with how it is read`);
                const partner = answers.filter((card) => isPair(ask, card));
                assert.equal(partner.length, 1);
                assert.equal(partner[0].text, READ[ask.seen.kind](ask.seen), `grade ${grade}: ${JSON.stringify(ask.seen)}`);
                if (ask.seen.kind === 'dots') assert.ok(ask.seen.of <= 20, 'no field of a hundred on a stone');
            }
            const lines = asks.flatMap((card) => (card.seen.kind === 'angle' ? [lineOf(card.seen)] : [])).sort((a, b) => a - b);
            assert.ok(lines.every((one, at) => !at || one - lines[at - 1] >= 20), `the red lines of a board's angles lie apart: ${lines}`);
        }
    }
    assert.deepEqual([...met].sort(), [...PROMPTS].sort(), 'every kind of drawing comes in some class');
    assert.deepEqual([lineOf({ degrees: 160, left: true }), lineOf({ degrees: 30, left: false })], [20, 30], 'counted from the left, 160° lies where 20° lies counted from the right');
    // a language dragon before its first words plays the maths boards, drawn ones too
    const random = seeded(6), early = Array.from({ length: 100 }, () => newBoard({ subject: 'english', grade: 1, random, drawn: true }));
    assert.ok(early.some((board) => board.cards.some((card) => card.seen)));
});

test('no drawn board for who cannot draw it, and none of a topic the class has not had', async () => {
    const { topicsOf } = await import('../src/tasks/topics.js');
    const { drawnKinds } = await import('../src/games/pairs/drawn.js');
    const many = (options) => { const random = seeded(4); return Array.from({ length: 150 }, () => newBoard({ subject: 'math', random, ...options })); };
    for (const grade of [1, 3, 5, 7]) assert.ok(many({ grade }).every((board) => board.cards.every((card) => !card.seen) && board.prompt === 'Aufgabe und Ergebnis'), `grade ${grade} without drawn`);
    assert.ok(many({ grade: 5, drawn: true }).some((board) => board.prompt === 'Winkel und Gradzahl'));
    // angles closed: none on the stones; what the class below drew comes back in their place
    assert.deepEqual([...new Set(many({ grade: 5, drawn: true, closed: ['math:angleRead'] }).map((board) => board.prompt))].sort(), ['Aufgabe und Ergebnis', 'Würfel und Anzahl']);
    assert.deepEqual(drawnKinds(6, ['math:shownFraction']), ['cubes', 'angleRead'], 'shares closed: the angles of class 5 come back for them');
    assert.deepEqual(drawnKinds(5, topicsOf('math', 5).map(({ id }) => id)), drawnKinds(4), 'every topic closed: what the class below draws');
    // a narrow stone: no number that cannot be read on it
    const narrow = many({ grade: 2, drawn: true, fits: (word) => word.length <= 7 }).filter((board) => board.cards.some((card) => card.seen));
    assert.ok(narrow.length > 20 && narrow.every((board) => board.cards.every((card) => card.text.length <= 7)), 'only times that fit: "halb 12", "6 Uhr"');
});

test('a stone of a sum says that it is a maths task, so its numbers are shown as the task sheet writes them', async () => {
    const { grouped } = await import('../src/tasks/question.js');
    const shown = new Set();
    for (const grade of [1, 4, 5, 6]) {
        for (const board of boards('math', grade)) for (const card of board.cards) { assert.match(card.chapter ?? 'math:', /^math:/); if (grouped(card, card.text) !== card.text) shown.add(grouped(card, card.text)); }
        for (const board of boards('german', grade, 5)) assert.ok(board.cards.every((card) => !card.chapter?.startsWith('math:') && grouped(card, card.text) === card.text), 'a word is no number: a year would keep its digits together');
    }
    assert.ok(shown.size > 5 && [...shown].every((text) => /\d\u00a0\d{3}/.test(text)), [...shown].join(' | '));
});
