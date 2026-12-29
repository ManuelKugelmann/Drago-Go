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
    ['Ich lese', 'während', 'du kochst'], ['Tom übt', 'damit', 'er gewinnt'], ['Ich warte', 'bis', 'der Bus kommt'], ['Sie winkt', 'als', 'der Zug abfährt'],
];
export const THIRD_PERSON = [ // [the verb, with the s, what comes behind it]
    ['play', 'plays', 'football'], ['like', 'likes', 'apples'], ['read', 'reads', 'books'], ['sing', 'sings', 'songs'], ['drink', 'drinks', 'milk'], ['ride', 'rides', 'a bike'], ['live', 'lives', 'in a house'], ['eat', 'eats', 'bread'],
];
export const PAST_ED = [ // regular verbs of English: [now, earlier, what comes behind]
    ['play', 'played', 'football'], ['watch', 'watched', 'TV'], ['help', 'helped', 'my dad'], ['clean', 'cleaned', 'my room'], ['open', 'opened', 'the door'], ['visit', 'visited', 'my aunt'],
];
export const PERSONS = [ // regular verbs of German: [the verb, ich, du, er, what comes behind it]
    ['malen', 'male', 'malst', 'malt', 'ein Bild'], ['kochen', 'koche', 'kochst', 'kocht', 'Suppe'], ['singen', 'singe', 'singst', 'singt', 'ein Lied'], ['trinken', 'trinke', 'trinkst', 'trinkt', 'Milch'],
    ['suchen', 'suche', 'suchst', 'sucht', 'den Ball'], ['lernen', 'lerne', 'lernst', 'lernt', 'Englisch'], ['schreiben', 'schreibe', 'schreibst', 'schreibt', 'einen Brief'],
];
export const TOGETHER = [ // [the one word, the other, its article, both in one, how it is not written]
    ['Sonne', 'Blume', 'die', 'Sonnenblume', 'Sonneblume'], ['Apfel', 'Baum', 'der', 'Apfelbaum', 'Apfelsbaum'], ['Hund', 'Hütte', 'die', 'Hundehütte', 'Hundhütte'], ['Kind', 'Garten', 'der', 'Kindergarten', 'Kindgarten'],
    ['Tasche', 'Lampe', 'die', 'Taschenlampe', 'Taschelampe'], ['Schule', 'Haus', 'das', 'Schulhaus', 'Schulehaus'], ['Geburt', 'Tag', 'der', 'Geburtstag', 'Geburttag'], ['Suppe', 'Teller', 'der', 'Suppenteller', 'Suppeteller'],
];
export const CASES = [ // [the sentence with a "_", what belongs there, what does not, the case]
    ['_ Mond scheint hell.', 'Der', ['Den', 'Dem'], 'Nominativ'], ['Heute kommt _ Bus zu spät.', 'der', ['den', 'dem'], 'Nominativ'], ['Das Dach _ Hauses ist rot.', 'des', ['dem', 'das'], 'Genitiv'], ['Das Fell _ Bären ist weich.', 'des', ['dem', 'den'], 'Genitiv'],
    ['Wir helfen _ Mann.', 'dem', ['den', 'der'], 'Dativ'], ['Der Ball gehört _ Kind.', 'dem', ['das', 'des'], 'Dativ'], ['Ich sehe _ Hund.', 'den', ['der', 'dem'], 'Akkusativ'], ['Tim holt _ Korb.', 'den', ['der', 'dem'], 'Akkusativ'],
];
export const PARTS = [ // [who, what happens, where or when, the name of that]
    ['Die Katze', 'schläft', 'auf dem Sofa', 'Ortsangabe'], ['Mein Bruder', 'spielt', 'im Garten', 'Ortsangabe'], ['Der Drache', 'wohnt', 'in einer Höhle', 'Ortsangabe'],
    ['Der Bus', 'kommt', 'um acht Uhr', 'Zeitangabe'], ['Die Ferien', 'beginnen', 'am Montag', 'Zeitangabe'], ['Oma', 'kocht', 'jeden Abend', 'Zeitangabe'],
];
export const DONE_TO = [ // [who does it, what they do, to what, the third form, are there several]
    ['Der Bäcker', 'backt', 'Das Brot', 'gebacken', false], ['Das Kind', 'gießt', 'Die Blume', 'gegossen', false], ['Der Hund', 'sucht', 'Der Ball', 'gesucht', false],
    ['Der Gärtner', 'pflanzt', 'Die Bäume', 'gepflanzt', true], ['Die Klasse', 'putzt', 'Die Fenster', 'geputzt', true], ['Der Koch', 'schält', 'Die Äpfel', 'geschält', true],
];
export const THIRD_FORMS = [ // irregular verbs of English: [now, earlier, after have, what comes behind]
    ['see', 'saw', 'seen', 'a fox'], ['eat', 'ate', 'eaten', 'an apple'], ['write', 'wrote', 'written', 'a letter'], ['take', 'took', 'taken', 'a photo'], ['break', 'broke', 'broken', 'a cup'], ['do', 'did', 'done', 'the shopping'], ['drink', 'drank', 'drunk', 'some milk'],
];
