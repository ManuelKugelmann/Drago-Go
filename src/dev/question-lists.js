// Everything the game asks out of lists, question by question with its answers, for the page that shows them to whoever checks the content (questions.js). Pure.
// What is worked out anew each time is in question-samples.js.
//   a list: { id, subject, name, note, source?, whole: every question is in it, rows() }
//   a row:  { ref: how to name it, question, right, wrong: [], also: [answers that are right, too], why?, text?: what is read first, grades: [the classes in which it is asked] }
import { HIGHEST_GRADE, GEMS_TRICKY_WORDS } from '../data/curriculum.js';
import { DEFINITIONS } from '../data/definitions.js';
import { DIG_FINDS, DIG_TEXT } from '../data/dig.js';
import { DIG_FACTS, FACT_BANDS } from '../data/digFacts.js';
import { GROWING } from '../data/growing.js';
import { NATURE, bandsOf } from '../data/nature.js';
import { NUMBER_WORDS } from '../data/numberwords.js';
import { SENTENCES, SENTENCE_HINTS } from '../data/sentences.js';
import { ENGLISH_TOPICS, POWERS, POWERS_NEAR, ROOTS, ROOTS_NEAR } from '../data/slice.js';
import { STORIES } from '../data/stories.js';
import { LANGUAGE_KINDS } from '../data/tasks/index.js';
import { MORE } from '../data/tasks/more.js';
import { KIND_NAMES } from '../data/topics.js';
import { rightOrders, written } from '../games/sentence/rules.js';
import { explained, hinted, questionOf } from '../tasks/language.js';
import { levelOf } from '../tasks/topics.js';

export const GRADES = Array.from({ length: HIGHEST_GRADE }, (_, at) => at + 1);
const LANGUAGES = ['german', 'english', 'italian'];
const band = (from = 1, to = HIGHEST_GRADE) => GRADES.filter((grade) => from <= grade && grade <= to);
const filled = (question, item) => question.replace(/\{(\w+)\}/g, (_, field) => item[field]);
const nameOf = (item) => item.word ?? item.text ?? item.de ?? item.forms[0];

// ---- the tasks of the languages: src/data/tasks/, asked at meetings, in the home and in several games ----

/** The classes in which a kind is asked, as the task engine deals it (src/tasks/language.js). */
const gradesOf = (subject, id) => GRADES.filter((grade) => id in (levelOf(subject, grade)?.kinds ?? {}));

function itemRows(kind, id, grades) {
    const asked = (item) => grades.filter((grade) => (item.from ?? 1) <= grade && grade <= (item.to ?? HIGHEST_GRADE));
    if (kind.shape === 'translate') {
        return kind.lists.flat().map((word) => ({ ref: `${id}/${word.de}`, question: filled(kind.question, word), right: word[kind.field], wrong: [], also: word.also?.[kind.field] ?? [], grades: asked(word) }));
    }
    const turned = kind.turned ? kind.items.map((item) => ({ ref: `${id}/turned/${item.text}`, question: filled(kind.turned, item), right: item.text, wrong: [], also: [], grades: asked(item) })) : [];
    return [...turned, ...kind.items.map((item) => {
        const question = questionOf(kind, item), name = nameOf(item), row = { ref: `${id}/${item.asks ? (question.includes(name) ? question : `${question} ${name}`) : name}`, question, also: item.also ?? [], grades: asked(item) };
        if (kind.shape === 'sort') return { ...row, right: item.group, hint: hinted(kind, item, item.group), why: explained(kind, item, item.group), wrong: kind.groups.filter((group) => group !== item.group && !row.also.includes(group)) };
        const [right, ...wrong] = item.forms;
        if (kind.shape === 'picture') row.picture = item.picture;
        return { ...row, right, hint: hinted(kind, item, right), why: explained(kind, item, right), wrong: [...wrong, ...(MORE[id]?.get(item.word ?? item.text) ?? [])] };
    })];
}

const languageLists = LANGUAGES.flatMap((subject) => Object.entries(LANGUAGE_KINDS).map(([id, kind]) => ({ id, kind, grades: gradesOf(subject, id) })).filter(({ grades }) => grades.length).map(({ id, kind, grades }) => ({
    id, subject, whole: true, name: KIND_NAMES[id], source: kind.source,
    note: { translate: 'Die falschen Antworten sind andere Wörter derselben Liste.', picture: 'Als falsche Antwort steht oft auch das Wort zu einem anderen Bild da.' }[kind.shape] ?? (kind.turned ? 'Steht ein Wort als Antwort da, so sind die falschen Antworten Wörter aus zwei anderen Gruppen.' : ''),
    rows: () => itemRows(kind, id, grades),
})));

// ---- the stories to read ----

const placesOf = (at) => (Array.isArray(at) ? at : [at]);
const storyLists = Object.entries(STORIES).flatMap(([subject, stories]) => stories.map((story) => ({
    id: `story-${story.id}`, subject, whole: true, name: `Geschichte: ${story.title}`, note: 'Drachengeschichten. Hinter der Antwort steht der Satz, in dem sie steht.',
    rows: () => story.pages.flatMap(({ say, asks }, page) => asks.map(([question, at, right, wrong = []], ask) => {
        const proof = placesOf(at).map((sentence) => say[sentence]);
        return { ref: `${story.id}/${page + 1}.${ask + 1}`, text: say.join(' '), question, right: right ?? proof[0], wrong, also: right ? [] : proof.slice(1), why: right ? proof.join(' ') : 'Der Satz wird im Text angetippt.', grades: band(story.from, story.to) };
    })),
})));

// ---- games with lists of their own ----

const sentenceLists = Object.entries(SENTENCES).map(([subject, rows]) => ({
    id: `sentences-${subject}`, subject, whole: true, name: 'Sätze bauen', note: 'Satz-Baumeister: Die Teile liegen gemischt da. Was vor den drei Punkten steht, liegt schon an seinem Platz.',
    rows: () => rows.map((row) => {
        const [right, ...also] = rightOrders(row).map((order) => written(order, row.end)), pinned = row.pinned ?? 0;
        const lying = pinned ? `${written(row.tiles.slice(0, pinned), '')} … ` : '', loose = row.tiles.slice(pinned).toSorted((a, b) => a.localeCompare(b, 'de')).join(' · ');
        return { ref: `sentences/${row.tiles.join(' ')}`, question: `${lying}${loose}`, right, wrong: [], also, why: [row.de, SENTENCE_HINTS[row.kind]].filter(Boolean).join(' – '), grades: band(row.from, row.to) };
    }),
}));

const clues = {
    id: 'clues', subject: 'german', whole: true, name: 'Wörter zum Beschreiben', note: 'Buchstaben-Brücke: Das Wort wird aus Buchstaben gelegt. In Klasse 1 nur kurze Wörter.',
    rows: () => DEFINITIONS.map(({ word, clue }) => ({ ref: `clues/${word}`, question: clue, right: word, wrong: [], also: [], grades: GRADES })),
};

const finds = {
    id: 'finds', subject: 'nature', whole: true, name: 'Funde im Boden', note: 'Steinschatz: Der Satz steht beim Fund. Danach fragt der Drache nach dem Namen; die falschen Antworten sind andere Funde.',
    rows: () => DIG_FINDS.flatMap(({ id, name, fact }) => Object.entries({ middle: { fact }, ...DIG_FACTS[id] }).map(([step, tag]) => ({
        ref: `finds/${id}/${step}`, question: DIG_TEXT.ask, right: name, wrong: [], also: [], why: tag.fact, grades: band(...(FACT_BANDS[step] ?? [3, 4])),
    }))),
};

const WORKS = { minerals: 'am Drachenei', hatching: 'am Drachenei', sow: 'Säen', water: 'Gießen', harvest: 'Ernten', clear: 'Aufräumen', build: 'Bauen', pond: 'am Teich', weather: 'Wetter', bees: 'am Bienenkorb', soil: 'am Kompost', walls: 'Steine am Acker', glass: 'im Gewächshaus' };
const AT_EGG = {
    minerals: { name: 'Steine und Minerale', source: 'LehrplanPLUS: Heimat- und Sachunterricht 1/2, Natur und Technik 5 und 7, Geographie 5 und 7, Chemie ab 9; Klasse 3 und 4 steht nicht im Lehrplan' },
    hatching: { name: 'Eier und Schlüpfen', source: 'LehrplanPLUS: Heimat- und Sachunterricht 1 bis 4, Natur und Technik 6, Biologie 8 und 9' },
};
const natureLists = Object.entries(NATURE).map(([work, bands]) => ({
    id: `nature-${work}`, subject: 'nature', whole: true, name: `${AT_EGG[work]?.name ?? 'Im Garten'}: ${WORKS[work]}`, note: 'Der Satz darunter wird nach der Antwort gesagt.', source: AT_EGG[work]?.source ?? 'LehrplanPLUS: Heimat- und Sachunterricht 1 bis 4, Natur und Technik 5 bis 7',
    rows: () => Object.entries(bands).flatMap(([name, rows]) => rows.map(([question, right, wrong, why]) => ({ ref: `${work}/${question}`, question, right, wrong, also: [], why, grades: band(...bandsOf(work)[name]) }))),
}));

const growingLists = Object.entries(GROWING).map(([kind, { name, ...parts }]) => ({
    id: `growing-${kind}`, subject: 'nature', whole: true, name: `Großwerden: ${name}`, note: 'Nur im Schulheft, im Heft über Natur. Keine Antwort wird gezählt oder gespeichert.', source: 'LehrplanPLUS und Richtlinien für die Familien- und Sexualerziehung',
    rows: () => Object.entries({ primary: [1, 4], older: [5, 13] }).flatMap(([part, grades]) => (parts[part]?.asks ?? []).map(([question, right, wrong, why]) => ({ ref: `growing/${kind}/${part}/${question}`, question, right, wrong, also: [], why, grades: band(...grades) }))),
}));

const numberLists = Object.entries(NUMBER_WORDS).map(([subject, words]) => ({
    id: `numbers-${subject}`, subject, whole: true, name: 'Zahlwörter bis 100', note: 'Drachensteine und Brückenbauer, bis 20 ab Klasse 3, bis 100 ab Klasse 4.',
    rows: () => Object.entries(words).map(([value, word]) => ({ ref: `numbers/${word}`, question: word, right: value, wrong: [], also: [], grades: band(value <= 20 ? 3 : 4) })),
}));

const slicedTopics = {
    id: 'slice-topics', subject: 'english', whole: true, name: 'Wörter nach Gruppen', note: 'Obstsalat: „Schneide alles aus der Gruppe …“',
    rows: () => ENGLISH_TOPICS.map(({ text, group, also = [] }) => ({ ref: `slice/${text}`, question: text, right: group, wrong: [], also, grades: band(3, 6) })),
};
const same = (groups, near, from) => [...Object.entries(groups).flatMap(([value, texts]) => texts.map((text) => [text, value])), ...near].map(([text, value]) => ({ ref: `slice/${text}`, question: `${text} = ?`, right: String(value), wrong: [], also: [], grades: band(from) }));
const slicedNumbers = { id: 'slice-powers', subject: 'math', whole: true, name: 'Potenzen und Wurzeln', note: 'Obstsalat: „Schneide alles, was 16 ergibt!“', rows: () => [...same(POWERS, POWERS_NEAR, 6), ...same(ROOTS, ROOTS_NEAR, 9)] };

const tricky = {
    id: 'tricky', subject: 'german', whole: true, name: 'Wörter, die anders klingen, als sie sind', note: 'Drachensteine: Welche Wortart ist es? Dazu kommen alle Wörter aus „Wortarten“.',
    rows: () => [['Nomen', 'Nomen'], ['Adjektive', 'Adjektiv']].flatMap(([list, kind]) => GEMS_TRICKY_WORDS[list].map((word) => ({ ref: `tricky/${word}`, question: word, right: kind, wrong: [], also: [], grades: band(GEMS_TRICKY_WORDS.from, 5) }))),
};

/** Every list, in the order of the page. */
export const LISTS = [slicedNumbers, ...languageLists, ...sentenceLists, clues, tricky, slicedTopics, ...numberLists, ...storyLists, ...natureLists, ...growingLists, finds];
