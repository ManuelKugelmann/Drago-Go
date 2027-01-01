import test from 'node:test';
import { COMMAS } from '../src/data/german-secondary.js';
import assert from 'node:assert/strict';
import { newTask, check } from '../src/tasks/tasks.js';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { PLURALS, SPELLINGS as FIRST_SPELLINGS, CASE_GAPS } from '../src/data/german.js';
import { TENSE_NAMES, TENSE_TIMES, TENSE_SENTENCES, byTense } from '../src/data/german-tenses.js';
import { SPELLINGS_MORE } from '../src/data/german-secondary.js';
import { MORE_WORDS, GRAMMAR_GAPS } from '../src/data/english.js';
import { THEMES_ITALIAN } from '../src/data/italianThemes.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { questionOf } from '../src/tasks/language.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const SPELLINGS = [...FIRST_SPELLINGS, ...SPELLINGS_MORE];
const FIRST_WORDS = [...NOUNS, ...VERBS, ...ADJECTIVES];
const ALL_WORDS = [...FIRST_WORDS, ...MORE_WORDS.flat()], ITALIAN_WORDS = THEMES_ITALIAN.flatMap(({ words }) => words);
const KIND_OF = new Map([
    ...NOUNS.map((word) => [word.de, 'Nomen']),
    ...VERBS.map((word) => [word.de, 'Verb']),
    ...ADJECTIVES.map((word) => [word.de, 'Adjektiv']),
]);
const quoted = (question) => /„(.+)“/.exec(question)?.[1];
const afterGap = (question) => question.split('?  ')[1];

function tasks(subject, grade, count = 500) {
    const random = seeded(grade * 31 + subject.length);
    return Array.from({ length: count }, () => newTask({ subject, grade, random }));
}

function assertChoiceTask(task) {
    // `also`: an answer among the choices that counts as right, too (a personification is a metaphor)
    assert.deepEqual(Object.keys(task).filter((key) => !['also', 'more', 'rule', 'hint'].includes(key)).sort(), ['answer', 'chapter', 'choices', 'input', 'question', 'why'], task.question);
    for (const other of task.also ?? []) assert.ok(task.choices.includes(other) && other !== task.answer, task.question);
    assert.equal(task.input, 'choice');
    assert.equal(task.choices.length, 3, task.question);
    assert.equal(new Set(task.choices).size, 3, `${task.question}: ${task.choices}`);
    assert.ok(task.choices.includes(task.answer), task.question);
    for (const choice of task.choices) assert.equal(check(task, choice), choice === task.answer || (task.also ?? []).includes(choice));
}

// What kind of language task a question is, and the answer the data says is right.
function rightAnswer(question, subject, given) {
    if (question.startsWith('der, die oder das?')) return ['article', NOUNS.find((noun) => question.endsWith(`___ ${noun.de}`)).article];
    if (question.startsWith('Was ist die Mehrzahl')) return ['plural', PLURALS.find((entry) => entry.word === quoted(question)).forms[0]];
    if (question.startsWith('Welche Wortart')) return ['wordKind', KIND_OF.get(quoted(question))];
    for (const [start, kind, names] of [['Welche Zeit', 'tense', TENSE_NAMES], ['Wann passiert das?', 'tenseTime', TENSE_TIMES]]) {
        if (!question.startsWith(start)) continue;
        for (const sentence of TENSE_SENTENCES) for (const key in sentence) if (sentence[key] === quoted(question)) return [kind, names[key]];
    }
    if (question.startsWith('Welches Wort ist richtig geschrieben?')) return ['spelling', null];
    if (question.startsWith('Welches Wort gehört zu')) return [subject === 'italian' ? 'italianTopic' : 'topic', null];
    if (question.startsWith('Welches Wort passt?')) {
        const german = CASE_GAPS.find((entry) => entry.text === afterGap(question));
        if (german) return ['caseGap', german.forms[0]];
        const english = GRAMMAR_GAPS.find((entry) => entry.text === afterGap(question));
        if (english) return ['grammar', english.forms[0]]; // else a third form, see below
    }
    // every other kind with rows: the row whose filled-in question this is; a word may be the same in English and Italian (banana)
    for (const [id, kind] of Object.entries(LANGUAGE_KINDS)) {
        if (id.startsWith('italian') !== (subject === 'italian')) continue;
        const asking = (kind.items ?? []).filter((each) => questionOf(kind, each) === question), item = asking.find(({ forms }) => forms?.[0] === given) ?? asking[0]; // "Welches Wort hat 3 Silben?" is asked about many
        if (item && kind.question.includes('{')) return [id, item.forms?.[0] ?? item.group];
    }
    const field = question.endsWith('auf Englisch?') ? 'en' : question.endsWith('auf Italienisch?') ? 'it' : null;
    assert.ok(field, `unexpected question: ${question}`);
    return [field === 'en' ? 'english words' : 'italian words', [...ALL_WORDS, ...ITALIAN_WORDS].find((word) => word.de === quoted(question) && word[field])[field]];
}

function kindsIn(subject, grade) {
    const kinds = new Set();
    for (const task of tasks(subject, grade)) {
        assertChoiceTask(task);
        const [kind, answer] = rightAnswer(task.question, subject, task.answer);
        if (kind === 'spelling') assert.ok(SPELLINGS.some((entry) => entry.forms[0] === task.answer && entry.from <= grade && (entry.from > 4 || grade <= entry.from + 2)), task.answer);
        else if (answer === null) assert.equal(LANGUAGE_KINDS[kind].items.find(({ text }) => text === task.answer).group, quoted(task.question), task.answer);
        else assert.equal(task.answer, answer, task.question);
        kinds.add(kind);
    }
    return [...kinds].sort();
}

test('the lists are complete, have no doubles, and every entry has one right and two wrong forms', () => {
    for (const word of FIRST_WORDS) for (const field of ['de', 'en', 'it']) assert.ok(word[field], JSON.stringify(word));
    for (const noun of NOUNS) assert.ok(['der', 'die', 'das'].includes(noun.article), noun.de);
    for (const list of [NOUNS, VERBS, ADJECTIVES]) {
        for (const field of ['de', 'en', 'it']) assert.equal(new Set(list.map((word) => word[field])).size, list.length, field);
    }
    for (const [list, own] of [...MORE_WORDS.map((list) => [list, 'en']), ...THEMES_ITALIAN.map(({ words }) => [words, 'it'])]) {
        assert.ok(list.length >= 3);
        for (const field of ['de', own]) assert.equal(new Set(list.map((word) => word[field])).size, list.length, field);
    }
    assert.equal(new Set(ALL_WORDS.map((word) => word.de)).size, ALL_WORDS.length, 'a German word is in two lists');
    for (const entry of [...PLURALS, ...SPELLINGS, ...CASE_GAPS, ...GRAMMAR_GAPS]) {
        assert.equal(entry.forms.length, 3, JSON.stringify(entry));
        assert.equal(new Set(entry.forms).size, 3, JSON.stringify(entry));
    }
    for (const entry of [...CASE_GAPS, ...GRAMMAR_GAPS]) assert.equal(entry.text.split('___').length, 2, entry.text);
    for (const list of [CASE_GAPS, GRAMMAR_GAPS]) assert.equal(new Set(list.map((entry) => entry.text)).size, list.length);
    const sentences = TENSE_SENTENCES.flatMap((sentence) => Object.keys(TENSE_NAMES).map((key) => sentence[key]));
    assert.equal(new Set(sentences).size, TENSE_SENTENCES.length * 6);
    assert.deepEqual(['Der Vogel ist weggeflogen.', 'Der Vogel war weggeflogen.', 'Der Vogel wird weggeflogen sein.'], ['perfect', 'pluperfect', 'futurePerfect'].map((tense) => TENSE_SENTENCES.find(({ present }) => present === 'Der Vogel fliegt weg.')[tense]));
    const names = (grade) => new Set(byTense(TENSE_NAMES).filter(({ from, to = 13 }) => from <= grade && grade <= to).map(({ group }) => group));
    assert.deepEqual([5, 6, 7, 13].map((grade) => names(grade).size), [5, 5, 6, 6]);
});

test('German grows with the grade: articles first, then plural, word kinds, spelling, tenses, cases', () => {
    assert.deepEqual(kindsIn('german', 1), ['alphabet', 'article', 'rhyme', 'syllables', 'vowel']);
    assert.deepEqual(kindsIn('german', 2), ['alphabet', 'article', 'compound', 'dictionary', 'endMark', 'opposite', 'personForm', 'plural', 'rhyme', 'spelling', 'syllables', 'vowel', 'wordKind']);
    // grades 3 and 4 say when it happens; the names of the tenses start in grade 5
    assert.deepEqual(kindsIn('german', 3), ['article', 'capital', 'comparison', 'compound', 'dictionary', 'endMark', 'joinWord', 'opposite', 'personForm', 'plural', 'quoteMarks', 'sentenceKind', 'spelling', 'tenseTime', 'verbForm', 'wordBreak', 'wordFamily', 'wordField', 'wordKind']);
    assert.deepEqual(kindsIn('german', 4), ['capital', 'caseGap', 'comparison', 'compound', 'dictionary', 'idiom', 'joinWord', 'opposite', 'quoteMarks', 'sentenceKind', 'sentencePart', 'spelling', 'tenseTime', 'verbForm', 'wordBreak', 'wordFamily', 'wordField', 'wordKind']);
    for (const task of tasks('german', 4)) if (task.question.startsWith('Wann')) assert.deepEqual(task.choices, ['jetzt', 'früher', 'später']);
    assert.deepEqual(kindsIn('german', 5), ['caseGap', 'comma', 'dictionary', 'idiom', 'joinWord', 'quoteMarks', 'sentenceKind', 'sentencePartMore', 'spelling', 'tense', 'textKind', 'verbForm', 'wordBreak', 'wordField', 'wordKind', 'wordKindMore']);
    assert.deepEqual(kindsIn('german', 6), ['argument', 'attribute', 'caseGap', 'clauseKind', 'comma', 'dasDass', 'dictionary', 'figure', 'foreignWord', 'idiom', 'joinWord', 'passive', 'proverb', 'quoteMarks', 'relativeWord', 'sentencePartMore', 'spelling', 'tense', 'textKind', 'wordBreak', 'wordKindMore']);
    assert.deepEqual(kindsIn('german', 7), ['apartOrNot', 'argument', 'attribute', 'clauseKind', 'comma', 'dasDass', 'figure', 'foreignWord', 'idiom', 'joinWord', 'passive', 'proverb', 'quoteMarks', 'relativeWord', 'sentencePartMore', 'spelling', 'subjunctive', 'tense', 'textKind', 'wordKindMore']);
    assert.deepEqual(kindsIn('german', 8), ['apartOrNot', 'argument', 'attribute', 'clauseKind', 'comma', 'dasDass', 'figure', 'foreignWord', 'idiom', 'passive', 'proverb', 'relativeWord', 'spelling', 'subjunctive', 'tense']);
    assert.deepEqual(kindsIn('german', 9), ['apartOrNot', 'clauseKind', 'comma', 'dasDass', 'figure', 'foreignWord', 'passive', 'spelling', 'styleDevice', 'subjunctive', 'tense', 'term']);
    for (const grade of [10, 13]) assert.deepEqual(kindsIn('german', grade), ['clauseKind', 'comma', 'figure', 'foreignWord', 'nominalisation', 'passive', 'register', 'spelling', 'styleDevice', 'subjunctive', 'tense', 'term']);
});

test('English starts in grade 3 with words and gets grammar from grade 5', () => {
    for (const grade of [3, 4]) assert.deepEqual(kindsIn('english', grade), ['colourDay', 'english words', 'numberWord', 'phrase', 'topic']);
    assert.deepEqual(kindsIn('english', 5), ['english words', 'grammar', 'irregularPast']);
    for (const grade of [6, 10, 13]) assert.deepEqual(kindsIn('english', grade), ['english words', 'grammar', 'irregularPast', 'participle']);
    // from grade 7 the first words of the primary school are gone
    for (const task of tasks('english', 8, 1500)) assert.ok(!FIRST_WORDS.some((word) => task.question === `Was heißt „${word.de}“ auf Englisch?`), task.question);
    for (const task of tasks('german', 8, 1500)) assert.ok(!FIRST_SPELLINGS.some((row) => row.from <= 4 && row.forms[0] === task.answer && task.question.startsWith('Welches Wort ist richtig')), task.answer);
    const gaps = (grade, draws = 5000) => new Set(tasks('english', grade, draws).map((task) => afterGap(task.question)).filter((text) => text && !text.endsWith(')'))); // the third forms name their verb behind the sentence
    for (const text of gaps(5)) assert.equal(GRAMMAR_GAPS.find((entry) => entry.text === text).from, 5, text);
    assert.equal(gaps(6, 11000).size, GRAMMAR_GAPS.filter((entry) => entry.from <= 6).length);
    assert.equal(gaps(8, 19000).size, GRAMMAR_GAPS.filter((entry) => entry.from <= 8).length);
    // a grammar row of grades 5 to 7 ends three grades after its start
    for (const text of gaps(9)) assert.ok(GRAMMAR_GAPS.find((entry) => entry.text === text).from >= 6, text);
    for (const text of gaps(11)) assert.ok(GRAMMAR_GAPS.find((entry) => entry.text === text).from >= 8, text);
    for (const text of gaps(13)) assert.ok(GRAMMAR_GAPS.find((entry) => entry.text === text).from >= 10, text);
    assert.ok([...gaps(9)].some((text) => GRAMMAR_GAPS.find((entry) => entry.text === text).from === 9));
});

test('Italian grows by steps of its own: words, then phrases, the article, plural and verb forms', () => {
    assert.deepEqual(kindsIn('italian', 3), ['italian words', 'italianColourDay', 'italianNumber', 'italianPhrase', 'italianTopic']);
    assert.deepEqual(kindsIn('italian', 4), ['italian words', 'italianColourDay', 'italianNumber', 'italianPhrase', 'italianTopic']);
    assert.deepEqual(kindsIn('italian', 5), ['italian words', 'italianArticle', 'italianColourDay', 'italianNumber', 'italianPhrase', 'italianTopic']);
    assert.deepEqual(kindsIn('italian', 6), ['italian words', 'italianArticle', 'italianColourDay', 'italianNumber', 'italianPhrase', 'italianPlural', 'italianTopic', 'italianVerb']);
    assert.deepEqual(kindsIn('italian', 8), ['italian words', 'italianArticle', 'italianColourDay', 'italianGrammar', 'italianNumber', 'italianPhrase', 'italianPlural', 'italianTopic', 'italianVerb']);
    for (const grade of [9, 13]) assert.deepEqual(kindsIn('italian', grade), ['italian words', 'italianArticle', 'italianGrammar', 'italianNumber', 'italianPhrase', 'italianPlural', 'italianTopic', 'italianVerb']);
});

test('before a language starts at school its dragons ask maths', () => {
    for (const subject of ['english', 'italian']) {
        for (const grade of [1, 2, undefined, 'abc']) {
            for (const task of tasks(subject, grade ?? 1, 50).concat(newTask({ subject, grade, random: seeded(1) }))) {
                assert.ok(task.chapter.startsWith('math:'), task.question);
            }
        }
    }
});

test('every subject gives a task in every grade', () => {
    for (const subject of ['german', 'english', 'italian']) {
        for (const grade of GRADES) for (const task of tasks(subject, grade, 30)) assert.ok(task.question && task.answer);
    }
});

test('language tasks are the same for the same draws and use no other chance', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    for (const subject of ['german', 'english', 'italian']) {
        for (const grade of [4, 7]) {
            assert.deepEqual(newTask({ subject, grade, random: seeded(5) }), newTask({ subject, grade, random: seeded(5) }));
            for (let step = 0; step <= 20; step++) assertChoiceTask(newTask({ subject, grade, random: () => step / 20 }));
        }
    }
});

test('the right answer is not always in the same place', () => {
    for (const [subject, grade] of [['english', 4], ['english', 7], ['german', 5], ['italian', 3]]) {
        const places = new Set(tasks(subject, grade, 200).map((task) => task.choices.indexOf(task.answer)));
        assert.deepEqual([...places].sort(), [0, 1, 2], subject);
    }
});

test('changing the choices of one task does not change the next task', () => {
    for (const grade of [1, 3]) {
        const first = newTask({ subject: 'german', grade, random: seeded(1) });
        first.choices.length = 0;
        assertChoiceTask(newTask({ subject: 'german', grade, random: seeded(1) }));
    }
});

test('check on a choice task wants exactly the right answer and never throws', () => {
    const task = { question: 'Was heißt „Hund“ auf Englisch?', answer: 'dog', input: 'choice', choices: ['cat', 'dog', 'cow'] };
    assert.equal(check(task, 'dog'), true);
    assert.equal(check(task, ' dog '), true);
    for (const wrong of ['cat', 'Dog', '', null, undefined, 1, {}]) assert.equal(check(task, wrong), false);
});

test('no noun asked for its article has a second one: a plural that reads the same ("die Fenster"), or another meaning ("das Junge")', async () => {
    const { NOUNS, ARTICLE_NOUNS } = await import('../src/data/words.js');
    const asked = new Set(ARTICLE_NOUNS.map((noun) => noun.de));
    for (const word of ['Fenster', 'Zimmer', 'Messer', 'Teller', 'Löffel', 'Schlüssel', 'Lehrer', 'Himmel', 'Feuer', 'Käse', 'Kuchen', 'Knie', 'Rücken', 'Mädchen', 'Onkel', 'Kaninchen', 'Stiefel', 'Junge', 'Radiergummi', 'Stift']) {
        assert.ok(NOUNS.some((noun) => noun.de === word), `${word} is a noun of the game`);
        assert.ok(!asked.has(word), `${word} is not asked for its article`);
    }
    assert.equal(ARTICLE_NOUNS.length, NOUNS.length - 20);
    for (const article of ['der', 'die', 'das']) assert.ok(ARTICLE_NOUNS.filter((noun) => noun.article === article).length >= 20, article);
});

test('topics and word kinds: a group that is right for a word, too, is never dealt as a wrong one, and two wrong ones are left', () => {
    for (const [subject, id, grade] of [['english', 'topic', 4], ['italian', 'italianTopic', 4], ['german', 'wordKindMore', 6]]) {
        const { groups, items } = LANGUAGE_KINDS[id], also = new Map(items.map((item) => [item.text, item.also ?? []]));
        for (const item of items) {
            for (const group of item.also ?? []) assert.ok(groups.includes(group) && group !== item.group, `${item.text} ${group}`);
            assert.ok(groups.length - 1 - (item.also?.length ?? 0) >= 2, item.text);
        }
        const random = seeded(5);
        let seen = 0;
        for (let i = 0; i < 6000; i++) {
            const task = newTask({ subject, grade, random }), word = task.question.match(/^(?:Wozu|Zu welcher Wortart) gehört „(.+)“\?$/)?.[1];
            if (!word) continue;
            seen += 1;
            assert.ok(!task.choices.some((choice) => also.get(word).includes(choice)), `${word}: ${task.choices}`);
        }
        assert.ok(seen > 200);
    }
});

test('comma tasks: every answer shows two words that stand side by side in the sentence, once, with the comma between them', () => {
    for (const { text, forms } of COMMAS) {
        assert.equal(new Set(forms).size, forms.length, text);
        for (const form of forms) assert.equal(` ${text.replace(/[.?!]$/, '')} `.split(` ${form.replace(',', '')} `).length, 2, `${text} ${form}`);
    }
});
