// What a dragon of the child's says while they do tasks together (src/home/task.js).
export const TASK_TEXT = {
    hello: 'Lernst du mit mir?',
    praise: ['Richtig!', 'Super!', 'Genau!', 'Stark!'],
    over: 'Das kannst du jetzt!', // instead, where it had to be explained on another day
    next: ['Und die nächste!', 'Weiter geht es!', 'Gleich noch eine!'], // the next task of the run comes by itself
    onward: ['Los geht es!', 'Weiter geht es!'],
    again: 'Fast! Versuch es nochmal.',
    shown: 'Die war knifflig. So geht es:',
    tip: 'Ein Tipp:', // the second time in a row: a step of the lesson
    other: 'Probier gleich noch so eine!',
    another: 'Jetzt mal etwas anderes!', // after the third time in a row
    done: ['Geschafft! Mit mehr Aufgaben werde ich noch zufriedener.', 'Das war stark! Machen wir weiter?'], // after a run, when it is not content yet
    content: 'Jetzt bin ich rundum zufrieden! Magst du trotzdem weiter\u00admachen?',
    berries: { hello: 'Für jede richtige Antwort gibt es eine Beere!', praise: ['Richtig, eine Beere!', 'Genau, noch eine Beere!', 'Super, die ist reif!'] }, // at a bush on the map
    repeat: (chapter) => `Üben wir nochmal „${chapter}“?`, // at home, of what had to be explained lately
    full: (chapter) => `Geschafft: „${chapter}“! Im Schulheft leuchten alle fünf Lampen.`, // a chapter of the exercise book is full
    more: (many) => `Noch ${many} Aufgaben`,
    contentLabel: (lit, of) => `Zufriedenheit: ${lit} von ${of}`,
    runLabel: (lit, of) => `${lit} von ${of} Aufgaben gelöst`,
};
