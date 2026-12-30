// How often something really happens: what is counted, and what chance does and does not do. For src/tasks/maths-frequency.js.

/** {hits} of {all}. */
export const COUNTED = [
    'Von {all} Würfen landen {hits} im Korb.',
    'Von {all} Samen gehen {hits} auf.',
    'An {hits} von {all} Tagen hat es geregnet.',
    'Von {all} Drachen können {hits} schwimmen.',
    'Von {all} Zügen kommen {hits} pünktlich an.',
    'In {all} Würfen zeigt die Münze {hits}-mal Zahl.',
    'Von {all} Nüssen sind {hits} hohl.',
    'Von {all} Schüssen gehen {hits} ins Tor.',
];

/** What was tried a few times, and is guessed for many more. */
export const TRIED = [
    'Von {all} Reißnägeln fallen {hits} auf den Kopf.',
    'Von {all} Samen gehen {hits} auf.',
    'Von {all} Losen gewinnen {hits}.',
    'Von {all} Autos sind {hits} rot.',
    'Von {all} Nüssen sind {hits} hohl.',
];

/** Things whose sides or fields are all alike, tried {many} times. */
export const ALIKE = [
    { text: 'Ein Würfel fällt {many}-mal.  Wie oft ungefähr kommt die Sechs?', sides: 6, why: 'Alle sechs Seiten sind gleich wahrscheinlich.' },
    { text: 'Eine Münze fällt {many}-mal.  Wie oft ungefähr kommt Zahl?', sides: 2, why: 'Beide Seiten sind gleich wahrscheinlich.' },
    { text: 'Glücksrad, 5 gleiche Felder, {many}-mal gedreht.  Wie oft ungefähr Rot?', sides: 5, why: 'Ein Feld von fünf gleichen ist rot.' },
    { text: 'Glücksrad, 8 gleiche Felder, {many}-mal gedreht.  Wie oft ungefähr Rot?', sides: 8, why: 'Ein Feld von acht gleichen ist rot.' },
];

const FORGETS = 'merkt sich nichts. Jeder Wurf fängt neu an.';
/** What chance does not do. */
export const CHANCE = [
    { text: 'Die Münze zeigt dreimal Zahl. Was ist jetzt wahrscheinlicher?', forms: ['beides gleich', 'Kopf', 'Zahl'], why: `Eine Münze ${FORGETS}` },
    { text: 'Die Münze zeigt fünfmal Kopf. Was ist jetzt wahrscheinlicher?', forms: ['beides gleich', 'Zahl', 'Kopf'], why: `Eine Münze ${FORGETS}` },
    { text: 'Zweimal kam die Sechs. Kommt sie beim nächsten Wurf seltener?', forms: ['gleich oft', 'seltener', 'öfter'], why: `Ein Würfel ${FORGETS} Es bleibt 1/6.` },
    { text: 'Zehnmal kam keine Sechs. Kommt sie jetzt eher?', forms: ['gleich oft', 'eher', 'seltener'], why: `Ein Würfel ${FORGETS} Es bleibt 1/6.` },
    { text: 'Welche Würfelreihe kommt mit den Sechsern am nächsten an 1/6?', forms: ['1\u00a0000 Würfe', '100 Würfe', '10 Würfe'], why: 'Je öfter du würfelst, desto näher liegt der Anteil meist bei 1/6.' },
    { text: 'Welche Reihe von Münzwürfen zeigt am ehesten nur Zahl?', forms: ['3 Würfe', '30 Würfe', '300 Würfe'], why: 'Dreimal hintereinander Zahl kommt immer wieder vor, 300-mal so gut wie nie.' },
    { text: 'Du würfelst sechsmal. Kommt jede Zahl genau einmal?', forms: ['eher nicht', 'sicher', 'nie'], why: 'Möglich ist es, aber selten: Meist kommt eine Zahl doppelt und eine andere fehlt.' },
];
