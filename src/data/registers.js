// Kinds of speech, from class 10 on: who says it like this, and where? The examples are the game's own choice.
const ROWS = {
    Fachsprache: [
        'die Fotosynthese', 'der Quotient', 'das Substantiv', 'die Diagnose', 'der Algorithmus', 'die Hypotenuse', 'das Sediment', 'die Legislative', 'das Prädikat', 'die Osmose', 'der Vektor',
        'das Molekül', 'die Symbiose', 'die Inflation', 'der Kehrwert', 'der Katalysator', 'die Zellteilung', 'das Plusquamperfekt', 'die Kontinentaldrift', 'der Koeffizient', 'die Kondensation',
        'das Bruttogewicht', 'die Fraktur', 'der Dreivierteltakt', 'die Erosion', 'der Arbeitsspeicher', 'die Primzahl', 'der Aggregatzustand', 'die Strafraumgrenze', 'das Metrum', 'die Resorption',
        'der Hauptnenner'
    ],
    Jugendsprache: [
        'voll cringe', 'Digga', 'chillen', 'lost sein', 'Das ist safe.', 'krass', 'Das ist so goofy.', 'voll der Vibe', 'mega nice', 'No front, aber …', 'voll wild', 'Nah, safe nicht.', 'gönn dir',
        'Was los, Digga?', 'Ich feier das!', 'Chill mal!', 'Bro', 'voll der Hype', 'Das ist so random.', 'Das crazy!', 'Kein Plan, ey.', 'Das juckt nicht.', 'Bruh', 'Das gibt Aura.', 'richtig nice',
        'Alter, krass!', 'Ich bin so ready.', 'Das ist so sus.', 'Das hittet anders.', 'Same, Bro.'
    ],
    Dialekt: [
        'I mog di.', 'a bisserl', 'Moin', 'Pfiat di', 'Ick bin’s.', 'Mädle', 'Wat is dat?', 'Servus mitanand', 'Des passt scho.', 'so a Schmarrn', 'Host mi?', 'Nu kiek mal!', 'Dat glööv ik nich.',
        'Büble', 'Griaß di', 'Schau ma moi.', 'Kimm eina!', 'Wos is los?', 'Grüezi', 'Wo bisch du?', 'Dat is mi egal.', 'a Brezn', 'Jo mei!', 'Schau mer mal.', 'I woaß ned.', 'Hosch Zeit?',
        'Kumm her!', 'Wat mutt, dat mutt.', 'a Semmel', 'Dat kannste glauben.', 'Des isch guat.', 'Mia gengan hoam.'
    ],
    Amtsdeutsch: [
        'die Lichtzeichenanlage', 'das Postwertzeichen', 'fernmündlich mitteilen', 'die Inaugenscheinnahme', 'fristgerecht einreichen', 'die Zuwiderhandlung', 'in Wegfall kommen',
        'zur Anzeige bringen', 'der Fahrtrichtungsanzeiger', 'Nichtzutreffendes bitte streichen.', 'gemäß Paragraf 3 Absatz 2', 'die Kostenübernahmeerklärung', 'Der Bescheid ergeht schriftlich.',
        'der Erziehungsberechtigte', 'Es wird um Beachtung gebeten.', 'Das Betreten der Fläche ist untersagt.', 'nach erfolgter Prüfung', 'zur Kenntnisnahme',
        'Die Unterlagen sind beizufügen.', 'bezüglich Ihres Schreibens', 'Dem Antrag wird stattgegeben.', 'die Meldebescheinigung'
    ],
    'gehobene Sprache': [
        'das Antlitz', 'das Haupt', 'speisen', 'sich erheben', 'die Gemahlin', 'der Lenz', 'verweilen', 'das Gemach', 'etwas erblicken', 'Es gereicht mir zur Ehre.', 'emporsteigen',
        'gen Himmel blicken', 'die Zwietracht', 'sich an etwas laben', 'das Geschmeide', 'Wir gedenken seiner.', 'das Gestade', 'dereinst', 'Ich bedarf deines Rates.', 'jemandem Trost spenden',
        'leise Schritte vernehmen', 'die Heimkehr herbeisehnen'
    ],
};
// Much of what an office writes comes out of a field of its own, too: never dealt beside each other.
const NEAR = { Fachsprache: 'Amtsdeutsch', Amtsdeutsch: 'Fachsprache' };
export const REGISTER_NAMES = Object.keys(ROWS);
export const REGISTERS = Object.entries(ROWS).flatMap(([group, texts]) => texts.map((text) => ({ text, group, ...(NEAR[group] && { also: [NEAR[group]] }) })));
