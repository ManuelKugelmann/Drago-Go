// German words that mean nearly the same or whose translations do. In a game where exactly one of the answers
// shown may fit, a word is never offered as the wrong answer for its neighbours in a row here
// ("Was heißt laufen?" run – go: both can be right).
export const CLOSE_WORDS = [
    ['laufen', 'gehen'],
    ['laut', 'stark'], // Italian: forte is both
    ['klein', 'kurz'],
    ['groß', 'lang'],
    ['schwer', 'schwierig'],
    ['seltsam', 'neugierig'], // curious is both
    ['sicher', 'selbstbewusst', 'zuverlässig'],
    ['Gewitter', 'Sturm', 'Wirbelsturm'],
    ['Abschluss', 'Schlussfolgerung'], // conclusion is both
    ['Quelle', 'Herkunft'],
    ['einseitig', 'voreingenommen'],
    ['glaubwürdig', 'überzeugend'],
    ['gegenwärtig', 'zeitgenössisch', 'zeitgemäß'],
    ['nachhaltig', 'umweltfreundlich', 'erneuerbar'],
    ['kürzen', 'verringern'],
    ['kündigen', 'entlassen'],
    ['untersuchen', 'erforschen'],
    ['begründen', 'rechtfertigen'],
    ['bewerten', 'schätzen'],
    ['darstellen', 'veranschaulichen', 'verkörpern'],
    ['ableiten', 'schlussfolgern'],
];

// Kinds of language task (src/data/tasks/) in which some items fit two of their groups – a fish belongs to the
// animals and to the shopping, a personification is a metaphor too. Fine for a dragon that can explain, not for
// a game in which only one answer may be right.
export const KINDS_WITH_OVERLAP = ['topic', 'italianTopic', 'wordKindMore', 'figure', 'styleDevice', 'sentencePartMore'];
