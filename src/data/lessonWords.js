// Sentences and words for the lessons about language (src/lessons/scripts/), written for this game. They are few and clear on purpose: a lesson shows the rule, the tasks bring the many cases.
export const COMPARED = [ // [how it is, more, most, "Der Hase ist", "die Schnecke": what it is compared with]
    ['schnell', 'schneller', 'schnellsten', 'Der Hase ist', 'die Schnecke'], ['klein', 'kleiner', 'kleinsten', 'Die Maus ist', 'der Hund'],
    ['leicht', 'leichter', 'leichtesten', 'Die Feder ist', 'der Stein'], ['hell', 'heller', 'hellsten', 'Die Sonne ist', 'der Mond'],
    ['laut', 'lauter', 'lautesten', 'Der Donner ist', 'der Regen'], ['tief', 'tiefer', 'tiefsten', 'Das Meer ist', 'der Bach'],
];
export const IN_TIME = [ // [just now, earlier, later]
    ['Ich laufe.', 'Ich lief.', 'Ich werde laufen.'], ['Wir singen.', 'Wir sangen.', 'Wir werden singen.'], ['Er schläft.', 'Er schlief.', 'Er wird schlafen.'],
    ['Sie lacht.', 'Sie lachte.', 'Sie wird lachen.'], ['Es regnet.', 'Es regnete.', 'Es wird regnen.'], ['Ich lese.', 'Ich las.', 'Ich werde lesen.'],
];
export const WHICH_THAT = [ // [the sentence with a "_", does "welches" fit]
    ['Das Haus, _ dort steht, ist alt.', true], ['Das Pferd, _ wiehert, hat Hunger.', true], ['Das Buch, _ ich lese, ist spannend.', true], ['Das Kind, _ dort lacht, heißt Mia.', true],
    ['Ich weiß, _ du kommst.', false], ['Er hofft, _ es schneit.', false], ['Wir glauben, _ Tom recht hat.', false], ['Schön, _ du da bist.', false],
];
export const CLAUSES = [ // [before the comma, the word that begins the clause, the rest]
    ['Ich bleibe zu Hause', 'weil', 'es regnet'], ['Wir gehen los', 'wenn', 'alle da sind'], ['Sie freut sich', 'dass', 'du anrufst'], ['Er läuft weiter', 'obwohl', 'er müde ist'],
    ['Ich lese', 'während', 'du kochst'], ['Tom übt', 'weil', 'er gewinnen will'], ['Ich warte', 'bis', 'der Bus kommt'], ['Sie winkt', 'als', 'der Zug abfährt'],
];
export const THIRD_PERSON = [ // [the verb, with the s, what comes behind it]
    ['play', 'plays', 'football'], ['like', 'likes', 'apples'], ['read', 'reads', 'books'], ['sing', 'sings', 'songs'], ['drink', 'drinks', 'milk'], ['ride', 'rides', 'to school'], ['live', 'lives', 'in a house'], ['eat', 'eats', 'bread'],
];
export const PAST_ED = [ // regular verbs of English: [now, earlier, what comes behind]
    ['play', 'played', 'football'], ['watch', 'watched', 'TV'], ['help', 'helped', 'my dad'], ['clean', 'cleaned', 'my room'], ['paint', 'painted', 'a picture'], ['visit', 'visited', 'my aunt'],
];
export const PERSONS = [ // regular verbs of German: [the verb, ich, du, er, what comes behind it]
    ['malen', 'male', 'malst', 'malt', 'ein Bild'], ['kochen', 'koche', 'kochst', 'kocht', 'Suppe'], ['singen', 'singe', 'singst', 'singt', 'ein Lied'], ['trinken', 'trinke', 'trinkst', 'trinkt', 'Milch'],
    ['suchen', 'suche', 'suchst', 'sucht', 'den Ball'], ['lernen', 'lerne', 'lernst', 'lernt', 'Englisch'], ['schreiben', 'schreibe', 'schreibst', 'schreibt', 'einen Brief'],
];
export const TOGETHER = [ // [the one word, the other, its article, both in one, how it is not written]
    ['Sonne', 'Blume', 'die', 'Sonnenblume', 'Sonneblume'], ['Apfel', 'Baum', 'der', 'Apfelbaum', 'Apfelsbaum'], ['Hund', 'Hütte', 'die', 'Hundehütte', 'Hundhütte'], ['Kind', 'Wagen', 'der', 'Kinderwagen', 'Kindwagen'],
    ['Tasche', 'Lampe', 'die', 'Taschenlampe', 'Taschelampe'], ['Schule', 'Haus', 'das', 'Schulhaus', 'Schulehaus'], ['Geburt', 'Tag', 'der', 'Geburtstag', 'Geburttag'], ['Suppe', 'Teller', 'der', 'Suppenteller', 'Suppeteller'],
];
export const CASES = [ // [the sentence with a "_", what belongs there, what does not, the case]
    ['_ Mond scheint hell.', 'Der', ['Den', 'Dem'], 'Nominativ'], ['Heute kommt _ Bus zu spät.', 'der', ['den', 'dem'], 'Nominativ'], ['Das Dach _ Hauses ist rot.', 'des', ['dem', 'das'], 'Genitiv'], ['Das Fell _ Bären ist weich.', 'des', ['dem', 'den'], 'Genitiv'],
    ['Wir helfen _ Mann.', 'dem', ['den', 'der'], 'Dativ'], ['Der Ball gehört _ Kind.', 'dem', ['das', 'des'], 'Dativ'], ['Ich sehe _ Hund.', 'den', ['der', 'dem'], 'Akkusativ'], ['Tim holt _ Korb.', 'den', ['der', 'dem'], 'Akkusativ'],
];
export const PARTS = [ // [who, what happens, where or when, the name of that]
    ['Die Katze', 'schläft', 'auf dem Sofa', 'Ortsangabe'], ['Mein Bruder', 'spielt', 'im Garten', 'Ortsangabe'], ['Der Drache', 'wohnt', 'in einer Höhle', 'Ortsangabe'],
    ['Der Bus', 'kommt', 'um acht Uhr', 'Zeitangabe'], ['Die Schule', 'beginnt', 'am Montag', 'Zeitangabe'], ['Oma', 'kocht', 'jeden Abend', 'Zeitangabe'],
];
export const DONE_TO = [ // [who does it, what they do, to what, the third form, are there several]
    ['Der Bäcker', 'backt', 'Das Brot', 'gebacken', false], ['Das Kind', 'gießt', 'Die Blume', 'gegossen', false], ['Der Hund', 'sucht', 'Der Ball', 'gesucht', false],
    ['Der Gärtner', 'pflanzt', 'Die Bäume', 'gepflanzt', true], ['Die Klasse', 'putzt', 'Die Fenster', 'geputzt', true], ['Der Koch', 'schält', 'Die Äpfel', 'geschält', true],
];
export const THIRD_FORMS = [ // irregular verbs of English: [now, earlier, after have, what comes behind]
    ['see', 'saw', 'seen', 'a fox'], ['eat', 'ate', 'eaten', 'an apple'], ['write', 'wrote', 'written', 'a letter'], ['take', 'took', 'taken', 'a photo'], ['break', 'broke', 'broken', 'a cup'], ['do', 'did', 'done', 'the shopping'], ['drink', 'drank', 'drunk', 'some milk'],
];
export const VOWEL_SWAPS = [ // [the word with a gap, its vowel, the other one, what comes out, a vowel that gives no word, what it is then]
    ['H_nd', 'a', 'u', 'Hand', 'e', 'ein Tier, das bellt'], ['H_se', 'a', 'o', 'Hase', 'e', 'etwas zum Anziehen'], ['T_nne', 'a', 'o', 'Tanne', 'e', 'etwas für den Müll'],
    ['W_nd', 'a', 'i', 'Wand', 'e', 'etwas, das weht'], ['B_ch', 'a', 'u', 'Bach', 'i', 'etwas zum Lesen'], ['R_nd', 'a', 'i', 'Rand', 'e', 'ein Tier auf der Weide'],
];
export const VOWEL_CLUES = { // words with one vowel in the middle: what they are, said without the word
    Hut: 'Er sitzt auf dem Kopf', Mond: 'Er scheint in der Nacht', Fisch: 'Er schwimmt im See', Bett: 'Darin schläfst du', Ball: 'Man kann ihn werfen', Topf: 'Darin kocht die Suppe', Nest: 'Darin liegen Eier',
    Dach: 'Es schützt das Haus vor Regen', Berg: 'Man klettert hinauf', Stern: 'Er leuchtet am Himmel', Milch: 'Sie kommt von der Kuh', Ring: 'Man trägt ihn am Finger', Sand: 'Man baut daraus eine Burg', Korb: 'Darin trägst du Äpfel',
    Tuch: 'Damit trocknest du dich ab', Kamm: 'Er macht die Haare glatt', Blitz: 'Er kommt vor dem Donner', Kuh: 'Sie gibt Milch', Frosch: 'Er quakt am Teich', Schiff: 'Es fährt auf dem Meer',
};
export const ALSO_CALLED = { Karte: 'LS', Teddy: 'BK', Milch: 'FG', Saft: 'FG', Brunnen: 'W', Eimer: 'W', Wolke: 'H', Tafel: 'S', Buch: 'H', Blumen: 'RT', Baum: 'L', Pilz: 'F' }; // pictures a child may call something else: letters that would be right, too
export const OPPOSED = [ // [word, its opposite, what both tell about, two other things to tell about]
    ['heiß', 'kalt', 'die Wärme', 'die Größe', 'die Zeit'], ['schwer', 'leicht', 'das Gewicht', 'die Farbe', 'die Zeit'], ['früh', 'spät', 'die Zeit', 'das Gewicht', 'die Farbe'], ['laut', 'leise', 'den Ton', 'den Preis', 'die Farbe'],
    ['schnell', 'langsam', 'das Tempo', 'das Alter', 'die Farbe'], ['alt', 'jung', 'das Alter', 'das Wetter', 'den Ton'], ['hell', 'dunkel', 'das Licht', 'das Gewicht', 'den Preis'], ['billig', 'teuer', 'den Preis', 'den Ton', 'das Wetter'], ['süß', 'sauer', 'den Geschmack', 'das Tempo', 'das Alter'],
];
export const WITH_UN = ['freundlich', 'sicher', 'ruhig', 'geduldig', 'gesund', 'höflich', 'gerecht', 'sichtbar', 'pünktlich', 'ordentlich'];
export const WORD_PARTS = [ // foreign words of parts: [word, part, what the part means]
    ['Export', 'ex', 'hinaus'], ['Import', 'im', 'hinein'], ['Monolog', 'mono', 'allein'], ['kooperieren', 'ko', 'gemeinsam'], ['anonym', 'an', 'ohne'], ['transparent', 'trans', 'hindurch'],
];
export const IN_PLACE = { // foreign words in a sentence that holds the German word just as well
    spontan: 'Wir fahren _ los.', optimal: 'Der Platz ist _.', identisch: 'Niemand sieht einen Unterschied: Die Taschen sind _.', exakt: 'Miss bitte _ nach!', komplett: 'Das Kartenspiel ist _.', flexibel: 'Zum Glück ist sie _.',
    arrogant: 'Er wirkt _.', diskret: 'Bitte bleib _!', effektiv: 'Sie hilft sofort: Die Übung ist _.', fair: 'Alle dürfen gleich lang spielen: Der Trainer ist _.', absurd: 'Ein Rad für Fische? Die Idee ist _.', kreativ: 'Jeder hat neue Ideen: Die Klasse ist _.', sensibel: 'Seine Haut ist _.',
};
export const MIXED_UP = [ // terms that are easily taken for each other: from which class, what tells them apart, [name, its mark, examples] twice
    { from: 9, sign: 'Denkt die Figur als „ich“, oder steht „er“ oder „sie“ da?', two: [['innerer Monolog', 'ich', ['Warum habe ich das nur gesagt?', 'Ich muss hier weg. Sofort!']], ['erlebte Rede', 'er, sie', ['Warum hatte sie das nur gesagt?', 'Er musste hier weg. Sofort!']]] },
    { from: 9, sign: 'Bedeuten die Wörter fast das Gleiche, oder sind sie Gegensätze?', two: [['Synonyme', 'fast gleich', ['schnell und rasch', 'Pferd und Ross', 'klug und schlau']], ['Antonyme', 'Gegensätze', ['schnell und langsam', 'Freund und Feind', 'klug und dumm']]] },
    { from: 9, sign: 'Wird nur gemeldet, oder sagt jemand seine Meinung?', two: [['Nachricht', 'meldet', ['Der Zug kam zwei Stunden zu spät.', 'Die Stadt baut ein neues Bad.']], ['Kommentar', 'meint', ['So darf es mit der Bahn nicht weitergehen!', 'Das neue Bad ist viel zu teuer.']]] },
    { from: 9, sign: 'Stehen die genauen Worte da, oder werden sie weitererzählt?', two: [['wörtliche Rede', 'genau so', ['Er sagt: „Ich komme.“', 'Sie ruft: „Ich habe Hunger!“']], ['indirekte Rede', 'weitererzählt', ['Er sagt, er komme.', 'Sie ruft, sie habe Hunger.']]] },
    { from: 9, sign: 'Reden hier Tiere, oder geht es um einen echten Ort?', two: [['Fabel', 'Tiere reden', ['Der Fuchs lobte die Stimme des Raben.', 'Der Löwe lachte über die Maus.']], ['Sage', 'echter Ort', ['Auf diesem Felsen am Rhein saß eine Frau.', 'Unter dem Berg dort schläft ein Kaiser.']]] },
    { from: 10, sign: 'Trägt ein Nomen den Satz, oder tut jemand etwas?', two: [['Nominalstil', 'Nomen', ['die Durchführung der Messung', 'nach Beendigung der Arbeit']], ['Verbalstil', 'Verben', ['Wir messen.', 'Wenn wir fertig sind, gehen wir.']]] },
    { from: 10, sign: 'Ist es die Geschichte außen herum, oder die mittendrin?', two: [['Rahmenerzählung', 'außen', ['Am Feuer begann der Alte zu erzählen.', 'Und so endete, was sie mir erzählte.']], ['Binnenerzählung', 'mittendrin', ['„Damals war ich zehn und wohnte am Meer …“', '„Es geschah vor hundert Jahren …“']]] },
];
export const STYLE_SIGNS = { // [what one asks the sentence, the help]
    'rhetorische Frage': ['Will hier jemand wirklich eine Antwort hören? Nein, sie steht schon fest.', 'Schau auf das Satzzeichen am Ende.'],
    Übertreibung: ['Kann das wörtlich stimmen? Nein, es ist viel zu groß oder viel zu viel.', 'Wer so spricht, macht aus einer Mücke einen Elefanten.'],
    Ironie: ['Schau, was wirklich los ist. Gemeint ist genau das Gegenteil.', 'So spricht man mit einem Augenzwinkern.'],
    Ellipse: ['Ist das ein ganzer Satz? Nein, etwas fehlt, und man versteht es trotzdem.', 'Der Name kommt aus dem Griechischen und heißt „Auslassung“.'],
    Alliteration: ['Hör auf die Anfänge der Wörter. Mehrere klingen gleich.', 'Mit welchem Buchstaben beginnen die Wörter?'],
    Anapher: ['Schau, womit jeder Teil beginnt. Es ist immer dasselbe Wort.', 'Der Name kommt aus dem Griechischen und heißt „Wiederaufnahme“.'],
    Antithese: ['Hier stehen sich zwei Dinge gegenüber, die Gegensätze sind.', 'Such zwei Wörter, die das Gegenteil voneinander sind.'],
    Klimax: ['Lies die Teile der Reihe nach. Jeder ist stärker als der davor.', 'Der Name kommt aus dem Griechischen und heißt „Leiter“.'],
    Euphemismus: ['Was ist wirklich gemeint? Etwas Unangenehmes, nur schön verpackt.', 'Sag es einmal ganz direkt. Klingt es dann schlechter?'],
    Oxymoron: ['Passen die beiden Teile zusammen? Nein, sie widersprechen sich und bilden doch einen Begriff.', 'Der Name kommt aus dem Griechischen und heißt „scharfsinnig-dumm“.'],
    Chiasmus: ['Vergleich beide Hälften. Die Reihenfolge ist in der zweiten umgedreht, wie bei einem X.', 'Der Name kommt vom griechischen Buchstaben Chi, der wie ein X aussieht.'],
};
export const REGISTER_SIGNS = { // [where it is heard, the help]
    Fachsprache: ['Dieses Wort gehört zu einem Fach und bedeutet dort etwas ganz Genaues.', 'Man hört es zum Beispiel im Unterricht, im Labor oder beim Arzt.'],
    Jugendsprache: ['Das sagt man gerade jetzt unter Freunden. In zehn Jahren klingt es vielleicht alt.', 'Würden deine Großeltern so sprechen?'],
    Dialekt: ['Das klingt nach einer Gegend: nach Küste, nach Bergen oder nach einer Stadt.', 'Ein paar hundert Kilometer weiter sagt man es anders.'],
    Amtsdeutsch: ['So steht es auf Formularen und in Briefen vom Amt: genau, aber umständlich.', 'Wie würdest du dasselbe beim Essen sagen? Viel kürzer!'],
    'gehobene Sprache': ['Das klingt feierlich, wie in einem alten Gedicht oder bei einer Rede.', 'Im Alltag sagt man dafür ein schlichteres Wort.'],
};
