// German task kinds that start in the Gymnasium (grades 5–13; 12 and 13 share one plan). See index.js for the shapes.
// Sources: LehrplanPLUS Gymnasium Deutsch 5 to 8, Lernbereich 4 (4.2 structures, 4.3 spelling) and 3.1 (texts),
// read on lehrplanplus.bayern.de in December 2026. The plan names the kinds of word and the parts of a sentence,
// but neither the four cases nor Konjunktiv I and II by name – so they are not asked by name.
import { FOREIGN_MORE } from '../foreignWords.js';
import {
    WORD_KINDS_MORE, WORDS_BY_KIND, SENTENCE_PART_NAMES_MORE, SENTENCE_PARTS_MORE, COMMAS, CLAUSE_NAMES, CLAUSES, PASSIVES, DAS_DASS,
    SUBJUNCTIVES, FOREIGN_WORDS, FIGURE_NAMES, FIGURES, TERMS, NOMINALISATIONS,
} from '../german-secondary.js';
import { PASSIVES_MORE } from '../germanPassive.js';
import { APART_OR_NOT, ARGUMENT_NAMES, ARGUMENTS, ATTRIBUTES, PROVERBS, RELATIVES, TEXT_KIND_NAMES, TEXT_KINDS } from '../german-usage.js';
import { REGISTER_NAMES, REGISTERS } from '../registers.js';
import { NOMINAL_STYLE } from '../nominalStyle.js';
import { DEVICE_NAMES, DEVICES } from '../styleDevices.js';

const PLAIN = new Set(['werden', 'wurden']); // rules of the passive that only ask for the form of a verb: from class 10 on there are harder ones

export const KINDS = {
    wordKindMore: {
        shape: 'sort', question: 'Zu welcher Wortart gehört „{text}“?', groups: WORD_KINDS_MORE, even: true, items: WORDS_BY_KIND,
        source: 'Gym Deutsch 5, 4.2: Adverb, Numerale, Pronomen, Präposition, Konjunktion und Subjunktion (asked as one group)',
    },
    sentencePartMore: {
        shape: 'sort', question: 'Welches Satzglied?  {text}', groups: SENTENCE_PART_NAMES_MORE, even: true, items: SENTENCE_PARTS_MORE,
        source: 'Gym Deutsch 5, 4.2: Dativ- und Akkusativobjekt, Lokal-, Temporal-, Modal- und Kausaladverbiale',
    },
    comma: {
        shape: 'pick', question: 'Wo fehlt das Komma?  {text}', items: COMMAS,
        source: 'Gym Deutsch 5–7, 4.3: Kommas bei Aufzählungen, Haupt- und Nebensatz (5), Satzreihen (6), Infinitivkonstruktionen (7); from class 9 on repeated with longer sentences, the choice is the game\'s own',
    },
    clauseKind: {
        shape: 'sort', question: 'Welcher Nebensatz ist das?  {text}', groups: CLAUSE_NAMES, even: true, items: CLAUSES,
        source: 'Gym Deutsch 6, 4.2: Relativsatz, temporale, kausale, finale Adverbialsätze; 7: konditional, konsekutiv, konzessiv',
    },
    relativeWord: { shape: 'gap', question: 'Welches Wort passt?  {text}', items: RELATIVES, source: 'Gym Deutsch 6, 4.2: Relativsatz; RS Deutsch 5 and MS Deutsch 7, 4.2: Relativpronomen' },
    proverb: { shape: 'pick', question: 'Was bedeutet „{word}“?', items: PROVERBS, source: 'RS Deutsch 6, 4.1 and MS Deutsch 6 and 7, 4.1: Redensarten und Sprichwörter; at the Gymnasium only Redensarten (game\'s own there)' },
    attribute: { shape: 'pick', question: 'Was ist das Attribut?  {text}', items: ATTRIBUTES, source: 'Gym Deutsch 6, 4.2: Attribute, auch Relativsatz; RS 7, 4.2: Satzglieder und Attribute, vorangestellt und nachgestellt; MS 8, 4.2: Satzgliedteile (Attribute)' },
    apartOrNot: { shape: 'gap', question: 'Wie schreibt man es?  {text}', items: APART_OR_NOT, source: 'Gym, RS and MS Deutsch 7, 4.3: Getrennt- und Zusammenschreibung, Nominalisierung' },
    argument: { shape: 'sort', question: 'Was ist das?  {text}', groups: ARGUMENT_NAMES, even: true, items: ARGUMENTS, source: 'Gym Deutsch 6, 1.3 and 7, 3.2: Behauptung, Begründung, Beispiel; MS 6, 3.2: Behauptung and Begründung, 8, 3.2: Beispiele; RS from 5, 1.3 on: argumentieren, without these three names' },
    textKind: {
        shape: 'sort', question: 'Welche Textsorte ist das?  {text}', groups: TEXT_KIND_NAMES, even: true, items: TEXT_KINDS,
        source: 'Gym, RS and MS Deutsch 5, 2.2: Märchen, Fabel; GS 3/4 and Gym 6: Sage; Gym and RS 7: Ballade; RS 6 and 7, 2.3: Bericht, at the Gymnasium only as informierende Texte (Anleitung: game\'s own)',
    },
    passive: { shape: 'gap', question: 'Passiv – was passt?  {text}', items: [...PASSIVES.map((one) => (PLAIN.has(one.rule) ? { ...one, to: 9 } : one)), ...PASSIVES_MORE], source: 'Gym Deutsch 6, 4.2: Aktiv und Passiv; 8, 4.2: Genus Verbi and its use (the other ways to say it are not named there: our own addition)' },
    dasDass: { shape: 'gap', question: 'das oder dass?  {text}', items: DAS_DASS, source: 'Gym Deutsch 6, 4.3: das/dass-Schreibung' },
    subjunctive: { shape: 'gap', question: 'Welche Form ist der Konjunktiv?  {text}', items: SUBJUNCTIVES, source: 'Gym Deutsch 7, 4.2: Konjunktiv als Mittel der Redewiedergabe und um Mögliches abzustufen' },
    foreignWord: { shape: 'pick', question: 'Was bedeutet „{word}“?', items: [...FOREIGN_WORDS, ...FOREIGN_MORE], source: 'Gym Deutsch 6–8, 4.2/4.3: häufig gebrauchte Fremdwörter erklären; from 10 on harder ones, the game\'s own choice' },
    figure: {
        shape: 'sort', question: 'Welches sprachliche Bild?  „{text}“', groups: FIGURE_NAMES, items: FIGURES,
        source: 'Gym Deutsch 5, 4.1: sprachliche Bilder; 6, 3.1: Personifikation; 7, 3.1: Metaphern (Vergleich: game\'s own)',
    },
    term: {
        shape: 'pick', question: 'Wie heißt das?  {word}', items: TERMS,
        source: 'Gym Deutsch 5 to 8, named there: Fabel, Perspektive, Synonym, Antonym, Homonym (5), Sage (6), Ballade, Paraphrase (7), Akt, Szene, Figurenrede, Erzählerbericht, Nachricht, Kommentar, Glosse (8); 9, 2 and 3.1: Erörterung, Kurzgeschichte, innerer Monolog, erlebte Rede, Tempuswechsel; 10, 2 and 4.1: Novelle, Sonett, Ironie, Ellipse, Register, Aufklärung; 11, 2 and 4: Barock, Sturm und Drang, Framing, Deiktika; 12/13, 2: Klassik, Romantik, Realismus, Naturalismus, Expressionismus, Exilliteratur, Sprachskepsis (wording of the descriptions: game\'s own)',
    },
    styleDevice: {
        shape: 'sort', question: 'Welches Stilmittel?  {text}', groups: DEVICE_NAMES, items: DEVICES,
        source: 'Gym Deutsch 9, 3.1: Übertreibung, rhetorische Frage; 10, 4.1: Ironie, Ellipse (Alliteration, Anapher, Antithese and those from class 11 on: game\'s own)',
    },
    register: {
        shape: 'sort', question: 'Welche Sprache ist das?  „{text}“', groups: REGISTER_NAMES, even: true, items: REGISTERS,
        source: 'Gym Deutsch 10, 4.1: Register (Fachsprache, Dialekt, Jugendsprache); the other two are the game\'s own',
    },
    nominalisation: { shape: 'pick', question: 'Welches Nomen gehört zu „{word}“?', items: [...NOMINALISATIONS, ...NOMINAL_STYLE], source: 'Gym Deutsch 10, 4.2: Nominalisierungen; the sentences with a noun instead of a verb are the game\'s own' },
};
