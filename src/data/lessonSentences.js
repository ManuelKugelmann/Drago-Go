// Sentences and words for the lessons about whole sentences and about looking words up (src/lessons/scripts/{sentences,lookup}.js), written for this game. Few and clear on purpose.
export const TELL_ASK_CALL = [ // the same matter, told, asked and called
    ['Es schneit', 'Schneit es', 'Juhu, es schneit'], ['Der Ball ist weg', 'Wo ist der Ball', 'Oh nein, der Ball'], ['Tom kommt mit', 'Kommt Tom mit', 'Tom, komm schnell her'], ['Die Suppe ist heiß', 'Ist die Suppe heiß', 'Vorsicht, heiß'],
    ['Das Licht ist aus', 'Wer war am Licht', 'Hilfe, es ist dunkel'], ['Mia hat Geburtstag', 'Wie alt wird Mia', 'Alles Gute, Mia'], ['Der Zug hält hier', 'Wann hält der Zug', 'Halt, bleib stehen'], ['Wir haben gewonnen', 'Wer hat gewonnen', 'Hurra, gewonnen'],
];
export const WHAT_IT_DOES = [ // [kind of sentence, what it does, how one knows it, its sentences]
    ['Aussagesatz', 'erzählt', 'Er stellt etwas fest und endet ruhig.', ['Der Mond ist rund.', 'Eulen jagen nachts.', 'Tom fragt nach dem Weg.', 'Heute gibt es Suppe.']],
    ['Fragesatz', 'will etwas wissen', 'Man wartet auf eine Antwort.', ['Wo ist mein Heft?', 'Magst du Birnen?', 'Wann beginnt der Film?', 'Hast du Zeit?']],
    ['Aufforderungssatz', 'fordert auf', 'Jemand soll etwas tun.', ['Mach das Licht aus!', 'Hör gut zu!', 'Kommt alle herein!', 'Nimm einen Schirm mit!']],
    ['Ausrufesatz', 'staunt', 'Hier fragt niemand, und niemand soll etwas tun. Jemand freut oder wundert sich sehr.', ['Wie schön du singst!', 'Was für ein tolles Tor!', 'Wie groß du bist!', 'Was für ein Lärm!']],
];
export const TALKERS = [ // [who, how, what is said, what is asked]
    ['Mia', 'sagt', 'Ich habe Hunger', 'Was gibt es heute'], ['Tom', 'sagt', 'Das Essen ist da', 'Wer hat Hunger'], ['Lena', 'flüstert', 'Da sitzt ein Reh', 'Siehst du es'], ['Opa', 'meint', 'Es schneit bald', 'Wo ist mein Schal'],
    ['Emil', 'sagt', 'Ich komme später', 'Wartet ihr auf mich'], ['Nele', 'lacht', 'Das war lustig', 'Hast du das gesehen'], ['Paul', 'klagt', 'Mein Fuß tut weh', 'Wie weit ist es noch'], ['Ida', 'erzählt', 'Wir waren am See', 'Kennst du den See'],
];
export const HOW_JOINED = [ // [the word, what it names, the question to it, two words that make no sense there, its pairs of sentences]
    ['weil', 'den Grund', 'Warum?', ['damit', 'obwohl'], [['Ich bleibe im Bett', 'ich krank bin'], ['Sie lacht', 'der Witz gut ist'], ['Er ist müde', 'er schlecht schlief']]],
    ['damit', 'das Ziel', 'Wozu?', ['obwohl', 'weil'], [['Halt die Leiter fest', 'ich nicht falle'], ['Sprich lauter', 'dich alle hören'], ['Nimm eine Lampe mit', 'du etwas siehst']]],
    ['bevor', 'die Zeit', 'Was kommt zuerst?', ['obwohl', 'damit'], [['Wasch dir die Hände', 'du isst'], ['Schau nach links', 'du losgehst'], ['Es blitzt', 'es donnert']]],
    ['obwohl', 'einen Gegengrund', 'Passt das eigentlich zusammen?', ['damit', 'weil'], [['Er geht ohne Schirm', 'es regnet'], ['Sie friert nicht', 'es schneit'], ['Ich bin hungrig', 'ich eben gegessen habe']]],
];
export const SHADES = [ // [the field, how it is done, the word for it, two of the same field that mean something else]
    ['gehen', 'leise und heimlich gehen', 'schleichen', ['stapfen', 'marschieren']], ['gehen', 'gemütlich gehen', 'schlendern', ['marschieren', 'schleichen']], ['sagen', 'ganz leise sagen', 'flüstern', ['rufen', 'berichten']],
    ['sagen', 'sehr laut sagen', 'schreien', ['murmeln', 'flüstern']], ['essen', 'viel und schnell essen', 'verschlingen', ['naschen', 'knabbern']], ['essen', 'heimlich Süßes essen', 'naschen', ['speisen', 'löffeln']],
    ['sehen', 'lange und genau ansehen', 'betrachten', ['blinzeln', 'erblicken']], ['lachen', 'leise und hell lachen', 'kichern', ['brüllen', 'grinsen']], ['groß', 'sehr, sehr groß', 'riesig', ['länglich', 'breit']],
    ['klein', 'sehr, sehr klein', 'winzig', ['kurz', 'schmal']], ['schlafen', 'nur leicht schlafen', 'dösen', ['aufwachen', 'träumen']],
];
export const BREAK_RULES = [ // [rule of data/german-lookup.js, what is said about it]
    ['breakDouble', 'Zwei gleiche Konsonanten trennt man: But-ter.'], ['breakLast', 'Bei mehreren Konsonanten kommt nur der letzte in die neue Zeile: Gar-ten.'], ['breakSt', 'Auch s und t trennt man: Fens-ter.'],
    ['breakCk', 'Das ck bleibt aber zusammen: Zu-cker.'], ['breakCh', 'Auch ch und sch bleiben zusammen: Kü-che, Ta-sche.'],
];
