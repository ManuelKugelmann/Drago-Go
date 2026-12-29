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
