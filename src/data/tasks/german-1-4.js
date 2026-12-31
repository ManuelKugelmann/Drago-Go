// German task kinds that start in the Grundschule (grades 1–4). See index.js for the shapes.
// Sources: LehrplanPLUS Grundschule Deutsch 1/2 (2.2, 2.3: reading) and 3/4, Lernbereich 4 "Sprachgebrauch und Sprache untersuchen
// und reflektieren" (4.3 words and sentences, 4.4 spelling), read on lehrplanplus.bayern.de in December 2026.
// The plan for 3/4 names neither the tenses nor the cases, so those names are asked from grade 5 on only.
// "game's own" marks a kind the plan does not name: practice in reading and in words.
import { PICTURES, PICTURE_SENTENCES } from '../pictures.js';
import { NOUNS, ARTICLE_NOUNS, VERBS, ADJECTIVES } from '../words.js';
import { PICTURE_SOUNDS, syllablesBack, vowelsBack } from './sounds.js';
import { FIELD_WORDS, LOOKED_UP, NEIGHBOUR_LETTERS, PARTED } from '../german-lookup.js';
import { IDIOMS } from '../german-usage.js';
import { END_MARK_NAMES, END_MARKS, JOINS, QUOTE_MARKS, SENTENCE_KIND_NAMES, SENTENCE_KINDS } from '../german-sentences.js';
import { PLURALS, SPELLINGS, CASE_GAPS, TENSE_NAMES, TENSE_TIMES, TENSE_SENTENCES } from '../german.js';
import { SPELLINGS_MORE } from '../german-secondary.js';
import {
    SYLLABLES, VOWELS, RHYMES, OPPOSITES, COMPOUNDS, CAPITALS, PERSON_FORMS, VERB_FORMS, COMPARISONS, WORD_FAMILIES,
    SENTENCE_PARTS, SENTENCE_PART_NAMES,
} from '../german-primary.js';

// A primary-school spelling is asked for three grades (2 -> 2–4, 3 -> 3–5, 4 -> 4–6); later ones stay.
const spellings = [...SPELLINGS.map((row) => (row.from <= 4 ? { ...row, to: row.from + 2 } : row)), ...SPELLINGS_MORE];
const grouped = (words, group) => words.map((word) => ({ text: word.de, group }));
// Every sentence in every tense, sorted by the names in `names`.
const byTense = (names) => TENSE_SENTENCES.flatMap((sentence) => Object.keys(names).map((tense) => ({ text: sentence[tense], group: names[tense] })));

export const KINDS = {
    article: {
        shape: 'sort', question: 'der, die oder das?  ___ {text}', groups: ['der', 'die', 'das'],
        items: ARTICLE_NOUNS.map((noun) => ({ text: noun.de, group: noun.article })), source: 'GS Deutsch 1/2, 4.3: Nomen und Artikel bestimmen',
    },
    pictureWord: { shape: 'picture', question: 'Was ist das?', items: PICTURES, source: 'GS Deutsch 1/2, 2.2 (letters that often stand together, words known at a glance) and 2.3 (pictures to check what was read)' },
    pictureSentence: { shape: 'picture', question: 'Was stimmt?  {text}', items: PICTURE_SENTENCES, source: 'GS Deutsch 1/2, 2.3 (pictures to check what was read)' },
    pictureSound: { shape: 'picture', question: 'Womit fängt das Wort an?', items: PICTURE_SOUNDS, source: 'GS Deutsch 1/2, 4.3: Vokale und Konsonanten, Aufbau von Silben; the rhymes are the game\'s own' },
    syllables: { shape: 'pick', question: 'Wie viele Silben hat „{word}“?', items: [...SYLLABLES, ...syllablesBack(SYLLABLES)], source: 'GS Deutsch 1/2, 4.3: Aufbau von Silben' },
    vowel: { shape: 'pick', question: 'Welcher Vokal steckt in „{word}“?', items: [...VOWELS, ...vowelsBack(VOWELS)], source: 'GS Deutsch 1/2, 4.3: Vokale und Konsonanten' },
    rhyme: { shape: 'pick', question: 'Was reimt sich auf „{word}“?', items: RHYMES, source: 'game\'s own' },
    plural: { shape: 'pick', question: 'Was ist die Mehrzahl von „{word}“?', items: PLURALS, source: 'GS Deutsch 1/2, 4.4: die Mehrzahl bilden' },
    wordKind: {
        shape: 'sort', question: 'Welche Wortart ist „{text}“?', groups: ['Nomen', 'Verb', 'Adjektiv'], even: true,
        items: [...grouped(NOUNS, 'Nomen'), ...grouped(VERBS, 'Verb'), ...grouped(ADJECTIVES, 'Adjektiv')],
        source: 'GS Deutsch 1/2, 4.3: Nomen, Verben, Adjektive',
    },
    spelling: { shape: 'gap', question: 'Welches Wort ist richtig geschrieben?', items: spellings, source: 'GS Deutsch 1/2 and 3/4, 4.4: richtig schreiben; Gym Deutsch 5–8, 4.3 (foreign words from 6)' },
    opposite: { shape: 'pick', question: 'Was ist das Gegenteil von „{word}“?', items: OPPOSITES, source: 'game\'s own' },
    compound: { shape: 'pick', question: 'Was wird aus {word}?', items: COMPOUNDS, source: 'GS Deutsch 1/2, 4.3: Zusammensetzungen aus Nomen' },
    personForm: { shape: 'gap', question: 'Was passt?  {text}', items: PERSON_FORMS, source: 'GS Deutsch 1/2, 4.3: Verben in der passenden Personalform' },
    capital: { shape: 'gap', question: 'Welches Wort schreibt man groß?  … {text} …', items: CAPITALS, source: 'GS Deutsch 3/4, 4.4: Großschreibung des Nomens' },
    verbForm: { shape: 'gap', question: 'Was passt?  {text}', items: VERB_FORMS, source: 'GS Deutsch 3/4, 4.3: Verben in den verschiedenen Zeitformen' },
    comparison: { shape: 'gap', question: 'Was passt?  {text}', items: COMPARISONS, source: 'GS Deutsch 3/4, 4.4: Adjektive steigern, vergleichen' },
    wordFamily: { shape: 'pick', question: 'Was gehört zur Wortfamilie „{word}“?', items: WORD_FAMILIES, source: 'GS Deutsch 3/4, 4.3: Wortfamilien bilden' },
    caseGap: { shape: 'gap', question: 'Welches Wort passt?  {text}', items: CASE_GAPS, source: 'GS Deutsch 3/4, 4.3: Veränderungen des Falls' },
    sentencePart: {
        shape: 'sort', question: 'Welches Satzglied steht in [ ]?  {text}', groups: SENTENCE_PART_NAMES, even: true, items: SENTENCE_PARTS,
        source: 'GS Deutsch 3/4, 4.3: Subjekt, Prädikat, Objekte, Orts- und Zeitangaben',
    },
    alphabet: { shape: 'pick', question: 'Welcher Buchstabe kommt im ABC {word}?', items: NEIGHBOUR_LETTERS, source: 'GS Deutsch 1/2, 4.4: Alphabet, nachschlagen' },
    dictionary: {
        shape: 'pick', question: 'Welches Wort steht im Wörterbuch vor „{word}“?', items: LOOKED_UP,
        source: 'GS Deutsch 1/2 and 3/4, 4.4: Wörterbuch; RS Deutsch 5 and MS Deutsch 5, 4.3: nachschlagen',
    },
    endMark: { shape: 'sort', question: 'Welches Zeichen fehlt am Ende?  {text} ___', groups: END_MARK_NAMES, items: END_MARKS, source: 'GS Deutsch 1/2, 4.3: Satzschlusszeichen' },
    sentenceKind: {
        shape: 'sort', question: 'Welche Satzart ist das?  „{text}“', groups: SENTENCE_KIND_NAMES, even: true, items: SENTENCE_KINDS,
        source: 'GS Deutsch 3/4, 4.3: Satzarten; RS Deutsch 5, 4.2: Aussage-, Ausrufe-, Frage- und Aufforderungssatz',
    },
    quoteMarks: {
        shape: 'gap', question: 'Welches Zeichen fehlt?  {text}', items: QUOTE_MARKS,
        source: 'GS Deutsch 3/4, 4.3: wörtliche Rede; Gym Deutsch 5–7, RS and MS Deutsch 5, 4.3: Redezeichen',
    },
    joinWord: { shape: 'gap', question: 'Welches Bindewort passt?  {text}', items: JOINS, source: 'GS Deutsch 3/4, 4.3: Sätze verknüpfen, auch mit geläufigen Bindewörtern; Gym, RS and MS Deutsch 5, 4.2: Konjunktionen' },
    wordField: { shape: 'pick', question: 'Zu welchem Wortfeld gehört „{word}“?', items: FIELD_WORDS, source: 'GS Deutsch 3/4, 4.3; Gym, RS and MS Deutsch 5, 4.2: Wortfelder' },
    idiom: { shape: 'pick', question: 'Was heißt „{word}“?', items: IDIOMS, source: 'GS Deutsch 3/4, 2.4; Gym Deutsch 6 and MS Deutsch 7, 4.1: Redewendungen, Redensarten' },
    wordBreak: { shape: 'pick', question: 'Wie trennt man „{word}“ am Ende der Zeile?', items: PARTED, source: 'GS Deutsch 3/4, 4.4; Gym Deutsch 5, 4.3: Silbentrennung; MS Deutsch 5 and 7, 4.3: Worttrennung' },
    // grades 3 and 4: when does it happen; the names of the tenses come from grade 5 on
    tenseTime: {
        shape: 'sort', question: 'Wann passiert das?  „{text}“', groups: ['jetzt', 'früher', 'später'], items: byTense(TENSE_TIMES),
        source: 'GS Deutsch 3/4, 4.3: Zeitformen, Zeitstufe',
    },
    tense: {
        shape: 'sort', question: 'Welche Zeit ist das?  „{text}“', groups: Object.values(TENSE_NAMES), items: byTense(TENSE_NAMES),
        source: 'from grade 5 (the names are not in GS Deutsch 3/4)',
    },
};
