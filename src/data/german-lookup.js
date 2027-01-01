// Rows for the German task kinds about looking words up, word fields and taking words apart at the end of a line (wired up in tasks/german-1-4.js), written for this game.

const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
// What comes after a letter, and what before it. row: the piece of the alphabet around it; start: where to begin saying it.
export const NEIGHBOUR_LETTERS = [
    ...ABC.slice(0, -1).map((letter, i) => ({ word: `nach ${letter}`, forms: [ABC[i + 1], ABC[i + 2] ?? ABC[i - 2], ABC[i - 1] ?? ABC[i + 3]], row: ABC.slice(Math.max(0, i - 1), i + 3).join(', '), start: ABC[Math.max(0, i - 2)] })),
    ...ABC.slice(1).map((letter, i) => ({ word: `vor ${letter}`, forms: [ABC[i], ABC[i + 2] ?? ABC[i - 2], ABC[i - 1] ?? ABC[i + 3]], row: ABC.slice(Math.max(0, i - 1), i + 3).join(', '), start: ABC[Math.max(0, i - 3)] })),
];

// Lists in the order of the dictionary; within a list all words begin alike and differ in the letter that decides. No ä, ö, ü there.
const NTH = ['erste', 'zweite', 'dritte', 'vierte'];
const LISTS = [
    [1, 2, 3, 'Affe Ball Clown Dach Esel Fisch Gabel Hund Igel Jacke Katze Lampe Maus Nase Ofen Pilz Qualle Rabe Sonne Tisch Uhr Vogel Wolke Zebra'],
    [1, 2, 3, 'Apfel Birne Dose Ente Feder Garten Hase Insel Junge König Löwe Mond Nest Oma Pferd Regen Schule Tasse Vater Wald Zaun'],
    [1, 2, 3, 'Ameise Banane Computer Dorf Elefant Feuer Geige Hexe Idee Jahr Kuh Lied Mutter Nacht Ohr Pinguin Quark Rock Sack Telefon Urlaub Veilchen Wind Ziel'],
    [1, 2, 3, 'Arm Bus Cent Daumen Eis Frage Glas Haus Insekt Juli Käse Lupe Möhre Nudel Onkel Paket Quiz Radio Seil Teich Unfall Vase Wiese Zitrone'],
    [1, 2, 3, 'Abend Brille Chor Dose Esel Flöte Gans Hut Imker Jäger Korb Laub Mantel Nadel Opa Puppe Qualm Ring Schuh Turm Ufer Vater Wurm Zelt'],
    ...['Bach Berg Bild Blatt Boden Brot Burg', 'Hafen Heft Hilfe Hof Hunger', 'Kamm Keller Kind Klasse Knopf Kopf Kreis Kuchen', 'Salz Schaf Seife Sieb Sofa Spiel Stein Suppe', 'Tafel Teller Tiger Topf Traum Tulpe',
        'Faden Fenster Finger Flasche Foto Frosch Fuchs', 'Gans Geld Giraffe Glas Gold Gras Gurke', 'Land Leiter Licht Loch Luft', 'Mantel Meer Milch Motor Musik', 'Nadel Nebel Nilpferd Note Nuss',
        'Papier Perle Pinsel Platz Post Preis Puppe', 'Rad Regal Ring Rose Ruder', 'Wand Wecker Wiese Wolle Wurm', 'Zahn Zelt Ziege Zoo Zucker',
        'Abend Affe Ampel Anker Apfel Arm Ast Auto', 'Dach Decke Ding Dorf Drache Dusche', 'Eber Ecke Eis Elch Ente Erde Esel', 'Hals Hexe Himmel Honig Huhn', 'Igel Iltis Imker Insel',
        'Kabel Kegel Kino Klavier Knie Koch Kran Kuh', 'Obst Ofen Ohr Onkel Opa Ort Osten', 'Sand Schiff See Silber Socke Sport Stern Suppe', 'Vase Vers Vieh Vogel Vulkan'].map((words) => [2, 3, 5, words]),
    ...['Kabel Kaffee Kamel Kante Karte Kasse Katze', 'Stachel Stein Stift Stock Strand Stuhl', 'Blasen Blech Blitz Block Blume', 'Brand Brett Brief Brot Bruder', 'Krach Kreide Krimi Krone Krug', 'Flagge Fleck Fliege Floh Flug',
        'Wabe Wagen Wald Wange Ware Wasser', 'Halle Hammer Hand Hase Haus', 'Mais Maler Mann Markt Maus', 'Tag Tal Tanne Tasche Tat Taube', 'Radio Rahmen Rakete Rand Rasen Raupe', 'Trab Treppe Tritt Trommel Truhe',
        'Becher Beere Bein Berg Besen Bett Beule', 'Fach Fahne Falke Farbe Fass Faust', 'Gabel Gans Garten Gast Gaul', 'Hebel Hecke Heft Heide Held Hemd Herz Heu', 'Kegel Keks Keller Kerze Kessel Kette', 'Lager Lamm Land Lappen Laterne Laub',
        'Nacht Nadel Nagel Name Nase Natur', 'Pfad Pfeife Pfiff Pflaume Pfote', 'Regen Reh Reis Rest Rettich', 'See Seife Semmel Senf Sessel', 'Spaß Specht Spiegel Sport Spritze Spur', 'Tee Teich Teller Tempel Teppich Test Teufel', 'Weg Weide Welle Wespe Wetter'].map((words) => [3, 4, 6, words]),
    ...['Schaf Schere Schiff Schloss Schnee Schokolade Schrank Schuh', 'Sprache Sprecher Springer Sprosse Sprung', 'Straße Strecke Strich Strom Strumpf', 'Kanal Kandis Kanne Kante Kanu',
        'Garage Garbe Garderobe Garn Garten', 'Karate Karneval Karotte Karpfen Karte', 'Marder Margarine Marke Marmelade Marsch', 'Herbst Herd Hering Herz', 'Linde Lineal Linie Linse', 'Parade Park Parlament Party', 'Salat Salbe Salto Salz', 'Wald Walnuss Walross Walze',
        'Winde Winkel Winter Winzer', 'Tank Tanne Tante Tanz',
        'Schall Scherz Schiene Schlitten Schmied Schnur Schotter Schraube Schulter Schwan', 'Strahl Streit Strick Stroh Strudel', 'Steg Stein Stelle Stempel Stern Steuer',
        'Beratung Berg Bericht Bernstein Beruf', 'Papagei Papier Pappe Paprika Papst', 'Krabbe Kraft Kragen Kralle Kran Kratzer Kraut', 'Mandel Mangel Mann Mantel', 'Museum Musik Muskel Muster',
        'Material Mathe Matratze Matsch', 'Plakat Planet Plastik Platz', 'Trab Tracht Traktor Trampolin Transport Traube', 'Brei Bremse Brennnessel Brett', 'Fladen Flagge Flamme Flasche Flaum',
        'Frechheit Freitag Frettchen Freude', 'Gesang Geschenk Gesetz Gesicht Gespenst Gestalt', 'Graben Grad Graf Gramm Granit Gras', 'Halle Halm Hals Haltestelle', 'Heide Heilung Heimat Heizung',
        'Kamel Kamin Kamm Kampf', 'Klammer Klang Klasse Klavier', 'Knoblauch Knochen Knolle Knopf Knospe Knoten', 'Komet Komiker Komma Kompass', 'Koralle Korb Kork Korn',
        'Leim Leine Leiste Leiter', 'Probe Produkt Profi Programm Projekt Propeller Prospekt Protest', 'Reifen Reihe Reim Reis Reiter', 'Seide Seife Seil Seite', 'Spiegel Spinne Spirale Spitze',
        'Stachel Stadt Stall Stamm Stapel Start Staub', 'Stock Stoff Stollen Storch', 'Verband Verein Verkehr Verlag Versteck Vertrag', 'Vorhang Vorrat Vorsicht Vorteil',
        'Weide Weihnachten Wein Weizen'].map((words) => [4, 5, 6, words]),
];
/** Which of three stands before `word`: the one just before it, or one of the two behind it. nth: the letter that decides. Every word is asked about once, where it comes first. */
export const LOOKED_UP = LISTS.flatMap(([nth, from, to, list]) => {
    const words = list.split(' ');
    return words.slice(1, -2).map((word, i) => ({ word, forms: [words[i], words[i + 2], words[i + 3]], nth: NTH[nth - 1], from, to }));
}).filter(({ word }, i, all) => all.findIndex((one) => one.word === word) === i);

// Word fields: every word belongs to one of them only.
const FIELDS = [
    ['Wie macht man das? Mach es einmal vor.', {
        gehen: 'schlendern bummeln stapfen schleichen wandern marschieren humpeln spazieren trippeln tappen stolzieren schreiten latschen waten',
        sagen: 'flüstern rufen murmeln antworten erzählen behaupten erwidern plaudern berichten stottern verkünden nuscheln entgegnen mitteilen',
        sehen: 'blicken gucken beobachten erblicken betrachten entdecken starren schielen spähen anschauen mustern glotzen lugen',
        essen: 'naschen kauen knabbern futtern speisen schlemmen verschlingen schmausen mampfen löffeln verspeisen verdrücken',
        lachen: 'kichern grinsen schmunzeln lächeln prusten feixen',
        schlafen: 'dösen schlummern ruhen einnicken ratzen pennen',
        weinen: 'schluchzen heulen wimmern flennen',
        arbeiten: 'schuften ackern werkeln rackern jobben',
        schreiben: 'kritzeln notieren krakeln verfassen tippen',
        nehmen: 'greifen packen schnappen ergreifen fassen',
    }],
    ['Wer oder was könnte so sein? Sag es zusammen mit einem Nomen.', {
        groß: 'riesig gewaltig mächtig enorm gigantisch', klein: 'winzig zwergenhaft mickrig klitzeklein', schnell: 'flink rasch flott eilig blitzartig', schön: 'hübsch herrlich wunderbar prächtig bezaubernd',
        müde: 'schläfrig erschöpft schlapp matt', klug: 'schlau gescheit intelligent pfiffig',
        mutig: 'tapfer kühn furchtlos wagemutig beherzt', fröhlich: 'vergnügt glücklich ausgelassen heiter', traurig: 'betrübt bekümmert niedergeschlagen unglücklich geknickt',
        wütend: 'zornig sauer verärgert aufgebracht erbost', kalt: 'eisig frostig kühl', langsam: 'gemächlich schleppend bedächtig',
    }],
];
export const FIELD_WORDS = FIELDS.flatMap(([tip, fields]) => {
    const names = Object.keys(fields);
    return Object.entries(fields).flatMap(([name, words], at) => words.split(' ').map((word, i) => ({ word, forms: [name, ...[1 + (i % (names.length - 2)), names.length - 1].map((on) => names[(at + on) % names.length])], tip })));
});

// Where a word is parted at the end of a line: the right way, then two wrong ones.
const parted = (rule, from, rows) => rows.split(' ').map((row) => { const forms = row.split('/').map((form) => form.replace('0', 'gar nicht')); return { word: (forms[0] === 'gar nicht' ? forms[1] : forms[0]).replace('-', ''), forms, rule, from }; });
export const PARTED = [
    ...parted('breakVowel', 3, 'Na-se/Nas-e/N-ase Blu-me/Blum-e/Bl-ume Re-gen/Reg-en/0 Vo-gel/Vog-el/0 Schu-le/Schul-e/Sch-ule Ho-se/Hos-e/H-ose Ta-fel/Taf-el/0 Le-ben/Leb-en/L-eben'
        + ' Ra-be/Rab-e/R-abe Ha-se/Has-e/H-ase Wa-gen/Wag-en/0 Bo-den/Bod-en/0 Fe-der/Fed-er/0 Ku-gel/Kug-el/0 Lö-we/Löw-e/L-öwe Na-del/Nad-el/0'),
    ...parted('breakDouble', 3, 'Kis-sen/Ki-ssen/Kiss-en Was-ser/Wa-sser/Wass-er But-ter/Bu-tter/Butt-er Son-ne/So-nne/Sonn-e Tel-ler/Te-ller/Tell-er Ham-mer/Ha-mmer/Hamm-er Kof-fer/Ko-ffer/Koff-er Sup-pe/Su-ppe/Supp-e Bag-ger/Ba-gger/Bagg-er'
        + ' Pup-pe/Pu-ppe/Pupp-e Kan-ne/Ka-nne/Kann-e Mut-ter/Mu-tter/Mutt-er Klas-se/Kla-sse/Klass-e Wel-le/We-lle/Well-e Him-mel/Hi-mmel/Himm-el Schlit-ten/Schli-tten/Schlitt-en'),
    ...parted('breakLast', 3, 'Gar-ten/Ga-rten/Gart-en Win-ter/Wi-nter/Wint-er Lam-pe/La-mpe/Lamp-e Wol-ke/Wo-lke/Wolk-e Bir-ne/Bi-rne/Birn-e Ker-ze/Ke-rze/Kerz-e Pin-sel/Pi-nsel/Pins-el Karp-fen/Kar-pfen/Karpf-en Erb-se/Er-bse/Erbs-e'
        + ' Kat-ze/Ka-tze/Katz-e Müt-ze/Mü-tze/Mütz-e Tul-pe/Tu-lpe/Tulp-e Fin-ger/Fi-nger/Fing-er En-te/E-nte/Ent-e Kar-te/Ka-rte/Kart-e Pfer-de/Pfe-rde/Pferd-e'),
    ...parted('breakSt', 3, 'Fens-ter/Fen-ster/Fenst-er Kis-te/Ki-ste/Kist-e Wes-te/We-ste/West-e Kas-ten/Ka-sten/Kast-en Schwes-ter/Schwe-ster/Schwest-er Meis-ter/Mei-ster/Meist-er Lis-te/Li-ste/List-e Pflas-ter/Pfla-ster/Pflast-er Küs-te/Kü-ste/Küst-e'
        + ' Wüs-te/Wü-ste/Wüst-e Gäs-te/Gä-ste/Gäst-e Nes-ter/Ne-ster/Nest-er Mus-ter/Mu-ster/Must-er'),
    ...parted('breakCk', 3, 'Zu-cker/Zuc-ker/Zuck-er Ja-cke/Jac-ke/Jack-e Bä-cker/Bäc-ker/Bäck-er De-cke/Dec-ke/Deck-e Brü-cke/Brüc-ke/Brück-e Schne-cke/Schnec-ke/Schneck-e Glo-cke/Gloc-ke/Glock-e So-cke/Soc-ke/Sock-e Mü-cke/Müc-ke/Mück-e'
        + ' Rü-cken/Rüc-ken/Rück-en De-ckel/Dec-kel/Deck-el Lo-cke/Loc-ke/Lock-e Stre-cke/Strec-ke/Streck-e'),
    ...parted('breakCh', 3, 'Kü-che/Küc-he/Küch-e Wo-che/Woc-he/Woch-e Dra-che/Drac-he/Drach-e Ta-sche/Tas-che/Tasch-e Fla-sche/Flas-che/Flasch-e Du-sche/Dus-che/Dusch-e Kir-sche/Kirs-che/Kirsch-e Ku-chen/Kuc-hen/Kuch-en Stro-phe/Strop-he/Stroph-e'
        + ' Be-cher/Bec-her/Bech-er Kno-chen/Knoc-hen/Knoch-en Mu-schel/Mus-chel/Musch-el Bü-cher/Büc-her/Büch-er'),
    ...parted('breakJoint', 4, 'Haus-tür/Hau-stür/Haust-ür Schul-hof/Schu-lhof/Schulh-of Fuß-ball/Fu-ßball/Fußb-all Hand-tuch/Han-dtuch/Handt-uch Schnee-mann/Schne-emann/Schneem-ann Bahn-hof/Bah-nhof/Bahnh-of Zahn-arzt/Zah-narzt/Zahna-rzt '
        + 'Eis-bär/Ei-sbär/Eisb-är Mond-licht/Mon-dlicht/Mondl-icht Brief-kasten/Brie-fkasten/Briefk-asten'
        + ' Tisch-bein/Ti-schbein/Tischb-ein Brot-dose/Bro-tdose/Brotd-ose Sand-burg/San-dburg/Sandb-urg Obst-baum/Ob-stbaum/Obstb-aum Wind-rad/Win-drad/Windr-ad Stern-bild/Ster-nbild/Sternb-ild Berg-see/Ber-gsee/Bergs-ee'),
    ...parted('breakSingle', 4, '0/A-bend/Ab-end 0/O-fen/Of-en 0/I-gel/Ig-el 0/E-sel/Es-el 0/U-fer/Uf-er 0/O-ma/Om-a'
        + ' 0/I-dee/Id-ee 0/A-der/Ad-er 0/E-cke/Eck-e 0/Ü-bung/Üb-ung 0/O-pa/Op-a'),
    ...parted('breakOne', 3, '0/Ba-um/Bau-m 0/Her-bst/Herb-st 0/Fre-und/Freu-nd 0/Str-umpf/Strum-pf 0/Fru-cht/Fruch-t 0/Schn-ee/Schne-e'
        + ' 0/Bro-t/Br-ot 0/Mo-nd/Mon-d 0/Fis-ch/Fi-sch 0/Ste-rn/Ster-n 0/Hu-nd/Hun-d 0/Pfe-rd/Pfer-d'),
];
