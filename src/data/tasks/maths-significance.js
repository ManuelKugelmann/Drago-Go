// What is meant by a test of significance (class 12), as data; src/tasks/maths-10-13.js asks it. LehrplanPLUS Gymnasium Mathematik 12, 3.
// forms: [right, wrong, wrong], at most 15 letters. A question stays under 70.

export const SIGNIFICANCE = [
    { text: 'Welcher Fehler ist das?  H₀ stimmt, wird aber abgelehnt.', forms: ['1. Art', '2. Art', 'gar keiner'], why: 'Eine wahre Nullhypothese abzulehnen ist der Fehler 1. Art.' },
    { text: 'Welcher Fehler ist das?  H₀ ist falsch, wird aber behalten.', forms: ['2. Art', '1. Art', 'gar keiner'], why: 'Eine falsche Nullhypothese zu behalten ist der Fehler 2. Art.' },
    { text: 'Welcher Fehler ist das?  H₀ ist falsch und wird abgelehnt.', forms: ['gar keiner', '1. Art', '2. Art'], why: 'Eine falsche Nullhypothese abzulehnen ist richtig.' },
    { text: 'Welcher Fehler ist das?  H₀ stimmt und wird behalten.', forms: ['gar keiner', '1. Art', '2. Art'], why: 'Eine wahre Nullhypothese zu behalten ist richtig.' },
    { text: 'Welche Annahme prüft der Test?', forms: ['Nullhypothese', 'Gegenhypothese', 'beide zugleich'], why: 'Mit der Nullhypothese H₀ wird gerechnet. Sie gilt, bis das Ergebnis deutlich dagegen spricht.' },
    { text: 'Welchen Fehler begrenzt das Signifikanzniveau α?', forms: ['1. Art', '2. Art', 'beide'], why: 'Ein Fehler 1. Art passiert höchstens mit der Wahrscheinlichkeit α.' },
    { text: 'Welcher Fehler wird häufiger, wenn α kleiner wird?', forms: ['2. Art', '1. Art', 'keiner'], why: 'Mit kleinerem α wird H₀ seltener abgelehnt, auch dann, wenn sie falsch ist.' },
    { text: 'Welche Änderung macht beide Fehler seltener?', forms: ['mehr Versuche', 'kleineres α', 'größeres α'], why: 'Mit mehr Versuchen trennt der Test besser. Ein anderes α hilft nur gegen einen der Fehler.' },
];
