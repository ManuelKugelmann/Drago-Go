// What there is to discover in the painted places of the adventure (src/data/landscapes.js), beside the way: whoever taps it sees it stir and hears something true about it.
// at: [across, down, reach], shares of the painting from its upper left corner, the reach as a share of its width; one thing may be seen in several places.
// stirs: how it answers (spray: water splashes, leaves, snow: some falls down, drop: one falls and makes a ring, glint: it sparkles, sand: the wind takes some, air: motes of light rise).
export const STIRS = ['spray', 'leaves', 'snow', 'drop', 'glint', 'sand', 'air'];
export const SIGHTS = {
    'four-stones': [
        { id: 'falls', stirs: 'spray', at: [[0.5, 0.36, 0.03], [0.55, 0.63, 0.03], [0.562, 0.775, 0.025]], say: 'Wasser fließt immer bergab, bis in einen See oder ins Meer.' },
        { id: 'wood', stirs: 'leaves', at: [[0.13, 0.15, 0.1], [0.4, 0.15, 0.09], [0.64, 0.14, 0.09], [0.85, 0.15, 0.1], [0.07, 0.5, 0.06], [0.92, 0.43, 0.06]], say: 'Eine alte Buche trägt mehrere Hunderttausend Blätter. Zählst du mit?' },
        { id: 'peaks', stirs: 'air', at: [[0.53, 0.05, 0.08], [0.23, 0.05, 0.07]], say: 'Berge wachsen! Die Alpen heben sich jedes Jahr um etwa einen Millimeter.' },
        { id: 'sea', stirs: 'spray', at: [[0.75, 0.9, 0.12], [0.04, 0.85, 0.04]], say: 'Meerwasser ist salzig: In einem Liter stecken etwa zwei Esslöffel Salz.' },
        { id: 'cliff', stirs: 'glint', at: [[0.67, 0.76, 0.05], [0.09, 0.39, 0.05], [0.94, 0.77, 0.04]], say: 'In manchem Felsen stecken Fossilien: Spuren von Tieren, die vor Millionen Jahren lebten.' },
    ],
    forest: [
        { id: 'falls', stirs: 'spray', at: [[0.475, 0.53, 0.03], [0.462, 0.43, 0.025], [0.505, 0.72, 0.025], [0.51, 0.785, 0.025]], say: 'Im schnellen Bach steckt viel Luft. Das mögen Forellen.' },
        { id: 'rainbow', stirs: 'spray', at: [[0.485, 0.92, 0.05]], say: 'Scheint die Sonne in den feinen Wassernebel, siehst du einen Regenbogen.' },
        { id: 'firs', stirs: 'leaves', at: [[0.22, 0.21, 0.05], [0.35, 0.18, 0.05], [0.72, 0.2, 0.05], [0.96, 0.33, 0.04], [0.08, 0.61, 0.04]], say: 'Im Baumstamm wächst jedes Jahr ein Ring dazu. So kannst du sein Alter zählen.' },
        { id: 'oaks', stirs: 'leaves', at: [[0.1, 0.2, 0.05], [0.85, 0.15, 0.07], [0.57, 0.14, 0.05], [0.92, 0.47, 0.05], [0.09, 0.37, 0.05]], say: 'Eichhörnchen vergessen manche Nuss. Daraus wachsen neue Bäume.' },
        { id: 'moss', stirs: 'air', at: [[0.71, 0.86, 0.04], [0.94, 0.74, 0.04], [0.04, 0.75, 0.04]], say: 'Moos hat keine richtigen Wurzeln. Es trinkt mit seinen Blättchen.' },
    ],
    snow: [
        { id: 'firs', stirs: 'snow', at: [[0.12, 0.2, 0.08], [0.35, 0.16, 0.08], [0.57, 0.185, 0.06], [0.8, 0.2, 0.07], [0.95, 0.24, 0.05], [0.07, 0.5, 0.06], [0.92, 0.62, 0.05]], say: 'Fichten behalten im Winter ihre Nadeln. Eine Wachsschicht schützt sie.' },
        { id: 'peaks', stirs: 'glint', at: [[0.53, 0.05, 0.07], [0.26, 0.05, 0.06], [0.81, 0.045, 0.045]], say: 'Schau dir Schneekristalle genau an: Fast alle haben sechs Arme.' },
        { id: 'falls', stirs: 'spray', at: [[0.545, 0.41, 0.025], [0.55, 0.47, 0.025], [0.83, 0.61, 0.03]], say: 'Fließendes Wasser friert nicht so leicht zu wie ein stiller See.' },
        { id: 'burrow', stirs: 'snow', at: [[0.222, 0.762, 0.03], [0.28, 0.76, 0.025]], say: 'Unter dem Schnee ist es wärmer als darüber. Mäuse graben dort ihre Gänge.' },
        { id: 'sea', stirs: 'spray', at: [[0.05, 0.9, 0.05], [0.93, 0.92, 0.06]], say: 'Eis schwimmt, denn es ist leichter als Wasser. Darum friert ein See von oben zu.' },
    ],
    oasis: [
        { id: 'palms', stirs: 'leaves', at: [[0.13, 0.18, 0.07], [0.34, 0.16, 0.07], [0.51, 0.2, 0.05], [0.7, 0.16, 0.07], [0.88, 0.18, 0.07], [0.93, 0.44, 0.06], [0.06, 0.55, 0.05]], say: 'Dattelpalmen mögen heiße Luft und nasse Wurzeln.' },
        { id: 'pond', stirs: 'drop', at: [[0.285, 0.58, 0.035]], say: 'Das Wasser einer Oase kommt aus der Tiefe. Oft ist es viele Tausend Jahre alt.' },
        { id: 'dunes', stirs: 'sand', at: [[0.14, 0.95, 0.07], [0.52, 0.95, 0.09], [0.85, 0.93, 0.09]], say: 'Dünen wandern: Der Wind schiebt sie jedes Jahr ein Stück weiter.' },
        { id: 'cliffs', stirs: 'sand', at: [[0.89, 0.33, 0.05], [0.13, 0.42, 0.04], [0.41, 0.445, 0.03], [0.95, 0.58, 0.05]], say: 'Roter Fels ist ein bisschen rostig: In ihm steckt Eisen.' },
        { id: 'sky', stirs: 'air', at: [[0.52, 0.05, 0.08], [0.9, 0.04, 0.05], [0.1, 0.04, 0.05]], say: 'In der Wüste wird es nachts kalt: Keine Wolke hält die Wärme fest.' },
    ],
    sea: [
        { id: 'water', stirs: 'drop', at: [[0.3, 0.555, 0.05], [0.7, 0.545, 0.045], [0.9, 0.665, 0.03]], say: 'Das Wasser hat diese Höhle gemacht. Es löst den Kalk, Tropfen für Tropfen.' },
        { id: 'columns', stirs: 'drop', at: [[0.325, 0.1, 0.03], [0.405, 0.1, 0.025], [0.07, 0.1, 0.03], [0.885, 0.1, 0.03]], say: 'Ein Zapfen von oben trifft einen von unten: So entsteht eine Säule.' },
        { id: 'hall', stirs: 'air', at: [[0.67, 0.12, 0.08], [0.25, 0.14, 0.05]], say: 'Tief in Höhlen lebt der Grottenolm. Er sieht nichts, aber er riecht sehr gut.' },
        { id: 'stones', stirs: 'glint', at: [[0.95, 0.44, 0.04], [0.85, 0.35, 0.04], [0.39, 0.29, 0.03], [0.515, 0.22, 0.03]], say: 'Ein Tropfstein braucht für einen Zentimeter ungefähr hundert Jahre.' },
        { id: 'deep', stirs: 'spray', at: [[0.06, 0.88, 0.05], [0.88, 0.9, 0.07]], say: 'Tief unter Wasser ist es dunkel. Manche Fische machen sich selbst Licht.' },
    ],
    cavern: [
        { id: 'hanging', stirs: 'drop', at: [[0.18, 0.05, 0.05], [0.35, 0.04, 0.05], [0.94, 0.07, 0.05], [0.74, 0.05, 0.04]], say: 'Was von oben hängt, heißt Stalaktit. Was unten steht, heißt Stalagmit.' },
        { id: 'standing', stirs: 'glint', at: [[0.06, 0.18, 0.04], [0.26, 0.21, 0.04], [0.96, 0.2, 0.04], [0.15, 0.38, 0.03], [0.95, 0.5, 0.04]], say: 'Ein Tropfstein wächst ganz langsam: etwa einen Zentimeter in hundert Jahren.' },
        { id: 'falls', stirs: 'spray', at: [[0.275, 0.58, 0.03], [0.49, 0.83, 0.035]], say: 'In einer Höhle ist es im Sommer und im Winter fast gleich kühl.' },
        { id: 'bats', stirs: 'air', at: [[0.57, 0.11, 0.06], [0.185, 0.145, 0.04]], say: 'Fledermäuse schlafen am Tag mit dem Kopf nach unten. Nachts jagen sie Mücken.' },
        { id: 'lake', stirs: 'drop', at: [[0.44, 0.65, 0.035], [0.79, 0.57, 0.02], [0.92, 0.85, 0.05], [0.2, 0.95, 0.09]], say: 'Hier unten ist es ganz still. Hörst du die Tropfen fallen?' },
    ],
    crystal: [
        { id: 'crystals', stirs: 'glint', at: [[0.09, 0.19, 0.04], [0.11, 0.29, 0.04], [0.9, 0.35, 0.035], [0.9, 0.455, 0.03], [0.27, 0.2, 0.04]], say: 'Kristalle wachsen ohne Samen. Ganz langsam legt sich Schicht auf Schicht.' },
        { id: 'salt', stirs: 'glint', at: [[0.045, 0.57, 0.03], [0.13, 0.55, 0.03]], say: 'Auch Salz und Zucker sind Kristalle. Schau sie dir mit einer Lupe an!' },
        { id: 'amethyst', stirs: 'glint', at: [[0.212, 0.288, 0.035]], say: 'Violetter Quarz hat einen eigenen Namen: Amethyst.' },
        { id: 'falls', stirs: 'spray', at: [[0.525, 0.58, 0.045], [0.44, 0.88, 0.03]], say: 'Rufe laut in einer Höhle: Die Wände werfen deine Stimme zurück. Das ist ein Echo.' },
        { id: 'hall', stirs: 'air', at: [[0.48, 0.12, 0.1]], say: 'In Mexiko gibt es eine Höhle mit Kristallen, so lang wie ein Bus.' },
    ],
    summit: [
        { id: 'sky', stirs: 'air', at: [[0.35, 0.045, 0.12], [0.65, 0.05, 0.12]], say: 'Kalte Luft ist oft besonders klar. Dann siehst du nachts viele Sterne.' },
        { id: 'peaks', stirs: 'snow', at: [[0.14, 0.12, 0.07], [0.83, 0.125, 0.09], [0.56, 0.145, 0.05]], say: 'Je höher du steigst, desto dünner wird die Luft. Da oben atmet man schneller.' },
        { id: 'firs', stirs: 'snow', at: [[0.1, 0.22, 0.1], [0.89, 0.22, 0.09], [0.1, 0.32, 0.1], [0.93, 0.43, 0.08], [0.08, 0.49, 0.09], [0.92, 0.52, 0.08], [0.08, 0.585, 0.08], [0.92, 0.61, 0.08]], say: 'Hoch oben am Berg wächst kein Baum mehr. Diese Linie heißt Baumgrenze.' },
        { id: 'cliffs', stirs: 'glint', at: [[0.1, 0.41, 0.09], [0.9, 0.36, 0.09], [0.07, 0.7, 0.08], [0.93, 0.73, 0.08]], say: 'Eis sprengt Felsen: Wasser friert in den Ritzen und braucht dann mehr Platz.' },
        { id: 'falls', stirs: 'spray', at: [[0.5, 0.3, 0.05], [0.63, 0.514, 0.03], [0.46, 0.62, 0.05], [0.49, 0.75, 0.04], [0.65, 0.845, 0.04]], say: 'Viele Flüsse beginnen klein und kalt in den Bergen, auch die Isar.' },
        { id: 'sea', stirs: 'spray', at: [[0.06, 0.82, 0.05], [0.93, 0.84, 0.05], [0.28, 0.965, 0.13], [0.72, 0.965, 0.13]], say: 'Schmilzt hier oben der Schnee, kommt sein Wasser irgendwann im Meer an.' },
    ],
};
