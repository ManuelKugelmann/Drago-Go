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
        ['Womit geht ein Nagel leicht aus dem Brett?', 'mit einer Zange', ['mit einem Löffel', 'mit einem Pinsel', 'mit einem Blatt Papier'], 'Sie ist ein Hebel: Aus wenig Kraft wird viel.'],
        ['Wo rollt ein Wagen am leichtesten?', 'auf einem glatten Weg', ['im tiefen Sand', 'im hohen Gras', 'im Matsch'], 'Weicher Boden bremst die Räder.'],
        ['Warum rutscht ein Schlitten auf Asphalt schlecht?', 'Es reibt zu stark.', ['Er ist zu leicht.', 'Er ist zu kurz.', 'Es ist zu hell.'], 'Auf Schnee reibt es viel weniger. Dort gleitet er.'],
        ['Wo drückst du, damit die Tür leicht aufgeht?', 'weit weg von der Angel', ['nah an der Angel', 'genau an der Angel', 'das ist egal'], 'Darum sitzt die Klinke dort. Eine Tür ist auch ein Hebel.'],
    ],
    middle: [
        ['Welches Werkzeug ist ein Hebel?', 'die Zange', ['das Sieb', 'der Pinsel', 'das Maßband'], 'Auch Schere, Nussknacker und Flaschenöffner sind Hebel.'],
        ['Wo fasst du die Schubkarre an, damit es leicht geht?', 'ganz hinten an den Griffen', ['nahe am Rad', 'in der Mitte', 'vorn am Rad'], 'Je weiter weg vom Rad du anhebst, desto weniger Kraft brauchst du.'],
        ['Das große Zahnrad treibt das kleine: Wie dreht das kleine?', 'schneller', ['langsamer', 'gleich schnell', 'gar nicht'], 'Es hat weniger Zähne und ist deshalb eher einmal herum.'],
        ['Drei Zahnräder in einer Reihe: Wie dreht das dritte?', 'wie das erste', ['anders als das erste', 'gar nicht', 'immer doppelt so schnell'], 'Das zweite dreht die Richtung um, das dritte dreht sie wieder zurück.'],
        ['Wie kommt eine Kiste mit wenig Kraft auf den Wagen?', 'über ein langes Brett', ['über ein kurzes Brett', 'mit einem Ruck', 'indem man sie hochwirft'], 'Eine lange Rampe ist flacher. Der Weg wird weiter, aber du brauchst weniger Kraft.'],
        ['Wozu ist die Kette am Fahrrad da?', 'sie treibt das Hinterrad an', ['sie bremst das Vorderrad', 'sie hält den Lenker fest', 'sie macht das Licht an'], 'Sie bringt die Kraft von den Pedalen zum Zahnrad am Hinterrad.'],
        ['Wozu kommt Öl an eine Fahrradkette?', 'damit es weniger reibt', ['damit sie glänzt', 'damit sie schwerer wird', 'damit sie bremst'], 'Weniger Reibung heißt: Du musst dich weniger anstrengen.'],
        ['Wo knackt ein Nussknacker die Nuss am leichtesten?', 'nah am Gelenk', ['ganz vorn', 'an den Griffen', 'überall gleich'], 'Dort drückt er am stärksten, denn deine Hand ist weit weg vom Gelenk.'],
        ['Wozu ist ein Flaschenzug da?', 'Er macht das Heben leichter.', ['Er füllt Flaschen.', 'Er zieht Eisenbahnen.', 'Er macht Seile kürzer.'], 'Mehrere Seilstücke tragen die Last. Dafür ziehst du mehr Seil.'],
        ['Ein Rad hat 10 Zähne, eins 20. Welches dreht schneller?', 'das mit 10 Zähnen', ['das mit 20 Zähnen', 'beide gleich schnell', 'keins von beiden'], 'Dreht sich das große einmal, dreht sich das kleine zweimal.'],
    ],
    five: [
        ['20 kg sitzen 2 m weit außen. Wo halten 40 kg dagegen?', '1 m von der Mitte', ['2 m von der Mitte', '4 m von der Mitte', 'genau in der Mitte'], 'Gewicht mal Abstand muss auf beiden Seiten gleich sein: 20 · 2 = 40 · 1.'],
        ['24 Zähne drehen einmal. Wie oft dreht das Rad mit 8?', 'dreimal', ['einmal', 'zweimal', 'achtmal'], 'Es müssen gleich viele Zähne vorbei: 24 : 8 = 3.'],
        ['Ein Hebel spart Kraft. Was brauchst du dafür?', 'einen längeren Weg', ['ein größeres Gewicht', 'mehr Wärme', 'gar nichts'], 'Dein Ende bewegt sich weiter als die Last. Das heißt Goldene Regel der Mechanik.'],
        ['Wie heißt der Punkt, um den sich ein Hebel dreht?', 'Drehpunkt', ['Schwerpunkt', 'Nullpunkt', 'Nordpol'], 'Bei der Schere ist es die Schraube, bei der Schubkarre die Achse des Rades.'],
        ['Was ändert eine feste Rolle an der Decke?', 'nur die Richtung der Kraft', ['sie halbiert das Gewicht', 'sie verdoppelt die Kraft', 'gar nichts'], 'Du ziehst nach unten, und die Last geht nach oben. Das ist bequemer.'],
        ['Welcher Gang hilft am Berg?', 'vorn klein, hinten groß', ['vorn groß, hinten klein', 'der Gang ist egal', 'gar keiner'], 'So trittst du leichter. Dafür musst du öfter treten.'],
        ['30 kg sitzen 2 m weit außen. Wo halten 20 kg dagegen?', '3 m von der Mitte', ['2 m von der Mitte', '4 m von der Mitte', '1 m von der Mitte'], '30 · 2 = 60, und 20 · 3 = 60. Dann schwebt die Wippe.'],
        ['Das Rad mit 10 Zähnen dreht 4-mal. Und das mit 40?', 'einmal', ['viermal', 'zweimal', 'sechzehnmal'], '4 · 10 = 40 Zähne ziehen vorbei. Für das große Rad ist das eine ganze Runde.'],
        ['Gleich hoch, doppelt so lange Rampe: Was ändert sich?', 'halbe Kraft, doppelter Weg', ['doppelte Kraft, halber Weg', 'halbe Kraft, halber Weg', 'gar nichts'], 'Was du an Kraft sparst, gehst du an Weg mehr. Reibung ist nicht mitgerechnet.'],
        ['Womit ist eine Schraube verwandt?', 'mit einer schiefen Ebene', ['mit einem Zahnrad', 'mit einer Rolle', 'mit einem Seil'], 'Ihr Gewinde ist eine aufgewickelte Rampe. Jede Umdrehung führt ein Stück hinein.'],
    ],
    older: [
        ['Wann ist ein Hebel im Gleichgewicht?', 'Kraft mal Arm ist gleich', ['Kraft plus Arm ist gleich', 'nur die Kräfte sind gleich', 'nur die Arme sind gleich'], 'Kraft mal Kraftarm und Last mal Lastarm sind dann gleich groß.'],
        ['Was bleibt gleich, wenn eine Maschine Kraft spart?', 'Kraft mal Weg', ['nur der Weg', 'nur die Kraft', 'die Geschwindigkeit'], 'Das ist die Arbeit, ohne Reibung gerechnet. Weniger Kraft heißt mehr Weg.'],
        ['Wie viel Kraft braucht man mit einer losen Rolle?', 'halb so viel wie die Last', ['so viel wie die Last', 'doppelt so viel', 'gar keine'], 'Die Last hängt an zwei Seilstücken. Dafür ziehst du doppelt so viel Seil.'],
        ['In welcher Einheit misst man ein Drehmoment?', 'Newtonmeter', ['Newton', 'Watt', 'Volt'], 'Kraft mal Hebelarm: 10 N an 2 m ergeben 20 Nm.'],
        ['36 Zähne treiben 12 an. Was wird aus dem Drehmoment?', 'ein Drittel', ['dreimal so viel', 'es bleibt gleich', 'ein Neuntel'], 'Das kleine Rad dreht dreimal so schnell, mit einem Drittel des Drehmoments.'],
        ['Was hält eine Kiste auf der Rampe fest?', 'die Haftreibung', ['die Gleitreibung', 'der Auftrieb', 'die Trägheit'], 'Erst wenn der Hangabtrieb größer wird als die größte Haftreibung, rutscht sie.'],
        ['Flaschenzug, 4 tragende Seile: Wie viel Kraft?', 'ein Viertel der Last', ['die Hälfte der Last', 'die ganze Last', 'das Vierfache der Last'], 'Dafür zieht man das Seil viermal so weit. Reibung ist nicht mitgerechnet.'],
        ['Du hebst 50 N um 2 m hoch. Wie groß ist die Arbeit?', '100 J', ['25 J', '52 J', '200 J'], 'W = F · s = 50 N · 2 m = 100 J.'],
        ['100 J in 5 s: Wie groß ist die Leistung?', '20 W', ['500 W', '95 W', '105 W'], 'P = W : t = 100 J : 5 s = 20 W.'],
        ['Eine Maschine hat 80 % Wirkungsgrad. Was heißt das?', '80 % sind nutzbar.', ['80 % gehen verloren.', 'Sie läuft 80 % der Zeit.', 'Sie braucht 80 Watt.'], 'Der Rest der Energie wird meist durch Reibung zu Wärme.'],
    ],
};
