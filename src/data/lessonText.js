// What a dragon says in a lesson of the exercise book (src/lessons/), besides the steps themselves.
export const LESSON_TEXT = {
    show: 'Zeig es mir',
    onward: 'Weiter',
    practise: 'Üben',
    table: 'Was du auswendig kannst, steht in der Tafel. „Üben“ fragt nach den Lücken.',
    tablePale: 'Was du auswendig kannst, steht in der Tafel. Die blassen Zahlen üben wir noch einmal.',
    tableFull: 'Die Tafel ist voll: Du kannst das ganze Einmaleins auswendig!',
    tableSaid: (many, all) => `Einmaleinstafel: ${many} von ${all} Aufgaben kannst du auswendig.`,
    firstYou: 'Jetzt du! Ich helfe dir.',
    nowYou: 'Und diese hier?',
    again: 'Noch einmal!',
    alone: 'Und jetzt ganz allein!',
    words: 'Lies die Wörter laut. Gleich decke ich eine Seite zu.',
    wordAsked: (language) => `Wie heißt das auf ${language}?`,
    wordBack: 'Und jetzt andersherum: Was heißt das?',
    wordHelp: 'Schau noch einmal hin, dann weißt du es wieder.',
    right: ['Genau!', 'Stimmt!', 'Richtig!', 'Ja, so geht es!'],
    off: 'Noch nicht. Schau noch einmal genau hin.',
    solved: 'So ist es richtig.',
    end: 'Geschafft! Jetzt weißt du, wie es geht. Üben wir weiter?',
    quiet: 'Fragen dazu', // a chapter on growing up (data/growing.js)
    quietShut: 'Dieses Kapitel öffnet sich mit einer Frage aus der Natur. Lies in Ruhe und überleg, dann such dir eine Antwort aus.', // one that is still shut
    quietOpen: 'Zur Frage',
    quietNext: 'Das war es nicht. Es wartet noch eine andere Frage.',
    quietOff: 'Das ist es nicht. Such noch einmal.',
    quietProgress: (which, all) => (which > all ? '' : `Frage ${which} von ${all}`),
    progress: (done, all) => `Schritt ${done} von ${all}`,
};
