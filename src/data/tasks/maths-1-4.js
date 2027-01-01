// Quantities, shapes and word problems of the Grundschule, as data (src/tasks/maths-quantities.js asks them).
// Placed after LehrplanPLUS Grundschule Mathematik, read on lehrplanplus.bayern.de in December 2026:
//   1/2, 3.1 and 3.2: € and ct, m and cm, h and min, week, month, year; sizes one knows by heart; no decimal comma, no weights.
//   1/2, 2.2: corners, edges and faces of plane shapes and solids.
//   3/4, 3.1 and 3.2: km, mm, kg, g, l, ml, s; the comma for € and m; 1/2, 1/4, 3/4 of everyday measures. 2.2 and 2.3: right angle, symmetry, nets.
//   1/2 and 3/4, 3.3: problems with quantities. They start in grade 2 here: a child in grade 1 has to read them first.
// from: the grade in which an item starts. forms: [right, wrong, wrong]. why: how one can tell, for a child that has missed it. Texts stay under 70 letters.

/** What one knows about sizes: a wrong answer is off by so much that it cannot be meant. */
export const KNOWN = {
    money: [
        { from: 2, text: 'Wie viele Cent sind 1 €?', forms: ['100 ct', '10 ct', '60 ct'], why: '100 Cent ergeben zusammen 1 Euro.' },
        { from: 2, text: 'Was kostet eine Kugel Eis ungefähr?', forms: ['2 €', '2 ct', '50 €'], why: 'Dafür reicht eine Münze: ungefähr 2 €.' },
        { from: 2, text: 'Was kostet ein Kinderfahrrad ungefähr?', forms: ['200 €', '2 €', '20 ct'], why: 'Ein Fahrrad ist teuer: ungefähr 200 €.' },
        { from: 2, text: 'Welche Münze gibt es nicht?', forms: ['3 €', '2 €', '50 ct'], why: 'Es gibt Münzen zu 1 € und 2 €. 3 € legt man aus beiden zusammen.' },
        { from: 2, text: 'Welchen Geldschein gibt es nicht?', forms: ['30 €', '10 €', '50 €'], why: 'Es gibt Scheine zu 5, 10, 20 und 50 €. 30 € legt man aus zweien.' }
    ],
    lengths: [
        { from: 2, text: 'Wie hoch ist eine Tür ungefähr?', forms: ['2 m', '20 cm', '20 m'], why: 'Ein Erwachsener passt gerade durch: ungefähr 2 m.' },
        { from: 2, text: 'Wie lang ist ein neuer Bleistift ungefähr?', forms: ['18 cm', '2 cm', '2 m'], why: 'Er ist etwas länger als deine Hand: ungefähr 18 cm.' },
        { from: 2, text: 'Wie breit ist dein Daumen ungefähr?', forms: ['1 cm', '10 cm', '1 m'], why: 'Halte ihn ans Lineal: ungefähr 1 cm.' },
        { from: 2, text: 'Wie lang ist ein Auto ungefähr?', forms: ['4 m', '40 cm', '40 m'], why: 'Etwa vier große Schritte: ungefähr 4 m.' },
        { from: 2, text: 'Wie lang ist ein Bett ungefähr?', forms: ['2 m', '20 cm', '10 m'], why: 'Ein Erwachsener passt hinein: ungefähr 2 m.' },
        { from: 3, text: 'Wie lang ist ein Marienkäfer ungefähr?', forms: ['7 mm', '7 cm', '7 m'], why: 'Er ist kleiner als dein Fingernagel: ungefähr 7 mm.' },
        { from: 3, text: 'Wie dick ist eine 1-€-Münze ungefähr?', forms: ['2 mm', '2 cm', '20 cm'], why: 'Zwei kleine Striche auf dem Lineal: ungefähr 2 mm.' },
        { from: 3, text: 'Wie weit gehst du in 15 Minuten ungefähr?', forms: ['1 km', '100 km', '10 m'], why: 'In einer Stunde gehst du etwa 4 km, in 15 Minuten ungefähr 1 km.' },
        { from: 3, text: 'Wie lang ist das Becken im Hallenbad ungefähr?', forms: ['25 m', '25 cm', '25 km'], why: 'Eine Bahn ist meist 25 m lang.' },
        { from: 4, text: 'Wie hoch ist die Zugspitze ungefähr?', forms: ['3 000 m', '300 m', '30 km'], why: 'Sie ist der höchste Berg Deutschlands: fast 3 000 m.' }
    ],
    timeSpans: [
        { from: 2, text: 'Wie viele Tage hat eine Woche?', forms: ['7', '5', '10'], why: 'Von Montag bis Sonntag sind es 7 Tage.' },
        { from: 2, text: 'Wie viele Monate hat ein Jahr?', forms: ['12', '10', '7'], why: 'Von Januar bis Dezember sind es 12 Monate.' },
        { from: 2, text: 'Wie viele Minuten hat eine Stunde?', forms: ['60', '100', '24'], why: 'Der große Zeiger läuft einmal ganz herum: 60 Minuten.' },
        { from: 2, text: 'Wie lange putzt du dir die Zähne?', forms: ['3 min', '3 h', '3 Tage'], why: 'Ungefähr so lang wie ein Lied: 3 min.' },
        { from: 2, text: 'Wie lange dauert eine Schulstunde?', forms: ['45 min', '5 min', '5 h'], why: 'Sie ist kürzer als eine ganze Stunde: 45 min.' },
        { from: 2, text: 'Welcher Monat kommt nach Juni?', forms: ['Juli', 'Mai', 'August'], why: 'Sag sie der Reihe nach: Mai, Juni, Juli, August.' },
        { from: 2, text: 'Welcher Monat kommt vor April?', forms: ['März', 'Mai', 'Februar'], why: 'Sag sie der Reihe nach: Februar, März, April, Mai.' },
        { from: 2, text: 'Welcher Tag kommt nach Mittwoch?', forms: ['Donnerstag', 'Dienstag', 'Freitag'], why: 'Sag sie der Reihe nach: Dienstag, Mittwoch, Donnerstag, Freitag.' },
        { from: 2, text: 'Welcher Tag kommt vor Montag?', forms: ['Sonntag', 'Dienstag', 'Samstag'], why: 'Sag sie der Reihe nach: Samstag, Sonntag, Montag, Dienstag.' },
        { from: 3, text: 'Wie viele Sekunden hat eine Minute?', forms: ['60', '100', '24'], why: 'Der Sekundenzeiger läuft einmal ganz herum: 60 Sekunden.' },
        { from: 3, text: 'Wie viele Stunden hat ein Tag?', forms: ['24', '12', '60'], why: 'Der kleine Zeiger läuft zweimal herum: 12 + 12 = 24 Stunden.' }
    ],
    weights: [
        { from: 3, text: 'Wie schwer ist eine Tafel Schokolade?', forms: ['100 g', '1 g', '10 kg'], why: 'Es steht auf der Packung: 100 g.' },
        { from: 3, text: 'Wie schwer ist eine Packung Mehl?', forms: ['1 kg', '10 g', '100 kg'], why: 'Es steht auf der Packung: 1 kg.' },
        { from: 3, text: 'Wie schwer ist ein Hühnerei ungefähr?', forms: ['60 g', '1 g', '6 kg'], why: 'Es ist leichter als eine Tafel Schokolade: ungefähr 60 g.' },
        { from: 3, text: 'Wie schwer ist ein Apfel ungefähr?', forms: ['150 g', '2 g', '15 kg'], why: 'Etwas mehr als eine Tafel Schokolade: ungefähr 150 g.' },
        { from: 3, text: 'Wie schwer ist ein Kind in der 3. Klasse ungefähr?', forms: ['30 kg', '3 kg', '300 kg'], why: 'So viel wie 30 Packungen Mehl: ungefähr 30 kg.' },
        { from: 3, text: 'Wie schwer ist eine Katze ungefähr?', forms: ['4 kg', '40 g', '40 kg'], why: 'So viel wie 4 Packungen Mehl: ungefähr 4 kg.' },
        { from: 3, text: 'Wie schwer ist ein Brief ungefähr?', forms: ['20 g', '2 kg', '20 kg'], why: 'Er ist ganz leicht, nur ein paar Blätter: ungefähr 20 g.' }
    ],
    litres: [
        { from: 3, text: 'Wie viel passt in ein Trinkglas ungefähr?', forms: ['200 ml', '20 l', '2 l'], why: 'Fünf Gläser füllen eine Flasche mit 1 l: ungefähr 200 ml.' },
        { from: 3, text: 'Wie viel passt in einen Putzeimer ungefähr?', forms: ['10 l', '10 ml', '500 ml'], why: 'So viel wie in 10 Milchtüten: ungefähr 10 l.' },
        { from: 3, text: 'Wie viel passt in eine Badewanne ungefähr?', forms: ['150 l', '150 ml', '2 l'], why: 'So viel wie in 15 Putzeimer: ungefähr 150 l.' },
        { from: 3, text: 'Wie viel passt auf einen Teelöffel ungefähr?', forms: ['5 ml', '500 ml', '5 l'], why: 'Nur ein kleiner Schluck: ungefähr 5 ml.' },
        { from: 3, text: 'Wie viel passt in eine Gießkanne ungefähr?', forms: ['8 l', '80 ml', '800 l'], why: 'So viel wie in 8 Milchtüten: ungefähr 8 l.' },
        { from: 3, text: 'Wie viel passt in eine Teekanne ungefähr?', forms: ['1 l', '10 ml', '100 ml'], why: 'Das reicht für 4 oder 5 Tassen: ungefähr 1 l.' },
        { from: 3, text: 'Wie viel passt in eine Regentonne ungefähr?', forms: ['300 l', '300 ml', '3 l'], why: 'So viel wie in 30 Putzeimer: ungefähr 300 l.' },
        { from: 3, text: 'Wie viel passt in eine Suppenschüssel ungefähr?', forms: ['3 l', '30 ml', '300 l'], why: 'Das reicht für etwa 10 Teller Suppe: ungefähr 3 l.' }
    ],
    shapes: [
        { from: 2, text: 'Wie viele Ecken hat ein Dreieck?', forms: ['3', '4', '2'], why: 'Das Wort verrät es: Drei-Eck. Es hat 3 Ecken.' },
        { from: 2, text: 'Wie viele Ecken hat ein Quadrat?', forms: ['4', '3', '6'], why: 'Zähl sie an einer Fliese: Es sind 4 Ecken.' },
        { from: 2, text: 'Wie viele Seiten hat ein Rechteck?', forms: ['4', '3', '2'], why: 'Oben, unten, links und rechts: Es sind 4 Seiten.' },
        { from: 2, text: 'Welche Form hat keine Ecken?', forms: ['Kreis', 'Dreieck', 'Rechteck'], why: 'Fahr mit dem Finger herum: Der Kreis ist überall rund.' },
        { from: 2, text: 'Welche Form hat immer vier gleich lange Seiten?', forms: ['Quadrat', 'Dreieck', 'Rechteck'], why: 'Beim Rechteck können zwei Seiten länger sein, beim Quadrat nie.' },
        { from: 2, text: 'Wie viele Ecken hat ein Würfel?', forms: ['8', '6', '4'], why: 'Oben sind es 4 und unten 4: 4 + 4 = 8.' },
        { from: 2, text: 'Wie viele Flächen hat ein Würfel?', forms: ['6', '8', '4'], why: 'Auf jeder steht eine Augenzahl, von 1 bis 6: Es sind 6.' },
        { from: 2, text: 'Welcher Körper hat keine Ecken und keine Kanten?', forms: ['Kugel', 'Würfel', 'Pyramide'], why: 'Sie rollt in jede Richtung, weil sie überall rund ist: die Kugel.' },
        { from: 2, text: 'Welche Form hat ein Ball?', forms: ['Kugel', 'Kegel', 'Zylinder'], why: 'Er ist überall rund und rollt in jede Richtung: eine Kugel.' },
        { from: 2, text: 'Welche Form hat eine Konservendose?', forms: ['Zylinder', 'Kugel', 'Pyramide'], why: 'Oben und unten ein Kreis, dazwischen rund: ein Zylinder.' },
        { from: 2, text: 'Welche Form hat eine spitze Schultüte?', forms: ['Kegel', 'Würfel', 'Zylinder'], why: 'Ein Kreis und eine Spitze: ein Kegel.' },
        { from: 2, text: 'Wie viele Ecken hat ein Rechteck?', forms: ['4', '3', '6'], why: 'Denk an ein Blatt Papier: Es hat 4 Ecken.' },
        { from: 2, text: 'Wie viele Seiten hat ein Dreieck?', forms: ['3', '4', '6'], why: 'Von Ecke zu Ecke geht eine Seite: 3 Ecken, also 3 Seiten.' },
        { from: 2, text: 'Welche Form hat ein Geldstück von oben?', forms: ['Kreis', 'Quadrat', 'Dreieck'], why: 'Es ist flach und überall rund: ein Kreis.' },
        { from: 2, text: 'Welche Form haben die Flächen eines Würfels?', forms: ['Quadrat', 'Dreieck', 'Kreis'], why: 'Alle 6 Flächen haben vier gleich lange Seiten: Es sind Quadrate.' },
        { from: 2, text: 'Welcher Körper kann nicht rollen?', forms: ['Quader', 'Kugel', 'Zylinder'], why: 'Kugel und Zylinder sind rund. Am Quader sind alle Flächen gerade.' },
        { from: 2, text: 'Welcher Körper hat oben und unten einen Kreis?', forms: ['Zylinder', 'Kegel', 'Kugel'], why: 'Der Kegel hat nur unten einen Kreis, oben ist er spitz. Zwei Kreise hat der Zylinder.' },
        { from: 2, text: 'Welcher Körper hat unten einen Kreis und oben eine Spitze?', forms: ['Kegel', 'Zylinder', 'Pyramide'], why: 'Die Pyramide hat unten Ecken, der Kegel ist unten rund.' },
        { from: 2, text: 'Welche Form hat eine Murmel?', forms: ['Kugel', 'Zylinder', 'Würfel'], why: 'Sie rollt in jede Richtung, weil sie überall rund ist: eine Kugel.' },
        { from: 2, text: 'Welche Form hat ein Ziegelstein?', forms: ['Quader', 'Zylinder', 'Pyramide'], why: 'Er ist länger als hoch, und alle Flächen sind Rechtecke: ein Quader.' },
        { from: 2, text: 'Welche Form hat ein Spielwürfel auf jeder Seite?', forms: ['Quadrat', 'Kreis', 'Dreieck'], why: 'Jede Seite hat vier Ecken und vier gleich lange Kanten: ein Quadrat.' },
        { from: 2, text: 'Welche Form hat ein Schuhkarton?', forms: ['Quader', 'Kugel', 'Kegel'], why: 'Er hat 6 Flächen, und alle sind Rechtecke: ein Quader.' },
        { from: 3, text: 'Wie viele Kanten hat ein Würfel?', forms: ['12', '8', '6'], why: 'Oben 4, unten 4 und an den Seiten 4: 3 · 4 = 12.' },
        { from: 3, text: 'Wie viele Ecken hat ein Quader?', forms: ['8', '6', '4'], why: 'Oben sind es 4 und unten 4: 4 + 4 = 8.' },
        { from: 3, text: 'Wie viele Kanten hat ein Quader?', forms: ['12', '8', '6'], why: 'Wie beim Würfel: oben 4, unten 4 und an den Seiten 4: 3 · 4 = 12.' },
        { from: 3, text: 'Wie viele Flächen hat ein Quader?', forms: ['6', '8', '4'], why: 'Oben, unten, vorne, hinten, links und rechts: Es sind 6.' },
        { from: 3, text: 'Eine Pyramide steht auf einem Quadrat. Wie viele Ecken hat sie?', forms: ['5', '4', '8'], why: 'Unten 4 und oben die Spitze: 4 + 1 = 5.' },
        { from: 3, text: 'Eine Pyramide steht auf einem Quadrat. Wie viele Flächen hat sie?', forms: ['5', '4', '6'], why: 'Unten das Quadrat und an den Seiten 4 Dreiecke: 1 + 4 = 5.' },
        { from: 3, text: 'Wie viele rechte Winkel hat ein Quadrat?', forms: ['4', '2', '1'], why: 'In jeder Ecke ist einer: Es sind 4.' },
        { from: 3, text: 'Wie viele rechte Winkel hat ein Rechteck?', forms: ['4', '2', '1'], why: 'In jeder Ecke ist einer: Es sind 4.' },
        { from: 3, text: 'Aus wie vielen Quadraten besteht ein Würfelnetz?', forms: ['6', '4', '8'], why: 'Ein Würfel hat 6 Flächen, also hat auch sein Netz 6 Quadrate.' },
        { from: 3, text: 'Wie viele Symmetrieachsen hat ein Quadrat?', forms: ['4', '2', '1'], why: 'Eine senkrecht, eine waagerecht und zwei schräg von Ecke zu Ecke: 4.' }
    ]
};

/**
 * Word problems of one step. {a}, {b}: the numbers, {n}: a · b, for sharing out. sum: how it is worked out.
 * a, b: the smallest and largest number, or a list; step: only multiples of it. unit: what the answer is counted in.
 * to: the last grade in which it is asked.
 */
export const STORIES = [
    { from: 2, to: 3, text: 'Eine Karte kostet {b} €. Ihr seid {a} Kinder. Was zahlt ihr?', sum: 'times', a: [2, 9], b: { of: [2, 5, 10] }, unit: '€' },
    { from: 2, to: 2, text: 'Du hast {a} €. Ein Buch kostet {b} €. Was bleibt übrig?', sum: 'minus', a: [14, 40], b: [5, 11], unit: '€' },
    { from: 2, to: 2, text: 'Im Nest liegen {a} blaue und {b} rote Eier. Wie viele sind es?', sum: 'plus', a: [5, 40], b: [4, 40], unit: 'Eier' },
    { from: 2, to: 2, text: 'Auf dem Baum sitzen {a} Vögel. {b} fliegen weg. Wie viele bleiben?', sum: 'minus', a: [12, 50], b: [3, 10], unit: 'Vögel' },
    { from: 2, to: 2, text: '{b} Drachen teilen sich {n} Beeren. Wie viele bekommt jeder?', sum: 'divide', a: [2, 9], b: { of: [2, 5, 10] }, unit: 'Beeren' },
    { from: 2, to: 2, text: 'Ein Seil ist {a} m lang. Du schneidest {b} m ab. Wie lang ist es noch?', sum: 'minus', a: [14, 60], b: [3, 11], unit: 'm' },
    { from: 2, to: 2, text: 'Du liest heute {a} Seiten und morgen {b}. Wie viele sind das?', sum: 'plus', a: [6, 30], b: [6, 30], unit: 'Seiten' },
    { from: 3, text: 'Ein Heft kostet {b} €. Du kaufst {a} Hefte. Was zahlst du?', sum: 'times', a: [3, 9], b: [2, 4], unit: '€' },
    { from: 3, text: 'In jeder Schachtel sind {b} Stifte. Wie viele sind in {a} Schachteln?', sum: 'times', a: [3, 9], b: [6, 9], unit: 'Stifte' },
    { from: 3, text: '{n} Kinder bilden Gruppen zu {b}. Wie viele Gruppen werden es?', sum: 'group', a: [3, 9], b: [3, 6], unit: 'Gruppen' },
    { from: 3, text: '{a} Brezen kosten {n} €. Was kostet eine Breze?', sum: 'price', a: [3, 9], b: [2, 3], unit: '€' },
    { from: 3, text: 'Ein Zug hat {a} Plätze. {b} sind besetzt. Wie viele sind frei?', sum: 'minus', a: [300, 900], b: [110, 280], step: 10, unit: 'Plätze' },
    { from: 3, text: 'Zum See sind es {a} m, dann zur Hütte {b} m. Wie weit gehst du?', sum: 'plus', a: [200, 600], b: [150, 400], step: 10, unit: 'm' },
    { from: 3, text: 'Ein Drache fliegt {b} km in 1 Stunde. Wie weit in {a} Stunden?', sum: 'times', a: [2, 6], b: { of: [20, 30, 40, 50] }, unit: 'km' },
    { from: 4, text: 'In einer Kiste sind {b} Flaschen. Wie viele sind in {a} Kisten?', sum: 'times', a: [3, 9], b: { of: [12, 20] }, unit: 'Flaschen' },
    { from: 4, text: 'Ein Kino hat {b} Reihen mit je {a} Plätzen. Wie viele Plätze sind das?', sum: 'times', a: { of: [20, 30, 40] }, b: [6, 9], unit: 'Plätze' },
    { from: 4, text: '{b} Kinder teilen sich {n} Sticker. Wie viele bekommt jedes?', sum: 'divide', a: { of: [20, 30, 40, 50] }, b: [3, 6], unit: 'Sticker' }
];
