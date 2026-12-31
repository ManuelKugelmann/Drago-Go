// Rows for the German task kinds about whole sentences: the mark at the end, kinds of sentences, direct speech, connecting words (wired up in tasks/german-1-4.js), written for this game.
const grouped = (group, sentences) => sentences.split('|').map((text) => ({ text, group }));

// Without their mark. Only sentences that can end in one way: what is told is told calmly, what is called is really called.
export const END_MARK_NAMES = ['Punkt', 'Fragezeichen', 'Ausrufezeichen'];
export const END_MARKS = [
    ...grouped('Punkt', 'Die Katze schläft auf dem Sofa|Im Winter ist es kalt|Mein Bruder heißt Tom|Wir essen heute Nudeln|Der Bus fährt um acht Uhr|Im Garten blühen Tulpen|Oma liest die Zeitung|Der Igel frisst Käfer|'
        + 'Am Montag haben wir Sport|Das Buch liegt im Regal|Der Mond ist rund|Lena malt ein Bild|Die Kuh steht auf der Weide|Papa kocht eine Suppe|Das Auto ist blau|Morgen kommt mein Onkel|Im Teich schwimmen Fische|'
        + 'Die Blätter fallen vom Baum|Mein Hund heißt Bello|Wir wohnen im zweiten Stock'),
    ...grouped('Fragezeichen', 'Wie heißt du|Wo wohnst du|Wann kommt der Bus|Was isst du gern|Wer hat den Ball|Kommst du mit|Hast du einen Hund|Warum lachst du|Wie spät ist es|Darf ich mitspielen|Wohin geht ihr|'
        + 'Magst du Äpfel|Ist das dein Heft|Welche Farbe magst du|Woher kommst du|Wie alt ist dein Bruder|Kannst du schon schwimmen|Regnet es draußen|Habt ihr Hunger|Wem gehört der Schuh'),
    ...grouped('Ausrufezeichen', 'Hilfe|Achtung, ein Auto|Au, das tut weh|Halt, bleib stehen|Juhu, wir haben gewonnen|Pass auf|Hurra, Ferien|Alles Gute zum Geburtstag|Vorsicht, heiß|Igitt, so ein klebriges Zeug|'
        + 'Los, schnell weg hier|Ruhe jetzt|Oh nein, mein Eis|Psst, seid leise|Stopp, es ist rot|Toll gemacht|Frohe Weihnachten|Komm sofort her|Juhu, es schneit|Was für ein Glück'),
];

// Short names: "Aufforderungssatz" is too long for a gate or a sign in the games; the lesson says the whole ones, too.
export const SENTENCE_KIND_NAMES = ['Aussage', 'Frage', 'Aufforderung', 'Ausruf'];
export const SENTENCE_KINDS = [
    ...grouped('Aussage', 'Der Drache schläft in seinem Nest.|Im Herbst fallen die Blätter.|Meine Schwester spielt Flöte.|Der Zug hält in Augsburg.|Bienen sammeln Nektar.|Am Samstag backen wir Brot.|'
        + 'Ich weiß, wo der Schlüssel liegt.|Tom fragt nach dem Weg.|Der Film beginnt um acht.|Eulen jagen in der Nacht.|Das Wasser im See ist warm.|Wir gehen heute ins Museum.|Sie wollte wissen, wie spät es ist.|Auf dem Berg liegt Schnee.'),
    ...grouped('Frage', 'Wo ist mein Rucksack?|Hast du das Fenster zugemacht?|Wie lange dauert der Film?|Wer kommt heute zu Besuch?|Könnt ihr mich schon sehen?|Fährt dieser Bus zum Bahnhof?|Warum ist der Himmel blau?|'
        + 'Darf ich mir ein Heft leihen?|Wie weit ist es bis zum See?|Welches Tier schläft im Winter?|Weißt du, wo Lena ist?|Seit wann spielst du Geige?|Ist noch Kuchen da?|Wessen Jacke ist das?'),
    ...grouped('Aufforderung', 'Mach bitte das Licht aus!|Räum dein Zimmer auf!|Gib mir bitte das Salz.|Kommt alle herein!|Lies den Text noch einmal!|Stell das Rad in die Garage!|Hör gut zu!|Nimm einen Schirm mit!|'
        + 'Vergiss deine Brotzeit nicht!|Wartet hier auf mich!|Schreib den Satz ab!|Gieß bitte die Blumen.|Zieh deine Schuhe an!|Teilt euch den Kuchen!'),
    ...grouped('Ausruf', 'Wie schön du singst!|Was für ein tolles Tor!|Ist das kalt hier!|So ein Glück!|Wie groß du geworden bist!|Was für eine Überraschung!|Wie herrlich das schmeckt!|Was für ein Lärm!|'
        + 'Welch ein Sonnenuntergang!|Wie schnell die Zeit vergeht!|War das ein Spaß!|Was bist du mutig!|Ist der Welpe süß!|So ein Pech!'),
];

// Direct speech: one mark is missing. A row's rule says where who speaks is named, or how it is said.
const spoken = (rule, right, wrong, from, sentences) => sentences.split('|').map((text) => ({ text, forms: [right, ...wrong], rule, from }));
export const QUOTE_MARKS = [
    ...spoken('quoteBefore', 'Doppelpunkt', ['Komma', 'Punkt'], 3, 'Nele ruft ___ „Der Bus kommt!“|Paul fragt ___ „Ist noch Suppe da?“|Opa meint ___ „Bald wird es warm.“|Ida kichert ___ „Das kitzelt.“|Die Ärztin sagt ___ „Tief einatmen, bitte.“|Emil staunt ___ „So viele Sterne!“|'
        + 'Mia sagt ___ „Ich habe Hunger.“|Tom fragt ___ „Wo ist mein Heft?“|Der Lehrer ruft ___ „Kommt bitte herein!“|Oma erzählt ___ „Hier war einmal ein See.“|Lena flüstert ___ „Da sitzt ein Reh.“|'
        + 'Papa antwortet ___ „Das Essen ist fertig.“|Das Kind jubelt ___ „Gewonnen!“|Der Drache brummt ___ „Ich bin müde.“|Jana fragt ___ „Wann fährt der Bus?“|Der Trainer sagt ___ „Morgen spielen wir.“|Ben murmelt ___ „Ich weiß es nicht.“|Mama bittet ___ „Hilf mir tragen.“'),
    ...spoken('quoteAfter', 'Komma', ['Doppelpunkt', 'Punkt'], 3, '„Der Kuchen ist im Ofen“ ___ sagt Oma.|„Ich kann schon tauchen“ ___ erzählt Ida.|„Das schaffen wir“ ___ meint Mia.|„Es riecht nach Regen“ ___ brummt der Drache.|„Ich war das nicht“ ___ beteuert Tom.|'
        + '„Ich habe Hunger“ ___ sagt Mia.|„Da sitzt ein Reh“ ___ flüstert Lena.|„Das Essen ist fertig“ ___ sagt Papa.|„Ich bin müde“ ___ brummt der Drache.|„Morgen schneit es“ ___ meint Opa.|'
        + '„Das Heft gehört mir“ ___ sagt Tom.|„Wir fahren ans Meer“ ___ erzählt Jana.|„Ich weiß es nicht“ ___ murmelt Ben.|„Hier war ich schon“ ___ sagt Emil.|„Das war knapp“ ___ lacht Nele.|„Mein Fuß tut weh“ ___ klagt Paul.|„Der Zug kommt gleich“ ___ sagt Ida.'),
    ...spoken('quoteAsked', 'Fragezeichen', ['Punkt', 'Komma'], 3, '„Wo ist mein Heft ___“, fragt Tom.|„Kommst du mit ___“, fragt Mia.|„Wann fährt der Bus ___“, will Jana wissen.|„Wer hat gewonnen ___“, fragt Opa.|„Schläfst du schon ___“, flüstert Lena.|'
        + '„Was kostet das Eis ___“, fragt Emil.|„Darf ich mitspielen ___“, fragt Nele.|„Wie heißt dein Hund ___“, fragt Paul.|„Hast du Hunger ___“, fragt Papa.|„Warum lachst du ___“, fragt Ida.|'
        + '„Ist hier noch frei ___“, fragt Ben.|„Wo wohnt der Igel ___“, fragt Lena.|„Was liest du da ___“, fragt Oma.|„Hast du mein Rad gesehen ___“, fragt Tom.|„Wie tief ist der See ___“, fragt Mia.'),
    ...spoken('quoteCalled', 'Ausrufezeichen', ['Punkt', 'Komma'], 3, '„Pass auf ___“, ruft Mia.|„Hilfe ___“, schreit Tom.|„Wir haben gewonnen ___“, jubelt Nele.|„Halt, stehen bleiben ___“, ruft der Polizist.|„Kommt schnell her ___“, ruft Lena.|'
        + '„Juhu, es schneit ___“, ruft Ben.|„Achtung, ein Auto ___“, warnt Opa.|„Lass das ___“, schimpft Paul.|„Seid leise ___“, zischt Ida.|'
        + '„Juhu, Ferien ___“, jubelt Ida.|„Vorsicht, Stufe ___“, warnt Papa.|„Stopp, es ist rot ___“, ruft Oma.|„Komm sofort runter ___“, ruft Mama.|„Oh nein, mein Eis ___“, ruft Emil.'),
    ...spoken('quoteSplit', 'Komma', ['Doppelpunkt', 'Punkt'], 5, '„Ich komme“, sagt Mia ___ „aber erst später.“|„Bei Regen“, sagt Opa ___ „bleiben wir hier.“|„Das ist“, sagt Tom ___ „mein neues Rad.“|„Gestern“, erzählt Ida ___ „war ich im Zoo.“|'
        + '„Ich glaube“, sagt Ben ___ „da kommt jemand.“|„Wir fahren“, sagt Papa ___ „erst am Abend.“|„Heute“, ruft Lena ___ „gibt es Eis!“|„Bleib hier“, rät Oma ___ „wenn es regnet.“|„Der Hund“, erklärt Nele ___ „heißt Bello.“'),
];

// Which word joins the two parts: neither of the two others makes sense there.
const joined = (from, rows) => rows.split('|').map((row) => { const [text, ...forms] = row.split('/'); return { text, forms, from }; });
export const JOINS = [
    ...joined(3, 'Wir bleiben daheim, ___ es regnet./weil/damit/obwohl|Nimm eine Jacke mit, ___ du nicht frierst./damit/weil/ob|Ich bin müde, ___ ich früh im Bett war./obwohl/damit/ob|Putz dir die Zähne, ___ du ins Bett gehst./bevor/obwohl/ob|'
        + 'Ich mag Äpfel, ___ keine Birnen./aber/weil/wenn|Möchtest du Saft ___ Wasser?/oder/aber/weil|Ich weiß, ___ du recht hast./dass/damit/bevor|Ich weiß nicht, ___ er kommt./ob/damit/bevor|Das ist kein Hund, ___ ein Wolf./sondern/weil/dass|'
        + 'Ruf mich an, ___ du da bist./wenn/obwohl/ob|Wir warten, ___ der Regen aufhört./bis/damit/sondern|Er lacht, ___ der Witz so gut ist./weil/damit/ob|Sie übt jeden Tag, ___ sie besser wird./damit/ob/als|Er geht schwimmen, ___ das Wasser kalt ist./obwohl/ob/damit|'
        + 'Ich hatte oft Angst, ___ ich klein war./als/wenn/ob|Wir decken den Tisch, ___ Papa kocht./während/ob/dass|Ich hoffe, ___ die Sonne scheint./dass/damit/bevor|Er ist nicht groß, ___ klein./sondern/dass/weil|Der Hund bellt, ___ es klingelt./wenn/ob/damit|'
        + 'Nina spielt Geige ___ Ben spielt Flöte./und/dass/weil|Der Film war kurz, ___ sehr spannend./aber/weil/dass|Er kam nicht, ___ er krank war./weil/dass/damit|Es ist hell, ___ es schon spät ist./obwohl/damit/ob|Schau nach links, ___ du losgehst./bevor/dass/ob|'
        + 'Ich freue mich, ___ du da bist./dass/ob/damit|Wir nehmen den Bus ___ den Zug./oder/dass/weil|Das Eis schmolz, ___ die Sonne schien./weil/damit/ob|'
        + 'Ich esse nichts, ___ ich satt bin./weil/damit/ob|Wir machen Licht, ___ es dunkel wird./wenn/ob/damit|Ich frage Oma, ___ sie mitspielt./ob/dass/sondern|Er trägt eine Mütze, ___ er nicht friert./damit/ob/sondern|Das ist keine Biene, ___ eine Wespe./sondern/weil/ob|'
        + 'Magst du Tee ___ lieber Kakao?/oder/dass/weil|Ich male noch, ___ es klingelt./bis/sondern/dass|Wasch dir die Hände, ___ du isst./bevor/dass/ob|Das Rad ist alt, ___ es fährt gut./aber/weil/dass|Es ist schön, ___ ihr da seid./dass/ob/damit|Leon rennt, ___ er spät dran ist./weil/ob/damit|'
        + 'Lara malt ___ Tim bastelt./und/dass/ob|Das Kind weinte, ___ es hinfiel./als/ob/damit|Wir baden im See, ___ er kalt ist./obwohl/ob/damit|Frag Mama, ___ wir Eis essen dürfen./ob/sondern/aber|Zieh Stiefel an, ___ es regnet./wenn/damit/ob'
        + '|Ich gehe ins Bett, ___ ich müde bin./weil/damit/ob|Mach das Fenster zu, ___ es zieht./weil/damit/ob|Nimm den Schirm, ___ du nicht nass wirst./damit/weil/ob|Sie geht leise, ___ das Baby schläft./weil/ob/sondern'
        + '|Ich spiele noch, ___ Mama kommt./bis/sondern/ob|Papa kocht, ___ ich lese./während/ob/dass|Ich habe Hunger, ___ es gibt noch nichts./aber/dass/weil|Sie ist klein, ___ sie rennt schnell./aber/weil/dass'
        + '|Willst du malen ___ lesen?/oder/weil/dass|Kommst du heute ___ morgen?/oder/dass/weil|Das ist kein Vogel, ___ eine Fledermaus./sondern/weil/dass|Ich will nicht baden, ___ lesen./sondern/weil/dass'
        + '|Emil hofft, ___ er gewinnt./dass/damit/bevor|Ich sehe, ___ du lachst./dass/damit/bevor|Weißt du, ___ der Bus schon weg ist?/ob/damit/bevor|Ich bin froh, ___ du mir hilfst./dass/ob/sondern|Wir gehen rein, ___ es blitzt./wenn/ob/damit'
        + '|Mach das Licht aus, ___ du gehst./bevor/dass/ob|Klopf an, ___ du eintrittst./bevor/dass/ob|Opa lachte, ___ er mich sah./als/ob/damit|Ich fiel hin, ___ ich zu schnell lief./weil/damit/ob|Nele singt ___ Paul trommelt./und/dass/ob'
        + '|Er isst Suppe, ___ er sie nicht mag./obwohl/damit/ob|Sie geht raus, ___ es regnet./obwohl/damit/ob|Das Kleid ist alt, ___ noch schön./aber/weil/dass|Wir üben, ___ das Lied klappt./bis/ob/sondern'
        + '|Zieh dich warm an, ___ es schneit./wenn/ob/damit|Gib dem Hund Wasser, ___ er trinken kann./damit/ob/sondern'),
    ...joined(4, 'Es läutete, ___ wir gerade aßen./als/wenn/damit|Wir spielten, ___ wir gegessen hatten./nachdem/ob/damit|Sie fragt, ___ wir mitkommen./ob/dass/sondern|Beeil dich, ___ wir den Zug erreichen!/damit/obwohl/ob|Ich glaube, ___ es bald regnet./dass/weil/ob|'
        + 'Kühl die Milch, ___ sie nicht sauer wird./damit/weil/ob|Er friert, ___ er eine Jacke trägt./obwohl/damit/ob|Ich habe gewartet, ___ du kamst./bis/damit/sondern|Er wusste nicht, ___ der Laden offen war./ob/damit/bevor|Es wurde dunkel, ___ wir wanderten./während/damit/ob|'
        + 'Sag Bescheid, ___ du Hilfe brauchst./wenn/obwohl/sondern|Sie sparte, ___ sie das Rad kaufen konnte./bis/ob/sondern|'
        + 'Sie räumt auf, ___ sie Besuch bekommt./weil/ob/sondern|Er las, ___ ihm die Augen zufielen./bis/ob/sondern|Ich bade, ___ du kochst./während/ob/dass|Wir räumten auf, ___ das Fest vorbei war./nachdem/ob/damit|Opa merkte, ___ der Schlüssel fehlte./dass/damit/bevor|'
        + 'Stell den Wecker, ___ du nicht verschläfst./damit/obwohl/ob|Sie grüßt nicht, ___ sie mich kennt./obwohl/damit/ob|Nicht Tom, ___ Ida hat gewonnen./sondern/weil/dass'
        + '|Wir aßen Eis, ___ wir gebadet hatten./nachdem/ob/damit|Er schlief ein, ___ der Film zu Ende war./bevor/ob/damit|Ich fragte, ___ noch Platz ist./ob/dass/sondern|Sie sagt, ___ sie morgen kommt./dass/sondern/damit'
        + '|Ich lerne, ___ Tom schon spielt./während/ob/damit|Das Rad blieb stehen, ___ die Kette riss./als/ob/damit|Lies den Satz, ___ du antwortest./bevor/ob/dass|Halte dich fest, ___ du nicht fällst./damit/weil/ob'
        + '|Nicht der Hund, ___ die Katze war es./sondern/weil/dass|Ich warte hier, ___ du fertig bist./bis/damit/sondern|Sie bemerkte, ___ es schneite./dass/damit/sondern|Er half mir, ___ er keine Zeit hatte./obwohl/damit/ob'
        + '|Wir drehten um, ___ der Weg endete./weil/ob/damit|Ich bleibe wach, ___ Papa heimkommt./bis/ob/dass'),
    ...joined(5, 'Ich rufe an, ___ ich angekommen bin./sobald/ob/damit|Es regnete stark, ___ der Bach überlief./sodass/ob/damit|Ich komme mit, ___ ich Zeit habe./falls/ob/dass|Weder Tee ___ Kaffee ist da./noch/oder/und|Er half mir, ___ ich ihn nie gebeten hatte./obwohl/damit/ob|'
        + 'Je mehr du übst, ___ besser wirst du./desto/als/wie|Er ging nicht heim, ___ blieb im Park./sondern/weil/dass|Ich kenne ihn, ___ ich fünf war./seit/ob/damit|Du sparst Strom, ___ du das Licht ausmachst./indem/damit/obwohl|Wir wandern, ___ das Wetter hält./sofern/ob/als|'
        + 'Er half, ___ er die Taschen trug./indem/ob/dass|Ich bleibe da, ___ alle fertig sind./bis/dass/ob'
        + '|Er winkte, ___ er mich sah./sobald/ob/damit|Nimm Geld mit, ___ du etwas kaufen willst./falls/ob/dass|Es schneite viel, ___ die Schule ausfiel./sodass/ob/damit|Weder Regen ___ Wind hielt uns auf./noch/oder/und'
        + '|Je länger er lief, ___ müder wurde er./desto/als/wie|Je kälter es ist, ___ dicker wird das Eis./desto/als/wie|Ich spiele Geige, ___ ich acht bin./seit/ob/damit|Du hilfst mir, ___ du zuhörst./indem/ob/dass'
        + '|Man spart Wasser, ___ man kurz duscht./indem/ob/damit|Sie kam nicht mit, ___ blieb daheim./sondern/weil/dass|Wir essen, ___ alle da sind./sobald/ob/dass'),
];
