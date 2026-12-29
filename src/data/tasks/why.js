// Why an answer of a language task is the right one: what the child reads after it has missed the task twice (src/tasks/language.js fills it in).
// By the kind's id: one line, or one for each group. {answer}, {text}, {word}: of the task; {full}: the sentence with its gap filled; {capital}: the text with the noun written large.
// {means}: the word in German, from the word lists or from MEANS. {rule}: the rule of a grammar row (rules.js).
// Words that are translated need no line: what all the words that were shown mean is said by itself.
// One or two short sentences, at most 110 letters with everything filled in (tests/tasks-why.test.mjs).

export const WHY = {
    // German, Grundschule
    article: { der: 'Es heißt „der {text}“. Lern das Wort immer mit seinem Artikel.', die: 'Es heißt „die {text}“. Lern das Wort immer mit seinem Artikel.', das: 'Es heißt „das {text}“. Lern das Wort immer mit seinem Artikel.' },
    syllables: 'Klatsch beim Sprechen mit: Bei „{word}“ klatschst du {answer}\u2011mal.',
    vowel: 'Sprich es ganz langsam: In „{word}“ hörst du ein {answer}.',
    rhyme: 'Sprich beide laut: {word}, {answer}. Hinten klingen sie gleich.',
    plural: 'Eins und viele: Aus „{word}“ wird „{answer}“.',
    wordKind: {
        Nomen: '„{text}“ ist ein Nomen: Davor passt der, die oder das, und man schreibt es groß.',
        Verb: '„{text}“ ist ein Verb: Es sagt, was jemand tut oder was geschieht.',
        Adjektiv: '„{text}“ ist ein Adjektiv: Es sagt, wie etwas ist.'
    },
    spelling: 'So schreibt man es: „{answer}“. Schau es dir an, mach die Augen zu und buchstabiere.',
    opposite: '„{word}“ und „{answer}“ sind Gegenteile. Mehr Gegenteil geht nicht!',
    compound: 'Beim Zusammensetzen kommt manchmal ein Buchstabe dazu oder fällt weg: „{answer}“.',
    personForm: '„{full}“ Das Verb richtet sich danach, wer etwas tut.',
    capital: 'Nomen schreibt man groß, auch wenn etwas dazwischensteht: „{capital}“.',
    verbForm: '„{full}“ Dieses Verb ändert sich in der Vergangenheit. Merk dir die Form!',
    comparison: '„{full}“ Sprich den ganzen Satz, dann hörst du, was passt.',
    wordFamily: '„{answer}“ kommt von „{word}“. Beide haben denselben Wortstamm.',
    caseGap: '„{full}“ Frag nach dem Wort: Wer? Wessen? Wem? Wen?',
    sentencePart: {
        Subjekt: 'Frag: Wer oder was? Die Antwort ist das Subjekt.',
        'Prädikat': 'Frag: Was tut jemand? Das Verb im Satz ist das Prädikat.',
        Objekt: 'Frag: Wem? Oder: Wen oder was? Die Antwort ist ein Objekt.',
        Ortsangabe: 'Frag: Wo, wohin oder woher? Die Antwort ist die Ortsangabe.',
        Zeitangabe: 'Frag: Wann oder wie lange? Die Antwort ist die Zeitangabe.'
    },
    tenseTime: {
        jetzt: 'Das Verb steht in der Gegenwart. Es passiert jetzt.',
        'früher': 'Das Verb steht in der Vergangenheit. Es ist schon früher passiert.',
        'später': 'Mit „werden“ spricht man von dem, was später kommt.'
    },
    // German, Gymnasium
    tense: {
        'Präsens': 'Präsens: ich gehe. So spricht man über jetzt.',
        'Präteritum': 'Präteritum: ich ging. So erzählt man in Geschichten von früher.',
        Perfekt: 'Perfekt: ich bin gegangen, ich habe gelacht. Es braucht „haben“ oder „sein“.',
        Futur: 'Futur: ich werde gehen. Es braucht „werden“.'
    },
    wordKindMore: {
        Pronomen: '„{text}“ ist ein Pronomen: Es steht für ein Nomen oder begleitet es.',
        'Präposition': '„{text}“ ist eine Präposition: Sie steht vor einem Nomen und zeigt ein Verhältnis.',
        Konjunktion: '„{text}“ ist eine Konjunktion: Sie verbindet Wörter oder Sätze.',
        Adverb: '„{text}“ ist ein Adverb: Es sagt, wann, wo oder wie etwas geschieht.',
        Numerale: '„{text}“ ist ein Numerale: Es nennt eine Zahl oder Menge.'
    },
    sentencePartMore: {
        Dativobjekt: 'Frag: Wem? Die Antwort ist das Dativobjekt.',
        Akkusativobjekt: 'Frag: Wen oder was? Die Antwort ist das Akkusativobjekt.',
        Lokaladverbiale: 'Frag: Wo, wohin oder woher? Das ist ein Lokaladverbiale.',
        Temporaladverbiale: 'Frag: Wann, wie lange oder wie oft? Das ist ein Temporaladverbiale.',
        Modaladverbiale: 'Frag: Wie oder womit? Das ist ein Modaladverbiale.',
        Kausaladverbiale: 'Frag: Warum? Das ist ein Kausaladverbiale.'
    },
    comma: 'So ist es richtig: „{comma}“',
    clauseKind: {
        Relativsatz: 'Er beschreibt ein Nomen genauer und beginnt mit der, die, das oder welcher.',
        Temporalsatz: 'Er sagt, wann etwas ist: als, wenn, während, bevor, nachdem.',
        Kausalsatz: 'Er nennt den Grund: weil oder da.',
        Finalsatz: 'Er nennt ein Ziel: damit oder um … zu.',
        Konditionalsatz: 'Er nennt eine Bedingung: wenn, falls oder sofern.',
        Konzessivsatz: 'Er nennt etwas, das trotzdem nicht hindert: obwohl oder obgleich.'
    },
    passive: '„{full}“ Das Passiv: eine Form von „werden“ und das Partizip.',
    dasDass: {
        das: 'Hier passt auch „dieses“, „jenes“ oder „welches“. Dann schreibt man „das“ mit einem s.',
        Das: 'Hier passt auch „dieses“ oder „jenes“. Dann schreibt man „Das“ mit einem s.',
        dass: '„Dieses“ oder „welches“ passt hier nicht. Dann schreibt man „dass“ mit ss.',
        Dass: '„Dieses“ oder „welches“ passt hier nicht. Dann schreibt man „Dass“ mit ss.'
    },
    subjunctive: '„{full}“ Mit dem Konjunktiv gibt man wieder, was jemand gesagt hat.',
    foreignWord: '„{word}“ bedeutet „{answer}“.',
    figure: {
        Personifikation: 'Ein Ding tut etwas, das sonst Menschen tun: eine Personifikation.',
        Vergleich: 'Zwei Dinge werden mit „wie“ verglichen: ein Vergleich.',
        Metapher: 'Ein Bild steht für etwas anderes, ganz ohne „wie“: eine Metapher.'
    },
    term: 'Merk dir den Fachbegriff: „{answer}“.',
    styleDevice: {
        'rhetorische Frage': 'Auf diese Frage erwartet niemand eine Antwort: eine rhetorische Frage.',
        'Übertreibung': 'Das ist viel mehr, als wahr sein kann: eine Übertreibung.',
        Ironie: 'Gemeint ist das Gegenteil: Ironie.',
        Ellipse: 'Im Satz fehlen Teile, und man versteht ihn trotzdem: eine Ellipse.'
    },
    register: {
        Fachsprache: 'So spricht man in einem Fach oder Beruf: Fachsprache.',
        Jugendsprache: 'So reden Jugendliche untereinander: Jugendsprache.',
        Dialekt: 'So spricht man in einer Gegend: Dialekt.'
    },
    nominalisation: 'Zu „{word}“ gehört das Nomen „{answer}“.',
    // English
    topic: '„{text}“ heißt „{means}“. Das gehört zu „{answer}“.',
    colourDay: '„{word}“ heißt „{answer}“.',
    numberWord: '„{word}“ ist die {answer}.',
    phrase: 'So sagt man es: „{full}“',
    grammar: '„{full}“ {rule}',
    irregularPast: '„{word}“ ist unregelmäßig. Merk dir beide zusammen: {word}, {answer}.',
    // Italian
    italianTopic: '„{text}“ heißt „{means}“. Das gehört zu „{answer}“.',
    italianColourDay: '„{word}“ heißt „{answer}“.',
    italianNumber: '„{word}“ ist die {answer}.',
    italianPhrase: '„{word}“ heißt „{answer}“.',
    italianArticle: 'Es heißt „{full}“. Lern das Wort immer mit seinem Artikel.',
    italianPlural: 'Eins und viele: Aus „{word}“ wird „{answer}“.',
    italianVerb: '„{full}“ Das Verb richtet sich danach, wer etwas tut.',
    italianGrammar: '„{full}“ {rule}'
};

/** What the words of the topics mean that are in no word list. */
export const MEANS = {
    topic: {
        baby: 'Baby', cousin: 'Cousin', parents: 'Eltern', schoolbag: 'Schultasche', classroom: 'Klassenzimmer', football: 'Fußball', swimming: 'Schwimmen', reading: 'Lesen',
        dancing: 'Tanzen', riding: 'Reiten', skating: 'Skaten', cinema: 'Kino', hobby: 'Hobby', tennis: 'Tennis', Christmas: 'Weihnachten', Easter: 'Ostern', Halloween: 'Halloween',
        party: 'Party', balloon: 'Luftballon', invitation: 'Einladung', pound: 'Pfund', supermarket: 'Supermarkt'
    },
    italianTopic: {
        pasta: 'Nudeln', gelato: 'Eis', cugino: 'Cousin', figlio: 'Sohn', figlia: 'Tochter', quaderno: 'Heft', banco: 'Schulbank', zaino: 'Rucksack', braccio: 'Arm', capelli: 'Haare',
        dito: 'Finger', calza: 'Socke', maglietta: 'T-Shirt',
        asino: 'Esel', capra: 'Ziege', tigre: 'Tiger', giraffa: 'Giraffe', delfino: 'Delfin', zucchero: 'Zucker', insalata: 'Salat', biscotto: 'Keks', nipote: 'Enkelkind', marito: 'Ehemann',
        moglie: 'Ehefrau', compito: 'Aufgabe', gesso: 'Kreide', colla: 'Kleber', astuccio: 'Federmäppchen', alunno: 'Schüler', collo: 'Hals', gomito: 'Ellenbogen', mento: 'Kinn',
        cintura: 'Gürtel', maglione: 'Pullover', pigiama: 'Schlafanzug', cravatta: 'Krawatte'
    }
};
