// Tenses: the same sentence in six tenses. A sentence stands here once, as its parts; what helps the verb (haben, sein, werden) follows from who it is about.
// LehrplanPLUS: RS Deutsch 5 names all but the last; MS Deutsch 6 the Plusquamperfekt and Futur I, 7 Futur II (RS 6). GS 3/4 names none ("Zeitformen", "Zeitstufe"): there it is asked when it happens.
export const TENSE_NAMES = { present: 'Präsens', past: 'Präteritum', perfect: 'Perfekt', pluperfect: 'Plusquamperfekt', future: 'Futur I', futurePerfect: 'Futur II' };
export const TENSE_TIMES = { present: 'jetzt', past: 'früher', perfect: 'früher', future: 'später' };
/** From which class on the last one is asked. */
const FUTURE_PERFECT_FROM = 7;

const HELPERS = { // now and then of "haben" and "sein", and of "werden" now
    ich: { haben: ['habe', 'hatte'], sein: ['bin', 'war'], werden: 'werde' }, du: { haben: ['hast', 'hattest'], sein: ['bist', 'warst'], werden: 'wirst' }, er: { haben: ['hat', 'hatte'], sein: ['ist', 'war'], werden: 'wird' },
    wir: { haben: ['haben', 'hatten'], sein: ['sind', 'waren'], werden: 'werden' }, ihr: { haben: ['habt', 'hattet'], sein: ['seid', 'wart'], werden: 'werdet' },
};
const line = (...words) => `${words.filter(Boolean).join(' ')}.`;
/** [whose form the verb has, who, now, then, what stands behind it, "haben" or "sein", third form, infinitive, what is cut off the verb and goes to the end] */
function inAllTenses([person, who, now, then, rest, helper, third, verb, cut]) {
    const { [helper]: [has, had], werden: will } = HELPERS[person];
    return {
        present: line(who, now, rest, cut), past: line(who, then, rest, cut), perfect: line(who, has, rest, third), pluperfect: line(who, had, rest, third),
        future: line(who, will, rest, verb), futurePerfect: line(who, will, rest, third, helper),
    };
}

const SIMPLE = [
    ['ich', 'Ich', 'laufe', 'lief', 'nach Hause', 'sein', 'gelaufen', 'laufen'],
    ['er', 'Der Drache', 'schläft', 'schlief', '', 'haben', 'geschlafen', 'schlafen'],
    ['wir', 'Wir', 'essen', 'aßen', 'Kuchen', 'haben', 'gegessen', 'essen'],
    ['er', 'Sie', 'singt', 'sang', 'ein Lied', 'haben', 'gesungen', 'singen'],
    ['du', 'Du', 'schreibst', 'schriebst', 'einen Brief', 'haben', 'geschrieben', 'schreiben'],
    ['wir', 'Die Kinder', 'spielen', 'spielten', 'im Garten', 'haben', 'gespielt', 'spielen'],
    ['ich', 'Ich', 'male', 'malte', 'ein Bild', 'haben', 'gemalt', 'malen'],
    ['er', 'Er', 'liest', 'las', 'ein Buch', 'haben', 'gelesen', 'lesen'],
    ['wir', 'Wir', 'gehen', 'gingen', 'in den Wald', 'sein', 'gegangen', 'gehen'],
    ['er', 'Die Katze', 'trinkt', 'trank', 'Milch', 'haben', 'getrunken', 'trinken'],
    ['du', 'Du', 'findest', 'fandest', 'einen Stein', 'haben', 'gefunden', 'finden'],
    ['er', 'Der Vogel', 'fliegt', 'flog', '', 'sein', 'weggeflogen', 'wegfliegen', 'weg'],
    ['ihr', 'Ihr', 'baut', 'bautet', 'eine Höhle', 'haben', 'gebaut', 'bauen'],
    ['er', 'Oma', 'backt', 'backte', 'einen Kuchen', 'haben', 'gebacken', 'backen'],
    ['er', 'Es', 'regnet', 'regnete', 'stark', 'haben', 'geregnet', 'regnen'],
    ['ich', 'Ich', 'helfe', 'half', 'meinem Bruder', 'haben', 'geholfen', 'helfen'],
    ['er', 'Sie', 'schwimmt', 'schwamm', 'im See', 'sein', 'geschwommen', 'schwimmen'],
    ['er', 'Der Hund', 'rennt', 'rannte', 'zum Tor', 'sein', 'gerannt', 'rennen'],
    ['wir', 'Wir', 'lernen', 'lernten', 'neue Wörter', 'haben', 'gelernt', 'lernen'],
    ['er', 'Papa', 'kocht', 'kochte', 'Nudeln', 'haben', 'gekocht', 'kochen'],
    ['er', 'Der Frosch', 'springt', 'sprang', 'ins Wasser', 'sein', 'gesprungen', 'springen'],
    ['wir', 'Wir', 'fahren', 'fuhren', 'ans Meer', 'sein', 'gefahren', 'fahren'],
    ['er', 'Mia', 'sucht', 'suchte', 'ihre Brille', 'haben', 'gesucht', 'suchen'],
    ['ich', 'Ich', 'putze', 'putzte', 'mir die Zähne', 'haben', 'geputzt', 'putzen'],
    ['wir', 'Wir', 'pflanzen', 'pflanzten', 'einen Baum', 'haben', 'gepflanzt', 'pflanzen'],
    ['er', 'Der Bus', 'hält', 'hielt', 'an der Schule', 'haben', 'gehalten', 'halten'],
    ['du', 'Du', 'wirfst', 'warfst', 'den Ball', 'haben', 'geworfen', 'werfen'],
    ['er', 'Das Blatt', 'fällt', 'fiel', 'vom Baum', 'sein', 'gefallen', 'fallen'],
    ['wir', 'Die Bienen', 'sammeln', 'sammelten', 'Nektar', 'haben', 'gesammelt', 'sammeln'],
    ['ich', 'Ich', 'sehe', 'sah', 'einen Film', 'haben', 'gesehen', 'sehen'],
    ['er', 'Opa', 'erzählt', 'erzählte', 'eine Geschichte', 'haben', 'erzählt', 'erzählen'],
    ['ihr', 'Ihr', 'ruft', 'rieft', 'den Hund', 'haben', 'gerufen', 'rufen'],
];
const LATER = [
    ['er', 'Die Firma', 'senkt', 'senkte', 'die Preise', 'haben', 'gesenkt', 'senken'],
    ['er', 'Der Zug', 'kommt', 'kam', 'pünktlich', 'sein', 'angekommen', 'ankommen', 'an'],
    ['er', 'Sie', 'entdeckt', 'entdeckte', 'einen Planeten', 'haben', 'entdeckt', 'entdecken'],
    ['wir', 'Wir', 'gewinnen', 'gewannen', 'das Finale', 'haben', 'gewonnen', 'gewinnen'],
    ['er', 'Das Eis', 'schmilzt', 'schmolz', 'im Frühling', 'sein', 'geschmolzen', 'schmelzen'],
    ['er', 'Die Stadt', 'baut', 'baute', 'einen Radweg', 'haben', 'gebaut', 'bauen'],
    ['er', 'Der Vulkan', 'bricht', 'brach', 'wieder', 'sein', 'ausgebrochen', 'ausbrechen', 'aus'],
    ['ich', 'Ich', 'beantworte', 'beantwortete', 'die Frage', 'haben', 'beantwortet', 'beantworten'],
    ['er', 'Die Band', 'tritt', 'trat', 'in der Aula', 'sein', 'aufgetreten', 'auftreten', 'auf'],
    ['er', 'Er', 'verliert', 'verlor', 'seinen Schlüssel', 'haben', 'verloren', 'verlieren'],
    ['er', 'Der Preis', 'steigt', 'stieg', 'stark', 'sein', 'gestiegen', 'steigen'],
    ['ihr', 'Ihr', 'beschreibt', 'beschriebt', 'den Versuch', 'haben', 'beschrieben', 'beschreiben'],
    ['du', 'Du', 'widersprichst', 'widersprachst', 'der Autorin', 'haben', 'widersprochen', 'widersprechen'],
    ['er', 'Der Rat', 'beschließt', 'beschloss', 'den Haushalt', 'haben', 'beschlossen', 'beschließen'],
    ['er', 'Sie', 'bewirbt', 'bewarb', 'sich um die Stelle', 'haben', 'beworben', 'bewerben'],
    ['er', 'Der Fluss', 'tritt', 'trat', 'über die Ufer', 'sein', 'getreten', 'treten'],
    ['wir', 'Wir', 'vergleichen', 'verglichen', 'zwei Gedichte', 'haben', 'verglichen', 'vergleichen'],
    ['er', 'Sie', 'zweifelt', 'zweifelte', 'an sich selbst', 'haben', 'gezweifelt', 'zweifeln'],
    ['er', 'Das Publikum', 'schweigt', 'schwieg', 'lange', 'haben', 'geschwiegen', 'schweigen'],
    ['wir', 'Beide', 'gründen', 'gründeten', 'eine Firma', 'haben', 'gegründet', 'gründen'],
    ['ich', 'Ich', 'lade', 'lud', 'den Akku', 'haben', 'aufgeladen', 'aufladen', 'auf'],
    ['er', 'Das Netz', 'fällt', 'fiel', 'für Stunden', 'sein', 'ausgefallen', 'ausfallen', 'aus'],
    ['er', 'Er', 'schreibt', 'schrieb', 'einen Roman', 'haben', 'geschrieben', 'schreiben'],
    ['wir', 'Die Zeugen', 'lügen', 'logen', 'vor Gericht', 'haben', 'gelogen', 'lügen'],
    ['er', 'Der Mieter', 'kündigt', 'kündigte', 'den Vertrag', 'haben', 'gekündigt', 'kündigen'],
    ['er', 'Der Nebel', 'verschwindet', 'verschwand', 'schnell', 'sein', 'verschwunden', 'verschwinden'],
    ['du', 'Du', 'ziehst', 'zogst', 'nach Berlin', 'sein', 'gezogen', 'ziehen'],
    ['er', 'Die Ärztin', 'untersucht', 'untersuchte', 'das Knie', 'haben', 'untersucht', 'untersuchen'],
    ['er', 'Das Team', 'schlägt', 'schlug', 'den Meister', 'haben', 'geschlagen', 'schlagen'],
    ['er', 'Die Lösung', 'färbt', 'färbte', 'sich blau', 'haben', 'gefärbt', 'färben'],
    ['er', 'Der Strom', 'fließt', 'floss', 'durchs Kabel', 'sein', 'geflossen', 'fließen'],
    ['er', 'Er', 'vergisst', 'vergaß', 'das Passwort', 'haben', 'vergessen', 'vergessen'],
];
/** { from, to: of which classes, present, past, … } */
export const TENSE_SENTENCES = [...SIMPLE.map((row) => ({ to: 6, ...inAllTenses(row) })), ...LATER.map((row) => ({ from: 7, ...inAllTenses(row) }))];

/** Every sentence of its classes in every tense of `names`, sorted by what they are called there. last: the last class that is asked. */
export const byTense = (names, last = Infinity) => TENSE_SENTENCES.filter(({ from = 1 }) => from <= last).flatMap(({ from = 1, to, ...said }) => Object.keys(names).map((tense) => ({
    text: said[tense], group: names[tense], from: tense === 'futurePerfect' ? Math.max(from, FUTURE_PERFECT_FROM) : from, ...(to && { to }),
})).filter((item) => item.from <= (item.to ?? item.from)));
