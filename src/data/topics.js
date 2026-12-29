// What a task kind is called when the child is asked about it: "Habt ihr in der Schule schon … gehabt?"
// Every name must read well in that gap and fit a phone (limits in tests/topics.test.mjs).
// A topic is something that is new in the child's own grade (src/tasks/topics.js):
//   a kind that starts in that grade            -> KIND_NAMES
//   larger numbers for the kinds from below     -> MATHS_RANGES, by the grade in which they come
//   new items inside a kind from below          -> NEW_ITEMS; only kinds listed here are asked about.
//     Vocabulary is not listed: a child cannot say whether it "had" a hundred words.
// NOT_ASKED: word lists that start in a grade are no topic for the same reason; they are asked from the start.
export const KIND_NAMES = {
    // maths
    numberPairs: 'verliebte Zahlen',
    plus: 'Plusrechnen',
    minus: 'Minusrechnen',
    overTen: 'Rechnen über den Zehner',
    times: 'das Einmaleins',
    divide: 'das Teilen',
    remainder: 'Teilen mit Rest',
    timesTens: 'Malnehmen mit Zehnerzahlen',
    largeNumbers: 'Rechnen bis zur Million',
    money: 'Rechnen mit Geld',
    lengths: 'Meter und Zentimeter',
    timeSpans: 'Stunden und Minuten',
    weights: 'Kilogramm und Gramm',
    litres: 'Liter und Milliliter',
    everydayFractions: 'halbe und viertel Liter',
    shapes: 'Formen und Körper',
    stories: 'Sachaufgaben',
    negativeSums: 'negative Zahlen',
    negativeTimes: 'Malnehmen mit negativen Zahlen',
    power: 'Potenzen',
    fractionSums: 'Plus und Minus mit Brüchen',
    shortenFraction: 'das Kürzen von Brüchen',
    fractionTimes: 'Malnehmen mit Brüchen',
    fractionDivide: 'Teilen mit Brüchen',
    decimalSums: 'Plus und Minus mit Kommazahlen',
    decimalTimes: 'Malnehmen mit Kommazahlen',
    decimalDivide: 'Teilen mit Kommazahlen',
    percent: 'Prozentrechnen',
    equation: 'Gleichungen',
    binomial: 'binomische Formeln',
    equationWithSigns: 'Gleichungen mit Minuszahlen',
    functionValue: 'lineare Funktionen',
    laplace: 'Wahrscheinlich\u00adkeiten',
    squareRoot: 'Wurzeln',
    squareEquation: 'quadratische Gleichungen',
    quadraticValue: 'quadratische Funktionen',
    rootPower: 'Potenzen mit Bruch als Hochzahl',
    pythagoras: 'den Satz des Pythagoras',
    rightTriangleRatio: 'Sinus, Kosinus und Tangens',
    logValue: 'Logarithmen',
    growth: 'exponentielles Wachstum',
    angleValue: 'Sinus und Kosinus aller Winkel',
    slope: 'die Steigung von Geraden',
    derivative: 'Ableitungen',
    dotProduct: 'das Skalarprodukt',
    expectedValue: 'den Erwartungswert',
    integral: 'Integrale',
    // German
    article: 'der, die, das',
    syllables: 'Silben',
    vowel: 'Vokale',
    rhyme: 'Reime',
    plural: 'die Mehrzahl',
    wordKind: 'Wortarten',
    spelling: 'Rechtschreiben',
    opposite: 'Gegenteile',
    compound: 'zusammen\u00adgesetzte Wörter',
    personForm: 'Verben mit ich, du, er',
    tenseTime: 'die Zeitformen der Verben',
    capital: 'die Großschreibung',
    verbForm: 'Verben in der Vergangenheit',
    comparison: 'das Steigern von Adjektiven',
    wordFamily: 'Wortfamilien',
    caseGap: 'die vier Fälle',
    sentencePart: 'Satzglieder',
    wordKindMore: 'weitere Wortarten wie Pronomen',
    tense: 'Präteritum, Perfekt und Futur',
    sentencePartMore: 'Dativobjekt und Adverbiale',
    comma: 'Kommaregeln',
    clauseKind: 'Nebensätze',
    passive: 'Aktiv und Passiv',
    dasDass: 'das oder dass',
    foreignWord: 'Fremdwörter',
    figure: 'sprachliche Bilder',
    subjunctive: 'den Konjunktiv',
    term: 'Fachbegriffe in Deutsch',
    styleDevice: 'Stilmittel',
    register: 'Sprachebenen',
    nominalisation: 'Nominali\u00adsierungen',
    // English
    words: 'englische Wörter',
    topic: 'englische Wortfelder',
    colourDay: 'Farben und Tage auf Englisch',
    numberWord: 'Zahlen auf Englisch',
    phrase: 'kurze englische Sätze',
    moreWords: 'mehr englische Wörter',
    grammar: 'englische Grammatik',
    irregularPast: 'unregelmäßige englische Verben',
    upperWords: 'schwere englische Wörter',
    // Italian
    italianWords: 'italienische Wörter',
    italianTopic: 'italienische Wortfelder',
    italianColourDay: 'Farben und Tage auf Italienisch',
    italianNumber: 'Zahlen auf Italienisch',
    italianPhrase: 'kurze italienische Sätze',
    italianArticle: 'italienische Artikel',
    italianPlural: 'die italienische Mehrzahl',
    italianVerb: 'italienische Verben',
    italianGrammar: 'italienische Grammatik',
};

export const NOT_ASKED = ['moreWords', 'upperWords'];

export const MATHS_RANGES = {
    1: 'Plus und Minus bis 20',
    2: 'Plus und Minus bis 100',
    3: 'Plus und Minus bis 1000',
    4: 'Malnehmen wie 40 · 60',
};

export const NEW_ITEMS = {
    spelling: 'neue Rechtschreib\u00adregeln',
    comma: 'neue Kommaregeln',
    clauseKind: 'neue Arten von Nebensätzen',
    figure: 'neue sprachliche Bilder',
    term: 'neue Fachbegriffe in Deutsch',
    styleDevice: 'neue Stilmittel',
    grammar: 'neue englische Grammatik',
    italianGrammar: 'neue italienische Grammatik',
};

// The grade from which a subject has topics at all. Italian is only a school subject from grade 8;
// below that its tasks are a game for the curious and nothing is "not yet had".
export const TOPICS_FROM = { italian: 8 };
