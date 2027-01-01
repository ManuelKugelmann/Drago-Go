// Why an answer of a language task is the right one: what the child reads after it has missed the task twice (src/tasks/language.js fills it in).
// By the kind's id: one line, or one for each group. {answer}, {text}, {word}: of the task; {full}: the sentence with its gap filled; {capital}: the text with the noun written large.
// {means}: the word in German, from the word lists or from MEANS. {rule}: the rule of a grammar row (rules.js). {series}: the forms of a verb. {plain}, {second}: the two wrong answers. {part}: what stands in [ ].
// {gender}, {change}, {clapped}: src/tasks/noun-why.js; {joined}, {family}, {made}: src/tasks/word-why.js.
// Words that are translated need no line: what all the words that were shown mean is said by itself.
// One or two short sentences, at most 110 letters with everything filled in (tests/tasks-why.test.mjs).

export const WHY = {
    // German, Grundschule
    article: { der: 'Es heißt „der {text}“. {gender}', die: 'Es heißt „die {text}“. {gender}', das: 'Es heißt „das {text}“. {gender}' },
    pictureWord: '{says} Lies genau, bis zum letzten Buchstaben: {answer}.',
    pictureSentence: 'Lies noch einmal: „{full}“ Das stimmt.',
    pictureSound: '{says} „{word}“ fängt mit {answer} an.',
    syllables: 'Klatsch beim Sprechen mit: {clapped}',
    vowel: 'Sprich es ganz langsam: In „{word}“ hörst du ein {answer}.',
    rhyme: 'Sprich beide laut: {word}, {answer}. Hinten klingen sie gleich.',
    plural: '„{word}“ wird zu „{answer}“: {change}',
    wordKind: {
        Nomen: '„{text}“ ist ein Nomen: Davor passt der, die oder das, und man schreibt es groß.',
        Verb: '„{text}“ ist ein Verb: Es sagt, was jemand tut oder was geschieht.',
        Adjektiv: '„{text}“ ist ein Adjektiv: Es sagt, wie etwas ist.'
    },
    spelling: 'So schreibt man es: „{answer}“. {rule}',
    opposite: '„{word}“ und „{answer}“ sind Gegenteile. Eins sagt genau das Umgekehrte vom anderen.',
    compound: '{joined}',
    personForm: '„{full}“ {rule}',
    capital: '„{capital}“: {rule}',
    verbForm: '„{full}“ Merk dir die ganze Reihe: {series}.',
    comparison: '„{full}“ {rule}',
    wordFamily: '{family}',
    caseGap: '„{full}“ {rule}',
    sentencePart: {
        Subjekt: 'Frag: Wer oder was? „{part}“ ist das Subjekt.',
        'Prädikat': 'Frag: Was tut jemand? „{part}“ ist das Prädikat.',
        Objekt: 'Frag: Wem? Oder: Wen oder was? „{part}“ ist ein Objekt.',
        Ortsangabe: 'Frag: Wo, wohin oder woher? „{part}“ ist die Ortsangabe.',
        Zeitangabe: 'Frag: Wann oder wie lange? „{part}“ ist die Zeitangabe.'
    },
    tenseTime: {
        jetzt: 'Das Verb steht in der Gegenwart. Es passiert jetzt.',
        'früher': 'Das Verb steht in der Vergangenheit. Es ist schon früher passiert.',
        'später': 'Mit „werden“ spricht man von dem, was später kommt.'
    },
    // German, Gymnasium
    tense: {
        'Präsens': 'Präsens: ich gehe. So sagt man, was jetzt geschieht oder immer so ist.',
        'Präteritum': 'Präteritum: ich ging. So erzählt und berichtet man von früher.',
        Perfekt: 'Perfekt: ich bin gegangen, ich habe gelacht. „Sein“ oder „haben“ steht im Präsens.',
        Plusquamperfekt: 'Plusquamperfekt: ich war gegangen, ich hatte gelacht. „Sein“ oder „haben“ steht im Präteritum.',
        'Futur I': 'Futur I: ich werde gehen. „Werden“ steht mit dem Infinitiv.',
        'Futur II': 'Futur II: ich werde gegangen sein. Zu „werden“ gehören das Partizip und „sein“ oder „haben“.'
    },
    wordKindMore: {
        Pronomen: '„{text}“ ist ein Pronomen: Es steht für ein Nomen oder begleitet es.',
        'Präposition': '„{text}“ ist eine Präposition: Sie steht bei einem Nomen und zeigt ein Verhältnis.',
        Konjunktion: '„{text}“ ist eine Konjunktion: Sie verbindet Wörter oder Sätze.',
        Adverb: '„{text}“ ist ein Adverb: Es sagt, wann, wo, wie oder warum etwas geschieht.',
        Numerale: '„{text}“ ist ein Numerale: Es nennt eine Zahl oder Menge.'
    },
    sentencePartMore: {
        Dativobjekt: 'Frag: Wem? „{part}“ ist das Dativobjekt.',
        Akkusativobjekt: 'Frag: Wen oder was? „{part}“ ist das Akkusativobjekt.',
        Lokaladverbiale: 'Frag: Wo, wohin oder woher? „{part}“ ist ein Lokaladverbiale.',
        Temporaladverbiale: 'Frag: Wann, wie lange oder wie oft? „{part}“ ist ein Temporaladverbiale.',
        Modaladverbiale: 'Frag: Wie oder womit? „{part}“ ist ein Modaladverbiale.',
        Kausaladverbiale: 'Frag: Warum? „{part}“ ist ein Kausaladverbiale.'
    },
    comma: '„{comma}“ {rule}',
    clauseKind: {
        Relativsatz: 'Er beschreibt das Nomen davor. Vorn steht ein Relativpronomen: der, die, das, den oder „in der“.',
        Temporalsatz: 'Er sagt, wann etwas ist: als, wenn, während, bevor, nachdem.',
        Kausalsatz: 'Er nennt den Grund: weil oder da.',
        Finalsatz: 'Er nennt ein Ziel: damit.',
        Konditionalsatz: 'Er nennt eine Bedingung: wenn, falls oder sofern.',
        Konzessivsatz: 'Er nennt etwas, das trotzdem nicht hindert: obwohl oder obgleich.',
        Konsekutivsatz: 'Er nennt eine Folge: sodass, oder erst „so“ und dann „dass“.'
    },
    passive: '„{full}“ {rule}',
    dasDass: {
        das: 'Eins davon passt hier: „dieses“, „jenes“ oder „welches“. Dann schreibt man „das“ mit einem s.',
        Das: 'Hier passt auch „dieses“ oder „jenes“. Dann schreibt man „Das“ mit einem s.',
        dass: '„Dieses“ oder „welches“ passt hier nicht. Dann schreibt man „dass“ mit ss.',
        Dass: '„Dieses“ oder „welches“ passt hier nicht. Dann schreibt man „Dass“ mit ss.'
    },
    subjunctive: '„{full}“ Also „{answer}“ statt „{plain}“: {rule}',
    foreignWord: '„{word}“ bedeutet „{answer}“.',
    figure: {
        Personifikation: 'Ein Ding tut etwas, das sonst Menschen tun: eine Personifikation.',
        Vergleich: 'Zwei Dinge werden mit „wie“ verglichen: ein Vergleich.',
        Metapher: 'Ein Bild steht für etwas anderes, ganz ohne „wie“: eine Metapher.'
    },
    term: 'Merk dir „{answer}“. „{other}“ ist etwas anderes ({otherIs}).',
    styleDevice: {
        'rhetorische Frage': 'Auf diese Frage erwartet niemand eine Antwort: eine rhetorische Frage.',
        'Übertreibung': 'Das ist viel mehr, als wahr sein kann: eine Übertreibung.',
        Ironie: 'Gemeint ist das Gegenteil: Ironie.',
        Ellipse: 'Im Satz fehlen Teile, und man versteht ihn trotzdem: eine Ellipse.',
        Alliteration: 'Mehrere Wörter beginnen mit demselben Laut: eine Alliteration.',
        Anapher: 'Sätze oder Satzteile beginnen mit demselben Wort: eine Anapher.',
        Antithese: 'Zwei Gegensätze stehen einander gegenüber: eine Antithese.',
        Klimax: 'Es steigert sich Schritt für Schritt: eine Klimax.',
        Euphemismus: 'Etwas Unangenehmes klingt hier schöner, als es ist: ein Euphemismus.',
        Oxymoron: 'Zwei Wörter, die sich widersprechen, bilden einen Begriff: ein Oxymoron.',
        Chiasmus: 'Der zweite Teil dreht die Wortstellung des ersten um: ein Chiasmus.'
    },
    register: {
        Fachsprache: 'So spricht man in einem Fach oder Beruf: Fachsprache.',
        Jugendsprache: 'So reden Jugendliche untereinander: Jugendsprache.',
        Dialekt: 'So spricht man in einer Gegend: Dialekt.',
        Amtsdeutsch: 'So schreiben Ämter und Behörden: Amtsdeutsch.',
        'gehobene Sprache': 'So klingt es feierlich oder dichterisch: gehobene Sprache.'
    },
    nominalisation: 'Zu „{word}“ gehört „{answer}“. {rule}',
    alphabet: 'Im ABC kommt es so: {row}.',
    dictionary: '„{answer}“ steht vor „{word}“: Der {nth} Buchstabe entscheidet, wie im ABC.',
    endMark: {
        Punkt: 'Hier wird etwas erzählt. Am Ende steht ein Punkt.',
        Fragezeichen: 'Hier wird etwas gefragt. Am Ende steht ein Fragezeichen.',
        Ausrufezeichen: 'Hier wird gerufen, gewünscht oder befohlen. Am Ende steht ein Ausrufezeichen.'
    },
    sentenceKind: {
        Aussage: 'Er erzählt oder stellt etwas fest: eine Aussage, also ein Aussagesatz.',
        Frage: 'Er will etwas wissen, und am Ende steht ein Fragezeichen: eine Frage, also ein Fragesatz.',
        Aufforderung: 'Jemand soll etwas tun, und das Verb steht vorn: eine Aufforderung, also ein Aufforderungssatz.',
        Ausruf: 'Jemand staunt, freut sich oder ärgert sich: ein Ausruf, also ein Ausrufesatz.'
    },
    quoteMarks: '{rule}',
    joinWord: {
        weil: '„weil“ nennt den Grund. Frag: Warum?', damit: '„damit“ nennt das Ziel. Frag: Wozu?', obwohl: '„obwohl“ sagt: Es geschieht trotzdem.',
        bevor: '„bevor“ sagt, was danach kommt. Frag: Wann?', nachdem: '„nachdem“ sagt, was vorher war. Frag: Wann?', aber: '„aber“ nennt einen Gegensatz.',
        oder: '„oder“ lässt die Wahl zwischen zweien.', und: '„und“ verbindet zwei Dinge, die beide gelten.', dass: '„dass“ sagt, was man weiß, hofft oder merkt.',
        ob: '„ob“ steht da, wo man nicht weiß: ja oder nein?', sondern: '„sondern“ steht nach „nicht“ oder „kein“ und nennt das Richtige.', wenn: '„wenn“ nennt eine Bedingung oder etwas, das immer wieder geschieht.',
        bis: '„bis“ nennt das Ende. Frag: Wie lange?', als: '„als“ nennt eine Zeit, die einmal war. Frag: Wann?', während: '„während“ sagt: Beides geschieht zur gleichen Zeit.',
        sobald: '„sobald“ sagt: gleich danach. Frag: Wann?', sodass: '„sodass“ nennt die Folge.', falls: '„falls“ nennt eine Bedingung: nur dann.', noch: 'Es gehört zusammen: weder … noch.',
        desto: 'Es gehört zusammen: je … desto.', seit: '„seit“ nennt den Anfang. Frag: Seit wann?', indem: '„indem“ sagt, wie man etwas macht.', sofern: '„sofern“ nennt eine Bedingung: nur dann.'
    },
    wordField: '„{word}“ gehört zum Wortfeld „{answer}“.',
    wordBreak: '{word}: {answer}. {rule}',
    idiom: '„{word}“ heißt: {answer}.',
    relativeWord: '„{full}“ {rule}',
    proverb: '„{word}“ bedeutet: {answer}.',
    attribute: 'Das Attribut ist „{answer}“. {rule}',
    apartOrNot: 'Man schreibt „{answer}“. {rule}',
    argument: {
        Behauptung: 'Er sagt, was jemand meint: eine Behauptung.',
        'Begründung': 'Er sagt, warum das so ist: eine Begründung.',
        Beispiel: 'Da wird ein einzelner Fall erzählt, keine Meinung und kein Grund: ein Beispiel.'
    },
    textKind: {
        'Märchen': 'Zauber, Wünsche, drei Proben oder „Es war einmal“: ein Märchen.',
        Fabel: 'Tiere handeln wie Menschen, und man lernt etwas daraus: eine Fabel.',
        Sage: 'Sie erzählt von einem Ort, den es wirklich gibt: eine Sage.',
        Ballade: 'Ein Gedicht, das eine spannende Geschichte erzählt: eine Ballade.',
        Bericht: 'Er sagt sachlich, was wann und wo geschah: ein Bericht.',
        Anleitung: 'Sie sagt Schritt für Schritt, was zu tun ist: eine Anleitung.'
    },
    // English
    topic: '„{text}“ heißt „{means}“. Das gehört zu „{answer}“.',
    colourDay: '„{word}“ heißt „{answer}“.',
    numberWord: '„{word}“ ist die {answer}.{made}',
    englishPicture: '{answer} = {german}.',
    englishSentence: '„{full}“ heißt: {german}',
    phrase: 'So sagt man es: „{full}“',
    grammar: '„{full}“ {rule}',
    irregularPast: '„{word}“ ist unregelmäßig. Merk dir die Reihe: {series}.',
    participle: '„{full}“ {rule}',
    // Italian
    italianTopic: '„{text}“ heißt „{means}“. Das gehört zu „{answer}“.',
    italianColourDay: '„{word}“ heißt „{answer}“.',
    italianNumber: '„{word}“ ist die {answer}.{made}',
    italianPicture: '{answer} = {german}.',
    italianSentence: '„{full}“ heißt: {german}',
    italianPhrase: '„{word}“ heißt „{answer}“.',
    italianArticle: 'Es heißt „{full}“. {rule}',
    italianPlural: 'Aus „{word}“ wird „{answer}“. {rule}',
    italianVerb: '„{full}“ {rule}',
    italianGrammar: '„{full}“ {rule}'
};

/** What the words of the topics mean that are in no word list. */
export const MEANS = {
    topic: {
        baby: 'Baby', cousin: 'Cousin', parents: 'Eltern', schoolbag: 'Schultasche', classroom: 'Klassenzimmer', football: 'Fußball', swimming: 'Schwimmen', reading: 'Lesen',
        dancing: 'Tanzen', riding: 'Reiten', skating: 'Skaten', cinema: 'Kino', hobby: 'Hobby', tennis: 'Tennis', Christmas: 'Weihnachten', Easter: 'Ostern', Halloween: 'Halloween',
        party: 'Party', balloon: 'Luftballon', invitation: 'Einladung', pound: 'Pfund', supermarket: 'Supermarkt', hen: 'Huhn',
        goat: 'Ziege', donkey: 'Esel', tiger: 'Tiger', hedgehog: 'Igel', squirrel: 'Eichhörnchen', giraffe: 'Giraffe', kangaroo: 'Känguru', grandparents: 'Großeltern', mum: 'Mama',
        dad: 'Papa', son: 'Sohn', daughter: 'Tochter', wife: 'Ehefrau', blackboard: 'Tafel', lesson: 'Schulstunde', pupil: 'Schüler', skiing: 'Skifahren', fishing: 'Angeln', camping: 'Zelten',
        hiking: 'Wandern', basketball: 'Basketball', chess: 'Schach', picnic: 'Picknick', costume: 'Kostüm', fireworks: 'Feuerwerk', carnival: 'Fasching', wedding: 'Hochzeit',
        glue: 'Kleber', painting: 'Malen', playground: 'Pausenhof', customer: 'Kunde', sugar: 'Zucker', biscuit: 'Keks'
    },
    italianTopic: {
        pasta: 'Nudeln', gelato: 'Eis', cugino: 'Cousin', figlio: 'Sohn', figlia: 'Tochter', quaderno: 'Heft', banco: 'Schulbank', zaino: 'Rucksack', braccio: 'Arm', capelli: 'Haare',
        dito: 'Finger', calza: 'Socke', maglietta: 'T-Shirt',
        asino: 'Esel', capra: 'Ziege', tigre: 'Tiger', giraffa: 'Giraffe', delfino: 'Delfin', zucchero: 'Zucker', insalata: 'Salat', biscotto: 'Keks', nipote: 'Enkelkind', marito: 'Ehemann',
        moglie: 'Ehefrau', compito: 'Aufgabe', gesso: 'Kreide', colla: 'Kleber', astuccio: 'Federmäppchen', alunno: 'Schüler', collo: 'Hals', gomito: 'Ellenbogen', mento: 'Kinn',
        cintura: 'Gürtel', maglione: 'Pullover', pigiama: 'Schlafanzug', cravatta: 'Krawatte'
    }
};
