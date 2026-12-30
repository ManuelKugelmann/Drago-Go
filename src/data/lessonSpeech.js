// What the lessons about the first words and sentences of English and Italian show (src/lessons/scripts/speech.js), written for this game.
export const RELATED = { // words for pictures one can guess: [the word, what it is a relative of]
    english: [['apple', 'Apfel'], ['bread', 'Brot'], ['house', 'Haus'], ['milk', 'Milch'], ['honey', 'Honig'], ['book', 'Buch'], ['ice', 'Eis'], ['fire', 'Feuer'], ['stone', 'Stein'], ['pan', 'Pfanne'], ['bush', 'Busch'], ['bridge', 'Brücke'], ['lantern', 'Laterne'], ['carrot', 'Karotte'], ['bench', 'Bank']],
    italian: [['latte', 'Latte macchiato'], ['zucca', 'Zucchini'], ['pane', 'Panini'], ['limone', 'Limonade'], ['carota', 'Karotte'], ['lanterna', 'Laterne'], ['fungo', 'Pizza Funghi'], ['formaggio', 'Pizza quattro formaggi'], ['palla', 'Ball']],
};
export const NO_RELATIVE = { // words for pictures one cannot guess
    english: ['mushroom', 'onion', 'basket', 'bell', 'spoon', 'pumpkin', 'cloud', 'tree', 'fence', 'bucket', 'well', 'wheel', 'bag'],
    italian: ['uovo', 'cucchiaio', 'cesto', 'nuvola', 'albero', 'altalena', 'panchina', 'secchio', 'pozzo', 'ghiaccio', 'legno', 'pietra', 'ruota'],
};
export const DAYS = {
    english: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    italian: ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'],
};
export const DAY_TIPS = { // [the day in German, what is in its name, the day, two others]; the table that opens the lesson
    english: { table: [['*Sun*day', '*Sonn*tag'], ['*Mon*day', '*Mon*tag'], ['*Fri*day', '*Frei*tag']], say: 'Alle Tage enden auf -day, das heißt „Tag“. Der Anfang sagt, welcher es ist.',
        tips: [['Donnerstag', '„Thunder“ heißt Donner. Welcher Tag fängt genauso an?', 'Thursday', 'Tuesday', 'Saturday'], ['Sonntag', '„Sun“ heißt Sonne. Welcher Tag gehört ihr?', 'Sunday', 'Monday', 'Saturday'], ['Montag', '„Moon“ heißt Mond. Welcher Tag gehört ihm?', 'Monday', 'Sunday', 'Friday']] },
    italian: { table: [['lune*dì*', '*luna*: Mond'], ['marte*dì*', '*Marte*: Mars'], ['giove*dì*', '*Giove*: Jupiter']], say: 'Fünf Tage enden auf -dì, das heißt „Tag“. Vorne stecken der Mond und vier Planeten.',
        tips: [['Montag', '„Luna“ heißt Mond. Welcher Tag gehört ihm?', 'lunedì', 'venerdì', 'domenica'], ['Dienstag', '„Marte“ ist der Mars. Welcher Tag gehört ihm?', 'martedì', 'mercoledì', 'sabato'], ['Freitag', '„Venere“ ist die Venus. Welcher Tag gehört ihr?', 'venerdì', 'giovedì', 'lunedì']] },
};
export const MIXTURES = { // [one colour, another, what comes out of them, two others]
    english: [['blue', 'yellow', 'green', 'brown', 'pink'], ['red', 'yellow', 'orange', 'purple', 'green'], ['red', 'blue', 'purple', 'orange', 'yellow'], ['black', 'white', 'grey', 'brown', 'blue'], ['red', 'white', 'pink', 'purple', 'black']],
    italian: [['blu', 'giallo', 'verde', 'marrone', 'rosa'], ['rosso', 'giallo', 'arancione', 'viola', 'verde'], ['rosso', 'blu', 'viola', 'arancione', 'giallo'], ['nero', 'bianco', 'grigio', 'marrone', 'blu'], ['rosso', 'bianco', 'rosa', 'viola', 'nero']],
};
export const COUNTED = { // how numbers are made; someTens (up to 50), allTens, both (twenty-one ...): from which class on, as in the tasks
    english: { teens: ['thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], from: 13, tens: ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'], ones: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], join: '-', someTens: 4, allTens: 4, both: 4 },
    italian: { teens: ['undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'], from: 11, tens: ['venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta'], ones: ['uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove'], join: '', someTens: 3, allTens: 5, both: 6 },
};
export const TO_BE = { // [who, what comes behind it]
    one: [['My sister', 'happy'], ['The dog', 'hungry'], ['My teacher', 'nice'], ['The house', 'big'], ['My friend', 'here'], ['The cat', 'black']],
    many: [['The dogs', 'hungry'], ['My friends', 'here'], ['The birds', 'small'], ['Tom and Mia', 'happy'], ['My parents', 'nice'], ['The books', 'new']],
    asked: ['hungry', 'happy', 'tired', 'ready', 'from Italy'],
};
export const ANSWERS = { // [what somebody says, what that means, what one answers, a mark: only one of those that have the same]
    english: [['How are you?', 'So fragt man, wie es dir geht.', 'I’m fine, thanks.'], ['How old are you?', 'Mit „old“ fragt man nach dem Alter.', 'I’m nine.'], ['What’s your name?', '„Name“ heißt es auch im Deutschen.', 'I’m Tom.'], ['Where are you from?', '„Where“ fragt nach einem Ort.', 'I’m from Germany.'],
        ['Thank you!', 'Jemand bedankt sich bei dir.', 'You’re welcome.', 'kind'], ['I’m sorry.', 'Jemand entschuldigt sich.', 'That’s okay.', 'kind'], ['Goodbye!', 'Jemand verabschiedet sich.', 'See you tomorrow!']],
    italian: [['Come stai?', 'So fragt man, wie es dir geht.', 'Bene, grazie.'], ['Quanti anni hai?', '„Anni“ sind Jahre. Man fragt nach dem Alter.', 'Ho dieci anni.'], ['Come ti chiami?', 'Jemand will wissen, wie du heißt.', 'Mi chiamo Leo.'], ['Dove abiti?', '„Dove“ fragt nach einem Ort.', 'Abito a Roma.'],
        ['Grazie!', 'Jemand bedankt sich bei dir.', 'Prego!', 'kind'], ['Scusa!', 'Jemand entschuldigt sich.', 'Nessun problema!', 'kind'], ['Arrivederci!', 'Jemand verabschiedet sich.', 'A domani!']],
};
export const GOOD_WISHES = [ // Italian: [when one says it, the wish]
    ['Es ist Vormittag. Du kommst in den Laden.', 'buongiorno'], ['Es wird dunkel. Du kommst zu Besuch.', 'buonasera'], ['Du gehst schlafen.', 'buonanotte'], ['Alle sitzen am Tisch, das Essen ist da.', 'buon appetito'], ['Jemand fährt in die Ferien.', 'buon viaggio'], ['Jemand wird heute zehn.', 'buon compleanno'],
];
