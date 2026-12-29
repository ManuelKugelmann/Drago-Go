// Quadrilaterals (class 5) and triangles that match (7), as data; src/tasks/maths-data.js asks them. LehrplanPLUS Gymnasium Mathematik 5, 2 and 7, 2.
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
