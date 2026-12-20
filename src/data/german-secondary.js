// Rows for the German task kinds of grades 5–8 (wired up in tasks/german-5-13.js), written for this game:
// nothing is taken from a schoolbook or a site. `forms`: the right one first, then two wrong ones.

const sorted = (group, texts, from) => texts.map((text) => ({ text, group, ...(from ? { from } : {}) }));
// A part in [ ] stays on one line.
const bracketed = (rows) => rows.map((row) => ({ ...row, text: row.text.replace(/\[[^\]]+\]/, (part) => part.replaceAll(' ', '\u00a0')) }));

// und / weil: both go as Konjunktion here, since a Subjunktion is also called a subordinating Konjunktion.
export const WORD_KINDS_MORE = ['Pronomen', 'Präposition', 'Konjunktion', 'Adverb', 'Numerale'];
export const WORDS_BY_KIND = [
    ...sorted('Pronomen', ['ich', 'du', 'er', 'wir', 'mich', 'dich', 'uns', 'euch', 'mein', 'dein', 'unser', 'dieser', 'jener', 'niemand', 'jemand', 'man']),
    ...sorted('Präposition', ['auf', 'unter', 'neben', 'zwischen', 'hinter', 'vor', 'mit', 'ohne', 'durch', 'gegen', 'wegen', 'trotz', 'bei', 'über']),
    ...sorted('Konjunktion', ['und', 'oder', 'aber', 'denn', 'sondern', 'weil', 'dass', 'obwohl', 'wenn', 'damit', 'bevor', 'nachdem', 'falls', 'sobald', 'ob']),
    ...sorted('Adverb', ['heute', 'gestern', 'hier', 'dort', 'oben', 'unten', 'oft', 'immer', 'nie', 'gern', 'sehr', 'bald', 'draußen', 'vielleicht', 'manchmal', 'sofort', 'überall']),
    ...sorted('Numerale', ['zwei', 'sieben', 'zwölf', 'hundert', 'tausend', 'erster', 'dritter', 'zehnter']),
];

export const SENTENCE_PART_NAMES_MORE = ['Dativobjekt', 'Akkusativobjekt', 'Lokaladverbiale', 'Temporaladverbiale', 'Modaladverbiale', 'Kausaladverbiale'];
export const SENTENCE_PARTS_MORE = bracketed([
    ...sorted('Dativobjekt', ['Ich helfe [meiner Schwester].', 'Der Hund folgt [dem Kind].', 'Das Buch gehört [mir].', 'Wir danken [der Köchin].',
        'Sie gibt [dem Pferd] einen Apfel.', 'Er schreibt [seinem Freund] einen Brief.', 'Das Eis schmeckt [den Kindern].', 'Ich zeige [dir] den Weg.']),
    ...sorted('Akkusativobjekt', ['Sie gibt dem Pferd [einen Apfel].', 'Er schreibt seinem Freund [einen Brief].', 'Ich zeige dir [den Weg].',
        'Wir besuchen [unsere Tante].', 'Der Drache bewacht [den Schatz].', 'Mia sucht [ihre Mütze].', 'Ich kenne [ihn] gut.', 'Opa repariert [das Fahrrad].']),
    ...sorted('Lokaladverbiale', ['Wir treffen uns [am Bahnhof].', 'Die Katze schläft [unter dem Bett].', 'Er wohnt [in einem Dorf].', '[Auf dem Berg] liegt Schnee.',
        'Sie fährt [nach Hause].', 'Das Bild hängt [über dem Sofa].', 'Wir zelten [am Fluss].', 'Der Ball liegt [dort].']),
    ...sorted('Temporaladverbiale', ['Wir treffen uns [um drei Uhr].', '[Gestern] hat es geregnet.', 'Sie übt [jeden Tag].', 'Er kommt [nach dem Essen].',
        '[Seit einer Woche] ist er krank.', 'Wir fahren [im Sommer] weg.', 'Ich rufe dich [später] an.', '[Am Wochenende] schlafen wir aus.']),
    ...sorted('Modaladverbiale', ['Sie singt [sehr schön].', 'Er rennt [schnell] davon.', 'Wir fahren [mit dem Rad].', '[Leise] öffnet er die Tür.',
        'Sie arbeitet [sorgfältig].', 'Er antwortet [mit einem Lächeln].', 'Das Kind schläft [tief und fest].', 'Wir lösen es [gemeinsam].']),
    ...sorted('Kausaladverbiale', ['Er fehlt [wegen einer Erkältung].', '[Aus Angst] läuft die Maus weg.', 'Sie zittert [vor Kälte].', '[Wegen des Regens] bleiben wir da.',
        'Er lacht [vor Freude].', '[Aus Neugier] öffnet sie die Kiste.', 'Das Spiel fällt [wegen Nebels] aus.', '[Dank deiner Hilfe] klappt es.']),
]);

// A sentence without its comma; the comma belongs after the first word given.
const comma = (from, rows) => rows.map(([text, ...words]) => ({ from, text, forms: words.map((word) => `nach „${word}“`) }));
export const COMMAS = [
    ...comma(5, [
        ['Ich bleibe hier weil es regnet.', 'hier', 'bleibe', 'weil'], ['Sie lacht obwohl sie müde ist.', 'lacht', 'obwohl', 'müde'],
        ['Er weiß dass du kommst.', 'weiß', 'dass', 'du'], ['Wir kaufen Äpfel Birnen und Nüsse.', 'Äpfel', 'Birnen', 'kaufen'],
        ['Wenn es schneit bauen wir.', 'schneit', 'es', 'bauen'], ['Ich komme wenn ich fertig bin.', 'komme', 'wenn', 'fertig'],
        ['Der Hund bellt weil er Hunger hat.', 'bellt', 'weil', 'Hunger'], ['Als er kam schliefen alle.', 'kam', 'er', 'schliefen'],
        ['Sie malt singt und tanzt.', 'malt', 'singt', 'und'], ['Ich hoffe dass es klappt.', 'hoffe', 'dass', 'es'],
        ['Er rennt damit er pünktlich ist.', 'rennt', 'damit', 'pünktlich'], ['Bevor du gehst iss etwas.', 'gehst', 'du', 'iss'],
        ['Wir packen Hefte Stifte und Bücher.', 'Hefte', 'Stifte', 'packen'], ['Sie fragt ob er mitkommt.', 'fragt', 'ob', 'er'],
    ]),
    ...comma(6, [
        ['Er liest sie schreibt.', 'liest', 'sie', 'Er'], ['Ich rief aber niemand kam.', 'rief', 'aber', 'niemand'],
        ['Es regnet doch wir gehen raus.', 'regnet', 'doch', 'wir'], ['Sie ist nicht groß sondern klein.', 'groß', 'sondern', 'nicht'],
        ['Das ist das Haus in dem ich wohne.', 'Haus', 'dem', 'in'], ['Ich kenne den Mann der dort steht.', 'Mann', 'der', 'dort'],
        ['Sie sucht die Katze die weglief.', 'Katze', 'sucht', 'Sie'], ['Hier ist der Ball den du suchst.', 'Ball', 'den', 'ist'],
    ]),
    ...comma(7, [
        ['Er geht ohne sich umzudrehen.', 'geht', 'ohne', 'sich'], ['Sie übt um besser zu werden.', 'übt', 'um', 'besser'],
        ['Wir bleiben statt zu gehen.', 'bleiben', 'statt', 'zu'], ['Er kam um uns zu helfen.', 'kam', 'um', 'uns'],
        ['Sie ging ohne etwas zu sagen.', 'ging', 'ohne', 'etwas'], ['Ich spare um ein Rad zu kaufen.', 'spare', 'um', 'Rad'],
    ]),
];

export const CLAUSE_NAMES = ['Relativsatz', 'Temporalsatz', 'Kausalsatz', 'Finalsatz', 'Konditionalsatz', 'Konzessivsatz'];
export const CLAUSES = [
    ...sorted('Kausalsatz', ['…, weil es regnet.', '…, da er krank ist.', '…, weil sie müde war.', '…, da der Bus ausfiel.', '…, weil ich dich mag.', '…, da es schon spät ist.']),
    ...sorted('Temporalsatz', ['…, als die Sonne aufging.', '…, nachdem er gegessen hatte.', '…, bevor du gehst.', '…, während sie schlief.', '…, sobald es klingelt.', '…, bis der Zug kommt.']),
    ...sorted('Finalsatz', ['…, damit du es verstehst.', '…, damit niemand friert.', '…, damit wir pünktlich sind.', '…, damit der Hund Platz hat.', '…, damit es alle hören.', '…, damit sie gewinnen.']),
    ...sorted('Relativsatz', ['Der Hund, der dort bellt, …', 'Das Buch, das ich lese, …', 'Die Frau, die uns half, …', 'Das Haus, in dem er wohnt, …', 'Der Ball, den du suchst, …', 'Die Kinder, die draußen spielen, …']),
    ...sorted('Konditionalsatz', ['…, falls es morgen schneit.', '…, falls du Zeit hast.', '…, falls du mir hilfst.', '…, falls der Zug ausfällt.', '…, sofern es nicht regnet.', '…, falls ich gewinne.'], 7),
    ...sorted('Konzessivsatz', ['…, obwohl es regnet.', '…, obwohl er müde war.', '…, obgleich sie wenig Zeit hat.', '…, auch wenn es schwer ist.', '…, obwohl ich gelernt habe.'], 7),
];

// The passive: the form of "werden" that fits the subject.
export const PASSIVES = [
    { text: 'Der Ball ___ geworfen.', forms: ['wird', 'werden', 'wirst'] }, { text: 'Die Briefe ___ geschrieben.', forms: ['werden', 'wird', 'werdet'] },
    { text: 'Gestern ___ das Tor geöffnet.', forms: ['wurde', 'wurden', 'wurdest'] }, { text: 'Die Fenster ___ gestern geputzt.', forms: ['wurden', 'wurde', 'wurdet'] },
    { text: 'Du ___ gerufen.', forms: ['wirst', 'wird', 'werden'] }, { text: 'Ich ___ abgeholt.', forms: ['werde', 'wird', 'werden'] },
    { text: 'Ihr ___ eingeladen.', forms: ['werdet', 'werden', 'wird'] }, { text: 'Das Haus ___ gebaut.', forms: ['wird', 'werden', 'werdet'] },
    { text: 'Die Kinder ___ gelobt.', forms: ['werden', 'wird', 'wirst'] }, { text: 'Der Kuchen ___ gebacken.', forms: ['wird', 'werden', 'wirst'] },
    { text: 'Früher ___ viel gesungen.', forms: ['wurde', 'wurden', 'wurdest'] }, { text: 'Die Tiere ___ gefüttert.', forms: ['werden', 'wird', 'werdet'] },
    { text: 'Wir ___ gestern gefragt.', forms: ['wurden', 'wurde', 'wurdet'] }, { text: 'Das Lied ___ oft gespielt.', forms: ['wird', 'werden', 'wirst'] },
    { text: 'Du ___ gestern gesehen.', forms: ['wurdest', 'wurde', 'wurden'] }, { text: 'Die Tür ___ leise geschlossen.', forms: ['wird', 'werden', 'werdet'] },
    { text: 'Die Äpfel ___ geerntet.', forms: ['werden', 'wird', 'werdet'] }, { text: 'Ich ___ gestern geweckt.', forms: ['wurde', 'wurden', 'wurdest'] },
    { text: 'Der Brief ___ morgen abgeschickt.', forms: ['wird', 'werden', 'wirst'] }, { text: 'Ihr ___ gestern gesucht.', forms: ['wurdet', 'wurden', 'wurde'] },
];

const dass = (texts) => texts.map((text) => ({ text, forms: ['dass', 'das', 'daß'] }));
const das = (texts) => texts.map((text) => ({ text, forms: text.startsWith('___') ? ['Das', 'Dass', 'Daß'] : ['das', 'dass', 'daß'] }));
export const DAS_DASS = [
    ...dass(['Ich weiß, ___ du kommst.', 'Sie hofft, ___ es schneit.', 'Er sagt, ___ er müde ist.', 'Schön, ___ ihr da seid!', 'Ich glaube, ___ sie recht hat.',
        'Es ist klar, ___ wir helfen.', 'Wir sehen, ___ es regnet.', 'Schade, ___ du gehst.', 'Ich denke, ___ es klappt.', 'Er merkt, ___ etwas fehlt.',
        'Pass auf, ___ nichts kippt!', 'Sie ruft, ___ das Essen fertig ist.', 'Ich wünsche mir, ___ du bleibst.', 'Es stimmt, ___ Drachen fliegen.', 'Er verspricht, ___ er anruft.']),
    ...das(['___ Haus ist alt.', 'Ich lese ___ Buch.', 'Das Kind, ___ dort spielt, lacht.', '___ habe ich nicht gewusst.', 'Das Tier, ___ ich meine, ist klein.',
        'Wer hat ___ gesagt?', 'Ich mag ___ Lied.', 'Das Auto, ___ dort parkt, ist rot.', '___ ist mein Bruder.', 'Kannst du ___ tragen?',
        'Das Spiel, ___ wir spielen, ist neu.', '___ Wetter ist schön.', 'Ich glaube ___ nicht.', 'Das Pferd, ___ da läuft, ist jung.', 'Zeig mir ___ bitte!']),
];

// Reported speech: the Konjunktiv first, then two forms of the Indikativ (never a past form that is also Konjunktiv II).
export const SUBJUNCTIVES = [
    ['Er sagt, er ___ krank.', 'sei', 'ist', 'war'], ['Sie sagt, sie ___ keine Zeit.', 'habe', 'hat', 'hatte'], ['Er meint, das ___ nicht.', 'stimme', 'stimmt', 'stimmst'],
    ['Sie schreibt, sie ___ morgen.', 'komme', 'kommt', 'kam'], ['Er sagt, er ___ es.', 'wisse', 'weiß', 'wusste'],
    ['Sie sagt, sie ___ gut schwimmen.', 'könne', 'kann', 'konnte'], ['Er behauptet, er ___ alles.', 'verstehe', 'versteht', 'verstand'],
    ['Sie erzählt, er ___ in Rom.', 'wohne', 'wohnt', 'wohnst'], ['Er sagt, es ___ bald Regen.', 'gebe', 'gibt', 'gab'],
    ['Sie sagt, sie ___ müde.', 'sei', 'ist', 'war'], ['Er sagt, er ___ gehen.', 'müsse', 'muss', 'musste'], ['Sie meint, er ___ recht.', 'habe', 'hat', 'hatte'],
    ['Er sagt, sie ___ gern.', 'lese', 'liest', 'las'], ['Sie sagt, er ___ zu schnell.', 'fahre', 'fährt', 'fuhr'],
    ['Er schreibt, er ___ uns.', 'besuche', 'besucht', 'besuchst'], ['Sie sagt, das ___ sie nicht.', 'wolle', 'will', 'willst'],
    ['Er sagt, er ___ den Weg.', 'kenne', 'kennt', 'kannte'], ['Sie sagt, er ___ viel.', 'arbeite', 'arbeitet', 'arbeitest'],
    ['Er sagt, sie ___ kommen.', 'werde', 'wird', 'wurde'], ['Sie sagt, er ___ laut.', 'singe', 'singt', 'sang'],
].map(([text, ...forms]) => ({ text, forms }));

export const FOREIGN_WORDS = [
    ['Kompromiss', 'Einigung', 'Streit', 'Vertrag'], ['Konflikt', 'Streit', 'Lösung', 'Gespräch'], ['Argument', 'Begründung', 'Frage', 'Ergebnis'],
    ['Diskussion', 'Gespräch', 'Prüfung', 'Erlaubnis'], ['Experiment', 'Versuch', 'Ergebnis', 'Gerät'], ['Resultat', 'Ergebnis', 'Aufgabe', 'Versuch'],
    ['Fantasie', 'Vorstellungskraft', 'Erinnerung', 'Wahrheit'], ['Interview', 'Befragung', 'Vortrag', 'Bericht'], ['Publikum', 'Zuschauer', 'Darsteller', 'Bühne'],
    ['Kopie', 'Abschrift', 'Vorlage', 'Entwurf'], ['Dialog', 'Gespräch zu zweit', 'Selbstgespräch', 'Vortrag'], ['Monolog', 'Selbstgespräch', 'Zwiegespräch', 'Streit'],
    ['Autor', 'Verfasser', 'Leser', 'Händler'], ['Atmosphäre', 'Stimmung', 'Wetterbericht', 'Geräusch'], ['Chance', 'Gelegenheit', 'Gefahr', 'Zufall'],
    ['Detail', 'Einzelheit', 'Überblick', 'Fehler'], ['Fazit', 'Schlussfolgerung', 'Einleitung', 'Überschrift'], ['Konzentration', 'Aufmerksamkeit', 'Müdigkeit', 'Anstrengung'],
    ['Problem', 'Schwierigkeit', 'Lösung', 'Antwort'], ['Region', 'Gebiet', 'Grenze', 'Hauptstadt'], ['Symbol', 'Zeichen', 'Geräusch', 'Regel'],
    ['Tradition', 'Brauch', 'Mode', 'Gesetz'], ['Variante', 'Abwandlung', 'Wiederholung', 'Fehler'], ['Zentrum', 'Mittelpunkt', 'Rand', 'Umgebung'],
    ['identisch', 'gleich', 'ähnlich', 'verschieden'], ['aktuell', 'gegenwärtig', 'veraltet', 'zukünftig'], ['exakt', 'genau', 'ungefähr', 'schnell'],
    ['komplett', 'vollständig', 'halb', 'leer'], ['reduzieren', 'verringern', 'vergrößern', 'verschieben'], ['informieren', 'benachrichtigen', 'verschweigen', 'fragen'],
    ['präsentieren', 'vorstellen', 'verstecken', 'prüfen'], ['korrigieren', 'verbessern', 'abschreiben', 'bewerten'], ['kontrollieren', 'überprüfen', 'übersehen', 'erlauben'],
    ['transportieren', 'befördern', 'verpacken', 'bestellen'], ['flexibel', 'anpassungsfähig', 'starr', 'schwach'], ['sensibel', 'empfindlich', 'vernünftig', 'kräftig'],
].map(([word, ...forms]) => ({ word, forms }));

export const FIGURE_NAMES = ['Personifikation', 'Vergleich', 'Metapher'];
export const FIGURES = [
    ...sorted('Personifikation', ['Die Sonne lacht.', 'Der Wind flüstert.', 'Die Blätter tanzen.', 'Der Himmel weint.', 'Die Zeit rennt.', 'Der Mond wacht über uns.',
        'Der Wecker schreit.', 'Die Wellen umarmen den Strand.', 'Der Bach erzählt Geschichten.', 'Die Tür ächzt müde.']),
    ...sorted('Vergleich', ['stark wie ein Bär', 'schnell wie der Wind', 'schlau wie ein Fuchs', 'still wie ein Mäuschen', 'Sie schwimmt wie ein Fisch.', 'kalt wie Eis',
        'Er strahlt wie die Sonne.', 'leicht wie eine Feder', 'Er ist groß wie ein Baum.', 'bunt wie ein Regenbogen']),
    ...sorted('Metapher', ['Er ist ein Fuchs.', 'ein Meer aus Blumen', 'Sie hat ein Herz aus Gold.', 'Die Nacht ist ein Mantel.', 'das Feuer der Begeisterung',
        'ein Berg von Hausaufgaben', 'Du bist mein Sonnenschein.', 'eine Mauer des Schweigens', 'die Flut der Fragen', 'Das Leben ist eine Reise.'], 7),
];

// More spelling for grades 5 to 8 (same shape as SPELLINGS in german.js).
const spelt = (from, rows) => rows.map((forms) => ({ from, forms }));
export const SPELLINGS_MORE = [
    ...spelt(5, [['widersprechen', 'wiedersprechen', 'wiedersprächen'], ['wiederholen', 'widerholen', 'wiederhohlen'], ['endgültig', 'entgültig', 'endgültich'],
        ['eigentlich', 'eigendlich', 'eigentlig'], ['Verwandte', 'Verwante', 'Ferwandte'], ['ähnlich', 'änlich', 'ehnlich'], ['allmählich', 'allmälich', 'almählich'],
        ['Zeugnis', 'Zeugniss', 'Zeuknis'], ['Ereignis', 'Ereigniss', 'Ereiknis'], ['tatsächlich', 'tatsechlich', 'tatsächlig'], ['schließlich', 'schlieslich', 'schließlig']]),
    ...spelt(6, [['Atmosphäre', 'Atmosfäre', 'Athmosphäre'], ['Katastrophe', 'Katastrofe', 'Katasstrophe'], ['Apotheke', 'Apoteke', 'Appotheke'], ['Physik', 'Phisik', 'Fysik'],
        ['Gymnasium', 'Gimnasium', 'Gymnasjum'], ['Symbol', 'Simbol', 'Symbohl'], ['System', 'Sistem', 'Systehm'], ['interessant', 'interresant', 'intressant'],
        ['Adresse', 'Addresse', 'Adrese'], ['Reparatur', 'Reperatur', 'Repparatur'], ['Standard', 'Standart', 'Standardt'], ['Temperatur', 'Temparatur', 'Temperatuhr']]),
    ...spelt(7, [['Konkurrenz', 'Konkurenz', 'Konkurrents'], ['parallel', 'paralell', 'parralel'], ['Kommission', 'Komission', 'Kommision'], ['Karussell', 'Karusell', 'Karrussell'],
        ['Satellit', 'Satelit', 'Sattelit'], ['Terrasse', 'Terasse', 'Terrase'], ['Zylinder', 'Zilinder', 'Zylynder'], ['Hypothese', 'Hypotese', 'Hipothese'],
        ['Sympathie', 'Sympatie', 'Simpathie']]),
    ...spelt(8, [['Rezension', 'Rezenssion', 'Rezesion'], ['Rhetorik', 'Retorik', 'Rethorik'], ['Enzyklopädie', 'Enziklopädie', 'Enzyklopedie'], ['Philosophie', 'Filosophie', 'Philosofie'],
        ['Souvenir', 'Suvenir', 'Souvenier'], ['Ingenieur', 'Ingeneur', 'Inginieur'], ['Niveau', 'Nivo', 'Niveu'], ['Chance', 'Schance', 'Chanse']]),
];
