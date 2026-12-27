// The first words of English and Italian (src/data/words.js) as chapters of a vocabulary book, by their German word: grade 3 begins, grade 4 has the rest.
// Within a grade they are opened one after the other as the school year goes on. The groups are ours; the four topics of English 3/4 in the Bavarian plan
// (family and friends, school, leisure and festivals, shopping) come early. The words from grade 5 on (src/data/english.js) are cut into chapters by src/tasks/units.js.
const unit = (grade, id, name, words) => ({ id, grade, name, words: words.split(' ') });

export const UNITS = [
    unit(3, 'family', 'Familie', 'Mutter Vater Bruder Schwester Kind Familie Oma Opa Tante Onkel Junge Mädchen Freund Frau Mann'),
    unit(3, 'school', 'In der Schule', 'Schule Buch Stift Tasche Lehrer Klasse Bleistift Lineal Radiergummi Schreibtisch Tafel Papier Schere Tisch Stuhl'),
    unit(3, 'farm', 'Tiere auf dem Bauernhof', 'Hund Katze Vogel Fisch Pferd Maus Kuh Ente Schaf Schwein Huhn Kaninchen Tier Bauer'),
    unit(3, 'every-day', 'Was du jeden Tag tust', 'essen trinken schlafen spielen lesen schreiben lernen gehen sehen hören sprechen waschen machen arbeiten'),
    unit(3, 'party', 'Feste und Spiele', 'Ball Spiel Puppe Spielzeug Geschenk Geburtstag Kuchen Kerze Musik Lied Farbe Bild'),
    unit(3, 'how-1', 'Wie etwas ist', 'groß klein schnell langsam kalt warm neu alt lang kurz gut schlecht schön bunt'),
    unit(3, 'food', 'Essen und Trinken', 'Wasser Brot Milch Käse Ei Suppe Salz Reis Fleisch Butter Honig Saft Tee Kaffee Wurst Frühstück'),
    unit(3, 'fruit', 'Obst und Gemüse', 'Apfel Kartoffel Tomate Karotte Banane Zitrone Erdbeere Kirsche Birne Traube Zwiebel Pfirsich Gurke Pflaume Kürbis'),
    unit(3, 'body', 'Mein Körper', 'Hand Auge Nase Herz Zahn Ohr Mund Fuß Bein Kopf Zunge Haar Gesicht Knie Bauch Rücken Schulter'),
    unit(3, 'fun', 'Was Spaß macht', 'laufen singen schwimmen lachen tanzen springen malen zeichnen fliegen reiten helfen suchen finden kochen'),
    unit(3, 'clothes', 'Kleidung', 'Hose Schuh Jacke Mütze Kleid Hemd Hut Rock Schal Socke Handschuh Stiefel Mantel'),
    unit(3, 'feelings', 'Wie es dir geht', 'glücklich müde stark traurig krank gesund mutig hungrig durstig wütend klug nett jung wach freundlich lustig'),
    unit(3, 'home', 'Zu Hause', 'Haus Tür Fenster Bett Lampe Zimmer Regal Sofa Wand Boden Schrank Telefon Garten Schlüssel'),
    unit(3, 'wild', 'Wilde Tiere', 'Bär Löwe Affe Schlange Elefant Wolf Fuchs Krokodil Papagei Eule'),
    unit(4, 'shopping', 'Einkaufen', 'Geld Preis Laden Markt Korb Flasche kaufen verkaufen bezahlen zählen'),
    unit(4, 'time', 'Tage und Stunden', 'Tag Nacht Uhr Woche Jahr Stunde Minute Abend beginnen aufhören bleiben'),
    unit(4, 'nature', 'Draußen in der Natur', 'Baum Blume Berg Meer Fluss Wald Stein Blatt Wiese Insel Pflanze Gras Rose Sand Welle'),
    unit(4, 'talk', 'Reden und denken', 'sagen fragen rufen flüstern danken denken glauben wissen lieben besuchen einladen treffen feiern'),
    unit(4, 'weather', 'Himmel und Wetter', 'Sonne Mond Stern Schnee Regen Feuer Wolke Wind Himmel Erde Eis Regenschirm Welt sonnig wolkig windig'),
    unit(4, 'table', 'Am Tisch', 'Löffel Teller Tasse Messer Gabel Glas Küche Seife lecker salzig süß frisch'),
    unit(4, 'opposites', 'Gegenteile', 'laut leise hell dunkel nass trocken sauber leer voll hoch niedrig tief leicht reich arm'),
    unit(4, 'travel', 'Unterwegs', 'Auto Zug Schiff Fahrrad Bus Flugzeug Boot Zelt reisen fahren kommen warten'),
    unit(4, 'city', 'In der Stadt', 'Stadt Straße Dorf Kirche Park Schloss Turm Museum Brief Zeitung Arzt'),
    unit(4, 'hands', 'Mit den Händen', 'öffnen schließen geben nehmen drücken heben drehen kleben schneiden berühren verstecken umarmen füttern schicken'),
    unit(4, 'small', 'Tiere im Wasser und im Gras', 'Pinguin Wal Hai Schildkröte Frosch Biene Spinne Ameise Schnecke Schmetterling Feder'),
    unit(4, 'how-2', 'So sieht es aus', 'breit schmal dünn rund schief golden wild ruhig fertig frei richtig falsch verschieden nah teuer billig'),
    unit(4, 'shapes', 'Formen, Zahlen, Musik', 'Kreis Quadrat Dreieck Zahl Wort Name Gitarre Klavier Trommel rechnen zuhören schauen'),
    unit(4, 'happens', 'Was alles passiert', 'leben wachsen fallen brennen bewegen weinen lächeln riechen atmen pfeifen sitzen'),
    unit(4, 'tale', 'Im Märchen', 'König Königin Prinz Pirat Riese Krone Ring Schatz Gespenst Hexe Drache'),
];
