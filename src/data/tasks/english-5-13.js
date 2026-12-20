// English task kinds from grade 5 on. See index.js for the shapes.
// Source: LehrplanPLUS Gymnasium Englisch (1. Fremdsprache) 5 to 11 and 12/13 (one plan for both, grundlegendes Anforderungsniveau), 1.2 "Verfügen über sprachliche Mittel: Grammatik",
// read on lehrplanplus.bayern.de in December 2026; the plan lists each item in the grade in which it first comes,
// and the `from` of a grammar row follows that. The word lists are not checked against a plan.
import { MORE_WORDS, GRAMMAR_GAPS, IRREGULAR_PASTS } from '../english.js';

// A grammar row is asked for four grades (5 -> 5–8 … 10 -> 10–13).
const grammar = GRAMMAR_GAPS.map((row) => ({ ...row, to: Math.min(row.from + 3, 13) }));

export const KINDS = {
    moreWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: MORE_WORDS, source: 'game\'s own word list; not checked against a plan' },
    grammar: {
        shape: 'gap', question: 'Welches Wort passt?  {text}', items: grammar,
        source: 'Gym Englisch 5: present simple and progressive, simple past, can/must, some/any, genitive; 6: present perfect, past progressive, futures, comparison, relative clauses, modals, conditional I, question tags; 7: adverbs, past perfect, conditional II and III, possessive pronouns; 8: gerund and infinitive, passive; 9: non-defining relative clauses, would / used to, participle constructions, -ing forms, emphatic do, reported speech; 10 (repeat and deepen): sequence of tenses, passive, conditionals, reported speech, adjective and adverb; 11: gerund and participle constructions with their own subject, aspect, relative clauses, cleft sentences, emphatic pronouns; 12/13: sequence of tenses, aspect in all tenses, inversion after only / hardly / never (recognised only), non-finite constructions, modal verbs',
    },
    irregularPast: { shape: 'pick', question: 'Simple past von „{word}“?', items: IRREGULAR_PASTS, source: 'Gym Englisch 5, 1.2: simple past' },
};
