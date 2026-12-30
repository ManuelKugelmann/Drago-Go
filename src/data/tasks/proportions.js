// What belongs together, and how: twice as much of one is twice as much of the other, half as much, or neither. For src/tasks/maths-proportion.js.
export const DIRECT = 'direkt', INVERSE = 'indirekt', NEITHER = 'weder noch';

/** [the two quantities, why it is so] */
export const RELATIONS = {
    [DIRECT]: [
        ['Zahl der Brezen und ihr Preis', 'Doppelt so viele Brezen kosten doppelt so viel.'],
        ['Fahrzeit und Weg bei gleichem Tempo', 'In der doppelten Zeit kommst du doppelt so weit.'],
        ['Seitenlänge und Umfang von Quadraten', 'Der Umfang ist immer 4 · Seite. Doppelte Seite, doppelter Umfang.'],
        ['Menge Benzin und der Preis dafür', 'Jeder Liter kostet gleich viel. Doppelt so viel Benzin kostet das Doppelte.'],
        ['Arbeitsstunden und Lohn', 'Jede Stunde bringt gleich viel. Doppelte Zeit, doppelter Lohn.'],
        ['Umdrehungen vom Rad und Weg', 'Mit jeder Umdrehung rollt das Rad gleich weit.'],
        ['Blätter im Stapel und Höhe vom Stapel', 'Jedes Blatt ist gleich dick. Doppelt so viele Blätter liegen doppelt so hoch.'],
        ['Länge auf der Karte und in Wirklichkeit', 'Der Maßstab ist überall gleich: 1 cm steht immer für gleich viele Meter.'],
        ['Gewicht vom Käse und sein Preis', 'Das Kilo kostet immer gleich viel. Doppelt so viel Käse kostet das Doppelte.'],
        ['Betrag in Euro und Betrag in Cent', 'Ein Euro sind immer 100 Cent.'],
    ],
    [INVERSE]: [
        ['Tempo und Fahrzeit für denselben Weg', 'Doppelt so schnell heißt: Du brauchst nur die halbe Zeit.'],
        ['Gleich schnelle Helfer und Dauer der Arbeit', 'Doppelt so viele Helfer brauchen nur halb so lange.'],
        ['Zahl der Gäste und Größe der Kuchenstücke', 'Derselbe Kuchen für doppelt so viele Gäste: Jedes Stück ist nur halb so groß.'],
        ['Länge und Breite gleich großer Rechtecke', 'Länge mal Breite bleibt gleich. Doppelt so lang heißt halb so breit.'],
        ['Zahl der Pumpen und Zeit, bis das Becken voll ist', 'Doppelt so viele Pumpen brauchen nur die halbe Zeit.'],
        ['Schrittlänge und Schritte für einen Kilometer', 'Mit doppelt so langen Schritten brauchst du nur halb so viele.'],
        ['Zahl der Drachen und Tage, die das Futter reicht', 'Doppelt so viele Drachen fressen es in der halben Zeit auf.'],
        ['Fläche einer Fliese und Zahl für den Boden', 'Von doppelt so großen Fliesen brauchst du nur halb so viele.'],
        ['Ausgaben am Tag und Tage, die das Geld reicht', 'Gibst du jeden Tag doppelt so viel aus, reicht es nur halb so lange.'],
        ['Preis für ein Stück und Stückzahl für 20 €', 'Kostet ein Stück doppelt so viel, bekommst du nur halb so viele.'],
    ],
    [NEITHER]: [
        ['Alter und Körpergröße', 'Mit 20 ist niemand doppelt so groß wie mit 10.'],
        ['Seitenlänge und Fläche von Quadraten', 'Doppelte Seite heißt vierfache Fläche. Beides wächst, aber nicht gleich stark.'],
        ['Weg und Preis im Taxi mit Grundgebühr', 'Die Grundgebühr zahlst du nur einmal. Der doppelte Weg kostet nicht das Doppelte.'],
        ['Dein Alter und das Alter deiner Mutter', 'Ihr werdet beide jedes Jahr ein Jahr älter. Verdoppelt sich dein Alter, verdoppelt sich ihres nicht.'],
        ['Zahl der Eier im Topf und Kochzeit', 'Alle Eier kochen gleichzeitig. Mehr Eier brauchen nicht länger.'],
        ['Zahl der Sänger und Dauer vom Lied', 'Ein Lied dauert gleich lang, egal wie viele mitsingen.'],
        ['Brenndauer und Rest der Kerze', 'Sie wird jede Stunde gleich viel kürzer. Nach der doppelten Zeit ist sie nicht einfach halb so lang.'],
        ['Uhrzeit und Temperatur', 'Mittags ist es warm, nachts wieder kühl. Verdoppeln geht hier gar nicht.'],
        ['Schuhgröße und Alter', 'Erwachsene werden älter, aber ihre Füße wachsen nicht mehr.'],
        ['Gespräch und Kosten beim Handy mit Grundpreis', 'Den Grundpreis zahlst du auch ohne Gespräch. Doppelt so lang kostet nicht das Doppelte.'],
    ],
};

/** More of them, and it takes as long as before. time: from, to */
export const AS_LONG = [
    { text: '{n} Eier kochen {time} Minuten. Wie lange kochen {m} Eier im selben Topf?', unit: 'Minuten', time: [4, 10], why: 'Alle Eier kochen gleichzeitig. Mehr Eier brauchen nicht länger.' },
    { text: '{n} Kinder singen ein Lied in {time} Minuten. Und {m} Kinder?', unit: 'Minuten', time: [2, 6], why: 'Das Lied ist gleich lang, egal wie viele mitsingen.' },
    { text: '{n} Hemden trocknen auf der Leine in {time} Stunden. Und {m} Hemden?', unit: 'Stunden', time: [2, 7], why: 'Alle Hemden hängen gleichzeitig in der Sonne. Mehr Hemden brauchen nicht länger.' },
    { text: 'Ein Zug mit {n} Leuten braucht {time} Minuten. Und mit {m} Leuten?', unit: 'Minuten', time: [11, 48], why: 'Der Zug fährt gleich schnell, egal wie viele darin sitzen.' },
    { text: '{n} Drachen fliegen in {time} Stunden zum See. Und {m} Drachen?', unit: 'Stunden', time: [2, 7], why: 'Sie fliegen nebeneinander her. Mehr Drachen brauchen nicht länger.' },
];
