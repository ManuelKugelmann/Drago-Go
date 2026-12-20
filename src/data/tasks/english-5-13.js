// English task kinds from grade 5 on. See index.js for the shapes.
// Source: LehrplanPLUS Gymnasium Englisch (1. Fremdsprache) 5 to 9, 1.2 "Verfügen über sprachliche Mittel: Grammatik",
// read on lehrplanplus.bayern.de in December 2026; the plan lists each item in the grade in which it first comes,
// and the `from` of a grammar row follows that. The word lists are not checked against a plan.
import { MORE_WORDS, GRAMMAR_GAPS, IRREGULAR_PASTS } from '../english.js';

// A grammar row of grades 5 to 7 is asked for four grades (5 -> 5–8, 6 -> 6–9, 7 -> 7–10); the rows of 8 and 9 stay,
// because the plans for 10 to 13 could not be read.
const grammar = GRAMMAR_GAPS.map((row) => (row.from <= 7 ? { ...row, to: row.from + 3 } : row));

export const KINDS = {
    moreWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: MORE_WORDS, source: 'game\'s own word list; not checked against a plan' },
    grammar: {
        shape: 'gap', question: 'Welches Wort passt?  {text}', items: grammar,
        source: 'Gym Englisch 5: present simple and progressive, simple past, can/must, some/any, genitive; 6: present perfect, past progressive, futures, comparison, relative clauses, modals, conditional I, question tags; 7: adverbs, past perfect, conditional II and III, possessive pronouns; 8: gerund and infinitive, passive; 9: non-defining relative clauses, would / used to, participle constructions, -ing forms, emphatic do, reported speech; 10–13 not retrieved',
    },
    irregularPast: { shape: 'pick', question: 'Simple past von „{word}“?', items: IRREGULAR_PASTS, source: 'Gym Englisch 5, 1.2: simple past' },
};
