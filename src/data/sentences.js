// Sentences for "Satz-Baumeister" (src/games/sentence/): word tiles to put in order.
// A row: { from, to?, tiles, end, pinned?, also?, de?, kind, source }
// - tiles: the sentence in a right order, written as in the middle of a sentence (nouns, names and "I" keep
//   their capital) – the game writes the first tile with a capital. A tile may be more than one word.
// - end: the mark behind the sentence, shown from the start.
// - pinned: how many tiles at the start lie in place already (the German Vorfeld), so the job is the rest.
// - also: every other right order, as index lists into `tiles`. A right sentence must never be refused.
// - de: the German meaning, for English and Italian.
// - kind: the word-order point; SENTENCE_HINTS has one line for a child for each.
// - No German yes/no questions: "Du spielst heute mit mir?" is a right sentence too.
// - from / to: the grades (to: 13 when missing). Every grade the game is offered in needs 8 rows.
const OWN = 'game\'s own sentences; not placed by a plan yet';

export const SENTENCE_HINTS = {
    statement: 'Im Aussagesatz steht das Verb an zweiter Stelle.',
    question: 'Nach dem Fragewort kommt gleich das Verb.',
    bracket: 'Ein Teil vom Verb steht an zweiter Stelle, der andere ganz am Ende.',
    subordinate: 'Im Nebensatz steht das Verb ganz am Ende.',
    frequency: 'Wörter wie „often“ und „never“ stehen vor dem Verb, aber nach „am, is, are“.',
    doQuestion: 'Die Frage beginnt mit „do“ oder „does“, dann kommt, wer es tut.',
    whQuestion: 'Erst das Fragewort, dann das Hilfsverb, dann wer es tut.',
    negation: 'Das „not“ steht gleich nach dem Hilfsverb.',
    plain: 'Erst wer es tut, dann das Verb, dann der Rest.',
    adjective: 'Im Italienischen steht das Adjektiv meist nach dem Nomen.',
    italianNegation: 'Das „non“ steht direkt vor dem Verb.',
    possessive: 'Erst der Artikel, dann „mio“ oder „tuo“, dann das Nomen.',
    italianQuestion: 'Nach dem Fragewort kommt das Verb, dann wer es tut.',
    pronoun: 'Das kleine Wort „mi“ oder „si“ steht vor dem Verb.',
    perfect: 'Erst „ho“ oder „hai“, dann gleich das zweite Verb.',
};

export const SENTENCES = {
    german: [
        { from: 2, tiles: ['morgen', 'gehe', 'ich', 'in', 'den Zoo'], end: '.', pinned: 1, kind: 'statement', source: OWN },
        { from: 2, tiles: ['am Abend', 'liest', 'Papa', 'ein', 'Buch'], end: '.', pinned: 1, kind: 'statement', source: OWN },
        { from: 2, tiles: ['im Winter', 'bauen', 'wir', 'einen', 'Schneemann'], end: '.', pinned: 1, kind: 'statement', source: OWN },
        { from: 2, tiles: ['wo', 'wohnt', 'dein', 'bester', 'Freund'], end: '?', pinned: 1, kind: 'question', source: OWN },
        { from: 2, tiles: ['jeden Morgen', 'steht', 'Lena', 'früh', 'auf'], end: '.', pinned: 1, kind: 'bracket', source: OWN },
        { from: 2, tiles: ['gestern', 'hat', 'Tim', 'ein Tor', 'geschossen'], end: '.', pinned: 1, kind: 'bracket', source: OWN },
        { from: 2, tiles: ['morgen', 'will', 'Oma', 'einen Kuchen', 'backen'], end: '.', pinned: 1, kind: 'bracket', source: OWN },
        { from: 2, tiles: ['wann', 'kommt', 'der Bus', 'endlich', 'an'], end: '?', pinned: 1, also: [[0, 1, 3, 2, 4]], kind: 'question', source: OWN },
        { from: 3, tiles: ['nach der Schule', 'fahre', 'ich', 'mit', 'dem Rad', 'heim'], end: '.', pinned: 1, also: [[0, 1, 2, 5, 3, 4]], kind: 'statement', source: OWN },
        { from: 4, tiles: ['ich bleibe,', 'weil', 'es', 'draußen', 'regnet'], end: '.', pinned: 1, kind: 'subordinate', source: OWN },
        { from: 4, tiles: ['wir hoffen,', 'dass', 'du', 'bald', 'kommst'], end: '.', pinned: 1, kind: 'subordinate', source: OWN },
        { from: 5, tiles: ['er fragt,', 'ob', 'wir', 'heute', 'mitkommen'], end: '.', pinned: 1, kind: 'subordinate', source: OWN },
    ],
    english: [
        { from: 5, tiles: ['my sister', 'never', 'eats', 'green', 'apples'], end: '.', de: 'Meine Schwester isst nie grüne Äpfel.', kind: 'frequency', source: OWN },
        { from: 5, tiles: ['we', 'usually', 'walk', 'to', 'school'], end: '.', de: 'Wir gehen meistens zu Fuß zur Schule.', kind: 'frequency', source: OWN },
        { from: 5, tiles: ['my friends', 'are', 'sometimes', 'very', 'late'], end: '.', de: 'Meine Freunde kommen manchmal sehr spät.', kind: 'frequency', source: OWN },
        { from: 5, tiles: ['do', 'you', 'like', 'chocolate', 'ice cream'], end: '?', de: 'Magst du Schokoladeneis?', kind: 'doQuestion', source: OWN },
        { from: 5, tiles: ['does', 'he', 'play', 'the', 'guitar'], end: '?', de: 'Spielt er Gitarre?', kind: 'doQuestion', source: OWN },
        { from: 5, tiles: ['where', 'does', 'your', 'uncle', 'live'], end: '?', de: 'Wo wohnt dein Onkel?', kind: 'whQuestion', source: OWN },
        { from: 5, tiles: ['what', 'is', 'your', 'brother', 'reading'], end: '?', de: 'Was liest dein Bruder gerade?', kind: 'whQuestion', source: OWN },
        { from: 5, tiles: ['I', 'do', 'not', 'like', 'spiders'], end: '.', de: 'Ich mag keine Spinnen.', kind: 'negation', source: OWN },
        { from: 5, tiles: ['she', 'did', 'not', 'watch', 'the film'], end: '.', de: 'Sie hat den Film nicht angeschaut.', kind: 'negation', source: OWN },
        { from: 5, tiles: ['Tom', 'has', 'never', 'seen', 'a whale'], end: '.', de: 'Tom hat noch nie einen Wal gesehen.', kind: 'frequency', source: OWN },
        { from: 5, tiles: ['the dog', 'sleeps', 'under', 'the', 'table'], end: '.', de: 'Der Hund schläft unter dem Tisch.', kind: 'plain', source: OWN },
        { from: 5, tiles: ['can', 'your', 'little', 'dog', 'swim'], end: '?', de: 'Kann dein kleiner Hund schwimmen?', kind: 'doQuestion', source: OWN },
    ],
    italian: [
        { from: 6, tiles: ['io', 'ho', 'un', 'cane', 'piccolo'], end: '.', de: 'Ich habe einen kleinen Hund.', kind: 'adjective', source: OWN },
        { from: 6, tiles: ['Maria', 'mangia', 'una', 'mela', 'rossa'], end: '.', de: 'Maria isst einen roten Apfel.', kind: 'adjective', source: OWN },
        { from: 6, tiles: ['loro', 'hanno', 'due', 'gatti', 'bianchi'], end: '.', de: 'Sie haben zwei weiße Katzen.', kind: 'adjective', source: OWN },
        { from: 6, tiles: ['noi', 'andiamo', 'a scuola', 'in', 'autobus'], end: '.', also: [[0, 1, 3, 4, 2]], de: 'Wir fahren mit dem Bus zur Schule.', kind: 'plain', source: OWN },
        { from: 6, tiles: ['dove', 'abita', 'il', 'tuo', 'amico'], end: '?', de: 'Wo wohnt dein Freund?', kind: 'italianQuestion', source: OWN },
        { from: 6, tiles: ['quanti', 'anni', 'ha', 'tuo', 'fratello'], end: '?', de: 'Wie alt ist dein Bruder?', kind: 'italianQuestion', source: OWN },
        { from: 6, tiles: ['io', 'non', 'ho', 'una', 'sorella'], end: '.', de: 'Ich habe keine Schwester.', kind: 'italianNegation', source: OWN },
        { from: 6, tiles: ['il', 'mio', 'gatto', 'è', 'nero'], end: '.', de: 'Meine Katze ist schwarz.', kind: 'possessive', source: OWN },
        { from: 6, tiles: ['mi', 'piace', 'molto', 'la', 'pizza'], end: '.', also: [[3, 4, 0, 1, 2]], de: 'Ich mag Pizza sehr.', kind: 'pronoun', source: OWN },
        { from: 6, tiles: ['la', 'mia', 'amica', 'si', 'chiama', 'Lucia'], end: '.', de: 'Meine Freundin heißt Lucia.', kind: 'pronoun', source: OWN },
        { from: 8, tiles: ['ieri', 'ho', 'mangiato', 'un', 'gelato'], end: '.', also: [[1, 2, 3, 4, 0]], de: 'Gestern habe ich ein Eis gegessen.', kind: 'perfect', source: OWN },
    ],
};
