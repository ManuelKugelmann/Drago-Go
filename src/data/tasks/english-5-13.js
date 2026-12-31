// English task kinds from grade 5 on. See index.js for the shapes.
// Source: LehrplanPLUS Gymnasium Englisch (1. Fremdsprache) 5 to 11 and 12/13 (one plan for both, grundlegendes Anforderungsniveau), 1.2 "Verfügen über sprachliche Mittel: Grammatik",
// read on lehrplanplus.bayern.de in December 2026; the plan lists each item in the grade in which it first comes,
// and the `from` of a grammar row follows that. The word lists are not checked against a plan.
import { MORE_WORDS, GRAMMAR_GAPS } from '../english.js';
import { IRREGULAR_BACK, IRREGULAR_PASTS, IRREGULAR_TOLD, PARTICIPLES } from '../irregular.js';

// A grammar row is asked for four grades (5 -> 5–8 … 10 -> 10–13).
const grammar = GRAMMAR_GAPS.map((row) => ({ ...row, to: Math.min(row.from + 3, 13) }));

// The later words in two steps, so that the early ones can weigh less in the upper grades.
const UPPER_FROM = 9;
const early = MORE_WORDS.map((list) => list.filter((word) => (word.from ?? 5) < UPPER_FROM));
const upper = MORE_WORDS.map((list) => list.filter((word) => word.from >= UPPER_FROM));
const OWN_WORDS = 'game\'s own word list, graded by how common a word is; not from a plan';

export const KINDS = {
    upperWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: upper, source: OWN_WORDS },
    moreWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: early, source: 'game\'s own word list; not checked against a plan' },
    grammar: {
        shape: 'gap', question: 'Welches Wort passt?  {text}', items: grammar,
        source: 'Gym Englisch 5: present simple and progressive, simple past, can/must, some/any, genitive; 6: present perfect, past progressive, futures, comparison, relative clauses, modals, conditional I, question tags; 7: adverbs, past perfect, conditional II and III, possessive pronouns; 8: gerund and infinitive, passive; 9: non-defining relative clauses, would / used to, participle constructions, -ing forms, emphatic do, reported speech; 10 (repeat and deepen): sequence of tenses, passive, conditionals, reported speech, adjective and adverb; 11: gerund and participle constructions with their own subject, aspect, relative clauses, cleft sentences, emphatic pronouns; 12/13: sequence of tenses, aspect in all tenses, inversion after only / hardly / never (recognised only), non-finite constructions, modal verbs',
    },
    irregularPast: { shape: 'pick', question: 'Simple Past von „{word}“?', items: [...IRREGULAR_PASTS, ...IRREGULAR_BACK, ...IRREGULAR_TOLD], source: 'Gym Englisch 5, 1.2: simple past' },
    participle: { shape: 'gap', question: 'Welches Wort passt?  {text}', items: PARTICIPLES, source: 'Gym Englisch 6, 1.2: present perfect; 8: passive (asked here from 9)' },
};
