// Sentences and words for the lessons about grammar from class 3 on (src/lessons/scripts/grammar.js, english.js, italian.js), written for this game: few and clear, as in lessonWords.js.
export const CHANGED = [ // verbs of German whose vowel changes: [the verb, now, yesterday, third form, its helper, what comes behind, both as nobody says them]
    ['gehen', 'gehe', 'ging', 'gegangen', 'bin', 'nach Hause', 'gehte', 'gegeht'], ['fangen', 'fange', 'fing', 'gefangen', 'habe', 'den Ball', 'fangte', 'gefangt'], ['lesen', 'lese', 'las', 'gelesen', 'habe', 'ein Buch', 'leste', 'gelest'],
    ['schreiben', 'schreibe', 'schrieb', 'geschrieben', 'habe', 'einen Brief', 'schreibte', 'geschreibt'], ['trinken', 'trinke', 'trank', 'getrunken', 'habe', 'ein Glas Milch', 'trinkte', 'getrinkt'], ['finden', 'finde', 'fand', 'gefunden', 'habe', 'eine Muschel', 'findete', 'gefindet'],
    ['laufen', 'laufe', 'lief', 'gelaufen', 'bin', 'zum See', 'laufte', 'gelauft'], ['singen', 'singe', 'sang', 'gesungen', 'habe', 'ein Lied', 'singte', 'gesingt'], ['schwimmen', 'schwimme', 'schwamm', 'geschwommen', 'bin', 'zum Ufer', 'schwimmte', 'geschwimmt'],
    ['helfen', 'helfe', 'half', 'geholfen', 'habe', 'meinem Bruder', 'helfte', 'gehelft'], ['fahren', 'fahre', 'fuhr', 'gefahren', 'bin', 'ans Meer', 'fahrte', 'gefahrt'],
];
export const STEMS = [ // [the stem, a verb, one of its family, two that only look like it]
    ['fahr', 'fahren', 'Fahrrad', ['Farbe', 'Faden']], ['spiel', 'spielen', 'Spielplatz', ['Spiegel', 'Spinne']], ['trink', 'trinken', 'Trinkglas', ['Trick', 'Treppe']], ['wohn', 'wohnen', 'Wohnung', ['Wolke', 'Wort']],
    ['schlaf', 'schlafen', 'Schlafsack', ['Schlange', 'Schloss']], ['les', 'lesen', 'Lesebuch', ['Leder', 'Leiter']], ['mal', 'malen', 'Malkasten', ['Mantel', 'Maus']], ['koch', 'kochen', 'Kochtopf', ['Korb', 'Kohle']],
];
export const UMLAUTS = [ // [written with ä or äu, where it comes from, what one might write]
    ['Bäcker', 'backen', 'Becker'], ['Läufer', 'laufen', 'Leufer'], ['Wärme', 'warm', 'Werme'], ['Bäume', 'Baum', 'Beume'], ['Kälte', 'kalt', 'Kelte'], ['Träume', 'Traum', 'Treume'],
];
export const DOUBLED = [ // [what it is, the word with a "_", its vowel, what belongs there, what does not]
    ['Damit isst du Suppe', 'Lö_el', 'ö', 'ff', 'f'], ['Sie scheint am Tag', 'So_e', 'o', 'nn', 'n'], ['Darin schwimmen Fische', 'Wa_er', 'a', 'ss', 's'], ['Dort oben ziehen Wolken', 'Hi_el', 'i', 'mm', 'm'], ['Davon isst du zu Mittag', 'Te_er', 'e', 'll', 'l'],
    ['Dort lernst du', 'Schu_e', 'u', 'l', 'll'], ['Er hat lange Ohren', 'Ha_e', 'a', 's', 'ss'], ['Sie wächst auf der Wiese', 'Blu_e', 'u', 'm', 'mm'], ['Damit riechst du', 'Na_e', 'a', 's', 'ss'],
];
export const LONGER = [ // [what it is, the word with a "_" at its end, longer, as nobody says it, the last letter, what one hears]
    ['Er bellt', 'Hun_', 'Hunde', 'Hunte', 'd', 't'], ['Darauf klettern Ziegen', 'Ber_', 'Berge', 'Berke', 'g', 'k'], ['Darin trägst du Äpfel', 'Kor_', 'Körbe', 'Körpe', 'b', 'p'], ['Dort stehen viele Bäume', 'Wal_', 'Wälder', 'Wälter', 'd', 't'],
    ['Es hängt an der Wand', 'Bil_', 'Bilder', 'Bilter', 'd', 't'], ['Er hat viele Wagen', 'Zu_', 'Züge', 'Züke', 'g', 'k'],
];
export const SHARP_S = [ // [what it is, the word with a "_", its vowel, is it long]
    ['Ganz unten am Bein', 'Fu_', 'u', true], ['Darauf fahren Autos', 'Stra_e', 'a', true], ['So schmeckt Honig', 'sü_', 'ü', true], ['Das Gegenteil von klein', 'gro_', 'o', true], ['Das tust du mit durstigen Blumen', 'gie_en', 'ie', true],
    ['Darin wohnt ein König', 'Schlo_', 'o', false], ['Er fließt ins Meer', 'Flu_', 'u', false], ['So ist alles nach dem Regen', 'na_', 'a', false], ['Ein Eichhörnchen vergräbt sie', 'Nu_', 'u', false], ['Darauf liegt nachts dein Kopf', 'Ki_en', 'i', false],
];
export const AGAIN_AGAINST = [ // [what it means, the rest of the word, is it "once more"]
    ['noch einmal sagen', '_holen', true], ['noch einmal treffen', '_sehen', true], ['etwas zurückbekommen', '_finden', true], ['anderer Meinung sein', '_sprechen', false], ['gegen etwas stark bleiben', '_stehen', false],
];
export const ASKED_PARTS = [ // [the sentence before, the part, the question for it, its name]
    ['Die Katze schläft', 'unter dem Bett', 'Wo?', 'Lokaladverbiale'], ['Das Rad steht', 'im Hof', 'Wo?', 'Lokaladverbiale'], ['Wir frühstücken', 'um sieben Uhr', 'Wann?', 'Temporaladverbiale'], ['Der Zug kommt', 'in zehn Minuten', 'Wann?', 'Temporaladverbiale'],
    ['Er spricht', 'sehr leise', 'Wie?', 'Modaladverbiale'], ['Sie malt', 'mit viel Geduld', 'Wie?', 'Modaladverbiale'], ['Das Spiel endet', 'wegen des Regens', 'Warum?', 'Kausaladverbiale'], ['Er fehlt', 'wegen der Grippe', 'Warum?', 'Kausaladverbiale'],
    ['Das Eis schmeckt', 'den Kindern', 'Wem?', 'Dativobjekt'], ['Ich helfe', 'meiner Oma', 'Wem?', 'Dativobjekt'], ['Der Hund holt', 'den Ball', 'Wen oder was?', 'Akkusativobjekt'], ['Wir suchen', 'den Schlüssel', 'Wen oder was?', 'Akkusativobjekt'],
];
export const LITTLE_WORDS = [ // sentences with one of each kind: [pronoun, verb, adverb, preposition, the noun behind it, conjunction, the rest]
    ['Er', 'schläft', 'heute', 'unter', 'dem Baum', 'weil', 'es warm ist'], ['Sie', 'wartet', 'jetzt', 'neben', 'der Tür', 'bis', 'du kommst'], ['Er', 'spielt', 'oft', 'hinter', 'dem Haus', 'während', 'wir lesen'],
    ['Sie', 'sitzt', 'gern', 'auf', 'dem Dach', 'obwohl', 'es regnet'], ['Wir', 'stehen', 'dort', 'vor', 'dem Tor', 'damit', 'man uns sieht'],
];
export const TELLING_CLAUSES = [ // [the main clause, its other half, what that tells, its name, from which class on]
    ['Er bleibt im Bett,', 'weil er krank ist', 'den Grund', 'Kausalsatz'], ['Wir setzen uns,', 'da wir müde sind', 'den Grund', 'Kausalsatz'], ['Sie rennt,', 'damit sie den Bus erreicht', 'das Ziel', 'Finalsatz'], ['Er übt,', 'damit er besser wird', 'das Ziel', 'Finalsatz'],
    ['Wir gehen los,', 'falls es aufhört zu regnen', 'die Bedingung', 'Konditionalsatz', 7], ['Ich helfe dir,', 'sofern du es willst', 'die Bedingung', 'Konditionalsatz', 7], ['Sie lacht,', 'obwohl sie verloren hat', 'den Gegengrund', 'Konzessivsatz', 7],
    ['Es regnete,', 'sodass der Weg nass wurde', 'die Folge', 'Konsekutivsatz', 7], ['Ich rief laut,', 'sodass sie mich hörte', 'die Folge', 'Konsekutivsatz', 7],
    ['Er ging,', 'nachdem er gegessen hatte', 'die Zeit', 'Temporalsatz'], ['Ich las,', 'während du schliefst', 'die Zeit', 'Temporalsatz'],
];
export const NOUN_CLAUSES = [['Der Hund, der bellt, …', 'Hund', 'bellt'], ['Das Rad, das im Hof steht, …', 'Rad', 'Hof'], ['Die Stadt, die am Meer liegt, …', 'Stadt', 'Meer']]; // [the beginning, the noun the clause belongs to, another word]
export const ONLY_THOUGHT = [ // [who, now, earlier, only thought, the sentence with a "_"]
    ['ich', 'habe', 'hatte', 'hätte', 'Wenn ich Zeit _, käme ich mit.'], ['ich', 'bin', 'war', 'wäre', 'Wenn ich groß _, käme ich hinauf.'], ['ich', 'kann', 'konnte', 'könnte', 'Wenn ich fliegen _, sähe ich das Meer.'],
    ['ich', 'weiß', 'wusste', 'wüsste', 'Wenn ich es _, wäre ich froh.'], ['es', 'gibt', 'gab', 'gäbe', 'Wenn es hier Eis _, bliebe ich.'], ['sie', 'kommt', 'kam', 'käme', 'Wenn sie heute _, gäbe es Kuchen.'],
];
export const TOLD_ON = [ // [the verb, just now, as it is told on, earlier, the sentence with a "_"]
    ['haben', 'hat', 'habe', 'hatte', 'Sie sagt, sie _ keine Zeit.'], ['kommen', 'kommt', 'komme', 'kam', 'Er sagt, er _ später.'], ['spielen', 'spielt', 'spiele', 'spielte', 'Sie schreibt, sie _ Geige.'],
    ['wissen', 'weiß', 'wisse', 'wusste', 'Er behauptet, er _ alles.'], ['wollen', 'will', 'wolle', 'wollte', 'Sie sagt, sie _ nach Hause.'], ['wohnen', 'wohnt', 'wohne', 'wohnte', 'Er erzählt, er _ am See.'],
];
export const MADE_NOUNS = [ // [the word, the noun, its article, nouns that do not exist]
    ['entscheiden', 'Entscheidung', 'die', ['Entscheidnis', 'Entscheidheit']], ['frei', 'Freiheit', 'die', ['Freikeit', 'Freinis']], ['möglich', 'Möglichkeit', 'die', ['Möglichheit', 'Möglichung']], ['erleben', 'Erlebnis', 'das', ['Erlebheit', 'Erlebkeit']],
    ['untersuchen', 'Untersuchung', 'die', ['Untersuchheit', 'Untersuchnis']], ['ehrlich', 'Ehrlichkeit', 'die', ['Ehrlichheit', 'Ehrlichung']], ['ergeben', 'Ergebnis', 'das', ['Ergebheit', 'Ergebkeit']], ['wachsen', 'Wachstum', 'das', ['Wachsheit', 'Wachsung']],
];
export const JUST_NOW = [ // English: [the verb, with -ing, what comes behind]
    ['play', 'playing', 'football'], ['read', 'reading', 'a book'], ['eat', 'eating', 'an apple'], ['wash', 'washing', 'the dishes'], ['drink', 'drinking', 'tea'], ['sing', 'singing', 'a song'],
];
export const CONDITIONS = [ // English: [who, the verb now, earlier, who then, what then]
    ['it', 'rains', 'rained', 'we', 'stay in'], ['he', 'works', 'worked', 'he', 'earn money'], ['she', 'comes', 'came', 'I', 'be happy'], ['he', 'knows', 'knew', 'he', 'tell us'], ['it', 'snows', 'snowed', 'they', 'go skiing'], ['she', 'asks', 'asked', 'I', 'help her'],
];
export const SAID = [ // English: [what Tom says, the verb told on, wrong ones, the rest]
    ['I am tired.', 'was', ['is', 'be'], 'tired'], ['I like tea.', 'liked', ['likes', 'like'], 'tea'], ['I have a dog.', 'had', ['has', 'have'], 'a dog'], ['I can swim.', 'could', ['can', 'cans'], 'swim'], ['I will come.', 'would', ['will', 'wills'], 'come'], ['I live here.', 'lived', ['lives', 'live'], 'there'],
];
export const NEVER = [['seen', 'such a beautiful view'], ['heard', 'such a strange story'], ['eaten', 'such a delicious meal'], ['felt', 'so happy']]; // English: [third form, the rest]
export const ITALIAN_ARTICLES = { il: ['libro', 'gatto', 'treno', 'tavolo'], la: ['casa', 'mela', 'luna', 'porta'], lo: ['zaino', 'studente', 'zoo', 'specchio'], 'l’': ['amico', 'acqua', 'isola', 'orologio'] };
export const ITALIAN_PLURALS = { o: [['libro', 'libri'], ['gatto', 'gatti'], ['letto', 'letti'], ['piatto', 'piatti'], ['treno', 'treni']], a: [['casa', 'case'], ['mela', 'mele'], ['porta', 'porte'], ['stella', 'stelle'], ['scuola', 'scuole']], e: [['cane', 'cani'], ['ponte', 'ponti'], ['fiume', 'fiumi'], ['mese', 'mesi']] };
export const ITALIAN_VERBS = [ // [the stem of a verb with -are, what comes behind]
    ['cant', 'una canzone'], ['parl', 'italiano'], ['guard', 'la TV'], ['ascolt', 'la radio'], ['compr', 'il pane'], ['port', 'lo zaino'],
];
export const ITALIAN_PAST = { avere: [['mangiato', 'la pizza', 'gegessen'], ['comprato', 'un libro', 'gekauft'], ['letto', 'un libro', 'gelesen'], ['visto', 'un film', 'gesehen'], ['bevuto', 'il latte', 'getrunken']], essere: [['andat', 'al mare'], ['arrivat', 'tardi'], ['tornat', 'a casa'], ['partit', 'presto'], ['uscit', 'di casa']] };
