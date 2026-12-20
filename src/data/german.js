// Content for the German tasks, written for this game (nothing taken from a book or a site).
// `from` is the school grade from which an entry is asked.

// Plural: the right form first, then two forms that do not exist.
export const PLURALS = [
    { word: 'Hund', forms: ['Hunde', 'Hünde', 'Hunder'] },
    { word: 'Katze', forms: ['Katzen', 'Kätze', 'Katzer'] },
    { word: 'Haus', forms: ['Häuser', 'Häuse', 'Hauser'] },
    { word: 'Baum', forms: ['Bäume', 'Baumen', 'Bäumer'] },
    { word: 'Kind', forms: ['Kinder', 'Kinden', 'Kinds'] },
    { word: 'Buch', forms: ['Bücher', 'Büche', 'Bucher'] },
    { word: 'Apfel', forms: ['Äpfel', 'Apfele', 'Apfelen'] },
    { word: 'Blume', forms: ['Blumen', 'Blümen', 'Blumer'] },
    { word: 'Auto', forms: ['Autos', 'Auten', 'Autoe'] },
    { word: 'Maus', forms: ['Mäuse', 'Mausen', 'Mäuser'] },
    { word: 'Vogel', forms: ['Vögel', 'Vogeln', 'Vogele'] },
    { word: 'Stuhl', forms: ['Stühle', 'Stuhlen', 'Stühler'] },
    { word: 'Ei', forms: ['Eier', 'Eien', 'Eie'] },
    { word: 'Hand', forms: ['Hände', 'Handen', 'Händer'] },
    { word: 'Drache', forms: ['Drachen', 'Drächen', 'Dracher'] },
    { word: 'Nacht', forms: ['Nächte', 'Nachten', 'Nächter'] },
];

// Spelling: the right spelling first, then two typical mistakes.
export const SPELLINGS = [
    { from: 2, forms: ['Schule', 'Schuhle', 'Shule'] },
    { from: 2, forms: ['Mutter', 'Muter', 'Mutta'] },
    { from: 2, forms: ['Wasser', 'Waser', 'Wasster'] },
    { from: 2, forms: ['Sommer', 'Somer', 'Sommar'] },
    { from: 2, forms: ['Katze', 'Kaze', 'Kazze'] },
    { from: 2, forms: ['spielen', 'spilen', 'schpielen'] },
    { from: 2, forms: ['Stuhl', 'Stul', 'Schtuhl'] },
    { from: 2, forms: ['Freund', 'Freunt', 'Froind'] },
    { from: 3, forms: ['Fahrrad', 'Farrad', 'Fahrrat'] },
    { from: 3, forms: ['Zähne', 'Zehne', 'Zäne'] },
    { from: 3, forms: ['Bäume', 'Beume', 'Bäumme'] },
    { from: 3, forms: ['Mädchen', 'Medchen', 'Mädchin'] },
    { from: 3, forms: ['Fußball', 'Fusball', 'Fußbal'] },
    { from: 3, forms: ['Geburtstag', 'Geburztag', 'Gebuhrtstag'] },
    { from: 3, forms: ['Schmetterling', 'Schmeterling', 'Schmetterlink'] },
    { from: 3, forms: ['vielleicht', 'vieleicht', 'villeicht'] },
    { from: 5, forms: ['nämlich', 'nähmlich', 'nemlich'] },
    { from: 5, forms: ['Maschine', 'Maschiene', 'Machine'] },
    { from: 5, forms: ['Paket', 'Packet', 'Pakett'] },
    { from: 5, forms: ['Theater', 'Teater', 'Theather'] },
    { from: 5, forms: ['ziemlich', 'zimlich', 'ziehmlich'] },
    { from: 5, forms: ['Bibliothek', 'Bibliotek', 'Biblothek'] },
    { from: 5, forms: ['Interesse', 'Interresse', 'Intresse'] },
    { from: 5, forms: ['Rhythmus', 'Rythmus', 'Rhytmus'] },
];

// Cases: a sentence with a gap; the fitting word first, then two that do not fit.
export const CASE_GAPS = [
    { text: 'Ich sehe ___ Hund.', forms: ['den', 'der', 'dem'] },
    { text: 'Ich helfe ___ Kind.', forms: ['dem', 'das', 'des'] },
    { text: 'Wir spielen mit ___ Ball.', forms: ['dem', 'der', 'den'] },
    { text: 'Er gibt ___ Katze Futter.', forms: ['der', 'die', 'den'] },
    { text: '___ Vogel singt schön.', forms: ['Der', 'Den', 'Dem'] },
    { text: 'Sie kauft ___ Apfel.', forms: ['einen', 'ein', 'einem'] },
    { text: 'Ich danke ___ Freund.', forms: ['dem', 'der', 'den'] },
    { text: 'Wir gehen durch ___ Wald.', forms: ['den', 'der', 'dem'] },
    { text: 'Das Fell ___ Hundes ist weich.', forms: ['des', 'der', 'dem'] },
    { text: 'Der Drache wohnt in ___ Höhle.', forms: ['einer', 'eine', 'eines'] },
    { text: 'Ich schenke ___ Mutter Blumen.', forms: ['der', 'die', 'den'] },
    { text: 'Das ist das Buch ___ Lehrerin.', forms: ['der', 'die', 'den'] },
];

// Tenses: the same sentence in four tenses.
export const TENSE_NAMES = { present: 'Präsens', past: 'Präteritum', perfect: 'Perfekt', future: 'Futur' };
// Grades 3 and 4 know no tense names yet (LehrplanPLUS: "Zeitformen", "Zeitstufe"): they say when it happens.
export const TENSE_TIMES = { present: 'jetzt', past: 'früher', perfect: 'früher', future: 'später' };
export const TENSE_SENTENCES = [
    { present: 'Ich laufe nach Hause.', past: 'Ich lief nach Hause.', perfect: 'Ich bin nach Hause gelaufen.', future: 'Ich werde nach Hause laufen.' },
    { present: 'Der Drache schläft.', past: 'Der Drache schlief.', perfect: 'Der Drache hat geschlafen.', future: 'Der Drache wird schlafen.' },
    { present: 'Wir essen Kuchen.', past: 'Wir aßen Kuchen.', perfect: 'Wir haben Kuchen gegessen.', future: 'Wir werden Kuchen essen.' },
    { present: 'Sie singt ein Lied.', past: 'Sie sang ein Lied.', perfect: 'Sie hat ein Lied gesungen.', future: 'Sie wird ein Lied singen.' },
    { present: 'Du schreibst einen Brief.', past: 'Du schriebst einen Brief.', perfect: 'Du hast einen Brief geschrieben.', future: 'Du wirst einen Brief schreiben.' },
    { present: 'Die Kinder spielen im Garten.', past: 'Die Kinder spielten im Garten.', perfect: 'Die Kinder haben im Garten gespielt.', future: 'Die Kinder werden im Garten spielen.' },
];
