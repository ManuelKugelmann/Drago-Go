// The words of the reckoning in proportion, classes 5 to 9 (LehrplanPLUS Gymnasium Mathematik 5, 4.1: Schlussrechnung, "auch in Form eines Dreisatzes"; 6, 3: Rabatt and Zins; 8, 3: indirectly proportional).

/** So many of a thing are so much together; how much are so many others? one: [least, most, step] for a single one. */
export const TOGETHER = [
    { text: '{n} Körbe Äpfel kosten {all} €. Was kosten {m} Körbe?', unit: '€', one: [3, 12, 1] },
    { text: '{n} Karten für den Zug kosten {all} €. Was kosten {m}?', unit: '€', one: [4, 15, 1] },
    { text: '{n} Säcke Mehl wiegen {all} kg. Wie viel wiegen {m} Säcke?', unit: 'kg', one: [5, 25, 5] },
    { text: '{n} Rollen Seil sind {all} m lang. Wie lang sind {m} Rollen?', unit: 'm', one: [6, 25, 1] },
    { text: '{n} Kannen fassen {all} l Saft. Wie viel fassen {m} Kannen?', unit: 'l', one: [2, 9, 1] },
    { text: 'Für {n} Kuchen braucht man {all} g Mehl. Wie viel für {m}?', unit: 'g', one: [150, 400, 50] },
    { text: 'In {n} Stunden fährt ein Zug {all} km. Wie weit in {m}?', unit: 'km', one: [60, 120, 10] },
    { text: 'In {n} Stunden fliegt ein Drache {all} km. Wie weit in {m}?', unit: 'km', one: [12, 45, 1] },
    { text: 'In {n} Minuten laufen {all} l ins Becken. Wie viel in {m}?', unit: 'l', one: [4, 20, 1] },
    { text: 'In {n} Tagen liest du {all} Seiten. Wie viele in {m} Tagen?', unit: 'Seiten', one: [8, 25, 1] },
];

/** The more there are, the shorter it takes: from class 8 on. */
export const SHARED_WORK = [
    { text: '{n} Drachen decken ein Dach in {time} Tagen. Und {m} Drachen?', unit: 'Tage' },
    { text: '{n} Pumpen füllen das Becken in {time} Stunden. Und {m} Pumpen?', unit: 'Stunden' },
    { text: 'Das Futter reicht {n} Drachen {time} Tage. Wie lange {m} Drachen?', unit: 'Tage' },
    { text: '{n} Bagger graben einen Teich in {time} Stunden. Und {m} Bagger?', unit: 'Stunden' },
];

/** What is cheaper today. */
export const ON_OFFER = ['Ein Sattel', 'Ein Fernrohr', 'Eine Laterne', 'Ein Zelt', 'Ein Umhang', 'Eine Trommel', 'Ein Rucksack', 'Eine Landkarte'];
