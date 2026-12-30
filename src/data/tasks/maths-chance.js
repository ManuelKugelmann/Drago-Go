// Chance and choices for the classes 2 to 4, as data (src/tasks/maths-numbers.js asks them). LehrplanPLUS Grundschule Mathematik 1/2 and 3/4, 1.3 (combinations) and 4.2 (chance).

/** What it is about, then things to choose from: one of each kind goes with one of the others. */
export const CHOICES = [
    ['Anziehen', 'Hosen', 'T-Shirts', 'Mützen'], ['Verkleiden', 'Hüte', 'Umhänge', 'Masken'], ['Eis essen', 'Sorten', 'Soßen', 'Waffeln'],
    ['Frühstück', 'Brotsorten', 'Käsesorten', 'Säfte'], ['Drachen basteln', 'Köpfe', 'Schwänze', 'Flügelpaare'],
];
export const SURE = ['sicher', 'möglich', 'unmöglich'];
/** [what happens, how sure it is, how one can tell] */
export const EVENTS = [
    ['Du würfelst eine 7.', 'unmöglich', 'Auf dem Würfel stehen nur die Zahlen 1 bis 6.'],
    ['Du würfelst eine 4.', 'möglich', 'Die 4 steht auf dem Würfel. Es kann aber auch eine andere Zahl kommen.'],
    ['Du würfelst eine Zahl unter 7.', 'sicher', 'Alle Zahlen auf dem Würfel sind kleiner als 7.'],
    ['Zwei Würfel zeigen zusammen 1.', 'unmöglich', 'Zwei Würfel zeigen zusammen mindestens 1 + 1 = 2.'],
    ['Zwei Würfel zeigen zusammen 12.', 'möglich', 'Dafür müssen beide eine 6 zeigen. Das kommt vor, aber selten.'],
    ['Zwei Würfel zeigen zusammen mehr als 1.', 'sicher', 'Das Kleinste ist 1 + 1 = 2, und das ist mehr als 1.'],
    ['Im Beutel ist nur Rot. Du ziehst Rot.', 'sicher', 'Etwas anderes als Rot ist nicht darin.'],
    ['Im Beutel ist nur Rot. Du ziehst Blau.', 'unmöglich', 'Blau ist gar nicht darin.'],
    ['Im Beutel sind Rot und Blau. Du ziehst Blau.', 'möglich', 'Es kann Blau kommen, aber auch Rot.'],
    ['Du wirfst eine Münze. Oben liegt die Zahl.', 'möglich', 'Es kann auch das Bild oben liegen.'],
    ['Auf Montag folgt Dienstag.', 'sicher', 'Die Tage kommen immer in derselben Reihe.'],
    ['Ein Monat hat 40 Tage.', 'unmöglich', 'Kein Monat hat mehr als 31 Tage.'],
    ['Morgen regnet es.', 'möglich', 'Es kann regnen oder trocken bleiben.'],
    ['Du ziehst eine von 2, 4 und 6. Sie ist gerade.', 'sicher', '2, 4 und 6 sind alle gerade.'],
    ['Du ziehst eine von 2, 4 und 6. Sie ist ungerade.', 'unmöglich', '2, 4 und 6 sind alle gerade.'],
];
export const COLOURS = [['rote', 'rot'], ['blaue', 'blau'], ['grüne', 'grün'], ['gelbe', 'gelb']];
