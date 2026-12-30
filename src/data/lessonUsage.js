// Rows for the lessons about idioms, relative clauses, writing apart or together and kinds of text (src/lessons/scripts/usage.js), written for this game. Few and clear on purpose.
export const SCENES = [ // [what happens, what is asked, what that is, two other things, the picture for it, where to look for it]
    ['Es raschelt im Laub. Ida steht still und lauscht.', 'Was tut sie?', 'genau zuhören', ['laut singen', 'wegrennen'], 'die Ohren spitzen', 'Womit hört man?'],
    ['Tom sucht seine Mütze. Sie sitzt auf seinem Kopf!', 'Was ist ihm passiert?', 'etwas übersehen', ['etwas verraten', 'etwas kaufen'], 'Tomaten auf den Augen haben', 'Womit sieht man?'],
    ['Gleich tritt Lea auf. Ihr Herz klopft schnell.', 'Wie geht es ihr?', 'aufgeregt sein', ['müde sein', 'satt sein'], 'Lampenfieber haben', 'Was leuchtet auf einer Bühne?'],
    ['Ben steht oben auf dem Sprungturm und will nicht mehr.', 'Was ist los?', 'Angst bekommen', ['Hunger bekommen', 'Glück haben'], 'kalte Füße bekommen', 'Womit steht er auf dem Brett?'],
    ['Neles Turm fällt um. Sie fängt einfach neu an.', 'Was tut sie?', 'weitermachen', ['aufgeben', 'einschlafen'], 'am Ball bleiben', 'Denk an ein Spiel mit zwei Toren.'],
    ['Paul hielt es geheim. Nun sagt er, was im Paket ist.', 'Was tut er?', 'etwas verraten', ['etwas suchen', 'etwas kaufen'], 'die Katze aus dem Sack lassen', 'Welches Tier war gut versteckt?'],
    ['Der Bus ist weg, aber Oma kommt mit dem Auto vorbei.', 'Was passt dazu?', 'Glück haben', ['Angst bekommen', 'müde sein'], 'Schwein haben', 'Welches Tier gibt es zu Neujahr aus Marzipan?'],
];
export const JOINED = [ // [two sentences with the same noun, that noun, the two as one, the word that leads the clause, two others]
    ['Da bellt ein Hund.', 'Der Hund ist klein.', 'Hund', 'Da bellt ein Hund, _ klein ist.', 'der', ['den', 'dem']], ['Wo ist der Ball?', 'Den Ball warf Mia.', 'Ball', 'Wo ist der Ball, _ Mia warf?', 'den', ['der', 'dem']],
    ['Da kommt eine Frau.', 'Die Frau singt.', 'Frau', 'Da kommt eine Frau, _ singt.', 'die', ['der', 'das']], ['Hier ist das Buch.', 'Das Buch mag Tom.', 'Buch', 'Hier ist das Buch, _ Tom mag.', 'das', ['dem', 'der']],
    ['Da ist mein Freund.', 'Dem Freund half ich.', 'Freund', 'Da ist mein Freund, _ ich half.', 'dem', ['den', 'das']], ['Dort sitzt Oma.', 'Der Oma hilft Paul.', 'Oma', 'Dort sitzt Oma, _ Paul hilft.', 'der', ['den', 'das']],
    ['Ich sehe den Zug.', 'Der Zug hält hier.', 'Zug', 'Ich sehe den Zug, _ hier hält.', 'der', ['den', 'dem']], ['Sie malt ein Haus.', 'Das Haus ist rot.', 'Haus', 'Sie malt ein Haus, _ rot ist.', 'das', ['die', 'dem']],
];
export const DOING = [ // [the noun, the verb, a sentence where they stay apart, one where they are a noun]
    ['Rad', 'fahren', 'Wir wollen _.', 'Beim _ regnet es.'], ['Klavier', 'spielen', 'Sie kann gut _.', 'Das _ macht Spaß.'], ['Ski', 'fahren', 'Im Winter will ich _.', 'Zum _ braucht man Schnee.'],
    ['Fußball', 'spielen', 'Heute will ich _.', 'Das _ ist hier verboten.'], ['Auto', 'fahren', 'Mit 18 darf man _.', 'Beim _ singt er gern.'], ['Kuchen', 'backen', 'Heute will ich _.', 'Zum _ braucht man Eier.'],
    ['Musik', 'hören', 'Darf ich noch _?', 'Beim _ tanzt sie.'], ['Zeitung', 'lesen', 'Opa will jetzt _.', 'Beim _ ist er ganz still.'],
];
export const SIGNS = [ // [the kind of text, what gives it away, how to look for that, its beginnings, what might be said of it, too]
    ['Märchen', 'Zauber und Wunder', 'Kann das wirklich geschehen?', ['Da sprach der Spiegel: „Du hast einen Wunsch frei.“', 'Es war einmal ein König, der wurde zum Frosch.', 'Die Fee hob den Stab, und der Tisch deckte sich.']],
    ['Fabel', 'Tiere und eine Lehre', 'Wer handelt da? Und was lernt man daraus?', ['Die Maus half dem Löwen. Merke: Auch Kleine sind stark.', 'Der Hase schlief, die Schildkröte siegte. Eile mit Weile!', 'Der Fuchs lobte den Raben. Merke: Trau keinem Schmeichler.']],
    ['Sage', 'ein Ort, den es gibt', 'Kann man da heute noch hingehen?', ['Ein Riese warf den Felsen, der noch am See liegt.', 'So kam unser Berg zu seinem Namen: Zwergenstein.', 'In unserem Brunnen am Markt soll ein Nix gewohnt haben.'], 'Zauber und Wunder'],
    ['Bericht', 'nur, was geschah', 'Steht da, wann und wo es war?', ['Am Montag um 8 Uhr stießen am Markt zwei Räder zusammen.', 'Das Spiel am Samstag in Ulm endete 3 : 2.', 'Am 4. Mai öffnete die neue Bücherei am Markt.'], 'ein Ort, den es gibt'],
];

export const TURNED = [ // [a sentence, the same turned round, which one it is about, its noun, the attribute, what can go alone, the verb]
    ['Das Buch über Wale fehlt seit Mai.', 'Seit Mai fehlt das Buch über Wale.', 'Welches Buch', 'Buch', 'über Wale', 'seit Mai', 'fehlt'], ['Der kleine Hund bellt am Morgen.', 'Am Morgen bellt der kleine Hund.', 'Welcher Hund', 'Hund', 'kleine', 'am Morgen', 'bellt'],
    ['Das Dach der Schule glänzt heute.', 'Heute glänzt das Dach der Schule.', 'Welches Dach', 'Dach', 'der Schule', 'heute', 'glänzt'], ['Die Tür zum Keller klemmt heute.', 'Heute klemmt die Tür zum Keller.', 'Welche Tür', 'Tür', 'zum Keller', 'heute', 'klemmt'],
    ['Die alte Uhr tickt in der Nacht.', 'In der Nacht tickt die alte Uhr.', 'Welche Uhr', 'Uhr', 'alte', 'in der Nacht', 'tickt'], ['Der Mann mit Bart winkt am Ufer.', 'Am Ufer winkt der Mann mit Bart.', 'Welcher Mann', 'Mann', 'mit Bart', 'am Ufer', 'winkt'],
    ['Der Duft der Rose verfliegt bald.', 'Bald verfliegt der Duft der Rose.', 'Welcher Duft', 'Duft', 'der Rose', 'bald', 'verfliegt'], ['Der neue Koch singt am Abend.', 'Am Abend singt der neue Koch.', 'Welcher Koch', 'Koch', 'neue', 'am Abend', 'singt'],
];

export const LEARNED = [ // [what happened, what is asked about it, what one learns from it, what not, the proverb, a look at its picture]
    ['Ida übt jeden Tag Geige. Nun spielt sie ohne Fehler.', 'Warum ist sie so gut?', 'Wer übt, wird gut', ['Geigen sind leicht', 'Sie hatte Glück'], 'Übung macht den Meister.', 'Ida konnte es nicht von Anfang an. Was hat sie so weit gebracht?'],
    ['Tom sagt: „Der Hund hat mein Heft gefressen.“ Er hat gar keinen Hund.', 'Wie geht das wohl aus?', 'Lügen fliegen auf', ['Alle glauben ihm', 'Tom kauft ein Tier'], 'Lügen haben kurze Beine.', 'Wie weit kommt Tom wohl mit seiner Ausrede?'],
    ['Fünf Kinder malen ein Bild. Jedes übermalt, was die anderen malen.', 'Warum wird es nicht schön?', 'Zu viele stören', ['Es fehlt Farbe', 'Malen ist schwer'], 'Viele Köche verderben den Brei.', 'Was passiert, wenn alle zugleich im Topf rühren?'],
    ['Ben versteckt Mias Schuhe. Dann stolpert er selbst darüber.', 'Was lernt er daraus?', 'Bosheit rächt sich', ['Schuhe sind schwer', 'Suchen macht Spaß'], 'Wer andern eine Grube gräbt, fällt selbst hinein.', 'Ben wollte Mia ärgern. Wen hat es getroffen?'],
    ['Eine Kette sieht kostbar aus. Nach einer Woche ist sie grün.', 'Was lernt man daraus?', 'Der Schein trügt', ['Grün ist schön', 'Ketten sind teuer'], 'Es ist nicht alles Gold, was glänzt.', 'Sie sah kostbar aus. War sie es auch?'],
    ['Jeden Tag legt Emma zehn Cent zurück. Am Ende reicht es für ein Buch.', 'Was lernt man daraus?', 'Kleines zählt auch', ['Bücher sind billig', 'Sparen ist schwer'], 'Kleinvieh macht auch Mist.', 'Ein Huhn ist klein. Und viele Hühner zusammen?'],
];
