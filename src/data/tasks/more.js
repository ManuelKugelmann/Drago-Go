// A fourth and a fifth answer for language tasks: games with up to five gates or streams (src/games/how-many.js) offer them, too. Each is wrong for its question and none of
// the three `forms` of the item. Only kinds with short answers have them: long ones do not fit on five boards. tests/tasks-more.test.mjs checks all of them.
import { MORE_PARTICIPLES, MORE_PASTS } from '../irregular.js';

// A row: what is asked (`word` or `text` of the item), then the two answers.
const rows = (list) => new Map(list.map(([asked, ...answers]) => [asked, answers]));
/** 'go: goes, going; see: sees, seeing' */
const words = (text) => rows(text.split(';').map((row) => { const [asked, answers] = row.split(':'); return [asked.trim(), ...answers.split(',').map((one) => one.trim())]; }));

/** Kinds whose answers are a small set, each right for its own question only: whatever else is in the set is wrong. */
export const CLOSED = ['vowel', 'syllables', 'colourDay', 'numberWord', 'italianColourDay', 'italianNumber', 'italianArticle'];

export const MORE = {
    rhyme: words(`Haus: Hase, Hose; Hund: Hahn, Huhn; Tisch: Tuch, Topf; Hose: Haut, Herz; Katze: Koffer, Kappe; Baum: Ball, Brot; Sonne: Suppe, Seife; Kuh: Kohl, Kinn;
        Nase: Nagel, Nudel; Ball: Brot, Buch; Wand: Wurm, Wolf; Stern: Stirn, Storch; Buch: Busch, Bild; Topf: Tisch, Tanz; Bein: Berg, Brot; Kanne: Karte, Kette;
        Hut: Huhn, Hals; Zahn: Zwerg, Zahl; Rose: Ratte, Rabe; Licht: Laub, Luchs; Schnee: Schnur, Schal; Nacht: Nase, Nuss; Wurm: Wand, Wolf; Fee: Feld, Fest;
        Kissen: Katzen, Kohlen; Berg: Bach, Brot; Schwein: Schwert, Schwanz; Glück: Gras, Gold; Brot: Blatt, Bett; Regen: Rasen, Rosen; Kuchen: Kannen, Kasse;
        Lampe: Leiter, Liste; Wiese: Wange, Woche; Mücke: Möwe, Matte; Ring: Rauch, Rohr; Fliege: Feder, Farbe; Tasche: Tonne, Tinte; Zange: Ziege, Zelte;
        Land: Lampe, Lust; Nuss: Nagel, Nadel; Bett: Buch, Ball; Geld: Gans, Gurke; Eis: Esel, Ente; Socke: Säge, Seife; Decke: Dame, Daumen; Puppe: Pause, Pizza; Gras: Gurke, Gabel; Zopf: Zelt, Zahn; Keller: Kissen, Kasten; Leiter: Lager, Lampe;
        Wagen: Wespen, Waffeln; Tanz: Tasse, Tafel; Fell: Floh, Fahne; Bank: Boot, Besen; Dach: Duft, Dose; Jahr: Junge, Jäger; Tür: Tuch, Topf; Schatz: Schuh, Schere; Stift: Stern, Storch; Reise: Raupe, Regal; Blatt: Blitz, Brille; Besen: Bären, Birnen; Kette: Kohle, Kugel;
        Rock: Regal, Rüssel; Schal: Schirm, Schnecke; Pferd: Pfütze, Pilz; Nagel: Nudel, Nase; Fenster: Ferse, Flügel; Wolle: Wespe, Wiese; Zelt: Zebra, Zucker; Traum: Trommel, Treppe;
        Korn: Kanne, Kuchen; Zeh: Zange, Zebra; Gabel: Garten, Gitter; Pfote: Pfütze, Pflaster; Rücken: Rasen, Rüssel; Kreis: Krone, Krümel; Garten: Gabel, Gitter; Himmel: Hose, Honig;
        Fisch: Frosch, Fee; Hand: Hose, Kind; Mund: Milch, Mama; Stein: Sonne, Stall; Kopf: Kuh, Koch; Hase: Nadel, Hecke; Boot: Baum, Rad; Bus: Bein, Netz; Fuß: Glas, Faden;
        Eule: Igel, Biene; Igel: Esel, Engel; Biene: Sahne, Bohne; Bohne: Sahne, Banane; Kind: Wand, Mond; Herz: Holz, Haar; Holz: Heft, Stall; Knall: Knopf, Bett; Hahn: Bohne,
        Bein; Ei: Ohr, vier; Uhr: Tor, Eimer; Ohr: Arm, Bär; Arm: Wurm, kalt; Mütze: Katze, Pflaume; Matte: Kette, Mitte; Tasse: Kiste, Kissen; Kiste: Licht, Kasse; Sahne: Bohne,
        Suppe; Feder: Leiter, Eimer; Vater: Koffer, Wetter; Mutter: Kater, Tochter; Bruder: Blume, Kinder; Hammer: Koffer, Zimmer; Kleid: Wand, Schuh; Bild: Blatt, Geld; Wald:
        Bild, Welt; Kran: Korn, Zaun; Zug: Zweig, Flagge; Krug: Glas, klein; Tal: Schuh, Tuch; Strand: Hund, Strom; Hecke: Jacke, Schnee; Ziege: Zunge, Zucker; Löwe: Mücke, Leder;
        Drachen: leben, drücken; Name: Dose, Nummer; Ast: Gans, Garten; Nest: Fisch, Nadel; Mehl: Kamin, Kugel; Pudel: Nagel, Nadel; Affe: Gabel, Gans; Lupe: Hose, Leiter`),
    plural: words(`Hund: Hunds, Hundes; Katze: Katzes, Kätzer; Haus: Hausen, Hauses; Baum: Baume, Baums; Kind: Kinde, Künder; Buch: Buchs, Büchen; Apfel: Apfels, Äpfeler;
        Blume: Blumes, Blümer; Auto: Autoen, Auter; Maus: Mause, Mauser; Vogel: Vogels, Vögeler; Stuhl: Stuhle, Stuhls; Ei: Eiers, Eies; Hand: Hande, Hands;
        Drache: Draches, Drächer; Nacht: Nachte, Nachts; Tisch: Tischs, Tüscher; Stern: Sterns, Stirne; Schuh: Schuhs, Schühen; Zahn: Zahnen, Zahns; Fuß: Fußen, Fußes;
        Ball: Balls, Baller; Bild: Bilden, Bildes; Kleid: Kleiden, Kleides; Lied: Lieds, Liedes; Wort: Worts, Wörts; Glas: Glasen, Glaser; Blatt: Blatts, Blatten;
        Wald: Walds, Walden; Mann: Manns, Mannes; Frau: Fraus, Fräuer; Uhr: Uhrs, Uhrer; Tasche: Tasches, Täscher; Lampe: Lampes, Lämper; Frosch: Froschs, Froschen;
        Fluss: Flusses, Flussen; Stadt: Stadts, Stadter; Zug: Zugs, Zugen; Kuh: Kuhs, Küher; Bett: Betts, Bettes; Auge: Auges, Äuger; Ohr: Ohrs, Ohrer; Hemd: Hemds, Hemdes;
        Schaf: Schafs, Schafes; Brief: Briefes, Brieve; Pferd: Pferds, Pferdes; Berg: Berger, Berges; Sofa: Sofaen, Sofer; Oma: Omaen, Omer; Kino: Kinoen, Kiner;
        Wolke: Wolkes, Wölke; Tasse: Tasses, Tässe; Stein: Stäine, Steinse; Wolf: Wolfs, Wolfen; Fuchs: Fuchsen, Fuchser; Korb: Korbs, Korben; Topf: Töpfs, Topfer; Kopf: Kopfs, Kopfer; Turm: Turms, Turmen;
        Dorf: Dorfs, Dorfer; Schloss: Schlossen, Schlosses; Rad: Rads, Raden; Bär: Bärs, Bärene; Löwe: Löwene, Lowen; Nase: Nases, Näse; Gans: Gansen, Ganser; Nuss: Nussen, Nusser; Bus: Buser, Büse;
        Ente: Änten, Entene; Insel: Inseler, Insels; Gabel: Gabels, Gabeler; Mutter: Müttes, Muttere; Vater: Vatere, Vateren; Bruder: Brudere, Bruderen; Schwester: Schwestre, Schwesteren; Garten: Gartene, Gärter;
        Zelt: Zeltse, Zeltens; Boot: Boots, Bootes; Baby: Babyen, Babyer; Zebra: Zebraen, Zebrer; Tür: Turen, Türene; Straße: Straßes, Sträße; Schule: Schules, Schüle; Freund: Freundes, Fründe; Arzt: Arzts, Arzten;
        Traum: Traums, Traumer; Floh: Flohs, Flohen; Schwein: Schweinse, Schweines;
        Arm: Ärmen, Armse; Finger: Fingeren, Fünger; Fenster: Fensteren, Fänster; Messer: Messeren, Mässer; Teller: Telleren, Täller; Löffel: Löffeler, Loffel;
        Schlüssel: Schlüsseler, Schlussel; Mädchen: Mädcher, Madchen; Junge: Jüngen, Jungere; Bein: Bäine, Beinse; Brot: Bröter, Brots; Pilz: Pilzes, Pilzse;
        Wurm: Wurms, Wurmer; Huhn: Huhner, Huhns; Lamm: Lammer, Lamms; Kalb: Kalbs, Kälbs; Ziege: Ziegene, Ziegs; Hase: Haser, Hases;
        Igel: Igeler, Ügel; Esel: Eseler, Ösel; Tiger: Tigeren, Täger; Biene: Büne, Bienene; Spinne: Spinnens, Spinnene; Schlange: Schlanger, Schlängen;
        Rose: Roser, Rösen; Wiese: Wüsen, Wiesene; Ast: Asten, Asts; Pflanze: Pflänzen, Pflanzene; Weg: Wäge, Weges; Brücke: Brückes, Brückene;
        Zimmer: Zimmeren, Zümmer; Tag: Täger, Tägen; Jahr: Jahrs, Jährer; Woche: Woches, Wöchen; Minute: Minüte, Minutene; Hose: Hoses, Hösen;
        Jacke: Jackes, Jäcken; Mütze: Mutzen, Mützene; Knopf: Knopfen, Knopfs; Strumpf: Strumpfen, Strumpfs; Sack: Sacken, Sacks; Wand: Wanden, Wands;
        Stock: Stocken, Stöcks; Rock: Rocken, Röcks; Eimer: Eimeren, Äimer; Radio: Radier, Rädios; Pony: Pönys, Ponye; Foto: Fötos, Foter;
        Opa: Öpas, Opaer; Schiff: Schiffse, Schüffer; Bad: Bads, Bäds; Schrank: Schrankes, Schränk; Tochter: Töchtere, Tochtern; Onkel: Önkel, Onkelen;
        Tante: Tantes, Tänten; Fisch: Fischse, Füscher; Birne: Bürne, Birnene`),
    opposite: words(`groß: rund, neu; heiß: hart, süß; hell: grau, weiß; laut: leer, müde; schnell: weit, hoch; alt: klug, groß; voll: rund, satt; nass: sauber, glatt;
        hart: rund, neu; schwer: groß, rund; lang: dick, hoch; dick: lang, rund; früh: heute, immer; oben: links, vorne; links: oben, hinten; innen: links, hinten;
        Tag: Morgen, Stunde; Anfang: Weg, Teil; Freund: Vater, Gast; Sommer: Urlaub, Wärme; fragen: lachen, malen; kommen: sitzen, rennen; lachen: reden, tanzen;
        öffnen: ziehen, halten; kaufen: sparen, kochen; geben: werfen, malen; suchen: laufen, rufen; gewinnen: rennen, kämpfen; anfangen: mitmachen, losgehen;
        sauber: trocken, bunt; gesund: alt, dünn; reich: jung, dick; mutig: klug, schnell; fröhlich: laut, satt; richtig: wichtig, langsam; billig: klein, neu;
        stark: kurz, leise; viel: groß, genug; immer: heute, gleich; offen: voll, rund; schön: neu, bunt; leicht: klein, dünn;
        breit: hoch, neu; Vorteil: Urteil, Anteil; Frage: Wort, Rätsel; hinauf: hinüber, herein; Eingang: Treppe, Fenster; einschlafen: hinlegen, gähnen; gerade: lang, weich; Norden: Karte, Kompass; erlauben: glauben, erklären; ankommen: ausruhen, suchen; satt: traurig, krank;
        tief: lang, breit; spitz: weich, schwer; süß: rund, frisch; vorne: links, unten; hinein: hinten, herum;
        Ebbe: Meer, Sand; Wahrheit: Meinung, Idee; Morgen: Stunde, Monat; Berg: Weg, See; Riese: König, Drache;
        Lärm: Straße, Lied; Hitze: Sonne, Regen; Mut: Wut, Freude; Osten: Mitte, Kompass; Gewinn: Geld, Los;
        loben: fragen, lachen; steigen: rennen, tragen; anziehen: abwaschen, anfassen; einschalten: aufmachen, einkaufen; aufbauen: aufräumen, anmalen;
        zunehmen: annehmen, wegnehmen; füllen: gießen, trinken; einpacken: zudecken, mitnehmen; höflich: klug, müde; fleißig: stark, nett;
        flüssig: klar, süß; eng: tief, rund; nah: tief, kurz; wild: stark, laut; roh: frisch, bunt;
        dumm: nett, alt; langweilig: langsam, schwierig; müde: still, traurig; geizig: mutig, lustig; gefährlich: schnell, giftig;
        zuerst: immer, sofort; gestern: immer, gern; alles: mehr, manches; jemand: jeder, manche; überall: oben, draußen`),
    personForm: rows([
        ['Du ___ schnell. (laufen)', 'laufe', 'laufen'], ['Er ___ ein Buch. (lesen)', 'lese', 'lesst'], ['Du ___ gern Eis. (essen)', 'esse', 'ess'],
        ['Das Kind ___ tief. (schlafen)', 'schlafe', 'schläfst'], ['Ich ___ ein Lied. (singen)', 'singen', 'singet'], ['Wir ___ im Garten. (spielen)', 'spielst', 'spiel'],
        ['Ihr ___ sehr laut. (lachen)', 'lache', 'lach'], ['Du ___ einen Brief. (schreiben)', 'schreibe', 'schreib'], ['Der Hund ___ den Ball. (sehen)', 'sehe', 'siehst'],
        ['Du ___ den Ball. (werfen)', 'werfe', 'wirft'], ['Oma ___ mir ein Buch. (geben)', 'gebe', 'gibst'], ['Du ___ mir immer. (helfen)', 'helfe', 'hilft'],
        ['Er ___ mit dem Rad. (fahren)', 'fahre', 'fährst'], ['Ich ___ gern Saft. (trinken)', 'trinkt', 'trunke'], ['Die Kinder ___ ein Bild. (malen)', 'male', 'mal'],
        ['Du ___ sehr gut. (schwimmen)', 'schwimme', 'schwimm'], ['Der Vogel ___ hoch. (fliegen)', 'fliege', 'flieg'], ['Ihr ___ nach Hause. (gehen)', 'gehe', 'geh'],
        ['Du ___ einen Hut. (tragen)', 'trage', 'tragen'], ['Er ___ den Apfel. (nehmen)', 'nehme', 'nimmst'], ['Wir ___ neue Wörter. (lernen)', 'lerne', 'lern'],
        ['Mia ___ das Tor. (treffen)', 'treffe', 'triffst'], ['Du ___ viel. (wissen)', 'wissen', 'wisse'], ['Ich ___ müde. (sein)', 'sind', 'sein'],
        ['Du ___ mein Freund. (sein)', 'ist', 'sind'], ['Wir ___ einen Hund. (haben)', 'habe', 'hast'], ['Er ___ Hunger. (haben)', 'habe', 'hast'], ['Ihr ___ toll! (sein)', 'bist', 'ist'],
        ['Du ___ heute Suppe. (kochen)', 'koche', 'koch'], ['Du ___ jetzt ins Bett. (gehen)', 'gehe', 'geh'], ['Ich ___ nach Hause. (laufen)', 'läuft', 'lauft'],
        ['Ich ___ dir ein Bild. (zeigen)', 'zeigen', 'zeigest'], ['Ihr ___ ein Haus aus Holz. (bauen)', 'baue', 'bau'],
        ['Ihr ___ neue Schuhe. (kaufen)', 'kaufe', 'kauf'], ['Die Hunde ___ laut. (bellen)', 'belle', 'bell'], ['Die Vögel ___ ins Nest. (fliegen)', 'fliegst', 'flieg'],
        ['Der Frosch ___ ins Wasser. (springen)', 'springe', 'spring'], ['Die Sonne ___ heute. (scheinen)', 'scheine', 'schein'],
        ['Du ___ dein Brot. (vergessen)', 'vergesse', 'vergess'], ['Du ___ sehr leise. (sprechen)', 'spreche', 'spricht'],
        ['Das Eis ___ in der Sonne. (schmelzen)', 'schmelze', 'schmelz'], ['Du ___ den Bus. (nehmen)', 'nehme', 'nehmt'],
        ['Lena ___ den Ball. (fangen)', 'fange', 'fängst'], ['Der Baum ___ schnell. (wachsen)', 'wachse', 'wachs'],
        ['Du ___ dir die Hände. (waschen)', 'wasche', 'wäscht'], ['Du ___ neben mir. (sitzen)', 'sitze', 'sitz'], ['Du ___ Tom. (heißen)', 'heiße', 'heiß'],
        ['Du ___ sehr gut. (tanzen)', 'tanze', 'tanz'], ['Papa ___ im Auto. (warten)', 'warte', 'wartest'], ['Er ___ die Tür. (öffnen)', 'öffne', 'öffnest'],
        ['Mia ___ mit dem Hund. (reden)', 'rede', 'redest'], ['Oma ___ es schon. (wissen)', 'wissen', 'wisse'], ['Wir ___ die Antwort. (wissen)', 'weißt', 'wisse'],
        ['Ich ___ Durst. (haben)', 'haben', 'habt'], ['Ihr ___ zwei Katzen. (haben)', 'habe', 'hast'], ['Wir ___ in der Schule. (sein)', 'sein', 'ist'],
        ['Die Blume ___ schön. (sein)', 'bin', 'seid'],
        ['Ich ___ den Tisch. (decken)', 'decken', 'decket'], ['Ich ___ einen Brief. (bekommen)', 'bekommen', 'bekommet'], ['Du ___ ein Lied. (singen)', 'singe', 'sing'],
        ['Du ___ auf den Berg. (steigen)', 'steige', 'steig'], ['Du ___ über den Witz. (lachen)', 'lache', 'lach'], ['Er ___ ein Spiel. (spielen)', 'spiele', 'spiel'],
        ['Die Katze ___ die Milch. (trinken)', 'trinke', 'trink'], ['Das Baby ___ laut. (weinen)', 'weine', 'wein'], ['Wir ___ einen Kuchen. (backen)', 'backe', 'back'],
        ['Die Drachen ___ im Kreis. (fliegen)', 'fliege', 'flieg'], ['Opa und Oma ___ Karten. (spielen)', 'spiele', 'spiel'], ['Ihr ___ ein Eis. (essen)', 'esse', 'iss'],
        ['Ihr ___ ein Buch. (lesen)', 'lese', 'lies'], ['Ihr ___ mit dem Bus. (fahren)', 'fahre', 'fahr'], ['Du ___ den Bus. (sehen)', 'sehe', 'sehen'],
        ['Du ___ mir das Salz. (geben)', 'gebe', 'geben'], ['Du ___ den Satz. (lesen)', 'lese', 'les'], ['Das Glas ___ auf den Boden. (fallen)', 'falle', 'fällst'],
        ['Du ___ sehr lange. (schlafen)', 'schlafe', 'schlafen'], ['Der Bus ___ hier. (halten)', 'halte', 'hältst'], ['Du ___ zu schnell. (fahren)', 'fahre', 'fahren'],
        ['Du ___ sehr weit. (reisen)', 'reise', 'reis'], ['Du ___ die Schuhe. (putzen)', 'putze', 'putz'], ['Du ___ auf den Bus. (warten)', 'warte', 'warten'],
        ['Der Drache ___ ein Schloss. (finden)', 'finde', 'findest'], ['Er ___ nach dem Weg. (fragen)', 'frage', 'fragst'], ['Lena ___ ihre Tante. (besuchen)', 'besuche', 'besuch'],
        ['Du ___ recht. (haben)', 'habe', 'haben'], ['Die Kinder ___ Ferien. (haben)', 'habe', 'hast'], ['Meine Schuhe ___ nass. (sein)', 'bin', 'sein'],
        ['Ich ___ den Weg. (wissen)', 'wissen', 'wisst'],
        ['Das Eis auf dem See ___ leicht. (brechen)', 'breche', 'brichst'], ['Du ___ in die Pfütze. (treten)', 'trete', 'tritt'],
        ['Der Hund ___ einen Knochen. (fressen)', 'fresse', 'fress'], ['Tom ___ seine Mütze. (vergessen)', 'vergesse', 'vergess'],
        ['Die Biene ___ nur selten. (stechen)', 'steche', 'stichst'], ['Opa ___ den Kindern. (helfen)', 'helfe', 'hilfst'], ['Lena ___ den Ball. (werfen)', 'werfe', 'wirfst'],
        ['Mama ___ am Telefon. (sprechen)', 'spreche', 'sprichst'], ['Du ___ deinen Freund. (treffen)', 'treffe', 'trifft'],
        ['Die Maus ___ in ein Loch. (laufen)', 'laufe', 'läufst'], ['Papa ___ die Kiste. (tragen)', 'trage', 'trägst'], ['Du ___ die Tür offen. (lassen)', 'lasse', 'lass'],
        ['Oma ___ die Wäsche. (waschen)', 'wasche', 'wäschst'], ['Der Dachs ___ einen Gang. (graben)', 'grabe', 'gräbst'], ['Du ___ den Ball. (fangen)', 'fange', 'fängt'],
        ['Du ___ die Blumen. (gießen)', 'gieße', 'gieß'], ['Du ___ das Tor. (schließen)', 'schließe', 'schließ'], ['Du ___ ein Fahrrad. (besitzen)', 'besitze', 'besitz'],
        ['Du ___ sehr laut. (niesen)', 'niese', 'nies'], ['Mama ___ am Computer. (arbeiten)', 'arbeite', 'arbeitest'],
        ['Du ___ meine Frage. (beantworten)', 'beantworte', 'beantwort'], ['Lena ___ auf dem Pferd. (reiten)', 'reite', 'reitest'],
        ['Der Film ___ bald. (enden)', 'ende', 'endest'], ['Tom ___ einen Drachen. (zeichnen)', 'zeichne', 'zeichnest'],
        ['Mia ___ sehr schnell. (rechnen)', 'rechne', 'rechnest'], ['Du ___ im See. (baden)', 'bade', 'baden'], ['Du ___ einen Turm. (bauen)', 'baue', 'bau'],
        ['Ich ___ dir die Wahrheit. (sagen)', 'sagen', 'saget'], ['Ich ___ einen Brief. (schreiben)', 'schreiben', 'schreibet'],
        ['Der Schnee ___ leise. (rieseln)', 'riesle', 'riesel'], ['Das Feuer ___ hell. (brennen)', 'brenne', 'brenn'], ['Die Blätter ___ vom Baum. (fallen)', 'falle', 'fällst'],
        ['Die Bienen ___ um die Blume. (summen)', 'summe', 'summ'], ['Ihr ___ die Antwort. (wissen)', 'weiß', 'wisse'], ['Ich ___ sehr hungrig. (sein)', 'ist', 'sein'],
        ['Ihr ___ zu spät. (sein)', 'bist', 'ist'], ['Mein Bruder ___ Fieber. (haben)', 'habe', 'haben'], ['Ihr ___ mir sehr. (helfen)', 'helfe', 'hilfst'],
        ['Ihr ___ zu laut. (sprechen)', 'spreche', 'sprichst'],
    ]),
    verbForm: rows([
        ['Gestern ___ ich nach Hause.', 'gingte', 'gehe'], ['Gestern ___ er ein Lied.', 'sangte', 'singt'], ['Gestern ___ wir Kuchen.', 'essen', 'asen'],
        ['Letzte Woche ___ sie einen Brief.', 'schriebte', 'schreibt'], ['Früher ___ ich gern Milch.', 'trankte', 'trinke'], ['Gestern ___ der Hund weg.', 'läuft', 'lauf'],
        ['Gestern ___ ich ein Reh.', 'sehe', 'siehte'], ['Letzte Nacht ___ ich gut.', 'schlafe', 'schlaf'], ['Gestern ___ er ins Wasser.', 'sprangte', 'springt'],
        ['Gestern ___ wir im See.', 'schwimmen', 'schwammten'], ['Früher ___ Opa oft vor.', 'liest', 'lies'], ['Gestern ___ sie den Ball.', 'fandte', 'findet'],
        ['Gestern ___ der Vogel fort.', 'flogte', 'fliegt'], ['Gestern ___ ich früh auf.', 'stehe', 'standte'], ['Gestern ___ er mir ein Bild.', 'gibt', 'gib'],
        ['Gestern ___ Mama mit dem Bus.', 'fährt', 'fahr'], ['Gestern ___ wir zu Oma.', 'kommen', 'kammen'], ['Gestern ___ ich meinem Papa.', 'helfe', 'hilf'],
        ['Gestern ___ sie ihre Jacke.', 'vergisst', 'vergess'], ['Er hat gut ___.', 'schlafen', 'schlief'], ['Ich habe Saft ___.', 'trinken', 'trank'],
        ['Wir sind weit ___.', 'laufen', 'lief'], ['Du hast toll ___.', 'singen', 'sang'], ['Sie hat ein Buch ___.', 'lesen', 'las'], ['Ich habe Nudeln ___.', 'essen', 'aß'],
        ['Er ist nach Hause ___.', 'gehen', 'ging'], ['Wir haben einen Brief ___.', 'schreiben', 'schrieb'], ['Der Vogel ist hoch ___.', 'fliegen', 'flog'],
        ['Ich habe den Ball ___.', 'finden', 'fand'], ['Du bist ins Wasser ___.', 'springen', 'sprang'], ['Sie ist im See ___.', 'schwimmen', 'schwamm'],
        ['Er hat mir ___.', 'helfen', 'half'], ['Wir haben ein Reh ___.', 'sehen', 'sah'], ['Ich bin früh ___.', 'aufstehen', 'aufstand'], ['Oma hat Kuchen ___.', 'backen', 'backte'],
        ['Er hat das Spiel ___.', 'gewinnen', 'gewann'], ['Ich habe an dich ___.', 'denken', 'dachte'], ['Sie hat mich ___.', 'rufen', 'rief'],
        ['Gestern ___ er den Bus.', 'nimmt', 'nimm'], ['Gestern ___ ich mit Oma.', 'spreche', 'spricht'], ['Gestern ___ sie sehr weit.', 'wirft', 'wurf'],
        ['Früher ___ Opa einen Hut.', 'trägt', 'trag'], ['Gestern ___ das Glas um.', 'fällt', 'fall'], ['Gestern ___ ich den Schlitten.', 'ziehe', 'zieh'],
        ['Gestern ___ Papa mir Tee.', 'bringt', 'bring'], ['Früher ___ ich das nicht.', 'weiß', 'wisse'], ['Gestern ___ wir zu Hause.', 'bleiben', 'bliebte'],
        ['Gestern ___ ich neben Tim.', 'sitze', 'sitz'], ['Gestern ___ der Hund im Gras.', 'liegt', 'lieg'], ['Gestern ___ sie den Schlüssel.', 'verliert', 'verlier'],
        ['Gestern ___ wir Tante Eva.', 'treffen', 'troffen'], ['Gestern ___ er schnell weg.', 'rennt', 'renn'], ['Gestern ___ Mama das Brot.', 'schneidet', 'schneid'],
        ['Gestern ___ ich sehr.', 'friere', 'frier'], ['Sie hat den Bus ___.', 'nehmen', 'nahm'], ['Wir haben lange ___.', 'sprechen', 'sprach'],
        ['Er hat den Ball ___.', 'werfen', 'warf'], ['Das Glas ist ___.', 'zerbrechen', 'zerbrach'], ['Papa hat mir Tee ___.', 'bringen', 'brachte'],
        ['Ich habe das ___.', 'wissen', 'wusste'], ['Sie ist zu Hause ___.', 'bleiben', 'blieb'], ['Ich habe dort ___.', 'sitzen', 'saß'],
        ['Er hat sein Heft ___.', 'verlieren', 'verlor'], ['Wir haben uns ___.', 'treffen', 'traf'], ['Sie hat das Brot ___.', 'schneiden', 'schnitt'],
        ['Ich habe dich ___.', 'verstehen', 'verstand'], ['Die Blume ist ___.', 'wachsen', 'wuchs'],
        ['Gestern ___ der Drache auf dem Dach.', 'sitzt', 'sitz'], ['Gestern ___ das Buch noch hier.', 'liege', 'gelegen'], ['Gestern ___ der Drache mit mir.', 'spricht', 'sprich'],
        ['Gestern ___ das Glas in Scherben.', 'zerbricht', 'zerbrich'], ['Letztes Jahr ___ der Baum um.', 'fällt', 'fall'], ['Gestern ___ der Fuchs eine Maus.', 'fang', 'gefangen'],
        ['Gestern ___ er die Tür zu.', 'schließt', 'schließ'], ['Gestern ___ der Ballon hoch hinauf.', 'steigt', 'steig'], ['Letzten Winter ___ der See zu.', 'friert', 'frier'],
        ['Gestern ___ ich mir in den Finger.', 'schneide', 'schneid'], ['Gestern ___ der Wind sehr stark.', 'bläst', 'blas'], ['Früher ___ hier viele Blumen.', 'wachsen', 'wuchst'],
        ['Gestern ___ wir den Korb nach Hause.', 'tragen', 'tragt'], ['Gestern ___ ich mein Fahrrad.', 'wasche', 'wäscht'], ['Früher ___ sie jeden Tag im Park.', 'reitet', 'reit'],
        ['Gestern ___ er sein Hemd.', 'zerreißt', 'zerreiß'], ['Ich habe Oma einen Kuchen ___.', 'bringt', 'brachte'], ['Das habe ich nicht ___.', 'wissen', 'wusste'],
        ['Der Hund hat unter dem Tisch ___.', 'gelegt', 'liegen'], ['Wir haben am Feuer ___.', 'gesetzt', 'sitzen'], ['Du hast deinen Schal ___.', 'verlieren', 'verlor'],
        ['Der Apfel ist vom Baum ___.', 'fiel', 'fällt'], ['Er hat das Brot in Scheiben ___.', 'schneiden', 'schnitt'], ['Wir haben den Koffer ___.', 'trugen', 'tragen'],
        ['Der Bus ist schon ___.', 'abfahren', 'abfährt'], ['Wir haben lange miteinander ___.', 'sprechen', 'sprachen'], ['Mein kleiner Bruder ist sehr ___.', 'wächst', 'wachsen'],
        ['Hast du dir die Hände ___?', 'wäschst', 'waschen'], ['Der See ist im Winter ___.', 'zufrieren', 'zufror'], ['Er hat den Brief ___.', 'zerreißen', 'zerriss'],
        ['Wir sind auf den Turm ___.', 'steigen', 'stiegen'],
        ['Früher ___ ich hier jeden Weg.', 'kenne', 'kannete'], ['Früher ___ Opa mich Zwerg.', 'nennt', 'nannete'], ['Gestern ___ ich Papa um Hilfe.', 'bitte', 'bietete'],
        ['Gestern ___ sie ihr Rad heim.', 'schiebt', 'schieb'], ['Gestern ___ wir das Zimmer aus.', 'messen', 'masen'], ['Gestern ___ der Hund ein Loch.', 'gräbt', 'grab'],
        ['Gestern ___ ich die Blumen.', 'gieße', 'gieß'], ['Gestern ___ mich eine Mücke.', 'sticht', 'stich'], ['Gestern ___ ich in einen Apfel.', 'beiße', 'beiß'],
        ['Gestern ___ die Sonne.', 'scheint', 'schein'], ['Gestern ___ es hier nach Kuchen.', 'riecht', 'riech'], ['Gestern ___ der Zug hier nicht.', 'hält', 'halt'],
        ['Gestern ___ ich das Licht an.', 'lasse', 'lass'], ['Das Lied ___ gestern schön.', 'klingt', 'kling'], ['Gestern ___ der Wind laut.', 'pfeift', 'pfeif'],
        ['Gestern ___ ein Igel durchs Laub.', 'kriecht', 'kriech'], ['Gestern ___ das Baby nach mir.', 'greift', 'greif'], ['Gestern ___ wir um den Ball.', 'streiten', 'stritt'],
        ['Gestern ___ die Kuh viel Gras.', 'frisst', 'friss'], ['Früher ___ die Stadt anders.', 'heißt', 'heiß'], ['Gestern ___ ich mir selbst die Schuhe.', 'binde', 'bind'],
        ['Gestern ___ ich in eine Pfütze.', 'trete', 'tritt'], ['Gestern ___ sie mir ein Buch.', 'leiht', 'leih'], ['Gestern ___ das Baby laut.', 'schreit', 'schrei'],
        ['Gestern ___ der Schnee.', 'schmilzt', 'schmelz'], ['Ich habe ihn um Hilfe ___.', 'bitten', 'bat'], ['Wir haben das Auto ___.', 'schieben', 'schob'],
        ['Ich habe den Tisch ___.', 'messen', 'maß'], ['Der Maulwurf hat tief ___.', 'graben', 'grub'], ['Hast du die Blumen ___?', 'gießen', 'goss'],
        ['Die Biene hat mich ___.', 'stechen', 'stach'], ['Sie hat ins Brot ___.', 'beißen', 'biss'], ['Die Sonne hat lange ___.', 'scheinen', 'schien'],
        ['Hast du das Feuer ___?', 'riechen', 'roch'], ['Der Bus hat hier ___.', 'halten', 'hielt'], ['Der Vogel hat laut ___.', 'pfeifen', 'pfiff'],
        ['Wir haben nie ___.', 'streiten', 'stritten'], ['Der Hase hat Klee ___.', 'fressen', 'fraß'], ['Er hat mir den Stift ___.', 'leihen', 'lieh'],
        ['Sie hat einen Kranz ___.', 'binden', 'band'], ['Ich bin in Kaugummi ___.', 'treten', 'trat'], ['Das Baby hat laut ___.', 'schreien', 'schrie'],
        ['Das Eis ist ___.', 'schmelzen', 'schmolz'], ['Die Schnecke ist weit ___.', 'kriechen', 'kroch'], ['Wir haben den Hund Bello ___.', 'nennen', 'nannte'],
    ]),
    comparison: rows([
        ['Ein Elefant ist ___ als eine Maus.', 'groß', 'größte'], ['Eis schmeckt ___ als Spinat.', 'gut', 'beste'], ['Der Gepard läuft am ___.', 'schnell', 'schnelle'],
        ['Ein Berg ist ___ als ein Hügel.', 'hoch', 'höchste'], ['Im Winter ist es ___ als im Sommer.', 'kalt', 'mehr kalt'], ['Die Schnecke ist am ___.', 'langsam', 'langsame'],
        ['Ich esse ___ Nudeln als Reis.', 'gern', 'liebste'], ['Am ___ esse ich Pizza.', 'gern', 'liebste'], ['Opa ist ___ als Papa.', 'alt', 'älteste'],
        ['Der Blauwal ist das ___ Tier.', 'größten', 'groß'], ['Ein Stein ist ___ als eine Feder.', 'schwer', 'schwersten'], ['Heute ist es ___ als gestern.', 'warm', 'wärmsten'],
        ['Mia hat ___ Äpfel als Tim.', 'viel', 'viele'], ['Das war der ___ Tag im Jahr.', 'schön', 'schönstes'], ['Ein Auto ist ___ als ein Rad.', 'schnell', 'schnellsten'],
        ['Die Maus ist ___ als die Katze.', 'klein', 'kleinsten'], ['Der Turm ist am ___.', 'hoch', 'höchste'], ['Honig ist ___ als Brot.', 'süß', 'süßesten'],
        ['Dieser Weg ist ___ als der andere.', 'kurz', 'kürzesten'], ['Am ___ ist es im Bett.', 'warm', 'wärmste'], ['Ein Löwe ist ___ als eine Katze.', 'stark', 'stärksten'],
        ['Das Kissen ist ___ als der Stein.', 'weich', 'weichsten'], ['Die Giraffe hat den ___ Hals.', 'lang', 'längste'], ['Nachts ist es ___ als am Tag.', 'dunkel', 'dunkelsten'],
        ['gut, ___, am besten', 'gute', 'beste'], ['viel, mehr, am ___', 'vielen', 'mehr'], ['hoch, ___, am höchsten', 'hohe', 'höchste'], ['gern, lieber, am ___', 'gern', 'lieber'],
        ['Dein Stift ist ___ als meiner.', 'lang', 'längsten'], ['Mein Bruder ist ___ als ich.', 'jung', 'jüngsten'], ['Das Messer ist ___ als die Schere.', 'scharf', 'schärfsten'],
        ['Meine Oma ist ___ als meine Mutter.', 'alt', 'ältesten'], ['Das Zimmer ist ___ als der Schrank.', 'groß', 'größten'], ['Der Bach ist ___ als der Fluss.', 'schmal', 'schmalsten'],
        ['Der Hund ist ___ als die Katze.', 'laut', 'lautesten'], ['Dieses Heft ist ___ als das andere.', 'dünn', 'dünnsten'], ['Das Buch ist ___ als der Film.', 'spannend', 'spannendsten'],
        ['Rechnen ist ___ als Raten.', 'schwierig', 'schwierigsten'], ['Die Hose ist ___ als das Hemd.', 'teuer', 'teuersten'], ['Die Feder ist ___ als der Stein.', 'leicht', 'leichtesten'],
        ['Heute bin ich ___ als gestern.', 'müde', 'müdesten'], ['Der Igel ist ___ als der Hase.', 'langsam', 'langsamsten'], ['Die Zitrone ist ___ als die Orange.', 'sauer', 'sauersten'],
        ['Mit dem Rad bin ich am ___.', 'schnell', 'schnelle'], ['Dieser Witz war am ___.', 'lustig', 'lustige'], ['Im Juni sind die Tage am ___.', 'lang', 'längste'],
        ['Das rote Kleid ist am ___.', 'schön', 'schöne'], ['Abends ist es hier am ___.', 'ruhig', 'ruhige'], ['Das ist der ___ Baum im Wald.', 'ältesten', 'alt'],
        ['Das war das ___ Eis der Welt.', 'leckersten', 'lecker'], ['Er wohnt im ___ Haus der Straße.', 'klein', 'kleinstes'], ['Wir nehmen den ___ Weg.', 'kurz', 'kürzestes'],
        ['Mila ist das ___ Kind der Klasse.', 'jüngsten', 'jung'], ['Sie hat die ___ Idee von allen.', 'besten', 'gut'], ['Heute geht es mir ___ als gestern.', 'gut', 'beste'],
        ['Im Topf ist ___ Suppe als im Teller.', 'viel', 'viele'], ['Ich trinke ___ Saft als Wasser.', 'gern', 'liebste'], ['Wer hat die ___ Punkte?', 'mehr', 'viel'],
        ['Der Adler fliegt ___ als der Spatz.', 'hoch', 'höchste'], ['Das ist der ___ Berg im Land.', 'höchsten', 'hoch'],
        ['Im Schatten ist es ___ als in der Sonne.', 'kühl', 'kühlsten'], ['Mein Rucksack ist ___ als deiner.', 'voll', 'vollsten'],
        ['Das neue Bett ist ___ als das alte.', 'bequem', 'bequemsten'], ['Die Suppe ist ___ als der Tee.', 'heiß', 'heißesten'],
        ['Der Fluss ist hier ___ als dort.', 'tief', 'tiefsten'], ['Dieses Rätsel ist ___ als das letzte.', 'einfach', 'einfachsten'],
        ['Das Nashorn ist ___ als das Pferd.', 'dick', 'dicksten'], ['Mein Pulli ist ___ als deiner.', 'bunt', 'buntesten'],
        ['Paul ist heute ___ als gestern.', 'fröhlich', 'fröhlichsten'], ['Der Gang ist ___ als die Halle.', 'eng', 'engsten'],
        ['Der Boden ist ___ als das Kissen.', 'hart', 'mehr hart'], ['Dieses Märchen ist ___ als das andere.', 'kurz', 'mehr kurz'],
        ['Der Fuchs ist ___ als das Huhn.', 'klug', 'mehr klug'], ['Das blaue Heft ist am ___.', 'dünn', 'mehr dünn'],
        ['Im Dezember sind die Nächte am ___.', 'lang', 'längste'], ['Dieser Koffer ist am ___.', 'schwer', 'mehr schwer'],
        ['Mit Soße schmeckt es am ___.', 'gut', 'beste'], ['Das ist das ___ Buch im Regal.', 'dicker', 'dick'],
        ['Das war die ___ Nacht des Jahres.', 'kalt', 'kälter'], ['Wir suchen den ___ Stein.', 'schön', 'schöner'],
        ['Er hat den ___ Drachen gemalt.', 'groß', 'größte'], ['Sie springt ___ als alle anderen.', 'hoch', 'höchste'],
        ['Dieser Baum ist am ___.', 'hoch', 'höchste'], ['Am Montag waren ___ Kinder da als heute.', 'viel', 'meisten'],
        ['Ein Riese ist ___ als ein Zwerg.', 'groß', 'größte'], ['Der Winter ist hier ___ als am Meer.', 'kalt', 'mehr kalt'], ['Der Schal ist ___ als der Gürtel.', 'lang', 'mehr lang'],
        ['Der Kakao ist ___ als die Milch.', 'warm', 'mehr warm'], ['Ein Bär ist ___ als ein Fuchs.', 'stark', 'mehr stark'], ['Das Schloss ist ___ als unser Haus.', 'alt', 'mehr alt'],
        ['Der Kies ist ___ als der Sand.', 'grob', 'mehr grob'], ['Der Ritter war ___ als der König.', 'arm', 'mehr arm'], ['Meine Haare sind ___ als deine.', 'kurz', 'mehr kurz'],
        ['Meine Schwester ist ___ als mein Bruder.', 'jung', 'mehr jung'], ['Pfeffer ist ___ als Salz.', 'scharf', 'mehr scharf'], ['Der Mond ist uns ___ als die Sonne.', 'nah', 'mehr nah'],
        ['Das Radio ist ___ als der Wecker.', 'leise', 'leisesten'], ['Die Limo ist ___ als das Wasser.', 'süß', 'süßesten'], ['Die Schachtel ist ___ als die Kiste.', 'klein', 'kleinsten'],
        ['Der neue Film ist ___ als der alte.', 'lustig', 'lustigsten'], ['Unser Hund ist ___ als eurer.', 'brav', 'bravsten'], ['Der Frosch springt ___ als die Kröte.', 'weit', 'weitesten'],
        ['Die Straße ist ___ als der Weg.', 'breit', 'breitesten'], ['Das Meer ist ___ als der See.', 'salzig', 'salzigsten'], ['Der Boden ist ___ als der Tisch.', 'schmutzig', 'schmutzigsten'],
        ['Mein Bett ist ___ als der Teppich.', 'gemütlich', 'gemütlichsten'], ['Der Spiegel ist ___ als das Fenster.', 'sauber', 'saubersten'], ['Die Rakete ist ___ als das Flugzeug.', 'schnell', 'schnellsten'],
        ['Am See ist es im Sommer am ___.', 'schön', 'schöne'], ['Von uns allen ist mein Bruder am ___.', 'klein', 'kleine'], ['Am Abend bin ich am ___.', 'müde', 'mehr müde'],
        ['Im Keller ist es am ___.', 'dunkel', 'dunkle'], ['Die rote Tasche ist am ___.', 'leicht', 'leichte'], ['In der Bücherei ist es am ___.', 'leise', 'mehr leise'],
        ['Mittags ist es draußen am ___.', 'heiß', 'heiße'], ['Im Januar ist es am ___.', 'kalt', 'kälteste'], ['Das war der ___ Witz von allen.', 'lustig', 'lustiger'],
        ['Das ist die ___ Straße der Stadt.', 'lang', 'länger'], ['Wir wohnen im ___ Dorf im Tal.', 'klein', 'kleiner'], ['Heute war der ___ Tag der Woche.', 'warm', 'wärmer'],
        ['Sie hat das ___ Zimmer im Haus.', 'hell', 'heller'], ['Ich nehme das ___ Stück Kuchen.', 'groß', 'größer'], ['Er ist der ___ Läufer der Schule.', 'schnell', 'schneller'],
        ['Mit Brille sehe ich ___ als ohne.', 'gut', 'beste'], ['Am ___ gefällt mir das blaue Rad.', 'gut', 'beste'], ['Im Winter fahre ich ___ Schlitten als Rad.', 'gern', 'liebste'],
        ['Ich habe ___ Murmeln als du.', 'viel', 'viele'], ['Im Sommer gibt es die ___ Beeren.', 'mehr', 'viel'], ['Der Drachen steigt ___ als der Turm.', 'hoch', 'höchste'],
        ['Das ist das ___ Haus der Stadt.', 'höchsten', 'hoch'], ['Am ___ fliegt die Rakete.', 'hoch', 'höchste'], ['hoch, höher, am ___', 'hohe', 'höchste'],
    ]),
    irregularPast: MORE_PASTS,
    participle: MORE_PARTICIPLES,
    italianVerb: rows([
        ['Io ___ Marco.', 'siamo', 'siete'], ['Tu ___ gentile.', 'siamo', 'siete'], ['Lei ___ a casa.', 'siamo', 'siete'], ['Noi ___ amici.', 'sei', 'è'], ['Voi ___ pronti?', 'sei', 'è'],
        ['Loro ___ felici.', 'sei', 'siete'], ['Io ___ un cane.', 'abbiamo', 'avete'], ['Tu ___ fame?', 'abbiamo', 'hanno'], ['Lui ___ dieci anni.', 'abbiamo', 'hanno'],
        ['Noi ___ una casa.', 'ho', 'ha'], ['Voi ___ tempo?', 'hai', 'ha'], ['Loro ___ due gatti.', 'abbiamo', 'hai'], ['Io ___ italiano.', 'parlano', 'parlate'],
        ['Tu ___ nel coro?', 'cantano', 'cantate'], ['Lei ___ la pizza.', 'mangiano', 'mangiate'], ['Noi ___ a calcio.', 'gioco', 'gioca'], ['Voi ___ molto.', 'parlo', 'parla'],
        ['Loro ___ a scuola.', 'vado', 'vai'], ['Io ___ a casa.', 'vanno', 'andate'], ['Tu ___ a Roma?', 'andiamo', 'vanno'], ['Lui ___ un libro.', 'leggono', 'leggete'],
        ['Io ___ una lettera.', 'scrivono', 'scrivete'], ['Noi ___ l’acqua.', 'bevo', 'beve'], ['Loro ___ bene.', 'dormo', 'dormi'],
        ['Noi ___ in montagna.', 'vado', 'va'], ['Voi ___ al cinema?', 'vai', 'va'], ['Tu ___ un gelato?', 'volete', 'vogliono'], ['Io ___ un gelato.', 'volete', 'vogliamo'],
        ['Lei ___ molto bene.', 'cantano', 'cantate'], ['Voi ___ la pasta.', 'mangio', 'mangia'], ['Loro ___ il pane.', 'compro', 'compra'], ['Tu ___ la porta.', 'aprono', 'aprite'],
        ['Io ___ il treno.', 'prendono', 'prendete'], ['Noi ___ un libro.', 'leggo', 'legge'], ['Lui ___ fino alle otto.', 'dormono', 'dormite'], ['Loro ___ una lettera.', 'scrivo', 'scrive'],
        ['Tu ___ i compiti.', 'fate', 'fanno'], ['Noi ___ i compiti.', 'faccio', 'fa'], ['Io non ___ nuotare.', 'sanno', 'sapete'], ['Maria ___ in Italia.', 'vivono', 'vivete'],
        ['Io non ___ venire.', 'possiamo', 'potete'], ['Voi ___ entrare.', 'posso', 'può'], ['Tu ___ giocare qui.', 'potete', 'possono'],
        ['Tu ___ studiare.', 'dobbiamo', 'devono'], ['Noi ___ partire.', 'devo', 'deve'], ['Io ___ dormire.', 'dovete', 'devono'], ['Tu come ___?', 'stiamo', 'state'],
        ['Io ___ bene, grazie.', 'state', 'stanno'], ['Da dove ___ tu?', 'veniamo', 'venite'], ['Loro ___ da Milano.', 'vengo', 'veniamo'],
        ['Io non ___.', 'capiamo', 'capite'], ['Voi ___ tutto?', 'capisco', 'capisce'], ['Voi ___ un libro.', 'leggo', 'legge'], ['Voi ___ poco.', 'dormo', 'dorme'],
        ['Voi ___ una lettera.', 'scrivo', 'scrive'], ['Tu ___ a Torino.', 'viviamo', 'vivete'], ['Tu ___ la finestra.', 'chiudiamo', 'chiudono'],
        ['Loro ___ la musica.', 'ascolto', 'ascolta'], ['Loro ___ la cena.', 'preparo', 'prepara'], ['Io ___ la televisione.', 'guardiamo', 'guardano'],
        ['Noi ___ il gelato.', 'mangio', 'mangia'], ['Noi ___ alle sette.', 'parto', 'parte'], ['La nonna ___ il pranzo.', 'preparano', 'preparate'],
        ['Loro ___ il giornale.', 'leggo', 'legge'], ['Il treno ___ alle nove.', 'partono', 'partite'], ['Lui ___ l’acqua.', 'beviamo', 'bevono'],
        ['Voi ___ i compiti?', 'faccio', 'fa'], ['Tu ___ nuotare?', 'sappiamo', 'sanno'], ['Loro ___ giocare.', 'voglio', 'vuole'],
        ['Noi ___ una pizza.', 'voglio', 'vuole'], ['Noi ___ in piscina.', 'vado', 'va'],
        ['Il gatto ___ nero.', 'siamo', 'siete'], ['I bambini ___ stanchi.', 'sei', 'siete'], ['Dove ___ il gatto?', 'siamo', 'sono'], ['Marta ___ due fratelli.', 'abbiamo', 'hanno'], ['I nonni ___ un giardino.', 'abbiamo', 'hai'],
        ['Luca ___ al parco.', 'vanno', 'andiamo'], ['Dove ___ voi?', 'vai', 'va'], ['Che cosa ___ la nonna?', 'fanno', 'fate'], ['Loro ___ una torta.', 'faccio', 'fai'], ['Marco ___ un cane.', 'vogliono', 'volete'],
        ['Voi ___ un tè?', 'vuoi', 'vuole'], ['Io ___ un tè.', 'beviamo', 'bevono'], ['Loro ___ il latte.', 'bevo', 'beve'], ['Lei ___ cucinare.', 'sanno', 'sapete'], ['Voi ___ nuotare?', 'sai', 'sa'],
        ['Lui ___ venire domani.', 'possono', 'potete'], ['Noi ___ entrare?', 'posso', 'può'], ['Anna ___ studiare.', 'devono', 'dovete'], ['Voi ___ andare a casa.', 'devi', 'deve'], ['Come ___ la nonna?', 'stanno', 'state'],
        ['Voi come ___?', 'stai', 'sta'], ['Io ___ con te.', 'veniamo', 'vengono'], ['Anna ___ da Roma.', 'vengono', 'venite'], ['Tu ___ l’italiano?', 'capite', 'capiamo'], ['Loro non ___.', 'capisco', 'capisce'],
        ['Io ___ la porta.', 'aprono', 'aprite'], ['Io ___ in Germania.', 'vivono', 'vivete'], ['Tu ___ il pane?', 'comprano', 'comprate'], ['Tu ___ molto.', 'dormono', 'dormite'], ['Il gatto ___ il pesce.', 'mangiano', 'mangiate'],
        ['Luca ___ a calcio.', 'giocano', 'giocate'], ['Anna ___ una lettera.', 'scrivono', 'scrivete'], ['Il negozio ___ alle nove.', 'aprono', 'aprite'], ['Noi ___ una lettera.', 'scrivo', 'scrive'], ['Noi ___ la radio.', 'ascolto', 'ascolta'],
        ['Voi ___ la musica?', 'ascolti', 'ascolta'], ['Voi ___ a calcio?', 'giochi', 'gioca'], ['Voi ___ la finestra.', 'apri', 'apre'], ['Voi ___ a Milano?', 'vivi', 'vive'], ['I bambini ___ la porta.', 'apro', 'apre'],
        ['I miei amici ___ a Roma.', 'vivo', 'vive'], ['I bambini ___ in giardino.', 'gioco', 'gioca'], ['Anna e Luca ___ bene.', 'canto', 'canta'],
        ['Voi ___ di Bologna?', 'sei', 'è'], ['La zuppa ___ calda.', 'siamo', 'siete'], ['Io ___ stanco.', 'siamo', 'siete'], ['I fiori ___ rossi.', 'sei', 'siete'], ['Tu ___ mia amica.', 'siamo', 'siete'],
        ['Io ___ sete.', 'abbiamo', 'avete'], ['Il drago ___ due ali.', 'abbiamo', 'hanno'], ['Noi ___ paura.', 'ho', 'ha'], ['Voi ___ un gatto?', 'hai', 'ha'], ['I draghi ___ fame.', 'abbiamo', 'hai'],
        ['Lei ___ al mercato.', 'andiamo', 'vanno'], ['I bambini ___ al parco.', 'vado', 'vai'], ['Io ___ al mare.', 'andate', 'vanno'], ['Tu ___ a scuola?', 'andiamo', 'vanno'], ['Io ___ una torta.', 'fate', 'fanno'],
        ['Lui ___ la spesa.', 'fate', 'fanno'], ['Voi ___ colazione?', 'fai', 'fa'], ['Voi ___ giocare?', 'vuoi', 'vuole'], ['I gatti ___ il latte.', 'voglio', 'vuole'], ['La nonna ___ un caffè.', 'vogliamo', 'volete'],
        ['Tu ___ il succo?', 'bevete', 'bevono'], ['Voi ___ il latte?', 'bevi', 'beve'], ['Il cane ___ l’acqua.', 'beviamo', 'bevono'], ['Loro ___ cantare.', 'so', 'sa'], ['Noi ___ leggere.', 'so', 'sa'],
        ['Il bambino ___ scrivere.', 'sappiamo', 'sapete'], ['Loro ___ restare.', 'posso', 'può'], ['Tu ___ aiutarmi?', 'potete', 'possono'], ['Anna non ___ uscire.', 'possono', 'potete'],
        ['Loro ___ lavorare.', 'devo', 'deve'], ['Io ___ andare a casa.', 'dobbiamo', 'devono'], ['Tu ___ mangiare.', 'dovete', 'devono'], ['I nonni ___ bene.', 'sto', 'sta'], ['Noi ___ tutti bene.', 'sto', 'sta'],
        ['Il nonno ___ benissimo.', 'stiamo', 'state'], ['Voi ___ alla festa?', 'vieni', 'viene'], ['Noi ___ da Berlino.', 'vengo', 'viene'], ['Quando ___ la nonna?', 'venite', 'veniamo'],
        ['Anna ___ tutto.', 'capiamo', 'capite'], ['Noi ___ la domanda.', 'capisco', 'capisce'], ['Io ___ la pasta.', 'mangiamo', 'mangiano'], ['Io ___ a calcio.', 'giochiamo', 'giocano'],
        ['Io ___ un libro.', 'leggete', 'leggono'], ['Io ___ otto ore.', 'dormite', 'dormono'], ['Tu ___ una lettera?', 'scrivete', 'scrivono'], ['Tu ___ la musica?', 'ascoltano', 'ascoltate'],
        ['Tu ___ il treno?', 'prendete', 'prendono'], ['Tu ___ un libro.', 'leggete', 'leggono'], ['Marco ___ la radio.', 'ascoltano', 'ascoltate'], ['La mamma ___ il pane.', 'comprano', 'comprate'],
        ['Il cane ___ in giardino.', 'giocano', 'giocate'], ['Lui ___ tedesco.', 'parlano', 'parlate'], ['Il gatto ___ sul letto.', 'dormono', 'dormite'], ['Lei ___ il treno.', 'prendono', 'prendete'],
        ['Lei ___ la finestra.', 'chiudono', 'chiudete'], ['Il drago ___ in una grotta.', 'vivono', 'vivete'], ['Noi ___ bene.', 'canto', 'canta'], ['Noi ___ la porta.', 'apro', 'apre'],
        ['Noi ___ il pane.', 'compro', 'compra'], ['Noi ___ in Germania.', 'vivo', 'vive'], ['Voi ___ il pane?', 'compri', 'compra'], ['Voi ___ bene.', 'canti', 'canta'], ['Voi ___ la cena?', 'prepari', 'prepara'],
        ['Voi ___ il treno?', 'prendi', 'prende'], ['Voi ___ la porta?', 'chiudi', 'chiude'], ['Voi ___ tardi.', 'parti', 'parte'], ['I gatti ___ sul divano.', 'dormo', 'dormi'], ['Loro ___ il treno.', 'prendo', 'prende'],
        ['I negozi ___ alle otto.', 'chiudo', 'chiude'], ['I ragazzi ___ a calcio.', 'gioco', 'gioca'], ['Loro ___ italiano.', 'parlo', 'parla'], ['I draghi ___ le mele.', 'mangio', 'mangia'],
    ]),
    italianPlural: words(`il libro: le libre, i libre; la casa: le casi, i case; il cane: le cane, il cani; la mela: le mela, i mele; l’amico: gli amico, i amico; il gatto: i gatto, le gatti;
        la porta: le porta, i porte; lo zaino: gli zaino, i zaino; la notte: i notte, la notti; il fiore: le fiore, il fiori; la stella: le stella, i stelle; il treno: i treno, le treno;
        la chiave: i chiave, la chiavi; l’albero: gli albero, i albero; la scuola: le scuola, i scuole; il giorno: i giorno, le giorno; l’uovo: gli uovo, le uovo; la mano: le mano, i mano;
        la città: i città, la cittì; il bambino: i bambino, le bambini; lo zio: i zio, gli zie; la sedia: le sedia, i sedie;
        la finestra: le finestra, i finestre; il tavolo: i tavolo, le tavolo; il ragazzo: i ragazzo, gli ragazzi; la ragazza: le ragazza, la ragazze; il pesce: le pesce, gli pesci;
        l’amica: le amica, i amiche; il lago: i lago, gli laghi; la barca: le barca, i barche; lo studente: le studenti, i studente; il mare: le mare, gli mari;
        la foto: le fote, gli foto; il caffè: le caffi, gli caffè; la famiglia: le famiglia, i famigli; l’isola: le isola, i isole; lo specchio: gli specchio, le specchi;
        il quaderno: le quaderne, i quaderno; il fratello: le fratelle, i fratello; il pomodoro: le pomodore, i pomodoro; la penna: la penne, i penna;
        la pizza: le pizza, i pizze; la sorella: le sorella, i sorelle; la settimana: le settimana, i settimane; la lezione: la lezioni, le leziona;
        il nome: le nome, gli nome; il dottore: le dottore, gli dottori; l’orso: le orsi, i orso; l’orologio: le orologi, i orologio;
        lo zucchino: gli zucchino, i zucchino; l’ora: i ore, gli ora; l’erba: i erbe, gli erba; l’arancia: i arance, gli arancia; il fungo: le funghi, i fungo;
        la mucca: i mucche, le mucca; il banco: i banco, le banci; lo sport: le sport, i sporti; il film: gli film, le filmi; il bar: gli bar, le bari;
        l’uomo: i uomi, le uomini; il problema: le problemi, i problema;
        il letto: i letto, le letto; il nonno: i nonno, le nonno; il piatto: i piatto, le piatto; il cappello: i cappello, le cappello;
        il cavallo: i cavallo, le cavallo; il topo: i topo, le topo; il gelato: i gelato, le gelato; la nonna: le nonna, la nonne;
        la palla: le palla, la palle; la lettera: le lettera, la lettere; la rosa: le rosa, la rose; la farfalla: le farfalla, la farfalle;
        la gonna: le gonna, la gonne; il bicchiere: le bicchiere, gli bicchieri; la madre: i madre, la madri; il padre: le padre, gli padri;
        la nave: i nave, la navi; il ponte: le ponte, gli ponti; la volpe: i volpe, la volpi; il leone: le leone, gli leoni;
        la canzone: i canzone, la canzoni; lo scoiattolo: gli scoiattolo, i scoiattolo; l’uccello: gli uccello, i uccello; l’occhio: gli occhio, i occhio;
        l’anno: gli anno, i anno; l’asino: gli asino, i asino; l’onda: i onde, gli onda; l’insalata: i insalate, gli insalata;
        la banca: le banca, la banche; la riga: le riga, la righe; il parco: i parco, gli parchi; l’oca: le oca, i oche;
        la giacca: le giacca, la giacche; il dito: i dito, le diti; il braccio: i braccio, le bracci; il re: gli re, le ri;
        la moto: i moti, la moti; il tè: gli tè, le ti;
        il muro: i muro, le muro; il prato: i prato, le prato; il collo: i collo, le collo; il vento: i vento, le vento; il biscotto: i biscotto, le biscotto;
        il coltello: i coltello, le coltello; il lupo: i lupo, le lupo; il pollo: i pollo, le pollo; il maestro: i maestro, le maestro; il teatro: i teatro, le teatro;
        il semaforo: i semaforo, le semaforo; il castello: i castello, le castello; il regalo: i regalo, le regalo; il naso: i naso, le naso; il cugino: i cugino, le cugino;
        il numero: i numero, le numero; il quadro: i quadro, le quadro; il palazzo: i palazzo, le palazzo; il panino: i panino, le panino; il telefono: i telefono, le telefono;
        la matita: le matita, la matite; la cucina: le cucina, la cucine; la camera: le camera, la camere; la torta: le torta, la torte; la rana: le rana, la rane;
        la capra: le capra, la capre; la pecora: le pecora, la pecore; la tazza: le tazza, la tazze; la bottiglia: le bottiglia, la bottiglie; la forchetta: le forchetta, la forchette;
        la lampada: le lampada, la lampade; la chitarra: le chitarra, la chitarre; la collina: le collina, la colline; la nuvola: le nuvola, la nuvole; la bicicletta: le bicicletta, la biciclette;
        la macchina: le macchina, la macchine; la scarpa: le scarpa, la scarpe; la carota: le carota, la carote; la patata: le patata, la patate; la cipolla: le cipolla, la cipolle;
        la fragola: le fragola, la fragole; la montagna: le montagna, la montagne; la strada: le strada, la strade; la foresta: le foresta, la foreste; la festa: le festa, la feste;
        la candela: le candela, la candele; il mese: le mese, gli mesi; il serpente: le serpente, gli serpenti; il colore: le colore, gli colori; il giornale: le giornale, gli giornali;
        il limone: le limone, gli limoni; il melone: le melone, gli meloni; il maiale: le maiale, gli maiali; il dente: le dente, gli denti; il pallone: le pallone, gli palloni;
        il fiume: le fiume, gli fiumi; la torre: la torri, i torre; la voce: la voci, i voce; la classe: la classi, i classe; la tigre: la tigri, i tigre;
        la stazione: la stazioni, i stazione; la parete: la pareti, i parete; la frase: la frasi, i frase; lo stivale: i stivale, le stivali; lo sbaglio: gli sbaglio, i sbaglio;
        lo scaffale: i scaffale, le scaffali; lo squalo: gli squalo, i squalo; lo spettacolo: gli spettacolo, i spettacolo; lo strumento: gli strumento, i strumento; lo stadio: gli stadio, i stadio;
        l’aereo: gli aereo, i aereo; l’ospedale: i ospedale, le ospedali; l’elefante: i elefante, le elefanti; l’ombrello: gli ombrello, i ombrello; l’esercizio: gli esercizio, i esercizio;
        l’ape: i api, gli ape; l’ombra: i ombre, gli ombra; l’aquila: i aquile, gli aquila; l’idea: i idee, gli idea; l’anatra: i anatre, gli anatra;
        l’estate: i estati, gli estate; l’altalena: i altalene, gli altalena; il disco: i disco, le disco; il bosco: i bosco, le bosco; il fuoco: i fuoco, le fuoco;
        il gioco: i gioco, le gioco; la formica: le formica, la formiche; la domenica: le domenica, la domeniche; la tasca: le tasca, la tasche; il drago: i drago, le drago;
        la strega: le strega, la streghe; l’albicocca: i albicocche, gli albicocca; il labbro: le labbro, la labbra; il paio: le paio, la paia; l’ala: i ali, gli ala;
        il programma: i programma, le programma; il poeta: i poeta, le poeta; il pianeta: i pianeta, le pianeta; l’autobus: le autobus, lo autobus; la radio: la radie, i radie;
        il computer: gli computer, le computeri; la bici: la bice, i bice; il cinema: gli cinema, le cinemi; lo yogurt: gli yogurte, i yogurti; il menù: gli menù, le meni;
        l’auto: i auto, gli auti`),
};
