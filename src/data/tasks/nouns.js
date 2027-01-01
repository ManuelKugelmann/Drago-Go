// What a German noun shows about its article, said after a miss (src/tasks/noun-why.js). Written for this game, nothing is taken from a schoolbook or a site.

/** The last part of a noun made of two says the article. */
export const LAST_PART = {
    Regenschirm: 'Schirm', Handschuh: 'Schuh', Bleistift: 'Stift', Schreibtisch: 'Tisch', Geburtstag: 'Tag', Fahrrad: 'Rad', Flugzeug: 'Zeug', Spielzeug: 'Zeug', 'Schildkröte': 'Kröte',
    Erdbeere: 'Beere', 'Frühstück': 'Stück'
};

export const PEOPLE = {
    der: ['Vater', 'Bruder', 'Opa', 'Mann', 'König', 'Prinz', 'Bauer', 'Freund', 'Arzt', 'Pirat'],
    die: ['Mutter', 'Schwester', 'Oma', 'Tante', 'Frau', 'Königin']
};

export const ARTICLE_TIPS = {
    last: 'Das letzte Wort bestimmt: {article} {last}, also „{article} {noun}“.',
    lastPart: 'Das letzte Wort bestimmt den Artikel: {last}.',
    people: { der: 'Bei Männern und Jungen heißt es „der“.', die: 'Bei Frauen und Mädchen heißt es „die“.' },
    endings: [['ung', 'die', 'Nomen auf ung haben immer „die“.'], ['ling', 'der', 'Nomen auf ling haben „der“.'], ['e', 'die', 'Nomen auf e haben meistens „die“.']],
    exception: 'Eine Ausnahme! Die meisten Nomen auf e haben „die“.',
    none: 'Lern das Wort immer mit seinem Artikel.'
};

export const PLURAL_TIPS = {
    same: 'Viele Nomen auf er, el und chen bleiben in der Mehrzahl gleich.',
    s: 'Nach a, i, o und y kommt hinten meistens ein s dazu.',
    n: 'Nomen auf e bekommen hinten ein n.',
    twice: 'Das s wird doppelt, und hinten kommt „e“ dazu.',
    both: 'Aus „{before}“ wird „{after}“, und hinten kommt „{end}“ dazu.',
    vowel: 'Aus „{before}“ wird „{after}“, hinten bleibt es gleich.',
    end: 'Hinten kommt „{end}“ dazu, sonst bleibt es gleich.'
};
