// Quadrilaterals (class 5), diagrams (6), triangles that match (7), sine and cosine rule (9), as data; src/tasks/maths-data.js and maths-figures.js ask them.
// LehrplanPLUS Gymnasium Mathematik 5, 2; 6, 3; 7, 2; 9.
// forms: [right, wrong, wrong], at most 15 letters. A question stays under 70.

export const QUADRILATERALS = [
    { text: 'Vier gleich lange Seiten und vier rechte Winkel: Was ist das?', forms: ['Quadrat', 'Raute', 'Trapez'], why: 'Beides zusammen hat nur das Quadrat.' },
    { text: 'Vier gleich lange Seiten, aber keine rechten Winkel: Was ist das?', forms: ['Raute', 'Quadrat', 'Rechteck'], why: 'Eine Raute ist wie ein schiefes Quadrat.' },
    { text: 'Vier rechte Winkel, aber nicht alle Seiten gleich: Was ist das?', forms: ['Rechteck', 'Quadrat', 'Raute'], why: 'Vier rechte Winkel machen das Rechteck. Beim Quadrat sind auch alle Seiten gleich.' },
    { text: 'Nur ein Paar Seiten ist parallel: Was ist das?', forms: ['Trapez', 'Raute', 'Rechteck'], why: 'Raute und Rechteck haben zwei Paare paralleler Seiten, das Trapez braucht nur eines.' },
    { text: 'Oben zwei gleich lange Seiten, unten zwei längere: Was ist das?', forms: ['Drachenviereck', 'Trapez', 'Rechteck'], why: 'Es sieht aus wie ein Papierdrachen: Je zwei Nachbarseiten sind gleich lang.' },
    { text: 'Gegenüber liegt immer eine parallele Seite, alles schief: Was ist das?', forms: ['Parallelogramm', 'Trapez', 'Drachenviereck'], why: 'Zwei Paare paralleler Seiten hat das Parallelogramm.' },
    { text: 'Was ist jedes Quadrat auch?', forms: ['Rechteck', 'Kreis', 'Dreieck'], why: 'Ein Quadrat hat vier rechte Winkel, und mehr braucht ein Rechteck nicht.' },
    { text: 'Was ist jede Raute auch?', forms: ['Parallelogramm', 'Rechteck', 'Quadrat'], why: 'In der Raute liegen parallele Seiten gegenüber.' },
    { text: 'Welches Viereck hat zwei gleich lange Diagonalen?', forms: ['Rechteck', 'Raute', 'Parallelogramm'], why: 'Von Ecke zu Ecke ist es im Rechteck beide Male gleich weit.' },
    { text: 'Welches Viereck hat Diagonalen, die senkrecht aufeinander stehen?', forms: ['Raute', 'Rechteck', 'Parallelogramm'], why: 'In der Raute kreuzen sich die Diagonalen im rechten Winkel.' },
    { text: 'Welches Viereck hat immer vier rechte Winkel?', forms: ['Rechteck', 'Raute', 'Trapez'], why: 'Das Rechteck heißt so nach seinen rechten Winkeln.' },
    { text: 'Was ist jedes Rechteck auch?', forms: ['Parallelogramm', 'Quadrat', 'Raute'], why: 'Im Rechteck liegen immer zwei parallele Seiten gegenüber.' },
    { text: 'Welches Viereck hat immer vier gleich lange Seiten?', forms: ['Raute', 'Rechteck', 'Trapez'], why: 'In der Raute sind alle vier gleich lang, im Rechteck nur je zwei.' },
    { text: 'Wie viele Paare paralleler Seiten hat ein Parallelogramm?', forms: ['2', '1', '4'], why: 'Jede Seite ist parallel zu der gegenüber. Das sind zwei Paare.' },
    { text: 'Wie viele Diagonalen hat ein Viereck?', forms: ['2', '4', '1'], why: 'Eine Diagonale verbindet zwei Ecken, die sich gegenüberliegen. Davon gibt es zwei Paare.' },
    { text: 'Wie heißt die Strecke von einer Ecke zur Ecke gegenüber?', forms: ['Diagonale', 'Radius', 'Höhe'], why: 'Sie geht schräg durch das Viereck: die Diagonale.' },
    { text: 'Wie heißt eine gerade Linie ohne Anfang und ohne Ende?', forms: ['Gerade', 'Strecke', 'Halbgerade'], why: 'Eine Strecke hat zwei Enden, eine Halbgerade eines, eine Gerade keines.' },
    { text: 'Wie heißt eine gerade Linie mit Anfang, aber ohne Ende?', forms: ['Halbgerade', 'Gerade', 'Strecke'], why: 'Sie fängt an einem Punkt an und hört nie auf, wie ein Lichtstrahl.' },
    { text: 'Wie heißt eine gerade Linie von einem Punkt zu einem anderen?', forms: ['Strecke', 'Gerade', 'Halbgerade'], why: 'Eine Strecke hat zwei Enden. Darum kann man sie messen.' },
    { text: 'Wie viele Symmetrieachsen hat ein Quadrat?', forms: ['4', '2', '1'], why: 'Zwei gehen durch die Seitenmitten, zwei durch die Ecken.' },
    { text: 'Wie viele Symmetrieachsen hat ein Rechteck, das kein Quadrat ist?', forms: ['2', '4', '1'], why: 'Sie gehen durch die Seitenmitten. Durch die Ecken passt es nicht aufeinander.' },
    { text: 'Wie viele Symmetrieachsen hat eine Raute, die kein Quadrat ist?', forms: ['2', '4', '1'], why: 'Beide Diagonalen sind Symmetrieachsen.' },
    { text: 'Wie heißen zwei Geraden, die sich nie treffen?', forms: ['parallel', 'senkrecht', 'gleich lang'], why: 'Parallele Geraden haben überall denselben Abstand.' },
    { text: 'Wie heißen zwei Geraden, die sich im rechten Winkel schneiden?', forms: ['senkrecht', 'parallel', 'gleich lang'], why: 'Sie stehen senkrecht aufeinander, wie Wand und Boden.' },
    { text: 'Wie misst man den Abstand eines Punkts von einer Geraden?', forms: ['senkrecht', 'parallel', 'schräg'], why: 'Senkrecht ist der kürzeste Weg.' },
];

export const CONGRUENT = [
    { text: 'Drei gleiche Seiten: Welcher Kongruenzsatz passt?', forms: ['SSS', 'SWS', 'WSW'], why: 'Jedes S steht für eine Seite, jedes W für einen Winkel.' },
    { text: 'Zwei Seiten und der Winkel dazwischen: Welcher Kongruenzsatz?', forms: ['SWS', 'SSS', 'WSW'], why: 'Der Winkel W liegt zwischen den beiden Seiten S.' },
    { text: 'Eine Seite und die beiden Winkel an ihr: Welcher Kongruenzsatz?', forms: ['WSW', 'SWS', 'SSS'], why: 'Die Seite S liegt zwischen den beiden Winkeln W.' },
    { text: 'Zwei Seiten und der Winkel gegenüber der längeren: Welcher Satz?', forms: ['SsW', 'SWS', 'WSW'], why: 'Das große S ist die längere Seite. Ihr liegt der Winkel gegenüber.' },
    { text: 'Reichen drei gleiche Winkel, damit Dreiecke kongruent sind?', forms: ['nein', 'ja', 'nur bei 60°'], why: 'Eines kann trotzdem größer sein: Die Winkel sagen nichts über die Längen.' },
    { text: 'Was heißt kongruent?', forms: ['deckungsgleich', 'gleich schwer', 'parallel'], why: 'Kongruente Figuren passen genau aufeinander.' },
    { text: 'Was kann sich beim Spiegeln ändern?', forms: ['die Lage', 'die Längen', 'die Winkel'], why: 'Beim Spiegeln bleiben Längen und Winkel gleich, die Figur liegt nur woanders.' },
    { text: 'Welche Seite liegt dem größten Winkel im Dreieck gegenüber?', forms: ['die längste', 'die kürzeste', 'die mittlere'], why: 'Je weiter der Winkel aufgeht, desto länger ist die Seite gegenüber.' },
];

export const CHARTS = [
    { text: 'Wie warm war es an jedem Tag der Woche? Welches Diagramm passt?', forms: ['Liniendiagramm', 'Kreisdiagramm', 'Baumdiagramm'], why: 'Eine Linie zeigt, wie etwas mit der Zeit steigt und fällt.' },
    { text: 'Welcher Anteil der Klasse mag Mathe? Welches Diagramm passt?', forms: ['Kreisdiagramm', 'Liniendiagramm', 'Baumdiagramm'], why: 'Der Kreis ist das Ganze, jedes Stück davon ein Anteil.' },
    { text: 'Wie viele Kinder haben welches Haustier? Welches Diagramm passt?', forms: ['Säulendiagramm', 'Liniendiagramm', 'Baumdiagramm'], why: 'Säulen vergleichen Anzahlen. Eine Linie passt nicht: Zwischen Hund und Katze liegt nichts.' },
    { text: 'Die Säulen beginnen bei 90 statt bei 0. Wie wirken Unterschiede?', forms: ['zu groß', 'zu klein', 'genau richtig'], why: 'Von den Säulen fehlt unten ein Stück. Deshalb sieht 100 doppelt so hoch aus wie 95.' },
    { text: 'Wie viel Prozent ergeben alle Teile eines Kreisdiagramms?', forms: ['100\u00a0%', '360\u00a0%', '50\u00a0%'], why: 'Der ganze Kreis ist das Ganze, also 100 %.' },
    { text: 'Im Kreisdiagramm ist ein Teil genau ein Viertel. Wie viel Prozent?', forms: ['25\u00a0%', '40\u00a0%', '90\u00a0%'], why: '100 : 4 = 25. Der Winkel dazu hat 90°.' },
];

export const TRIANGLE_RULES = [
    { text: 'Zwei Seiten und der Winkel dazwischen sind bekannt. Was hilft?', forms: ['Kosinussatz', 'Sinussatz', 'Satz des Thales'], why: 'Der Kosinussatz macht aus zwei Seiten und dem Winkel dazwischen die dritte Seite.' },
    { text: 'Drei Seiten sind bekannt, aber kein Winkel. Was hilft?', forms: ['Kosinussatz', 'Sinussatz', 'Satz des Thales'], why: 'Der Sinussatz braucht mindestens einen Winkel. Der Kosinussatz kommt mit drei Seiten aus.' },
    { text: 'Zwei Winkel und eine Seite sind bekannt. Was hilft?', forms: ['Sinussatz', 'Kosinussatz', 'Satz des Thales'], why: 'Im Sinussatz gehört zu jeder Seite der Winkel gegenüber.' },
    { text: 'Zwei Seiten und ein Winkel gegenüber sind bekannt. Was hilft?', forms: ['Sinussatz', 'Kosinussatz', 'Satz des Thales'], why: 'Seite und Winkel gegenüber bilden ein Paar: Damit beginnt der Sinussatz.' },
    { text: 'Im Kosinussatz ist γ = 90°. Welcher Satz wird daraus?', forms: ['Pythagoras', 'Sinussatz', 'Satz des Thales'], why: 'cos 90° ist 0. Übrig bleibt c² = a² + b².' },
    { text: 'Welche Seite liegt dem größten Winkel gegenüber?', forms: ['die längste', 'die kürzeste', 'die mittlere'], why: 'Je weiter der Winkel aufgeht, desto länger wird die Seite gegenüber.' },
];
