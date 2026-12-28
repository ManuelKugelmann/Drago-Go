// Questions about levers, wheels, ramps and pulleys: asked at the garden's ladder and swing, and in the chapter "Holz und Technik" of the exercise book (data/natureLessons.js).
// Built like NATURE in nature.js: [question, right, [wrong ones, the nearest first], why]. Plain mechanics of school books: the law of the lever, the golden rule, gear ratios.
/** Forces and torque belong to physics, which begins in grade 8 of the Gymnasium. */
export const MACHINE_BANDS = { primary: [1, 2], middle: [3, 4], five: [5, 7], older: [8, 13] };

export const MACHINES = {
    primary: [
        ['Wo sitzt der Schwerere, damit die Wippe schwebt?', 'näher an der Mitte', ['ganz weit außen', 'das ist egal', 'auf dem Boden'], 'Schwer und nah an der Mitte ist so stark wie leicht und weit außen.'],
        ['Was rollt einen Berg am besten hinunter?', 'ein Ball', ['ein Würfel', 'ein Buch', 'ein Ziegelstein'], 'Er ist rund und hat keine Ecken, die ihn bremsen.'],
        ['Zwei Zahnräder greifen ineinander: Wie drehen sie sich?', 'verschieden herum', ['gleich herum', 'gar nicht', 'mal so, mal so'], 'Die Zähne schieben sich an. Dreht eins rechts herum, dreht das andere links herum.'],
        ['Wie herum drehst du eine Schraube hinein?', 'rechts herum', ['links herum', 'gar nicht, nur drücken', 'hin und her'], 'Rechts herum geht es zu, links herum geht es auf.'],
        ['Womit kommt der Eimer leicht aus dem Brunnen?', 'mit Seil und Kurbel', ['mit einer Leiter', 'mit einem Hammer', 'mit einem Besen'], 'Mit der Kurbel brauchst du weniger Kraft. Dafür drehst du oft.'],
        ['Warum hat ein Wagen Räder?', 'damit er leicht rollt', ['damit er schwerer wird', 'damit er klingelt', 'damit er stehen bleibt'], 'Rollen geht viel leichter als Schieben über den Boden.'],
    ],
    middle: [
        ['Welches Werkzeug ist ein Hebel?', 'die Zange', ['das Sieb', 'der Pinsel', 'das Maßband'], 'Auch Schere, Nussknacker und Flaschenöffner sind Hebel.'],
        ['Wo fasst du die Schubkarre an, damit es leicht geht?', 'ganz hinten an den Griffen', ['nahe am Rad', 'in der Mitte', 'vorn am Rad'], 'Je weiter weg vom Rad du anhebst, desto weniger Kraft brauchst du.'],
        ['Das große Zahnrad treibt das kleine: Wie dreht das kleine?', 'schneller', ['langsamer', 'gleich schnell', 'gar nicht'], 'Es hat weniger Zähne und ist deshalb eher einmal herum.'],
        ['Drei Zahnräder in einer Reihe: Wie dreht das dritte?', 'wie das erste', ['anders als das erste', 'gar nicht', 'immer doppelt so schnell'], 'Das zweite dreht die Richtung um, das dritte dreht sie wieder zurück.'],
        ['Wie kommt eine Kiste mit wenig Kraft auf den Wagen?', 'über ein langes Brett', ['über ein kurzes Brett', 'mit einem Ruck', 'indem man sie hochwirft'], 'Eine lange Rampe ist flacher. Der Weg wird weiter, aber du brauchst weniger Kraft.'],
        ['Wozu ist die Kette am Fahrrad da?', 'sie treibt das Hinterrad an', ['sie bremst das Vorderrad', 'sie hält den Lenker fest', 'sie macht das Licht an'], 'Sie bringt die Kraft von den Pedalen zum Zahnrad am Hinterrad.'],
    ],
    five: [
        ['20 kg sitzen 2 m weit außen. Wo halten 40 kg dagegen?', '1 m von der Mitte', ['2 m von der Mitte', '4 m von der Mitte', 'genau in der Mitte'], 'Gewicht mal Abstand muss auf beiden Seiten gleich sein: 20 · 2 = 40 · 1.'],
        ['24 Zähne drehen einmal. Wie oft dreht das Rad mit 8?', 'dreimal', ['einmal', 'zweimal', 'achtmal'], 'Es müssen gleich viele Zähne vorbei: 24 : 8 = 3.'],
        ['Was spart ein Hebel?', 'Kraft, aber keinen Weg', ['Kraft und Weg', 'nur Weg', 'gar nichts'], 'Dein Ende bewegt sich weiter als die Last. Das heißt Goldene Regel der Mechanik.'],
        ['Wie heißt der Punkt, um den sich ein Hebel dreht?', 'Drehpunkt', ['Schwerpunkt', 'Nullpunkt', 'Nordpol'], 'Bei der Schere ist es die Schraube, bei der Schubkarre die Achse des Rades.'],
        ['Was ändert eine feste Rolle an der Decke?', 'nur die Richtung der Kraft', ['sie halbiert das Gewicht', 'sie verdoppelt die Kraft', 'gar nichts'], 'Du ziehst nach unten, und die Last geht nach oben. Das ist bequemer.'],
        ['Welcher Gang hilft am Berg?', 'vorn klein, hinten groß', ['vorn groß, hinten klein', 'der Gang ist egal', 'gar keiner'], 'So trittst du leichter. Dafür musst du öfter treten.'],
    ],
    older: [
        ['Wann ist ein Hebel im Gleichgewicht?', 'Kraft mal Arm ist gleich', ['Kraft plus Arm ist gleich', 'nur die Kräfte sind gleich', 'nur die Arme sind gleich'], 'Kraft mal Kraftarm und Last mal Lastarm sind dann gleich groß.'],
        ['Was bleibt gleich, wenn eine Maschine Kraft spart?', 'Kraft mal Weg', ['nur der Weg', 'nur die Kraft', 'die Geschwindigkeit'], 'Das ist die Arbeit, ohne Reibung gerechnet. Weniger Kraft heißt mehr Weg.'],
        ['Wie viel Kraft braucht man mit einer losen Rolle?', 'halb so viel wie die Last', ['so viel wie die Last', 'doppelt so viel', 'gar keine'], 'Die Last hängt an zwei Seilstücken. Dafür ziehst du doppelt so viel Seil.'],
        ['In welcher Einheit misst man ein Drehmoment?', 'Newtonmeter', ['Newton', 'Watt', 'Volt'], 'Kraft mal Hebelarm: 10 N an 2 m ergeben 20 Nm.'],
        ['36 Zähne treiben 12 an. Was wird aus dem Drehmoment?', 'ein Drittel', ['dreimal so viel', 'es bleibt gleich', 'ein Neuntel'], 'Das kleine Rad dreht dreimal so schnell, mit einem Drittel des Drehmoments.'],
        ['Was hält eine Kiste auf der Rampe fest?', 'die Haftreibung', ['die Gleitreibung', 'der Auftrieb', 'die Trägheit'], 'Erst wenn der Hangabtrieb größer wird als die größte Haftreibung, rutscht sie.'],
    ],
};
