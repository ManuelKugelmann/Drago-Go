// Rows for the German task kinds of grades 5–8 (wired up in tasks/german-5-13.js), written for this game:
// nothing is taken from a schoolbook or a site. `forms`: the right one first, then two wrong ones.
import { MORE_OTHERS, MORE_TERMS } from './germanTerms.js';
import { UPPER_COMMAS } from './upperCommas.js';

const sorted = (group, texts, from) => texts.map((text) => ({ text, group, ...(from ? { from } : {}) }));
// A part in [ ] stays on one line.
const bracketed = (rows) => rows.map((row) => ({ ...row, text: row.text.replace(/\[[^\]]+\]/, (part) => part.replaceAll(' ', '\u00a0')) }));

// und / weil: both go as Konjunktion here, since a Subjunktion is also called a subordinating Konjunktion.
export const WORD_KINDS_MORE = ['Pronomen', 'Präposition', 'Konjunktion', 'Adverb', 'Numerale'];
// Words that are of a second kind, too ("auf und ab", "ohne zu fragen", "links der Straße"), after the word kinds of dwds.de:
// that kind is never offered as a wrong answer.
const SECOND_KIND = {
    Adverb: ['auf', 'mit', 'hinter', 'vor', 'unter', 'bei', 'durch', 'über', 'an', 'für', 'aus', 'von', 'nach', 'innerhalb', 'entlang', 'aber', 'denn', 'indem', 'gegen', 'zwischen', 'neben', 'solange', 'in'],
    Konjunktion: ['ohne', 'trotzdem', 'deshalb'],
    Präposition: ['links', 'rechts', 'ob'],
};
const withSecond = (row) => {
    const also = Object.keys(SECOND_KIND).filter((kind) => SECOND_KIND[kind].includes(row.text));
    return also.length ? { ...row, also } : row;
};
export const WORDS_BY_KIND = [
    ...sorted('Pronomen', ['ich', 'du', 'er', 'wir', 'mich', 'dich', 'uns', 'euch', 'mein', 'dein', 'unser', 'dieser', 'jener', 'niemand', 'jemand', 'man',
        'ihn', 'ihnen', 'euer', 'welcher', 'jeder', 'etwas', 'nichts', 'wer', 'einander']),
    ...sorted('Präposition', ['auf', 'unter', 'neben', 'zwischen', 'hinter', 'vor', 'mit', 'ohne', 'durch', 'gegen', 'wegen', 'trotz', 'bei', 'über',
        'an', 'in', 'von', 'für', 'aus', 'nach', 'entlang', 'innerhalb']),
    ...sorted('Konjunktion', ['und', 'oder', 'aber', 'denn', 'sondern', 'weil', 'dass', 'obwohl', 'wenn', 'bevor', 'nachdem', 'falls', 'sobald', 'ob', 'sowie', 'sodass', 'indem', 'solange']),
    ...sorted('Adverb', ['heute', 'gestern', 'hier', 'dort', 'oben', 'unten', 'oft', 'immer', 'nie', 'gern', 'sehr', 'bald', 'draußen', 'vielleicht', 'manchmal', 'sofort', 'überall',
        'morgens', 'abends', 'damals', 'jetzt', 'links', 'rechts', 'hinten', 'vorne', 'innen', 'außen', 'deshalb', 'trotzdem', 'darum', 'nebenan', 'zuerst', 'bisher', 'dorthin', 'hierher', 'nirgends', 'meistens']),
    ...sorted('Numerale', ['zwei', 'sieben', 'zwölf', 'hundert', 'tausend', 'erster', 'dritter', 'zehnter', 'drei', 'fünf', 'elf', 'zwanzig', 'dreißig', 'neunzig', 'zweiter', 'fünfter', 'achter']),
].map(withSecond);

export const SENTENCE_PART_NAMES_MORE = ['Dativobjekt', 'Akkusativobjekt', 'Lokaladverbiale', 'Temporaladverbiale', 'Modaladverbiale', 'Kausaladverbiale'];
export const SENTENCE_PARTS_MORE = bracketed([
    ...sorted('Dativobjekt', ['Ich helfe [meiner Schwester].', 'Der Hund folgt [dem Kind].', 'Das Buch gehört [mir].', 'Wir danken [der Köchin].',
        'Sie gibt [dem Pferd] einen Apfel.', 'Er schreibt [seinem Freund] einen Brief.', 'Das Eis schmeckt [den Kindern].', 'Ich zeige [dir] den Weg.',
        'Der Lehrer antwortet [dem Schüler].', 'Ich vertraue [meinem Bruder].', 'Das Rad gehört [unserer Nachbarin].',
        'Das Kleid steht [dir] gut.', 'Ich glaube [dem Jungen].', 'Der Film gefällt [meinen Eltern].', 'Sie leiht [ihrem Bruder] das Rad.']),
    ...sorted('Akkusativobjekt', ['Sie gibt dem Pferd [einen Apfel].', 'Er schreibt seinem Freund [einen Brief].', 'Ich zeige dir [den Weg].',
        'Wir besuchen [unsere Tante].', 'Der Drache bewacht [den Schatz].', 'Mia sucht [ihre Mütze].', 'Ich kenne [ihn] gut.', 'Opa repariert [das Fahrrad].',
        'Die Kinder bauen [eine Höhle].', 'Sie liest [einen Comic].', 'Wir hören [den Donner].',
        'Der Bäcker backt [frisches Brot].', 'Ich vermisse [dich].', 'Das Kind malt [ein Schiff].', 'Sie leiht ihrem Bruder [das Rad].']),
    ...sorted('Lokaladverbiale', ['Wir treffen uns [am Bahnhof].', 'Die Katze schläft [unter dem Bett].', 'Er wohnt [in einem Dorf].', '[Auf dem Berg] liegt Schnee.',
        'Sie fährt [nach Hause].', 'Das Bild hängt [über dem Sofa].', 'Wir zelten [am Fluss].', 'Der Ball liegt [dort].',
        'Die Kinder spielen [im Garten].', 'Der Schlüssel liegt [auf dem Tisch].', '[Hinter dem Haus] steht ein Baum.',
        'Der Vogel sitzt [auf dem Dach].', '[In der Küche] riecht es gut.', 'Wir laufen [durch den Wald].', 'Er stellt die Vase [ans Fenster].']),
    ...sorted('Temporaladverbiale', ['Wir treffen uns [um drei Uhr].', '[Gestern] hat es geregnet.', 'Sie übt [jeden Tag].', 'Er kommt [nach dem Essen].',
        '[Seit einer Woche] ist er krank.', 'Wir fahren [im Sommer] weg.', 'Ich rufe dich [später] an.', '[Am Wochenende] schlafen wir aus.',
        '[Heute Abend] kochen wir.', 'Der Zug fährt [in zehn Minuten].', 'Sie wartet [seit Stunden].',
        '[Nach der Schule] gehen wir baden.', 'Das Spiel dauert [zwei Stunden].', '[Nachts] ist es still.', 'Sie kommt [bald] zurück.']),
    ...sorted('Modaladverbiale', ['Sie singt [sehr schön].', 'Er rennt [schnell] davon.', 'Wir fahren [mit dem Rad].', '[Leise] öffnet er die Tür.',
        'Sie arbeitet [sorgfältig].', 'Er antwortet [mit einem Lächeln].', 'Das Kind schläft [tief und fest].', 'Wir lösen es [gemeinsam].',
        'Er spricht [sehr leise].', 'Sie löst die Aufgabe [mühelos].', 'Wir reisen [mit dem Zug].',
        'Er löst das Rätsel [ohne Hilfe].', '[Vorsichtig] trägt sie das Ei.', 'Er redet [mit lauter Stimme].', 'Sie wandern [barfuß].']),
    ...sorted('Kausaladverbiale', ['Er fehlt [wegen einer Erkältung].', '[Aus Angst] läuft die Maus weg.', 'Sie zittert [vor Kälte].', '[Wegen des Regens] bleiben wir da.',
        'Er lacht [vor Freude].', '[Aus Neugier] öffnet sie die Kiste.', 'Das Spiel fällt [wegen Nebels] aus.', '[Dank deiner Hilfe] klappt es.',
        'Sie weint [vor Glück].', '[Wegen des Sturms] fällt die Schule aus.', 'Er bleibt [aus Vorsicht] stehen.',
        'Sie schweigt [aus Höflichkeit].', 'Er schreit [vor Schmerz].', '[Wegen der Hitze] endet der Unterricht früher.', 'Die Straße ist [wegen Glätte] gesperrt.']),
]);

// A sentence without its comma; the comma belongs after the first word given. An answer shows the place itself: 'hier, weil'.
const place = (text, word) => {
    const words = text.replace(/[.?!]$/, '').split(' ');
    return `${word}, ${words[words.indexOf(word) + 1]}`;
};
// rule: which comma it is (data/tasks/rules.js)
const comma = (from, to, rule, rows) => rows.map(([text, ...words]) => ({ from, to, text, forms: words.map((word) => place(text, word)), rule, ...(rule === 'insertion' && { asks: 'Wo fehlt noch ein Komma?  {text}' }) }));
export const COMMAS = [
    ...comma(5, 8, 'list', [
        ['Wir kaufen Äpfel Birnen und Nüsse.', 'Äpfel', 'Birnen', 'kaufen'], ['Sie malt singt und tanzt.', 'malt', 'singt', 'und'],
        ['Wir packen Hefte Stifte und Bücher.', 'Hefte', 'Stifte', 'packen'], ['Er kauft Brot Käse und Milch.', 'Brot', 'Käse', 'kauft'],
        ['Wir singen tanzen und lachen.', 'singen', 'tanzen', 'und'], ['Hier liegen Löffel Gabeln und Messer.', 'Löffel', 'Gabeln', 'liegen'],
        ['Der Drache ist müde hungrig und nass.', 'müde', 'hungrig', 'ist'], ['Sie nimmt Stift Heft und Lineal mit.', 'Stift', 'Heft', 'nimmt'],
        ['Im Korb sind Nüsse Pilze und Beeren.', 'Nüsse', 'Pilze', 'sind'], ['Opa erzählt lacht und isst.', 'erzählt', 'lacht', 'und'],
        ['Mia Ben und Tom spielen Ball.', 'Mia', 'Ben', 'spielen'], ['Es war kalt nass und windig.', 'kalt', 'nass', 'war'],
        ['Im Zoo leben Affen Löwen und Bären.', 'Affen', 'Löwen', 'leben'], ['Wir brauchen Mehl Eier und Zucker.', 'Mehl', 'Eier', 'brauchen'],
        ['Oma Opa und Emil bauen ein Floß.', 'Oma', 'Opa', 'bauen'], ['Der Turm ist hoch alt und schief.', 'hoch', 'alt', 'ist'],
        ['Er hat blaue grüne und rote Stifte.', 'blaue', 'grüne', 'hat'], ['Sie läuft springt und wirft weit.', 'läuft', 'springt', 'und'],
        ['Auf dem Tisch stehen Teller Tassen und Gläser.', 'Teller', 'Tassen', 'stehen'], ['Wir waren in Rom Paris und Wien.', 'Rom', 'Paris', 'waren'],
        ['Die Suppe ist heiß scharf und lecker.', 'heiß', 'scharf', 'ist'], ['Im Beet wachsen Salat Lauch und Erbsen.', 'Salat', 'Lauch', 'wachsen'],
        ['Er sägt hämmert und bohrt.', 'sägt', 'hämmert', 'und'], ['Ich mag Blau Gelb und Grün.', 'Blau', 'Gelb', 'mag'],
        ['Mama Papa und ich spielen Karten.', 'Mama', 'Papa', 'spielen'], ['Das Kleid ist lang bunt und weit.', 'lang', 'bunt', 'ist'],
        ['Sie übt am Montag Dienstag und Freitag.', 'Montag', 'Dienstag', 'übt'], ['Im Stall stehen Kühe Ziegen und Schafe.', 'Kühe', 'Ziegen', 'stehen'],
    ]),
    ...comma(5, 8, 'clause', [
        ['Ich bleibe hier weil es regnet.', 'hier', 'bleibe', 'weil'], ['Sie lacht obwohl sie müde ist.', 'lacht', 'obwohl', 'müde'],
        ['Er weiß dass du kommst.', 'weiß', 'dass', 'du'], ['Ich komme wenn ich fertig bin.', 'komme', 'wenn', 'fertig'],
        ['Der Hund bellt weil er Hunger hat.', 'bellt', 'weil', 'Hunger'], ['Ich hoffe dass es klappt.', 'hoffe', 'dass', 'es'],
        ['Er rennt damit er pünktlich ist.', 'rennt', 'damit', 'pünktlich'], ['Sie fragt ob er mitkommt.', 'fragt', 'ob', 'er'],
        ['Ich lese während du kochst.', 'lese', 'während', 'du'], ['Wir warten bis der Bus kommt.', 'warten', 'bis', 'Bus'],
        ['Ich glaube dass er lügt.', 'glaube', 'dass', 'er'], ['Sie ruft an sobald sie da ist.', 'an', 'sobald', 'ruft'], ['Sag mir ob du Zeit hast.', 'mir', 'ob', 'du'],
        ['Ich weiß nicht wo er wohnt.', 'nicht', 'wo', 'weiß'], ['Sie fragt wann der Film beginnt.', 'fragt', 'wann', 'Film'],
        ['Ich freue mich wenn du kommst.', 'mich', 'wenn', 'freue'], ['Er schläft noch weil es früh ist.', 'noch', 'schläft', 'weil'],
        ['Mama sagt dass wir leise sein sollen.', 'sagt', 'dass', 'wir'], ['Er fragt warum der Himmel blau ist.', 'fragt', 'warum', 'Himmel'],
        ['Ich höre dass jemand singt.', 'höre', 'dass', 'jemand'], ['Zeig mir wie das geht.', 'mir', 'wie', 'Zeig'],
        ['Wir lachen weil der Witz gut war.', 'lachen', 'weil', 'Witz'],
        ['Ich weiß wer das war.', 'weiß', 'wer', 'das'], ['Er isst nichts weil er satt ist.', 'nichts', 'isst', 'weil'],
        ['Wir gehen los sobald du fertig bist.', 'los', 'gehen', 'sobald'], ['Pass auf dass du nicht fällst.', 'auf', 'dass', 'Pass'],
        ['Der Drache lacht wenn man ihn kitzelt.', 'lacht', 'wenn', 'Drache'], ['Sie hilft mir damit ich fertig werde.', 'mir', 'hilft', 'damit'],
        ['Ich finde dass das gut klingt.', 'finde', 'dass', 'das'], ['Er kam als wir gerade aßen.', 'kam', 'als', 'wir'],
        ['Keiner weiß wie alt der Baum ist.', 'weiß', 'wie', 'alt'], ['Ich bin froh dass du da bist.', 'froh', 'bin', 'dass'],
        ['Ich nehme den Schirm weil es regnet.', 'Schirm', 'nehme', 'weil'], ['Der Bus hält damit alle einsteigen können.', 'hält', 'damit', 'alle'],
        ['Sie bleibt bis der Film zu Ende ist.', 'bleibt', 'bis', 'Film'], ['Er glaubt dass der Zug schon weg ist.', 'glaubt', 'dass', 'Zug'],
        ['Wir baden obwohl das Wasser kalt ist.', 'baden', 'obwohl', 'Wasser'], ['Opa schläft ein wenn er lange liest.', 'ein', 'schläft', 'wenn'],
        ['Weißt du wo mein Heft liegt?', 'du', 'wo', 'Weißt'], ['Ich frage mich wer da singt.', 'mich', 'wer', 'frage'],
        ['Der Koch freut sich weil alle satt sind.', 'sich', 'freut', 'weil'], ['Sie winkte als der Zug abfuhr.', 'winkte', 'als', 'Zug'],
        ['Er trägt Handschuhe damit er nicht friert.', 'Handschuhe', 'trägt', 'damit'], ['Wir essen sobald alle da sind.', 'essen', 'sobald', 'alle'],
        ['Niemand ahnt dass der Drache wach ist.', 'ahnt', 'dass', 'Drache'], ['Ich warte hier während du einkaufst.', 'hier', 'warte', 'während'],
        ['Sie übt viel damit sie sicher wird.', 'viel', 'übt', 'damit'], ['Erklär mir warum der Mond leuchtet.', 'mir', 'warum', 'Erklär'],
        ['Der Hund bellt wenn es klingelt.', 'bellt', 'wenn', 'es'], ['Er merkt nicht dass die Tür offen ist.', 'nicht', 'merkt', 'dass'],
        ['Ich weiß nicht ob das stimmt.', 'nicht', 'weiß', 'ob'], ['Wir spielten bis es dunkel wurde.', 'spielten', 'bis', 'dunkel'],
        ['Sie erzählt wie der Urlaub war.', 'erzählt', 'wie', 'Urlaub'], ['Der Igel rollt sich ein wenn man ihn stört.', 'ein', 'sich', 'wenn'],
        ['Er hilft gern obwohl er wenig Zeit hat.', 'gern', 'hilft', 'obwohl'], ['Ich staune wie hoch der Turm ist.', 'staune', 'wie', 'hoch'],
    ]),
    ...comma(5, 8, 'clauseFirst', [
        ['Wenn es schneit rodeln wir.', 'schneit', 'es', 'rodeln'], ['Als er kam schliefen alle.', 'kam', 'er', 'schliefen'],
        ['Bevor du gehst iss etwas.', 'gehst', 'du', 'iss'], ['Obwohl es spät ist lesen wir.', 'ist', 'spät', 'lesen'],
        ['Weil er krank ist bleibt er da.', 'ist', 'krank', 'bleibt'], ['Während wir essen läuft Musik.', 'essen', 'wir', 'läuft'],
        ['Da es regnet bleiben wir hier.', 'regnet', 'es', 'bleiben'], ['Sobald es hell wurde gingen wir los.', 'wurde', 'hell', 'gingen'],
        ['Sobald es klingelt laufen alle los.', 'klingelt', 'es', 'laufen'], ['Falls du Hilfe brauchst ruf mich an.', 'brauchst', 'Hilfe', 'ruf'],
        ['Bis der Zug kommt spielen wir Karten.', 'kommt', 'Zug', 'spielen'], ['Solange es regnet lesen wir.', 'regnet', 'es', 'lesen'],
        ['Wenn du magst spielen wir.', 'magst', 'du', 'spielen'], ['Als es dunkel wurde gingen wir heim.', 'wurde', 'dunkel', 'gingen'],
        ['Weil der Weg nass war rutschte er aus.', 'war', 'nass', 'rutschte'], ['Damit du nicht frierst nimm die Jacke.', 'frierst', 'nicht', 'nimm'],
        ['Ob es stimmt weiß ich nicht.', 'stimmt', 'es', 'weiß'], ['Dass du kommst freut mich sehr.', 'kommst', 'du', 'freut'],
        ['Wenn der Hahn kräht wacht Opa auf.', 'kräht', 'Hahn', 'wacht'], ['Weil es stürmt bleibt das Boot im Hafen.', 'stürmt', 'es', 'bleibt'],
        ['Als Mia die Tür öffnete war niemand da.', 'öffnete', 'Tür', 'war'], ['Obwohl er Angst hat springt Ben.', 'hat', 'Angst', 'springt'],
        ['Bevor wir essen waschen wir uns die Hände.', 'essen', 'Bevor', 'waschen'], ['Nachdem es geregnet hatte glänzte die Straße.', 'hatte', 'geregnet', 'glänzte'],
        ['Sobald der Kuchen fertig ist rufe ich euch.', 'ist', 'fertig', 'rufe'], ['Während Papa kocht decken wir den Tisch.', 'kocht', 'Papa', 'decken'],
        ['Wenn man Eis erwärmt schmilzt es.', 'erwärmt', 'Eis', 'schmilzt'], ['Da der Akku leer war blieb das Handy aus.', 'war', 'leer', 'blieb'],
        ['Solange die Ampel rot ist warten wir.', 'ist', 'rot', 'warten'], ['Weil Ben krank war fiel das Training aus.', 'war', 'krank', 'fiel'],
        ['Damit nichts verloren geht zählen wir nach.', 'geht', 'verloren', 'zählen'], ['Falls es brennt ruft man die 112.', 'brennt', 'es', 'ruft'],
        ['Als der Drache nieste flogen Funken.', 'nieste', 'Drache', 'flogen'], ['Wie das Spiel ausging weiß ich nicht.', 'ausging', 'Spiel', 'weiß'],
        ['Wo er wohnt weiß keiner.', 'wohnt', 'er', 'weiß'], ['Bis du fertig bist lese ich.', 'bist', 'fertig', 'lese'],
    ]),
    ...comma(5, 8, 'but', [
        ['Er ist klein aber stark.', 'klein', 'aber', 'ist'], ['Es ist warm aber windig.', 'warm', 'aber', 'ist'],
        ['Der Weg ist lang aber schön.', 'lang', 'aber', 'ist'], ['Das Rad ist alt aber schnell.', 'alt', 'aber', 'ist'],
        ['Er ist müde aber froh.', 'müde', 'aber', 'ist'],
        ['Die Suppe ist einfach aber gut.', 'einfach', 'aber', 'ist'], ['Der Hund ist groß aber lieb.', 'groß', 'aber', 'ist'],
        ['Das Zimmer ist klein aber gemütlich.', 'klein', 'aber', 'ist'], ['Er spielt gern aber selten.', 'gern', 'aber', 'spielt'],
        ['Der Film war kurz aber spannend.', 'kurz', 'aber', 'war'], ['Die Aufgabe ist schwer aber lösbar.', 'schwer', 'aber', 'ist'],
        ['Das Wasser ist kalt aber klar.', 'kalt', 'aber', 'ist'], ['Sie redet wenig aber klug.', 'wenig', 'aber', 'redet'],
        ['Der Drache ist alt aber flink.', 'alt', 'aber', 'ist'],
    ]),
    ...comma(6, 10, 'but', [
        ['Ich rief aber niemand kam.', 'rief', 'niemand', 'Ich'], ['Es regnet doch wir gehen raus.', 'regnet', 'wir', 'Es'],
        ['Sie ist nicht groß sondern klein.', 'groß', 'sondern', 'nicht'], ['Der Bus war voll denn es war Montag.', 'voll', 'denn', 'Bus'],
        ['Nicht der Hund sondern die Katze schläft.', 'Hund', 'sondern', 'Katze'],
        ['Er kommt nicht heute sondern morgen.', 'heute', 'nicht', 'sondern'], ['Sie wollte malen doch der Stift war leer.', 'malen', 'wollte', 'doch'],
        ['Ich friere denn das Fenster ist offen.', 'friere', 'denn', 'Fenster'], ['Wir suchten lange aber alles war weg.', 'lange', 'suchten', 'aber'],
        ['Das ist kein Wolf sondern ein Hund.', 'Wolf', 'kein', 'sondern'], ['Er wollte helfen doch niemand ließ ihn.', 'helfen', 'wollte', 'doch'],
        ['Nimm eine Jacke mit denn es wird kühl.', 'mit', 'Jacke', 'denn'], ['Das Brot ist nicht frisch sondern alt.', 'frisch', 'nicht', 'sondern'],
        ['Sie ist satt aber Kuchen geht immer.', 'satt', 'aber', 'Kuchen'],
    ]),
    ...comma(6, 10, 'twoSentences', [
        ['Er liest ich schreibe.', 'liest', 'ich', 'Er'],
        ['Die Sonne scheint die Vögel singen.', 'scheint', 'Sonne', 'Vögel'], ['Mia malt wir lesen ein Buch.', 'malt', 'wir', 'lesen'],
        ['Der Hund bellt die Katze flieht.', 'bellt', 'Hund', 'Katze'], ['Papa kocht wir decken den Tisch.', 'kocht', 'wir', 'decken'],
        ['Der Gong ertönt der Film beginnt.', 'ertönt', 'Gong', 'Film'], ['Der Schnee schmilzt der Frühling kommt.', 'schmilzt', 'Schnee', 'Frühling'],
        ['Oma strickt Opa löst Rätsel.', 'strickt', 'Oma', 'löst'], ['Der Zug fährt ab wir winken.', 'ab', 'fährt', 'wir'],
        ['Das Feuer knistert der Drache gähnt.', 'knistert', 'Feuer', 'Drache'],
    ]),
    ...comma(6, 10, 'describes', [
        ['Das ist das Haus in dem ich wohne.', 'Haus', 'dem', 'in'], ['Ich kenne den Mann der dort steht.', 'Mann', 'der', 'dort'],
        ['Sie sucht die Katze die weglief.', 'Katze', 'sucht', 'Sie'], ['Hier ist der Ball den du suchst.', 'Ball', 'den', 'ist'],
        ['Ich mag Eis das nach Zitrone schmeckt.', 'Eis', 'das', 'mag'], ['Kennst du das Buch das hier liegt?', 'Buch', 'hier', 'Kennst'],
        ['Das ist der Drache der mir half.', 'Drache', 'mir', 'ist'], ['Hier ist der Weg der zum See führt.', 'Weg', 'zum', 'ist'],
        ['Ich suche den Stift den du hattest.', 'Stift', 'suche', 'du'],
        ['Das ist die Frau die uns half.', 'Frau', 'uns', 'ist'], ['Ich habe einen Freund der gut kocht.', 'Freund', 'der', 'habe'],
        ['Wir sahen einen Film der lustig war.', 'Film', 'der', 'sahen'], ['Sie trägt den Schal den Oma strickte.', 'Schal', 'trägt', 'Oma'],
        ['Er wohnt in dem Haus das blau ist.', 'Haus', 'wohnt', 'das'], ['Ich suche jemanden der Schach spielt.', 'jemanden', 'suche', 'der'],
        ['Wo ist der Schlüssel der hier lag?', 'Schlüssel', 'hier', 'ist'], ['Das sind die Kinder mit denen ich spiele.', 'Kinder', 'denen', 'mit'],
        ['Es gibt Fische die fliegen können.', 'Fische', 'die', 'gibt'], ['Er liest ein Buch das spannend ist.', 'Buch', 'das', 'liest'],
        ['Ich mag Geschichten die gut enden.', 'Geschichten', 'die', 'mag'], ['Da ist die Brücke über die wir gehen.', 'Brücke', 'über', 'ist'],
        ['Wir haben eine Katze die Paula heißt.', 'Katze', 'die', 'haben'], ['Der Drache hat Flügel die glänzen.', 'Flügel', 'die', 'hat'],
    ]),
    ...comma(7, 13, 'group', [
        ['Er geht ohne sich umzudrehen.', 'geht', 'ohne', 'sich'], ['Sie übt um besser zu werden.', 'übt', 'um', 'besser'],
        ['Wir bleiben statt zu gehen.', 'bleiben', 'statt', 'zu'], ['Er kam um uns zu helfen.', 'kam', 'um', 'uns'],
        ['Sie ging ohne etwas zu sagen.', 'ging', 'ohne', 'etwas'], ['Ich spare um ein Rad zu kaufen.', 'spare', 'um', 'Rad'],
        ['Er lief los ohne zu warten.', 'los', 'ohne', 'zu'], ['Sie lernt um die Prüfung zu schaffen.', 'lernt', 'um', 'Prüfung'],
        ['Statt zu schlafen liest er.', 'schlafen', 'Statt', 'liest'],
        ['Sie kam um sich zu verabschieden.', 'kam', 'um', 'sich'], ['Er las weiter ohne aufzublicken.', 'weiter', 'las', 'ohne'],
        ['Ich rufe an um dir zu danken.', 'an', 'rufe', 'um'], ['Statt zu lernen spielt er.', 'lernen', 'Statt', 'spielt'],
        ['Um Strom zu sparen macht er das Licht aus.', 'sparen', 'Strom', 'macht'], ['Ohne zu zögern sprang sie ins Wasser.', 'zögern', 'Ohne', 'sprang'],
        ['Wir fuhren ans Meer um zu baden.', 'Meer', 'fuhren', 'um'], ['Er geht zu Fuß statt den Bus zu nehmen.', 'Fuß', 'geht', 'statt'],
        ['Sie ging vorbei ohne zu grüßen.', 'vorbei', 'ging', 'ohne'], ['Um nicht zu frieren zog sie einen Mantel an.', 'frieren', 'nicht', 'zog'],
        ['Ich beeile mich um den Zug zu erreichen.', 'mich', 'beeile', 'um'],
    ]),
    ...comma(8, 13, 'clause', [
        ['Er lief so schnell dass alle staunten.', 'schnell', 'dass', 'so'], ['Frag ihn ob er Zeit hat.', 'ihn', 'ob', 'er'],
        ['Er fragte mich wie spät es sei.', 'mich', 'wie', 'fragte'],
    ]),
    ...comma(8, 13, 'twoSentences', [
        ['Es klingelt niemand macht auf.', 'klingelt', 'niemand', 'macht'],
    ]),
    ...comma(7, 13, 'addition', [
        ['Das ist Rom die Hauptstadt Italiens.', 'Rom', 'ist', 'die'], ['Sie mag Obst besonders Äpfel.', 'Obst', 'mag', 'Sie'],
        ['Er liest viel vor allem Krimis.', 'viel', 'liest', 'vor'], ['Das ist Frau Berg unsere Nachbarin.', 'Berg', 'Frau', 'ist'],
        ['Wir treffen Max den Sohn des Bäckers.', 'Max', 'treffen', 'Sohn'], ['Hier wohnt Lena meine beste Freundin.', 'Lena', 'wohnt', 'meine'],
        ['Ich besuche Wien die Hauptstadt Österreichs.', 'Wien', 'besuche', 'die'], ['Sie mag Gemüse zum Beispiel Lauch.', 'Gemüse', 'mag', 'zum'],
        ['Das ist Bello unser Hund.', 'Bello', 'ist', 'unser'], ['Gestern kam Herr Klein der neue Lehrer.', 'Klein', 'Herr', 'neue'],
        ['Sie liebt Sport vor allem Tennis.', 'Sport', 'liebt', 'vor'], ['Morgen kommt Emma die Schwester von Tom.', 'Emma', 'kommt', 'die'],
    ]),
    ...comma(8, 13, 'address', [
        ['Tim komm bitte her.', 'Tim', 'komm', 'bitte'], ['Nein das glaube ich nicht.', 'Nein', 'das', 'glaube'], ['Danke das war sehr nett.', 'Danke', 'das', 'war'],
        ['Ja das stimmt genau.', 'Ja', 'das', 'stimmt'], ['Mia hast du meinen Stift?', 'Mia', 'hast', 'meinen'],
        ['Oma wo ist meine Brille?', 'Oma', 'wo', 'meine'], ['Kinder das Essen ist fertig.', 'Kinder', 'das', 'ist'], ['Nein das war ich nicht.', 'Nein', 'das', 'war'],
        ['Paul wie spät ist es?', 'Paul', 'wie', 'ist'], ['Ja das machen wir.', 'Ja', 'das', 'machen'],
    ]),
    ...comma(8, 13, 'whoClause', [
        ['Wer früh aufsteht hat mehr vom Tag.', 'aufsteht', 'früh', 'mehr'], ['Was du sagst stimmt nicht.', 'sagst', 'Was', 'stimmt'],
        ['Ob er kommt ist noch unklar.', 'kommt', 'Ob', 'ist'],
        ['Wer Hunger hat kann jetzt essen.', 'hat', 'Hunger', 'kann'], ['Was hier steht ist geheim.', 'steht', 'hier', 'ist'],
        ['Wer das war weiß keiner.', 'war', 'das', 'weiß'], ['Wem das Rad gehört weiß ich nicht.', 'gehört', 'Rad', 'weiß'],
        ['Wer gewinnt bekommt ein Eis.', 'gewinnt', 'Wer', 'bekommt'],
    ]),
    ...comma(9, 13, 'clause', [
        ['Sie tat als hätte sie nichts gehört.', 'tat', 'hätte', 'nichts'], ['Er spricht als wäre er ein König.', 'spricht', 'wäre', 'ein'],
        ['Es ist zu spät als dass wir umkehren könnten.', 'spät', 'als', 'zu'],
    ]),
    ...comma(9, 13, 'clauseFirst', [
        ['Kaum war er da ging er wieder.', 'da', 'war', 'ging'], ['Hätte ich Zeit käme ich mit.', 'Zeit', 'ich', 'käme'],
        ['Wäre es wärmer gingen wir raus.', 'wärmer', 'es', 'gingen'], ['So müde er war er lief weiter.', 'war', 'müde', 'lief'],
    ]),
    ...comma(9, 13, 'but', [
        ['Nicht nur er sondern auch sie lachte.', 'er', 'nur', 'auch'], ['Das ist nicht leicht aber möglich.', 'leicht', 'nicht', 'ist'],
    ]),
    ...comma(9, 13, 'addition', [
        ['Er kam spät nämlich erst um zehn.', 'spät', 'kam', 'erst'], ['Ich fahre heim das heißt nach Wien.', 'heim', 'fahre', 'heißt'],
        ['Er kommt morgen also am Montag.', 'morgen', 'kommt', 'am'],
    ]),
    ...comma(9, 13, 'twoSentences', [
        ['Erst kam Wind dann kam Regen.', 'Wind', 'kam', 'dann'],
    ]),
    ...comma(9, 13, 'pairs', [
        ['Je mehr du übst desto leichter wird es.', 'übst', 'mehr', 'leichter'], ['Er ist teils mutig teils vorsichtig.', 'mutig', 'ist', 'teils'],
        ['Je später es wird desto kälter ist es.', 'wird', 'später', 'kälter'], ['Er sucht bald hier bald dort.', 'hier', 'sucht', 'bald'],
    ]),
    ...comma(9, 13, 'pointer', [
        ['Ich liebe es im Regen zu laufen.', 'es', 'im', 'zu'], ['Er denkt nicht daran ihr nachzugeben.', 'daran', 'denkt', 'ihr'],
        ['Sie freut sich darauf dich zu sehen.', 'darauf', 'freut', 'zu'], ['Achte darauf leise zu sein.', 'darauf', 'leise', 'zu'],
        ['Er besteht darauf alles zu zahlen.', 'darauf', 'zu', 'alles'],
    ]),
    ...comma(9, 13, 'whoClause', [
        ['Wer das sagt hat recht.', 'sagt', 'das', 'hat'], ['Ob das stimmt wird sich zeigen.', 'stimmt', 'das', 'wird'],
        ['Womit er rechnet weiß niemand.', 'rechnet', 'er', 'weiß'], ['Wie er das schafft ist ein Rätsel.', 'schafft', 'er', 'ist'],
    ]),
    ...comma(9, 13, 'group', [
        ['Sie redet viel anstatt zu handeln.', 'viel', 'anstatt', 'zu'], ['Er blieb ruhig ohne zu zögern.', 'ruhig', 'ohne', 'zu'],
        ['Sie half uns ohne zu fragen.', 'uns', 'ohne', 'half'],
    ]),
    ...UPPER_COMMAS.flatMap((rows) => comma(...rows))
];

export const CLAUSE_NAMES = ['Relativsatz', 'Temporalsatz', 'Kausalsatz', 'Finalsatz', 'Konditionalsatz', 'Konzessivsatz'];
export const CLAUSES = [
    ...sorted('Kausalsatz', ['…, weil es regnet.', '…, da er krank ist.', '…, weil sie müde war.', '…, da der Bus ausfiel.', '…, weil ich dich mag.', '…, da es schon spät ist.', '…, weil niemand fragte.', '…, da die Tür klemmte.', '…, weil wir gewonnen haben.',
        '…, weil das Buch spannend ist.', '…, da wir Ferien haben.', '…, weil der Akku leer war.', '…, da alle Plätze besetzt sind.', '…, weil er sich freute.',
        '…, da es geschneit hat.',
        '…, weil die Straße glatt ist.', '…, da niemand zu Hause war.', '…, weil er sein Heft vergaß.', '…, weil es so gut schmeckt.', '…, da der Lift kaputt ist.',
        '…, weil sie Geburtstag hat.', '…, da wir uns verliefen.', '…, weil der Hund bellte.', '…, da das Tor offen stand.', '…, weil es im Zelt kalt war.']),
    ...sorted('Temporalsatz', ['…, als die Sonne aufging.', '…, nachdem er gegessen hatte.', '…, bevor du gehst.', '…, während sie schlief.', '…, sobald es klingelt.', '…, bis der Zug kommt.', '…, seit er hier wohnt.', '…, ehe es dunkel wird.', '…, als das Licht ausging.',
        '…, nachdem alle da waren.', '…, sobald der Kuchen fertig ist.', '…, bevor es klingelt.', '…, als wir klein waren.', '…, während das Wasser kocht.',
        '…, bis alle satt sind.',
        '…, als der Drache landete.', '…, sobald du fertig bist.', '…, bis der Regen aufhört.', '…, nachdem es geläutet hatte.', '…, bevor der Film beginnt.',
        '…, seit sie Klavier spielt.', '…, als wir am See ankamen.', '…, während der Teig ruht.', '…, ehe der Laden schließt.', '…, sobald die Ampel grün wird.']),
    ...sorted('Finalsatz', ['…, damit du es verstehst.', '…, damit niemand friert.', '…, damit wir pünktlich sind.', '…, damit der Hund Platz hat.', '…, damit es alle hören.', '…, damit sie gewinnen.', '…, damit nichts kaputtgeht.', '…, damit wir Zeit sparen.', '…, damit er fit bleibt.',
        '…, damit du gut schläfst.', '…, damit das Eis nicht schmilzt.', '…, damit wir Strom sparen.', '…, damit keiner zu kurz kommt.', '…, damit sie den Bus erreicht.',
        '…, damit man besser sieht.',
        '…, damit es nicht rutscht.', '…, damit das Geld reicht.', '…, damit alle etwas sehen.', '…, damit sie gesund bleibt.', '…, damit die Milch frisch bleibt.',
        '…, damit wir nicht stören.', '…, damit er sich beeilt.', '…, damit er den Weg findet.', '…, damit das Feuer brennt.', '…, damit das Fass voll wird.']),
    ...sorted('Relativsatz', ['Der Hund, der dort bellt, …', 'Das Buch, das ich lese, …', 'Die Frau, die uns half, …', 'Das Haus, in dem er wohnt, …', 'Der Ball, den du suchst, …', 'Die Kinder, die draußen spielen, …', 'Der Weg, der zum See führt, …', 'Die Tasche, die dort steht, …', 'Das Lied, das alle kennen, …',
        'Der Drache, der gern liest, …', 'Das Rad, das im Hof steht, …', 'Die Stadt, in der wir leben, …', 'Der Freund, dem ich schreibe, …', 'Die Aufgabe, die ich löste, …',
        'Das Kind, dessen Ball fehlt, …',
        'Der Baum, der im Garten steht, …', 'Die Jacke, die mir gefällt, …', 'Das Eis, das am besten schmeckt, …', 'Der Lehrer, den alle mögen, …', 'Die Brücke, über die wir gehen, …',
        'Das Mädchen, dem ich half, …', 'Der Berg, auf den wir steigen, …', 'Die Leute, die im Bus sitzen, …', 'Das Spiel, das er gewann, …', 'Die Katze, deren Pfote wehtut, …']),
    ...sorted('Konditionalsatz', ['…, falls es morgen schneit.', '…, falls du Zeit hast.', '…, falls du mir hilfst.', '…, falls der Zug ausfällt.', '…, sofern es nicht regnet.', '…, falls ich gewinne.', '…, sofern alle zustimmen.', '…, falls niemand kommt.', '…, sofern das Eis hält.',
        '…, falls ihr Hunger habt.', '…, sofern du es erlaubst.', '…, falls es zu laut wird.', '…, falls der Schlüssel fehlt.', '…, sofern genug Platz ist.',
        '…, falls das Wetter hält.',
        '…, falls du mich brauchst.', '…, sofern der Laden offen hat.', '…, falls es Streit gibt.', '…, sofern ihr leise seid.', '…, falls sie anruft.',
        '…, falls die Straße gesperrt ist.'], 7),
    ...sorted('Konzessivsatz', ['…, obwohl es regnet.', '…, obwohl er müde war.', '…, obgleich sie wenig Zeit hat.', '…, auch wenn es schwer ist.', '…, obwohl ich gelernt habe.', '…, obgleich es spät war.', '…, obwohl niemand half.', '…, obwohl der Weg weit ist.',
        '…, obwohl die Sonne schien.', '…, auch wenn es lange dauert.', '…, obwohl er Angst hatte.', '…, obgleich alle warnten.', '…, obwohl es verboten ist.',
        '…, obwohl sie gewonnen hat.',
        '…, obwohl es dunkel war.', '…, obgleich er verloren hatte.', '…, obwohl das Zelt nass war.', '…, auch wenn keiner zusieht.', '…, obwohl sie den Weg kennt.',
        '…, obwohl der Akku voll war.'], 7),
];

// The passive: the form of "werden" that fits the subject.
export const PASSIVES = [
    { text: 'Der Ball ___ geworfen.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' }, { text: 'Die Briefe ___ geschrieben.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' },
    { text: 'Gestern ___ das Tor geöffnet.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' }, { text: 'Die Fenster ___ gestern geputzt.', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' },
    { text: 'Du ___ gerufen.', forms: ['wirst', 'wird', 'werden'], rule: 'werden' }, { text: 'Ich ___ abgeholt.', forms: ['werde', 'wird', 'werden'], rule: 'werden' },
    { text: 'Ihr ___ eingeladen.', forms: ['werdet', 'werden', 'wird'], rule: 'werden' }, { text: 'Das Haus ___ gebaut.', forms: ['wird', 'werden', 'werdet'], rule: 'werden' },
    { text: 'Die Kinder ___ gelobt.', forms: ['werden', 'wird', 'wirst'], rule: 'werden' }, { text: 'Der Kuchen ___ gebacken.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' },
    { text: 'Früher ___ viel gesungen.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' }, { text: 'Die Tiere ___ gefüttert.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' },
    { text: 'Wir ___ gestern gefragt.', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' }, { text: 'Das Lied ___ oft gespielt.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' },
    { text: 'Du ___ gestern gesehen.', forms: ['wurdest', 'wurde', 'wurden'], rule: 'wurden' }, { text: 'Die Tür ___ leise geschlossen.', forms: ['wird', 'werden', 'werdet'], rule: 'werden' },
    { text: 'Die Äpfel ___ geerntet.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' }, { text: 'Ich ___ gestern geweckt.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' },
    { text: 'Der Brief ___ morgen abgeschickt.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' }, { text: 'Ihr ___ gestern gesucht.', forms: ['wurdet', 'wurden', 'wurde'], rule: 'wurden' },
    { text: 'Das Buch ist gelesen ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' },
    { text: 'Die Lieder sind gesungen ___.', forms: ['worden', 'geworden', 'wurden'], rule: 'worden' },
    { text: 'Das Zimmer war geputzt ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' },
    { text: 'Die Aufgaben müssen gelöst ___.', forms: ['werden', 'worden', 'wurden'], rule: 'werdenLast' },
    { text: 'Der Hund muss gebürstet ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' },
    { text: 'Das Fest kann gefeiert ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' },
    { text: 'Die Burg ___ vor langer Zeit erbaut.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' },
    { text: 'Das Paket ___ gestern gebracht.', forms: ['wurde', 'wurden', 'wurdet'], rule: 'wurden' },
    { text: 'Alle Kekse ___ gestern aufgegessen.', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' },
    { text: 'Von wem ___ das Bild gemalt?', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' },
    { text: 'Morgen ___ die Bäume gegossen.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' },
    { text: 'Hier ___ nicht geschrien.', forms: ['wird', 'werden', 'werdet'], rule: 'werden' },
    { text: '___ ihr oft gelobt?', forms: ['Werdet', 'Werden', 'Wird'], rule: 'werden' },
    { text: '___ du morgen abgeholt?', forms: ['Wirst', 'Wird', 'Werdet'], rule: 'werden' },
    { text: 'Der Schatz ___ gestern gefunden.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' }, { text: 'Das Rathaus ___ 1866 errichtet.', forms: ['wurde', 'wurden', 'wurdet'], rule: 'wurden' },
    { text: 'Du ___ gestern angerufen.', forms: ['wurdest', 'wurde', 'wurden'], rule: 'wurden' }, { text: '___ ihr gestern abgeholt?', forms: ['Wurdet', 'Wurden', 'Wurde'], rule: 'wurden' },
    { text: '___ das Spiel gestern abgesagt?', forms: ['Wurde', 'Wurden', 'Wurdet'], rule: 'wurden' }, { text: 'Die Pferde ___ täglich gestriegelt.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' },
    { text: 'Die Straßen ___ im Winter gestreut.', forms: ['werden', 'wird', 'wirst'], rule: 'werden' }, { text: 'Die Gäste ___ freundlich begrüßt.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' },
    { text: 'Im Unterricht ___ viel gelacht.', forms: ['wird', 'werden', 'werdet'], rule: 'werden' }, { text: 'Der Film ___ heute gezeigt.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' },
    { text: 'Die Karten sind verkauft ___.', forms: ['worden', 'geworden', 'wurden'], rule: 'worden' }, { text: 'Der Dieb ist gefasst ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' },
    { text: 'Die Brücke war gesperrt ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' }, { text: 'Der Text muss gekürzt ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' },
    { text: 'Die Fehler sollen verbessert ___.', forms: ['werden', 'worden', 'wurden'], rule: 'werdenLast' }, { text: 'Der Weg darf nicht verlassen ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' },
    { text: 'Der Schnee ___ geräumt.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' }, { text: 'Die Hefte ___ eingesammelt.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' },
    { text: 'Ich ___ oft gefragt.', forms: ['werde', 'wird', 'werden'], rule: 'werden' }, { text: 'Wir ___ heute geprüft.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' },
    { text: 'Das Zelt ___ gestern aufgebaut.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' }, { text: 'Die Lampen ___ gestern gelöscht.', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' },
    { text: 'Im Mittelalter ___ viele Burgen gebaut.', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' }, { text: 'Der Turm ___ 1520 fertiggestellt.', forms: ['wurde', 'wurden', 'wurdet'], rule: 'wurden' },
    { text: 'Ich ___ gestern gelobt.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' }, { text: 'Wir ___ gestern überrascht.', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' },
    { text: 'Der Baum ist gefällt ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' }, { text: 'Die Tiere sind gefüttert ___.', forms: ['worden', 'geworden', 'wurden'], rule: 'worden' },
    { text: 'Das Fahrrad war repariert ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' }, { text: 'Ich bin eingeladen ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' },
    { text: 'Der Müll muss getrennt ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' }, { text: 'Das Rätsel kann gelöst ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' },
    { text: 'Die Blumen sollten gegossen ___.', forms: ['werden', 'worden', 'wurden'], rule: 'werdenLast' }, { text: 'Hier darf nicht gebadet ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' },
    { text: 'Die Pyramiden ___ vor langer Zeit gebaut.', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' }, { text: 'Das Telefon ___ im 19. Jahrhundert erfunden.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' },
    { text: 'Die Schuhe ___ gestern geputzt.', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' }, { text: 'Der Baum ___ im letzten Jahr gepflanzt.', forms: ['wurde', 'wurden', 'wurdest'], rule: 'wurden' },
    { text: 'Ihr ___ gestern fotografiert.', forms: ['wurdet', 'wurden', 'wurde'], rule: 'wurden' }, { text: 'Du ___ gestern gewählt.', forms: ['wurdest', 'wurde', 'wurden'], rule: 'wurden' },
    { text: 'Von wem ___ gestern die Fotos gemacht?', forms: ['wurden', 'wurde', 'wurdet'], rule: 'wurden' }, { text: 'Im Herbst ___ die Äpfel gepflückt.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' },
    { text: 'Die Post ___ jeden Tag gebracht.', forms: ['wird', 'werden', 'werdet'], rule: 'werden' }, { text: 'In der Bäckerei ___ Brot gebacken.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' },
    { text: 'Die Kühe ___ zweimal am Tag gemolken.', forms: ['werden', 'wird', 'werdet'], rule: 'werden' }, { text: 'Das Museum ___ um sechs geschlossen.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' },
    { text: 'Ihr ___ gleich aufgerufen.', forms: ['werdet', 'werden', 'wird'], rule: 'werden' }, { text: 'Der Saal ___ heute geschmückt.', forms: ['wird', 'werden', 'wirst'], rule: 'werden' },
    { text: '___ die Karten hier verkauft?', forms: ['Werden', 'Wird', 'Werdet'], rule: 'werden' }, { text: 'Der Kuchen ist aufgegessen ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' },
    { text: 'Die Schafe sind geschoren ___.', forms: ['worden', 'geworden', 'wurden'], rule: 'worden' }, { text: 'Das Schloss war umgebaut ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' },
    { text: 'Wir sind gerettet ___.', forms: ['worden', 'geworden', 'wurden'], rule: 'worden' }, { text: 'Das Haus ist verkauft ___.', forms: ['worden', 'geworden', 'wurde'], rule: 'worden' },
    { text: 'Die Pflanze muss umgetopft ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' }, { text: 'Das Bild soll aufgehängt ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' },
    { text: 'Die Schuhe müssen ausgezogen ___.', forms: ['werden', 'worden', 'wurden'], rule: 'werdenLast' }, { text: 'Das Zelt kann aufgebaut ___.', forms: ['werden', 'worden', 'wird'], rule: 'werdenLast' },
];

const dass = (texts) => texts.map((text) => ({ text, forms: text.startsWith('___') ? ['Dass', 'Das', 'Daß'] : ['dass', 'das', 'daß'] }));
const das = (texts) => texts.map((text) => ({ text, forms: text.startsWith('___') ? ['Das', 'Dass', 'Daß'] : ['das', 'dass', 'daß'] }));
export const DAS_DASS = [
    ...dass(['Ich weiß, ___ du kommst.', 'Sie hofft, ___ es schneit.', 'Er sagt, ___ er müde ist.', 'Schön, ___ ihr da seid!', 'Ich glaube, ___ sie recht hat.',
        'Es ist klar, ___ wir helfen.', 'Wir sehen, ___ es regnet.', 'Schade, ___ du gehst.', 'Ich denke, ___ es klappt.', 'Er merkt, ___ etwas fehlt.',
        'Pass auf, ___ nichts kippt!', 'Sie ruft, ___ das Essen fertig ist.', 'Ich wünsche mir, ___ du bleibst.', 'Es stimmt, ___ Drachen fliegen.', 'Er verspricht, ___ er anruft.',
        'Er weiß, ___ sie wartet.', 'Ich hoffe, ___ du gewinnst.', 'Sie sieht, ___ es schneit.', 'Wir glauben, ___ er kommt.', 'Gut, ___ du anrufst.',
        'Ich freue mich, ___ du da bist.', 'Er hat gehört, ___ es brennt.', 'Es war so kalt, ___ der See zufror.', 'Sie ist so müde, ___ sie einschläft.',
        '___ du kommst, freut mich.', '___ er gewonnen hat, weiß ich schon.', 'Er lief so schnell, ___ niemand folgte.', 'Ich bin froh, ___ wir Ferien haben.',
        'Mama erlaubt, ___ wir länger spielen.', 'Er fürchtet, ___ der Zug weg ist.', 'Dadurch, ___ es regnete, wurde es kühl.', 'Sag ihm, ___ wir warten.',
        'Kein Wunder, ___ du frierst.', 'Man sieht, ___ du geübt hast.', 'Ich habe vergessen, ___ heute Dienstag ist.', 'Wir wussten nicht, ___ ihr kommt.',
        'Es ist wichtig, ___ ihr zuhört.', 'Er ging, ohne ___ ich es merkte.',
        'Nele erzählt, ___ sie umzieht.', 'Ich finde, ___ es gut aussieht.', 'Es freut mich, ___ du gewonnen hast.', 'Papa meint, ___ es morgen schneit.',
        'Achte darauf, ___ die Tür zu ist.', 'Mir fällt auf, ___ du singst.', 'Es kann sein, ___ er später kommt.', 'Sie träumt davon, ___ sie fliegen kann.',
        'Ich bin sicher, ___ wir gewinnen.', 'Opa behauptet, ___ er Drachen kennt.', 'Der Sturm war so stark, ___ Bäume umfielen.', 'Tut mir leid, ___ ich zu spät bin.',
        'Er spürt, ___ sein Zahn wackelt.', 'Stell dir vor, ___ es keine Autos gibt.', 'Es ist schön, ___ die Sonne scheint.', 'Wir haben Glück, ___ es trocken bleibt.',
        'Ich verstehe, ___ du müde bist.', '___ Wale keine Fische sind, weiß jeder.', '___ du mir hilfst, ist nett.', 'Die Ampel zeigt, ___ man hier halten muss.',
        'Er rennt so, ___ er fast stolpert.', 'Er ist stolz, ___ er es geschafft hat.', 'Ich ahnte nicht, ___ ihr hier seid.', 'Es wundert mich, ___ niemand fragt.']),
    ...das(['___ Haus ist alt.', 'Ich lese ___ Buch.', 'Das Kind, ___ dort spielt, lacht.', '___ habe ich nicht gewusst.', 'Das Tier, ___ ich meine, ist klein.',
        'Wer hat ___ gesagt?', 'Ich mag ___ Lied.', 'Das Auto, ___ dort parkt, ist rot.', '___ ist mein Bruder.', 'Kannst du ___ tragen?',
        'Das Spiel, ___ wir spielen, ist neu.', '___ Wetter ist schön.', 'Ich glaube ___ nicht.', 'Das Pferd, ___ da läuft, ist jung.', 'Zeig mir ___ bitte!',
        'Gib mir ___ Heft!', '___ Kind lacht.', 'Ich kenne ___ Lied.', 'Das Buch, ___ du liest, ist dick.', 'Wem gehört ___?',
        'Das Mädchen, ___ singt, ist meine Schwester.', 'Ich nehme ___, was übrig ist.', 'Das Haus, ___ wir gebaut haben, steht noch.', 'Das Geschenk, ___ er bekam, war groß.',
        'Glaubst du ___ etwa?', 'Ist ___ dein Ernst?', 'Das Tor, ___ offen steht, quietscht.', 'Ein Kind, ___ lacht, ist fröhlich.',
        '___ stimmt nicht.', '___ Buch habe ich schon gelesen.', 'Ich weiß ___ genau.', 'Das Rätsel, ___ du löst, ist schwer.',
        'Wir haben ___ Spiel gewonnen.', 'Ein Pferd, ___ müde ist, bleibt stehen.', 'Das Lied, ___ sie singt, kenne ich.', 'Er sagte, ___ sei ihm egal.',
        'Ich glaube, ___ Wetter wird schön.', 'Er hofft, ___ Eis reicht für alle.',
        'Ist ___ dein Fahrrad?', '___ Boot schaukelt.', 'Das Bild, ___ Ida malt, wird bunt.', 'Ich kaufe mir ___ Heft.', '___ schmeckt gut.',
        'Das Dorf, ___ im Tal liegt, ist alt.', 'Wo hast du ___ gefunden?', 'Das Tier, ___ dort schläft, ist ein Igel.', 'Er versteht ___ nicht.', '___ war ein schöner Tag.',
        'Das Eis, ___ ich esse, ist kalt.', 'Ein Haus, ___ leer steht, wirkt traurig.', 'Kannst du ___ Licht ausmachen?', 'Das Wort, ___ hier fehlt, ist kurz.',
        'Das Zelt, ___ wir aufbauen, ist groß.', '___ Meer rauscht.', 'Darf ich ___ behalten?', 'Das Brot, ___ auf dem Tisch liegt, ist frisch.',
        'Ich hoffe, ___ Spiel fällt nicht aus.', 'Sie sagt, ___ Essen sei fertig.', 'Hast du ___ Lied schon gehört?', 'Das Kleid, ___ Mia trägt, ist neu.',
        '___ kann jedem passieren.', 'Wir suchen ein Zimmer, ___ ruhig ist.']),
];

// Reported speech: the Konjunktiv first, then two forms of the Indikativ (never a past form that is also Konjunktiv II).
const REPORTED = [
    ['Er sagt, er ___ krank.', 'sei', 'ist', 'war'], ['Sie sagt, sie ___ keine Zeit.', 'habe', 'hat', 'hatte'], ['Er meint, das ___ nicht.', 'stimme', 'stimmt', 'stimmst'],
    ['Sie schreibt, sie ___ morgen.', 'komme', 'kommt', 'kam'], ['Er sagt, er ___ es.', 'wisse', 'weiß', 'wusste'],
    ['Sie sagt, sie ___ gut schwimmen.', 'könne', 'kann', 'konnte'], ['Er behauptet, er ___ alles.', 'verstehe', 'versteht', 'verstand'],
    ['Sie erzählt, er ___ in Rom.', 'wohne', 'wohnt', 'wohnst'], ['Er sagt, es ___ bald Regen.', 'gebe', 'gibt', 'gab'],
    ['Sie sagt, sie ___ müde.', 'sei', 'ist', 'war'], ['Er sagt, er ___ gehen.', 'müsse', 'muss', 'musste'], ['Sie meint, er ___ recht.', 'habe', 'hat', 'hatte'],
    ['Er sagt, sie ___ gern.', 'lese', 'liest', 'las'], ['Sie sagt, er ___ zu schnell.', 'fahre', 'fährt', 'fuhr'],
    ['Er schreibt, er ___ uns.', 'besuche', 'besucht', 'besuchst'], ['Sie sagt, das ___ sie nicht.', 'wolle', 'will', 'willst'],
    ['Er sagt, er ___ den Weg.', 'kenne', 'kennt', 'kannte'], ['Sie sagt, er ___ viel.', 'arbeite', 'arbeitet', 'arbeitest'],
    ['Er sagt, sie ___ kommen.', 'werde', 'wird', 'wurde'], ['Sie sagt, er ___ laut.', 'singe', 'singt', 'sang'],
    ['Er sagt, er ___ Hunger.', 'habe', 'hat', 'hast'], ['Sie sagt, er ___ zu spät.', 'komme', 'kommt', 'kam'], ['Er meint, sie ___ das.', 'könne', 'kann', 'konnte'], ['Sie sagt, es ___ kalt.', 'sei', 'ist', 'war'], ['Er sagt, er ___ nichts.', 'sehe', 'sieht', 'sah'], ['Sie sagt, sie ___ ihn.', 'rufe', 'ruft', 'rief'], ['Er sagt, er ___ hier.', 'bleibe', 'bleibt', 'blieb'], ['Sie sagt, er ___ gut.', 'schlafe', 'schläft', 'schlief'], ['Er sagt, sie ___ Tee.', 'trinke', 'trinkt', 'trank'], ['Sie sagt, er ___ heim.', 'gehe', 'geht', 'ging'], ['Er sagt, er ___ es dir.', 'gebe', 'gibt', 'gab'], ['Sie sagt, sie ___ Bescheid.', 'wisse', 'weiß', 'wusste'],
    ['Er sagt, er ___ den Bus.', 'nehme', 'nimmt', 'nahm'], ['Sie sagt, er ___ ihr oft.', 'helfe', 'hilft', 'half'], ['Er sagt, sie ___ kein Fleisch.', 'esse', 'isst', 'aß'], ['Sie meint, er ___ schnell.', 'laufe', 'läuft', 'lief'],
    ['Er sagt, er ___ das Heft nicht.', 'finde', 'findet', 'fand'], ['Sie sagt, er ___ zu leise.', 'spreche', 'spricht', 'sprach'], ['Er sagt, er ___ oft daran.', 'denke', 'denkt', 'dachte'], ['Sie sagt, sie ___ nicht mit.', 'dürfe', 'darf', 'durfte'],
    ['Er sagt, sie ___ keinen Käse.', 'möge', 'mag', 'mochte'], ['Sie sagt, er ___ warten.', 'solle', 'soll', 'sollst'], ['Er sagt, er ___ sie um drei.', 'treffe', 'trifft', 'traf'], ['Sie sagt, er ___ eine Brille.', 'trage', 'trägt', 'trug'],
    ['Er sagt, er ___ ihr nicht.', 'glaube', 'glaubt', 'glaubst'], ['Sie sagt, sie ___ jeden Tag.', 'lerne', 'lernt', 'lernst'], ['Er schreibt, er ___ Geige.', 'spiele', 'spielt', 'spielst'], ['Sie sagt, sie ___ mehr Zeit.', 'brauche', 'braucht', 'brauchst'],
    ['Er sagt, er ___ am Tor.', 'warte', 'wartet', 'wartest'], ['Sie sagt, er ___ immer alles.', 'vergesse', 'vergisst', 'vergaß'], ['Er sagt, das Dorf ___ am Meer.', 'liege', 'liegt', 'lag'], ['Sie sagt, der Zug ___ noch.', 'stehe', 'steht', 'stand'],
    ['Er sagt, er ___ gern Tee.', 'trinke', 'trinkt', 'trank'], ['Sie sagt, sie ___ um sechs auf.', 'stehe', 'steht', 'stand'], ['Er sagt, er ___ das Fenster.', 'schließe', 'schließt', 'schloss'], ['Sie sagt, er ___ zu lange.', 'schlafe', 'schläft', 'schlief'],
    ['Er meint, sie ___ zu viel.', 'rede', 'redet', 'redest'], ['Sie sagt, sie ___ den Schlüssel.', 'suche', 'sucht', 'suchst'], ['Er sagt, sie ___ immer pünktlich.', 'sei', 'ist', 'war'], ['Sie sagt, er ___ den Hund.', 'füttere', 'füttert', 'fütterst'],
    ['Er sagt, er ___ das Rad.', 'verkaufe', 'verkauft', 'verkaufst'], ['Sie schreibt, es ___ ihr gut.', 'gehe', 'geht', 'ging'], ['Er sagt, der Film ___ um acht.', 'beginne', 'beginnt', 'begann'], ['Sie sagt, der Hund ___ nicht.', 'beiße', 'beißt', 'biss'],
    ['Er sagt, er ___ das Geld.', 'brauche', 'braucht', 'brauchst'], ['Sie sagt, er ___ den Brief.', 'schreibe', 'schreibt', 'schrieb'], ['Er sagt, er ___ nichts davon.', 'halte', 'hält', 'hielt'], ['Sie sagt, das Brot ___ gut.', 'rieche', 'riecht', 'roch'],
    ['Er sagt, die Uhr ___ falsch.', 'gehe', 'geht', 'ging'], ['Sie sagt, sie ___ kein Wort.', 'verstehe', 'versteht', 'verstand'],
];
// Text, the form, the two that are no Konjunktiv. Not with "ich habe", "wir kommen": those look like a Konjunktiv, too.
const ONLY_THOUGHT = [
    'Wenn er Zeit ___, käme er mit./hätte/hat/hatte|Wenn ich du ___, bliebe ich hier./wäre/bin/war|Ach, ___ ich doch fliegen!/könnte/kann/konnte|Er ___ gern ein Eis./hätte/hat/hatte',
    'Wenn es wärmer ___, gingen wir baden./wäre/ist/war|Beinahe ___ ich hingefallen./wäre/bin/war|Fast ___ er den Bus verpasst./hätte/hat/hatte|Wenn sie ___, wäre ich froh./käme/kommt/kam',
    'Wenn er mehr ___, wäre er fit./schliefe/schläft/schlief|Wenn er Flügel ___, flöge er./hätte/hat/hatte|Hätte er Flügel, ___ er davon./flöge/fliegt/flog|Wenn er Hunger hätte, ___ er mit./äße/isst/aß',
    'Hätte sie Durst, ___ sie etwas./tränke/trinkt/trank|Wenn es ein Buch ___, läse er es./gäbe/gibt/gab|Ohne Regen ___ es keine Pfützen./gäbe/gibt/gab|Wenn er den Weg ___, ginge er allein./wüsste/weiß/wusste',
    'Ich ___ gern, wie das geht./wüsste/weiß/wusste|Sie ___ gern ans Meer fahren./würde/wird/wurde|Ohne dich ___ er nie fertig./würde/wird/wurde|Wenn ich ___, bliebe ich länger./dürfte/darf/durfte',
    'Er ___ längst da sein./müsste/muss/musste|Wenn er ___, käme er heute noch./liefe/läuft/lief|Stell dir vor, der Mond ___ aus Käse./wäre/ist/war|Er tut so, als ___ er krank./wäre/ist/war',
    'Er tut so, als ___ er nichts./wüsste/weiß/wusste|Sie tut so, als ___ sie Angst./hätte/hat/hatte|Wenn er ___, hörten ihn alle./sänge/singt/sang|Wenn sie lauter ___, hörte ich sie./spräche/spricht/sprach',
    'Wenn er den Ball ___, jubelten alle./finge/fängt/fing|Wenn der Zug jetzt ___, wäre das gut./führe/fährt/fuhr|Wenn sie mehr ___, wüsste sie es./läse/liest/las|Wenn er mir ___, wäre ich froh./schriebe/schreibt/schrieb',
    'Wenn das Eis ___, würden wir nass./bräche/bricht/brach|Wenn das Band ___, fiele alles./risse/reißt/riss|Wenn sie ihn ___, grüßte sie ihn./sähe/sieht/sah|Wenn er uns ___, kämen wir./riefe/ruft/rief',
    'Wenn der Hund ___, liefe ich weg./bisse/beißt/biss|Wenn sie ___, wäre sie schneller da./flöge/fliegt/flog|Wenn mein Hund sprechen ___!/könnte/kann/konnte|Fast ___ sie es vergessen./hätte/hat/hatte',
    'Wenn es nach mir ___, wären Ferien./ginge/geht/ging|Wenn sie den Bus ___, wäre sie da./nähme/nimmt/nahm|Wenn er länger ___, sähe er mehr./bliebe/bleibt/blieb|Das ___ niemand gedacht./hätte/hat/hatte',
    'Wenn dort Schnee ___, wäre es hell./läge/liegt/lag|Wenn ich nur ___, was er meint!/wüsste/weiß/wusste|Wenn er ins Wasser ___, wäre er nass./fiele/fällt/fiel|Wenn er nie ___, glaubten wir ihm./löge/lügt/log',
    'Wenn sie den Preis ___, jubelte sie./bekäme/bekommt/bekam|Mit dir ___ es viel lustiger./wäre/ist/war'
];
const POLITE = [
    '___ du mir bitte helfen?/Könntest/Kannst/Konntest|___ ich bitte das Salz haben?/Dürfte/Darf/Durfte|Ich ___ bitte einen Tee./möchte/mag/mochte|___ er bitte kurz warten?/Könnte/Kann/Konnte',
    '___ ich Sie etwas fragen?/Dürfte/Darf/Durfte|___ ihr bitte leiser sein?/Könntet/Könnt/Konntet|___ Sie so nett, mir zu helfen?/Wären/Sind/Waren|Ich ___ gern zwei Karten./möchte/mag/mochte'
];
const conjunctive = (rule, rows) => rows.map(([text, ...forms]) => ({ text, forms, rule })), parted = (lines) => lines.flatMap((line) => line.split('|').map((row) => row.split('/')));
export const SUBJUNCTIVES = [...conjunctive('retold', REPORTED), ...conjunctive('onlyThought', parted(ONLY_THOUGHT)), ...conjunctive('polite', parted(POLITE))];

// Foreign words whose meanings come close: the meaning of one could be put to the other ("Dialog" – "Gespräch"),
// so a board of "Drachen-Paare" never holds two of a group.
export const FOREIGN_ALIKE = [
    ['Diskussion', 'Dialog', 'Interview'], ['Resultat', 'Fazit'], ['Effekt', 'Konsequenz'], ['Aspekt', 'Perspektive'],
    ['Hypothese', 'Prognose'], ['Emotion', 'Atmosphäre'], ['Motiv', 'Argument'], ['Variante', 'Alternative'],
];

export const FOREIGN_WORDS = [
    ['Motivation', 'Antrieb', 'Langeweile', 'Belohnung'], ['Original', 'Urfassung', 'Fälschung', 'Entwurf'], ['Dokument', 'Schriftstück', 'Umschlag', 'Werkzeug'],
    ['Reform', 'Erneuerung', 'Stillstand', 'Abschaffung'], ['Import', 'Einfuhr', 'Ausfuhr', 'Herstellung'], ['Export', 'Ausfuhr', 'Einfuhr', 'Verbrauch'],
    ['Minimum', 'kleinster Wert', 'größter Wert', 'Mittelwert'], ['Maximum', 'größter Wert', 'kleinster Wert', 'Mittelwert'], ['Talent', 'Begabung', 'Übung', 'Erfolg'],
    ['Prozess', 'Ablauf', 'Ergebnis', 'Plan'], ['spontan', 'ungeplant', 'vorbereitet', 'widerwillig'], ['tolerant', 'duldsam', 'streng', 'neugierig'],
    ['kreativ', 'einfallsreich', 'fleißig', 'ordentlich'], ['anonym', 'ohne Namen', 'berühmt', 'unterschrieben'], ['optimal', 'bestmöglich', 'mittelmäßig', 'ungünstig'],
    ['transparent', 'durchsichtig', 'trüb', 'farbig'], ['produzieren', 'herstellen', 'verbrauchen', 'verkaufen'], ['kritisieren', 'beanstanden', 'loben', 'übernehmen'],
    ['interpretieren', 'deuten', 'auswendig lernen', 'vorlesen'], ['dominieren', 'vorherrschen', 'nachgeben', 'abwarten'], ['Instrument', 'Werkzeug', 'Melodie', 'Anleitung'],
    ['Kompromiss', 'Einigung', 'Streit', 'Vertrag'], ['Konflikt', 'Streit', 'Lösung', 'Gespräch'], ['Argument', 'Begründung', 'Frage', 'Ergebnis'],
    ['Diskussion', 'Gespräch', 'Prüfung', 'Erlaubnis'], ['Experiment', 'Versuch', 'Ergebnis', 'Gerät'], ['Resultat', 'Ergebnis', 'Aufgabe', 'Versuch'],
    ['Fantasie', 'Vorstellungskraft', 'Erinnerung', 'Wahrheit'], ['Interview', 'Befragung', 'Vortrag', 'Bericht'], ['Publikum', 'Zuschauer', 'Darsteller', 'Bühne'],
    ['Kopie', 'Abschrift', 'Vorlage', 'Entwurf'], ['Dialog', 'Wechselrede', 'Selbstgespräch', 'Vortrag'], ['Monolog', 'Selbstgespräch', 'Zwiegespräch', 'Streit'],
    ['Autor', 'Verfasser', 'Leser', 'Händler'], ['Atmosphäre', 'Stimmung', 'Wetterbericht', 'Geräusch'], ['Chance', 'Gelegenheit', 'Gefahr', 'Zufall'],
    ['Detail', 'Einzelheit', 'Überblick', 'Fehler'], ['Fazit', 'Schlussfolgerung', 'Einleitung', 'Überschrift'], ['Konzentration', 'Aufmerksamkeit', 'Müdigkeit', 'Anstrengung'],
    ['Problem', 'Schwierigkeit', 'Lösung', 'Antwort'], ['Region', 'Gebiet', 'Grenze', 'Hauptstadt'], ['Symbol', 'Zeichen', 'Geräusch', 'Regel'],
    ['Tradition', 'Brauch', 'Mode', 'Gesetz'], ['Variante', 'Abwandlung', 'Wiederholung', 'Fehler'], ['Zentrum', 'Mittelpunkt', 'Rand', 'Umgebung'],
    ['identisch', 'gleich', 'ähnlich', 'verschieden'], ['aktuell', 'gegenwärtig', 'veraltet', 'zukünftig'], ['exakt', 'genau', 'ungefähr', 'schnell'],
    ['komplett', 'vollständig', 'halb', 'leer'], ['reduzieren', 'verringern', 'vergrößern', 'verschieben'], ['informieren', 'benachrichtigen', 'verschweigen', 'fragen'],
    ['präsentieren', 'vorstellen', 'verstecken', 'prüfen'], ['korrigieren', 'verbessern', 'abschreiben', 'bewerten'], ['kontrollieren', 'überprüfen', 'übersehen', 'erlauben'],
    ['transportieren', 'befördern', 'verpacken', 'bestellen'], ['flexibel', 'anpassungsfähig', 'starr', 'schwach'], ['sensibel', 'empfindlich', 'vernünftig', 'kräftig'],
    ['Alternative', 'andere Möglichkeit', 'Wiederholung', 'Vorschrift'], ['Analyse', 'Untersuchung', 'Zusammenfassung', 'Vermutung'], ['Aspekt', 'Gesichtspunkt', 'Ergebnis', 'Zeitpunkt'], ['Definition', 'Begriffserklärung', 'Übersetzung', 'Beispiel'], ['Distanz', 'Abstand', 'Nähe', 'Richtung'], ['Effekt', 'Wirkung', 'Ursache', 'Absicht'], ['Emotion', 'Gefühl', 'Gedanke', 'Meinung'], ['Epoche', 'Zeitabschnitt', 'Ort', 'Ereignis'], ['Fragment', 'Bruchstück', 'Ganzes', 'Entwurf'], ['Funktion', 'Aufgabe', 'Fehler', 'Gerät'], ['Hypothese', 'Vermutung', 'Beweis', 'Tatsache'], ['Illusion', 'Täuschung', 'Wahrheit', 'Erinnerung'], ['Initiative', 'erster Schritt', 'letzter Versuch', 'Pause'], ['Kategorie', 'Gruppe', 'Einzelfall', 'Reihenfolge'], ['Kommentar', 'Anmerkung', 'Überschrift', 'Frage'], ['Konsequenz', 'Folge', 'Ursache', 'Bedingung'], ['Kontrast', 'Gegensatz', 'Ähnlichkeit', 'Zusammenhang'], ['Kritik', 'Beurteilung', 'Zustimmung', 'Erlaubnis'], ['Methode', 'Vorgehensweise', 'Ergebnis', 'Zufall'], ['Motiv', 'Beweggrund', 'Ergebnis', 'Hindernis'], ['Perspektive', 'Blickwinkel', 'Entfernung', 'Beleuchtung'], ['Prinzip', 'Grundsatz', 'Ausnahme', 'Vorschlag'], ['Prognose', 'Vorhersage', 'Rückblick', 'Bericht'], ['Qualität', 'Güte', 'Menge', 'Preis'], ['Quantität', 'Menge', 'Güte', 'Farbe'], ['Rekord', 'Bestleistung', 'Niederlage', 'Versuch'], ['Risiko', 'Wagnis', 'Sicherheit', 'Gewinn'], ['Situation', 'Lage', 'Ursache', 'Lösung'], ['Struktur', 'Aufbau', 'Inhalt', 'Ziel'], ['Tendenz', 'Neigung', 'Stillstand', 'Ergebnis'], ['Toleranz', 'Duldsamkeit', 'Strenge', 'Gleichgültigkeit'], ['absurd', 'unsinnig', 'vernünftig', 'gewöhnlich'], ['arrogant', 'überheblich', 'bescheiden', 'schüchtern'], ['diskret', 'verschwiegen', 'geschwätzig', 'neugierig'], ['effektiv', 'wirksam', 'nutzlos', 'teuer'], ['fair', 'gerecht', 'streng', 'schnell'], ['ignorieren', 'nicht beachten', 'bewundern', 'befragen'], ['kooperieren', 'zusammenarbeiten', 'streiten', 'abwarten'], ['provozieren', 'herausfordern', 'beruhigen', 'belohnen'], ['zitieren', 'wörtlich anführen', 'umschreiben', 'erfinden'],
].map(([word, ...forms]) => ({ word, forms }));

export const FIGURE_NAMES = ['Personifikation', 'Vergleich', 'Metapher'];
export const FIGURES = [
    // a personification is a kind of metaphor: for these "Metapher" counts as right, too
    ...sorted('Personifikation', ['Die Sonne lacht.', 'Der Wind flüstert.', 'Die Blätter tanzen.', 'Der Himmel weint.', 'Die Zeit rennt.', 'Der Mond wacht über uns.',
        'Der Wecker schreit.', 'Die Wellen umarmen den Strand.', 'Der Bach erzählt Geschichten.', 'Die Tür ächzt müde.',
        'Der Sturm brüllt.', 'Die Sterne zwinkern.', 'Der Winter klopft an.', 'Die Stadt schläft.', 'Das Feuer tanzt im Kamin.',
        'Der Nebel kriecht ins Tal.', 'Die Blumen nicken im Wind.', 'Das Haus wartet auf uns.', 'Der Frühling malt Farben.', 'Der Motor hustet.', 'Der Berg schaut ins Tal.',
        'Die Angst packt ihn.', 'Das Glück lächelt ihr zu.', 'Die alte Treppe stöhnt.', 'Der Herbst schüttelt die Bäume.', 'Der Regen trommelt ungeduldig.',
        'Der Wind heult ums Haus.', 'Die Sonne küsst die Wiese.', 'Der Schnee deckt die Felder zu.', 'Die Glocken rufen zum Fest.', 'Der Bus schnauft den Berg hinauf.',
        'Die Nacht legt sich schlafen.', 'Der Fluss wandert zum Meer.', 'Die Kerze zittert vor Kälte.', 'Das Meer singt ein Lied.', 'Der Wald hält den Atem an.',
        'Die Wolken spielen Fangen.', 'Der Kühlschrank brummt beleidigt.', 'Der Donner schimpft.', 'Das Buch ruft nach mir.', 'Die Pfützen lachen uns an.']).map((item) => ({ ...item, also: ['Metapher'] })),
    ...sorted('Vergleich', ['stark wie ein Bär', 'schnell wie der Wind', 'schlau wie ein Fuchs', 'still wie ein Mäuschen', 'Sie schwimmt wie ein Fisch.', 'kalt wie Eis',
        'Er strahlt wie die Sonne.', 'leicht wie eine Feder', 'Er ist groß wie ein Baum.', 'bunt wie ein Regenbogen',
        'frech wie ein Spatz', 'Sie singt wie eine Lerche.', 'hart wie Stein', 'rot wie eine Tomate', 'Er rennt wie ein Wiesel.',
        'flink wie ein Eichhörnchen', 'Er schläft wie ein Stein.', 'weiß wie Schnee', 'Sie ist fleißig wie eine Biene.', 'süß wie Honig', 'stumm wie ein Fisch',
        'glatt wie ein Spiegel', 'langsam wie eine Schnecke', 'Wie ein Pfeil schoss sie davon.', 'Er isst wie ein Spatz.',
        'mutig wie ein Löwe', 'alt wie die Berge', 'Sie klettert wie ein Eichhörnchen.', 'stur wie ein Esel', 'dunkel wie die Nacht', 'Das Wasser ist klar wie Glas.',
        'arm wie eine Kirchenmaus', 'leise wie eine Katze', 'Ihre Augen funkeln wie Sterne.', 'Er zittert wie Espenlaub.', 'gelb wie eine Zitrone',
        'Der See liegt da wie ein Spiegel.', 'stachelig wie ein Igel', 'Sie hüpft wie ein Gummiball.', 'Das Haar glänzt wie Seide.']),
    ...sorted('Metapher', ['Er ist ein Fuchs.', 'ein Meer aus Blumen', 'Sie hat ein Herz aus Gold.', 'Die Nacht ist ein Mantel.', 'das Feuer der Begeisterung',
        'ein Berg von Hausaufgaben', 'Du bist mein Sonnenschein.', 'eine Mauer des Schweigens', 'die Flut der Fragen', 'Das Leben ist eine Reise.',
        'ein Sturm der Gefühle', 'der Abend des Lebens', 'Er ist ein Fels.', 'ein Ozean aus Sternen', 'das Gold der Felder',
        'Er hat ein Herz aus Stein.', 'das Licht der Hoffnung', 'ein Wald aus Masten', 'Sie ist eine Leseratte.', 'ein Meer von Lichtern', 'die Wurzel des Problems',
        'Er steht im Schatten seines Bruders.', 'ein Netz aus Lügen', 'der Schlüssel zum Erfolg', 'Sie ist der Kopf der Bande.', 'ein Regen aus Konfetti',
        'Er ist eine Schlafmütze.',
        'Er hat Schmetterlinge im Bauch.', 'ein Strom von Menschen', 'ein Teppich aus Blättern', 'Bücher sind Türen in andere Welten.', 'ein Schatz an Erfahrung',
        'Er ist das Herz der Mannschaft.', 'eine Welle der Freude', 'Ihre Augen sind Sterne.', 'ein Schleier aus Nebel', 'ein Feuerwerk der Ideen'], 7),
];

// More spelling for grades 5 to 8 (same shape as SPELLINGS in german.js).
// 'right/wrong/wrong rule root': the rule and the word or part that helps (data/tasks/rules.js)
const spelt = (from, rows) => rows.map((row) => { const [forms, rule, ...root] = row.split(' '); return { from, forms: forms.split('/'), rule, ...(root.length ? { root: root.join(' ') } : {}) }; });
export const SPELLINGS_MORE = [
    ...spelt(5, [
        'widersprechen/wiedersprechen/wiedersprächen spWider', 'wiederholen/widerholen/wiederhohlen spWider', 'endgültig/entgültig/endgültich spFamily Ende',
        'eigentlich/eigendlich/eigentlig spSpot entlich', 'Verwandte/Verwante/Ferwandte spSpot ndt', 'ähnlich/änlich/ehnlich spSilentH',
        'allmählich/allmälich/almählich spSilentH', 'Zeugnis/Zeugniss/Zeuknis spNis', 'Ereignis/Ereigniss/Ereiknis spNis',
        'tatsächlich/tatsechlich/tatsächlig spUmlaut Tat', 'schließlich/schlieslich/schließlig spSz', 'Vergnügen/Fergnügen/Vergnügn spPrefix',
        'während/wärend/währent spSilentH', 'Verständnis/Verständniss/Verstendnis spNis', 'unterschiedlich/unterschidlich/unterschiedlig spIe',
        'ausführlich/ausfürlich/ausführlig spFamily führen', 'Voraussetzung/Vorraussetzung/Foraussetzung spSpot Vorau', 'Thermometer/Termometer/Thermometa spSpot Th',
        'Quittung/Quitung/Kwittung spQu', 'Skizze/Skitze/Skize spSpot zz', 'Silvester/Sylvester/Silwester spSpot Silv', 'Widerstand/Wiederstand/Widerstant spWider',
        'Schifffahrt/Schiffahrt/Schiffart spSyllables Schiff - fahrt', 'Akkusativ/Akusativ/Akkussativ spSpot Akk',
        'hoffentlich/hoffendlich/hofentlich spSpot entlich', 'versehentlich/versehendlich/fersehentlich spSpot entlich',
        'wöchentlich/wöchendlich/wöchentlig spSpot entlich', 'Hindernis/Hinderniss/Hindernies spNis', 'Ergebnis/Ergebniss/Ergepnis spNis',
        'Erlaubnis/Erlaubniss/Erlaupnis spNis', 'wiederkommen/widerkommen/wiederkomen spWider', 'erwidern/erwiedern/erwiddern spWider',
        'widerlich/wiederlich/widderlich spWider', 'Widerspruch/Wiederspruch/Widerspruh spWider', 'nachahmen/nachamen/nachahmmen spSilentH',
        'Gefährte/Gefärte/Gefehrte spSilentH', 'berühmt/berümt/berühmmt spSilentH', 'Reihenfolge/Reienfolge/Reihenfolke spFamily Reihe',
        'Entfernung/Endfernung/Entfärnung spEnt', 'entwickeln/endwickeln/entwikeln spEnt', 'Enttäuschung/Entäuschung/Endtäuschung spEnt',
        'endlos/entlos/entloß spFamily Ende', 'erklären/erkleren/erklähren spUmlaut klar', 'verständlich/verstendlich/ferständlich spUmlaut Verstand',
        'Stängel/Stengel/Stenggel spUmlaut Stange', 'häufig/heufig/häuffig spFamily Haufen', 'aufräumen/aufreumen/auffräumen spFamily Raum',
        'gründlich/gründlig/grüntlich spFamily Grund', 'nummerieren/numerieren/nummeriren spFamily Nummer', 'schnäuzen/schneuzen/schneutzen spFamily Schnauze',
        'verschieden/ferschieden/verschiden spPrefix', 'Verletzung/Ferletzung/Verletsung spPrefix', 'überqueren/überkweren/überquehren spQu', 'bequem/bekwem/bequehm spQu',
        'quietschen/kwietschen/quitschen spQu', 'Aquarium/Akwarium/Aquarum spQu', 'regelmäßig/regelmässig/regelmeßig spSz', 'außerdem/ausserdem/außerdehm spFamily außen',
        'Gefäß/Gefäss/Gefeß spSz', 'probieren/probiren/probihren spIe', 'telefonieren/telefoniren/tellefonieren spIe',
        'Brennnessel/Brennessel/Brenessel spSyllables Brenn - nes - sel', 'Schritttempo/Schrittempo/Schritempo spSyllables Schritt - tem - po',
        'Aufführung/Auführung/Aufürung spSyllables Auf - füh - rung', 'zerreißen/zereißen/zerreisen spSyllables zer - rei - ßen',
        'unnötig/unötig/unnöhtig spSyllables un - nö - tig', 'auffallen/aufallen/auffalen spSyllables auf - fal - len', 'addieren/adieren/addiren spSpot add',
        'subtrahieren/subtraieren/subtrahiren spSpot trah', 'Differenz/Diferenz/Differens spSpot Diff', 'Kristall/Kristal/Krystall spSpot tall',
        'Kapitel/Kapittel/Kappitel spSpot Kapi', 'Batterie/Baterie/Batterrie spSpot Batt', 'Kilometer/Kielometer/Killometer spSpot Kilo',
        'Rezept/Retzept/Rezebt spSpot zept', 'Religion/Reliegion/Relligion spSpot Reli',
    ]),
    ...spelt(6, [
        'Atmosphäre/Atmosfäre/Athmosphäre spSpot Atmosph', 'Katastrophe/Katastrofe/Katasstrophe spSpot astroph', 'Apotheke/Apoteke/Appotheke spSpot Apoth',
        'Physik/Phisik/Fysik spSpot Phy', 'Gymnasium/Gimnasium/Gymnasjum spSpot Gym', 'Symbol/Simbol/Symbohl spSpot Sym', 'System/Sistem/Systehm spSpot Sys',
        'interessant/interresant/intressant spSpot teress', 'Adresse/Addresse/Adrese spSpot Adress', 'Reparatur/Reperatur/Repparatur spSpot Repara',
        'Standard/Standart/Standardt spSpot dard', 'Temperatur/Temparatur/Temperatuhr spSpot pera', 'Diskussion/Diskusion/Disskussion spSpot Diskuss',
        'Grammatik/Gramatik/Grammattik spSpot Gramm', 'Strophe/Strofe/Stroffe spSpot ph', 'Kompromiss/Kompromis/Kommpromiss spSpot miss',
        'Rückgrat/Rückgrad/Rükgrat spSpot grat', 'Medaille/Medallie/Medaile spSpot aille', 'Galerie/Gallerie/Galeri spSpot Gale', 'Triumph/Triumpf/Triump spSpot umph',
        'Vitamin/Vitamien/Witamin spSpot min', 'Benzin/Benzien/Bensin spSpot zin', 'Klima/Kliema/Klihma spSpot Klim', 'Ventil/Ventiel/Fentil spSpot til',
        'Lawine/Lawiene/Lavine spSpot win', 'Kabine/Kabiene/Kabihne spSpot bin', 'Vulkan/Wulkan/Vullkan spSpot Vul', 'Universität/Uniwersität/Universitet spSpot vers',
        'Thema/Tema/Thehma spSpot Th', 'Methode/Metode/Methohde spSpot Meth', 'Mathematik/Matematik/Mathemathik spSpot Math', 'Labyrinth/Labirint/Labyrint spSpot byrinth',
        'Pyramide/Piramide/Pyramiede spSpot Pyr', 'Olympiade/Olimpiade/Olympiahde spSpot lym', 'Ägypten/Egypten/Ägipten spSpot gyp',
        'Alphabet/Alfabet/Allphabet spSpot Alph', 'Restaurant/Restorant/Restaurand spSpot taur', 'Kollege/Kolege/Kollehge spSpot Koll',
        'kontrollieren/kontrolieren/kontrolliren spSpot roll', 'Akkordeon/Akordeon/Akkordion spSpot Akk', 'Püree/Püreh/Pürreh spEe',
        'Annahme/Anahme/Anname spSyllables An - nah - me', 'Effekt/Efekt/Effeckt spSpot Eff', 'speziell/speziel/spetziell spSpot ziell',
        'aktuell/aktuel/acktuell spSpot tuell', 'Porzellan/Porzelan/Portzellan spSpot zell', 'extrem/ekstrem/exträm spX', 'explodieren/eksplodieren/explodiren spX',
        'Experiment/Eksperiment/Experriment spX', 'Luxus/Luksus/Luxuss spX', 'maximal/maksimal/maxiemal spX', 'Charakter/Karakter/Charackter spSpot Char',
        'kompliziert/komplitziert/kompliezirt spSpot pliz', 'Szene/Zene/Szehne spSpot Sz', 'Weisheit/Weißheit/Weissheit spFamily weise',
        'Bedürfnis/Bedürfniss/Bedürfnies spNis',
    ]),
    ...spelt(7, [
        'Konkurrenz/Konkurenz/Konkurrents spSpot kurr', 'parallel/paralell/parralel spSpot rall', 'Kommission/Komission/Kommision spSpot mmiss',
        'Karussell/Karusell/Karrussell spSpot Karuss', 'Satellit/Satelit/Sattelit spSpot tell', 'Terrasse/Terasse/Terrase spSpot rrass',
        'Zylinder/Zilinder/Zylynder spSpot Zylin', 'Hypothese/Hypotese/Hipothese spSpot Hypoth', 'Sympathie/Sympatie/Simpathie spSpot Sympath',
        'Fassade/Fasade/Fassarde spSpot ssade', 'Etikett/Etiket/Ettikett spSpot kett', 'Millionär/Milionär/Millionähr spSpot Mill', 'Orchidee/Orchide/Orchedee spEe',
        'widerlegen/wiederlegen/widerlehgen spWider', 'Hygiene/Higiene/Hygene spSpot Hygi', 'Metapher/Metafer/Methapher spSpot apher',
        'Karikatur/Karrikatur/Karikartur spSpot Kari', 'Journalist/Schurnalist/Jurnalist spSpot Jour', 'korrigieren/korigieren/korrigiren spSpot korr',
        'Parallelogramm/Paralellogramm/Parallelogram spSpot rallel', 'Akkord/Akord/Akkort spSpot Akk', 'akzeptieren/akzeptiren/akseptieren spSpot kzept',
        'Reflexion/Reflektion/Reflexjon spSpot flex', 'Interview/Interwiew/Interviev spSpot view', 'Kommentar/Komentar/Kommentahr spSpot Komm',
        'Kommunikation/Komunikation/Kommunikazion spSpot Komm', 'Illustration/Ilustration/Illustrazion spSpot Ill', 'intelligent/inteligent/intelligänt spSpot tell',
        'Republik/Republick/Repuplik spSpot blik', 'offiziell/offiziel/ofiziell spSpot ziell', 'Protokoll/Protokol/Prottokoll spSpot koll',
        'Chemie/Kemie/Chehmie spSpot Ch', 'Kandidat/Kanditat/Kandidaht spSpot didat', 'Attraktion/Atraktion/Attrakzion spSpot Att',
        'identisch/indentisch/identtisch spSpot ident', 'Prozess/Prozes/Protzess spSpot zess', 'Kongress/Kongres/Konkress spSpot gress',
        'Konzept/Kontzept/Konzebt spSpot zept', 'platzieren/plazieren/plaziren spFamily Platz', 'Asphalt/Asfalt/Aspfalt spSpot phalt',
        'Bankrott/Bankrot/Banckrott spSpot rott',
    ]),
    ...spelt(8, [
        'Rezension/Rezenssion/Rezesion spSpot zensi', 'Rhetorik/Retorik/Rethorik spSpot Rhet', 'Enzyklopädie/Enziklopädie/Enzyklopedie spSpot zyk',
        'Philosophie/Filosophie/Philosofie spSpot Philosoph', 'Souvenir/Suvenir/Souvenier spSpot Sou', 'Ingenieur/Ingeneur/Inginieur spSpot genieur',
        'Niveau/Nivo/Niveu spSpot eau', 'Chance/Schance/Chanse spSpot Ch', 'aggressiv/agressiv/aggresiv spSpot aggress', 'brillant/brilliant/brillannt spSpot llant',
        'Stegreif/Stehgreif/Stegreiff spSpot Steg', 'Rhabarber/Rabarber/Rhababer spSpot Rhabar', 'Komitee/Kommitee/Komite spSpot Komit',
        'separat/seperat/separrat spSpot para', 'Symmetrie/Symetrie/Simmetrie spSpot Symm', 'Recherche/Recherge/Reschersche spSpot cherch',
        'Ressource/Resource/Ressurce spSpot ssou', 'Engagement/Engagment/Angagement spSpot Engage', 'dilettantisch/dilletantisch/diletantisch spSpot lett',
        'Karosserie/Karrosserie/Karoserie spSpot Kaross', 'Kapazität/Kappazität/Kapazietät spSpot Kapa',
        'Regisseur/Regiseur/Regissör spSpot isseur', 'Abonnement/Abonement/Abbonement spSpot bonn', 'Renaissance/Renaissanse/Renessance spSpot aiss',
        'Repertoire/Repertoir/Reppertoire spSpot toire', 'Silhouette/Siluette/Sillhouette spSpot houe', 'Psychologie/Psichologie/Pschychologie spSpot Psych',
        'Chronologie/Kronologie/Chronollogie spSpot Chro', 'Klischee/Klische/Klischeh spEe', 'Tournee/Turnee/Tourneh spEe',
        'detailliert/detailiert/deteilliert spSpot tailli', 'Disziplin/Diszieplin/Disiplin spSpot szip', 'faszinierend/fazinierend/faszinirend spSpot szin',
        'Attest/Atest/Attesst spSpot Att', 'Abitur/Abbitur/Abithur spSpot Abi', 'unwiderstehlich/unwiederstehlich/unwiderstelich spWider',
        'überschwänglich/überschwenglich/überschwänglig spUmlaut Überschwang',
    ]),
];

// Terms from grades 9 to 11: the description is asked, the term is the answer.
const terms = (from, rows) => rows.split('|').map((row) => { const [word, ...forms] = row.split('/'); return { from, word, forms }; });
const DESCRIBED = [
    ...terms(9, 'Gedanken einer Figur in der Ich-Form/innerer Monolog/erlebte Rede/Dialog|Gedanken einer Figur in der Er-Form/erlebte Rede/innerer Monolog/direkte Rede|kurze Erzählung mit offenem Anfang und Schluss/Kurzgeschichte/Novelle/Märchen|Frage, auf die keine Antwort erwartet wird/rhetorische Frage/Ellipse/Ironie|eingefahrene, abgenutzte Vorstellung/Klischee/Motiv/Pointe|Gegeneinander von Figuren im Drama/Konflikt/Monolog/Pointe|Beziehungen der Figuren zueinander/Konstellation/Konflikt/Kulisse|Wechsel der Zeitform im Text/Tempuswechsel/Perspektivwechsel/Stilbruch'),
    ...terms(9, 'Geschichte mit Tieren, die wie Menschen handeln/Fabel/Sage/Ballade|Gedicht, das eine Geschichte erzählt/Ballade/Fabel/Glosse|Erzählung mit wahrem Kern, etwa zu einem Ort/Sage/Fabel/Ballade|großer Abschnitt eines Theaterstücks/Akt/Szene/Strophe|kleiner Abschnitt innerhalb eines Akts/Szene/Strophe/Konflikt|Wörter mit gleicher Bedeutung/Synonyme/Antonyme/Homonyme|Wörter mit gegensätzlicher Bedeutung/Antonyme/Synonyme/Homonyme|gleiche Wörter, verschiedene Bedeutung: die Bank/Homonyme/Synonyme/Antonyme|spöttischer, witziger Meinungstext in der Zeitung/Glosse/Nachricht/Sage|Text, der sachlich meldet, was geschehen ist/Nachricht/Kommentar/Glosse|Zeitungstext, der eine Meinung begründet/Kommentar/Nachricht/Reportage|Für und Wider einer Frage schriftlich abwägen/Erörterung/Inhaltsangabe/Nachricht|Rede eines anderen im Konjunktiv wiedergeben/indirekte Rede/wörtliche Rede/erlebte Rede|das, was eine Figur selbst sagt/Figurenrede/Erzählerbericht/Regieanweisung|das, was der Erzähler selbst berichtet/Erzählerbericht/Figurenrede/innerer Monolog|Sicht, aus der erzählt wird/Perspektive/Konflikt/Pointe|einen Text mit eigenen Worten wiedergeben/Paraphrase/Zitat/Glosse'),
    ...terms(10, 'Erzählung mittlerer Länge mit Wendepunkt/Novelle/Kurzgeschichte/Roman|Geschichte, die eine andere umschließt/Rahmenerzählung/Binnenerzählung/Nacherzählung|Geschichte innerhalb einer Geschichte/Binnenerzählung/Rahmenerzählung/Vorgeschichte|Gedicht aus zwei Quartetten und zwei Terzetten/Sonett/Ballade/Ode|das Gegenteil des Gemeinten sagen/Ironie/Ellipse/Metapher|Satz, in dem Teile ausgelassen sind/Ellipse/Ironie/Parataxe|Sprache eines Berufs oder einer Wissenschaft/Fachsprache/Jugendsprache/Dialekt|Sprache einer Region/Dialekt/Fachsprache/Jugendsprache|überraschender Schluss eines Witzes/Pointe/Motiv/Prolog|wiederkehrendes Thema oder Bild in Texten/Motiv/Pointe/Strophe|Stil mit vielen Nomen statt Verben/Nominalstil/Verbalstil/Stilbruch|Epoche der Vernunft im 18. Jahrhundert/Aufklärung/Barock/Romantik|Veränderung einer Sprache über die Zeit/Sprachwandel/Sprachkontakt/Stilbruch|plötzlicher Wechsel der Stilebene/Stilbruch/Sprachwandel/Tempuswechsel'),
    ...terms(11, 'Epoche des 17. Jahrhunderts: Vergänglichkeit/Barock/Aufklärung/Sturm und Drang|Epoche um 1770: Gefühl und Genie/Sturm und Drang/Barock/Aufklärung|Deutungsrahmen, den Wörter vorgeben/Framing/Fake News/Filterblase|man sieht nur, was zur eigenen Meinung passt/Filterblase/Framing/Kanon|erfundene Nachricht, die echt wirken soll/Fake News/Framing/Glosse|Wort, das mehrere Begriffe zusammenfasst/Oberbegriff/Unterbegriff/Fremdwort|Wörter wie „hier“, „jetzt“, „ich“/Deiktika/Modalpartikeln/Konnektoren|Sammlung der als wichtig geltenden Werke/Kanon/Epoche/Gattung|Ausprägung einer Sprache, z. B. ein Dialekt/Sprachvarietät/Sprachwandel/Sprachkontakt'),
    ...terms(12, 'Epoche um 1800: Harmonie und Humanität/Klassik/Romantik/Barock|Epoche der Sehnsucht und des Fantastischen/Romantik/Klassik/Realismus|Strömung im 19. Jh.: poetisierte Wirklichkeit/Realismus/Naturalismus/Romantik|Strömung um 1890: soziale Not, genau abgebildet/Naturalismus/Realismus/Klassik|Strömung um 1910: Aufschrei und starke Bilder/Expressionismus/Naturalismus/Klassik|Literatur von Geflohenen nach 1933/Exilliteratur/Trümmerliteratur/Romantik|Zweifel, ob Wörter die Welt fassen können/Sprachskepsis/Sprachwandel/Nihilismus|kurze Geschichte, die etwas anderes meint/Parabel/Novelle/Sonett|Romantik: alle Gattungen sollen verschmelzen/Universalpoesie/Formstrenge/Nominalstil|Überzeugung, dass nichts einen Sinn hat/Nihilismus/Idealismus/Realismus|Leitbild der Klassik: der edle, gute Mensch/Humanitätsideal/Universalpoesie/Sprachskepsis|Zerfall des einheitlichen Ichs/Ich-Dissoziation/Sprachskepsis/Formstrenge|Kunst nur um der Schönheit willen/Ästhetizismus/Naturalismus/Realismus|weltweite Verflechtung von Wirtschaft und Kultur/Globalisierung/Pluralität/Migration|Nebeneinander vieler Lebensweisen/Pluralität/Globalisierung/Nihilismus|Wanderung in ein anderes Land, um dort zu leben/Migration/Pluralität/Exilliteratur'),
    ...terms(9, [
        'Gespräch zwischen zwei oder mehr Figuren/Dialog/Monolog/Prolog', 'lange Rede einer einzelnen Figur/Monolog/Dialog/Prolog',
        'Abschnitt eines Gedichts/Strophe/Vers/Akt', 'eine Zeile eines Gedichts/Vers/Strophe/Reim', 'Gleichklang am Ende zweier Zeilen/Reim/Vers/Metrum',
        'Zeilen, die im Lied immer wiederkehren/Refrain/Reim/Vers', 'fester Wechsel betonter und unbetonter Silben/Metrum/Reim/Refrain',
        'wörtlich übernommene Stelle aus einem Text/Zitat/Paraphrase/Motiv', 'kurz und sachlich sagen, was in einem Text geschieht/Inhaltsangabe/Erörterung/Kommentar',
        'Hinweis im Drama, wie gespielt werden soll/Regieanweisung/Figurenrede/Prolog', 'sprachliches Bild ohne „wie“/Metapher/Vergleich/Ironie',
        'ein Ding handelt wie ein Mensch/Personifikation/Vergleich/Ellipse', 'anschaulicher Bericht vom Ort des Geschehens/Reportage/Kommentar/Glosse',
        'Gespräch, in dem jemand befragt wird/Interview/Reportage/Kommentar', 'Mensch, der das Buch geschrieben hat/Autor/Erzähler/Protagonist',
        'Stimme, die uns die Geschichte berichtet/Erzähler/Autor/Antagonist', 'wer in einem Gedicht „ich“ sagt/lyrisches Ich/Autor/Protagonist',
        'Behauptung, die man begründen muss/These/Argument/Zitat', 'Begründung für eine Behauptung/Argument/These/Zitat',
        'wichtigste Figur, der Held der Geschichte/Protagonist/Antagonist/Autor', 'Gegenspieler des Helden/Antagonist/Protagonist/Erzähler',
        'Einschub, der zeigt, was früher geschah/Rückblende/Vorausdeutung/Höhepunkt', 'Andeutung, was noch geschehen wird/Vorausdeutung/Rückblende/Paraphrase',
        'spannendste Stelle einer Geschichte/Höhepunkt/Rückblende/Einleitung',
       
        'sprachliches Bild mit „wie“/Vergleich/Metapher/Personifikation', 'Reime in der Folge a a b b/Paarreim/Kreuzreim/umarmender Reim',
        'Reime in der Folge a b a b/Kreuzreim/Paarreim/umarmender Reim', 'Reime in der Folge a b b a/umarmender Reim/Kreuzreim/Paarreim',
        'Versmaß: unbetont, betont/Jambus/Trochäus/Daktylus', 'Versmaß: betont, unbetont/Trochäus/Jambus/Daktylus',
        'Versmaß: betont, unbetont, unbetont/Daktylus/Jambus/Trochäus', 'was hinter den Spielern auf der Bühne steht/Kulisse/Szene/Akt',
        'Wort, das aus einer anderen Sprache kommt/Fremdwort/Oberbegriff/Dialekt', 'wer die Geschichte miterlebt und „ich“ sagt/Ich-Erzähler/Autor/lyrisches Ich',
        'so erzählt jemand, der alles weiß/auktorial/personal/neutral', 'so erzählt jemand aus der Sicht einer Figur/personal/auktorial/neutral',
        'Zeit, die das Lesen einer Geschichte dauert/Erzählzeit/erzählte Zeit/Rückblende', 'Zeit, über die eine Geschichte geht/erzählte Zeit/Erzählzeit/Vorausdeutung',
        'kurze, witzige Geschichte über einen Menschen/Anekdote/Sage/Fabel', 'Geschichte mit Zauber und gutem Ende/Märchen/Sage/Fabel',
        'sehr lange Erzählung, oft ein ganzes Buch/Roman/Kurzgeschichte/Ballade', 'Brief an die Zeitung, der gedruckt wird/Leserbrief/Glosse/Reportage',
        'Überschrift, die groß auf Seite eins steht/Schlagzeile/Glosse/Zitat', 'Beispiel oder Zahl, die ein Argument stützt/Beleg/These/Pointe',
    ].join('|')),
    ...terms(10, [
        'Vorrede am Anfang eines Theaterstücks/Prolog/Epilog/Akt', 'Nachwort am Ende eines Theaterstücks/Epilog/Prolog/Akt',
        'Drama, das für den Helden schlecht ausgeht/Tragödie/Komödie/Novelle', 'heiteres Drama mit gutem Ausgang/Komödie/Tragödie/Ballade',
        'Satzbau aus lauter Hauptsätzen/Parataxe/Hypotaxe/Ellipse', 'Satzbau mit vielen Nebensätzen/Hypotaxe/Parataxe/Ellipse',
        'mildes Wort für etwas Unangenehmes/Euphemismus/Neologismus/Klischee', 'neu gebildetes Wort/Neologismus/Euphemismus/Klischee',
        'Text, der Missstände mit Spott zeigt/Satire/Nachricht/Novelle', 'feierliches Gedicht, das etwas preist/Ode/Sonett/Ballade',
        'starke Übertreibung: „tausendmal gesagt“/Hyperbel/Ironie/Ellipse', 'Sätze beginnen mit demselben Wort/Anapher/Alliteration/Ellipse',
        'Wörter beginnen mit demselben Laut/Alliteration/Anapher/Reim', 'Gegensätze stehen einander gegenüber/Antithese/Anapher/Ellipse',
        'Versmaß: unbetont, unbetont, betont/Anapäst/Daktylus/Jambus', 'ein Satz geht über das Zeilenende hinaus/Enjambement/Refrain/Metrum',
        'Anfang eines Dramas, der in alles einführt/Exposition/Peripetie/Epilog', 'Wendepunkt im Drama: Das Glück kippt/Peripetie/Exposition/Epilog',
        'geistreicher Gedanke in einem einzigen Satz/Aphorismus/Anekdote/Novelle', 'Text eines Films mit Bild, Ton und Rede/Drehbuch/Reportage/Prolog',
       
    ].join('|')),
    ...terms(11, [
        'Wörter wie „deshalb“, „trotzdem“, „danach“/Konnektoren/Deiktika/Modalpartikeln', 'kleine Wörter wie „halt“, „eben“, „doch“/Modalpartikeln/Deiktika/Konnektoren',
        'Wort, das unter ein allgemeineres fällt/Unterbegriff/Oberbegriff/Fremdwort', 'Barock: Alles auf der Welt vergeht/Vanitas/Carpe diem/Kanon',
        'Barock: Nutze den Tag!/Carpe diem/Vanitas/Kanon', 'Zeitabschnitt mit ähnlichen Werken/Epoche/Gattung/Kanon', 'Epik, Lyrik oder Dramatik/Gattung/Epoche/Kanon',
    ].join('|')),
    ...MORE_TERMS
];
// Terms that are only offered as wrong answers.
const OTHER_TERMS = {
    Märchen: 'Geschichte, in der gezaubert wird', Roman: 'lange Erzählung, ein ganzes Buch', Verbalstil: 'Stil mit vielen Verben',
    Jugendsprache: 'wie junge Leute untereinander reden', Vergleich: 'Bild mit dem Wort „wie“', ...MORE_OTHERS
};
const meaning = new Map([...DESCRIBED.map(({ word, forms }) => [forms[0], word]), ...Object.entries(OTHER_TERMS)]);
/** other, otherIs: the wrong answer it is told apart from after a miss. */
export const TERMS = DESCRIBED.map((term) => { const other = term.forms.slice(1).find((form) => meaning.has(form)); return { ...term, other, otherIs: meaning.get(other) }; });

// The noun that belongs to a verb or an adjective, by the rule for its ending (tasks/rules.js); the wrong ones are not words.
export const NOMINALISATIONS = Object.entries({
    nounUng: 'entscheiden/Entscheidung/Entscheidnis/Entscheidheit|hoffen/Hoffnung/Hoffheit/Hoffnis|verändern/Veränderung/Veränderheit/Veränderkeit|beobachten/Beobachtung/Beobachtnis/Beobachtheit|erfinden/Erfindung/Erfindnis/Erfindheit|erzählen/Erzählung/Erzählnis/Erzählheit|retten/Rettung/Rettnis/Rettheit|prüfen/Prüfung/Prüfnis/Prüfheit|wandern/Wanderung/Wandernis/Wanderheit|ordnen/Ordnung/Ordnis/Ordheit|bewegen/Bewegung/Bewegnis/Bewegheit|üben/Übung/Übnis/Übheit|sammeln/Sammlung/Sammelnis/Sammelheit|verbinden/Verbindung/Verbindnis/Verbindheit|warnen/Warnung/Warnnis/Warnheit|landen/Landung/Landnis/Landheit|begegnen/Begegnung/Begegkeit/Begegheit',
    nounHeit: 'frei/Freiheit/Freikeit/Freinis|klug/Klugheit/Klugkeit/Klugnis|schön/Schönheit/Schönkeit/Schönnis|gesund/Gesundheit/Gesundkeit/Gesundnis|wahr/Wahrheit/Wahrkeit/Wahrnis|sicher/Sicherheit/Sicherkeit/Sichernis|krank/Krankheit/Krankkeit/Kranknis|dunkel/Dunkelheit/Dunkelkeit/Dunkelnis|zufrieden/Zufriedenheit/Zufriedenkeit/Zufriedennis|berühmt/Berühmtheit/Berühmtkeit/Berühmtnis|gewiss/Gewissheit/Gewisskeit/Gewissung|vergangen/Vergangenheit/Vergangenkeit/Vergangennis|trocken/Trockenheit/Trockenkeit/Trockennis|selten/Seltenheit/Seltenkeit/Seltennis|klar/Klarheit/Klarkeit/Klarnis|bescheiden/Bescheidenheit/Bescheidenkeit/Bescheidennis',
    nounKeit: 'dankbar/Dankbarkeit/Dankbarheit/Dankbarung|ehrlich/Ehrlichkeit/Ehrlichheit/Ehrlichung|freundlich/Freundlichkeit/Freundlichheit/Freundlichung|pünktlich/Pünktlichkeit/Pünktlichheit/Pünktlichung|sauber/Sauberkeit/Sauberheit/Saubernis|einsam/Einsamkeit/Einsamheit/Einsamnis|aufmerksam/Aufmerksamkeit/Aufmerksamheit/Aufmerksamung|traurig/Traurigkeit/Traurigheit/Traurignis|möglich/Möglichkeit/Möglichheit/Möglichung|tapfer/Tapferkeit/Tapferheit/Tapfernis|höflich/Höflichkeit/Höflichheit/Höflichung|gemütlich/Gemütlichkeit/Gemütlichheit/Gemütlichung|langsam/Langsamkeit/Langsamheit/Langsamung|haltbar/Haltbarkeit/Haltbarheit/Haltbarnis|großzügig/Großzügigkeit/Großzügigheit/Großzügigung|heiter/Heiterkeit/Heiterheit/Heiternis',
    nounIgkeit: 'müde/Müdigkeit/Müdheit/Müdung|gerecht/Gerechtigkeit/Gerechtheit/Gerechtung|hell/Helligkeit/Hellheit/Hellnis|genau/Genauigkeit/Genauheit/Genaunis|schnell/Schnelligkeit/Schnellheit/Schnellung',
    nounNis: 'erkennen/Erkenntnis/Erkennheit/Erkennschaft|erleben/Erlebnis/Erlebung/Erlebheit|verstehen/Verständnis/Verstehung/Verstandheit|geheim/Geheimnis/Geheimheit/Geheimung|finster/Finsternis/Finsterheit/Finsterkeit|erlauben/Erlaubnis/Erlaubung/Erlaubheit|ergeben/Ergebnis/Ergebtum/Ergebheit|hindern/Hindernis/Hinderheit/Hinderkeit|wagen/Wagnis/Wagung/Wagheit|bekennen/Bekenntnis/Bekennung/Bekennheit|gestehen/Geständnis/Gestehung/Gestehheit',
    nounTum: 'wachsen/Wachstum/Wachsung/Wachsheit|reich/Reichtum/Reichheit/Reichkeit|irren/Irrtum/Irrheit/Irrkeit|eigen/Eigentum/Eigenkeit/Eigennis',
    nounStem: 'fliegen/Flug/Fliegung/Fliegnis|springen/Sprung/Springung/Springnis|werfen/Wurf/Werfung/Werfnis|greifen/Griff/Greifung/Greifnis|schneiden/Schnitt/Schneidung/Schneidnis|beißen/Biss/Beißung/Beißnis|laufen/Lauf/Laufung/Laufnis|schlagen/Schlag/Schlagung/Schlagnis|fallen/Fall/Fallung/Fallnis|reiten/Ritt/Reitung/Reitnis|wählen/Wahl/Wählung/Wählnis|beginnen/Beginn/Beginnung/Beginnis|treten/Tritt/Tretung/Tretnis|schreien/Schrei/Schreiung/Schreinis'
}).flatMap(([rule, rows]) => rows.split('|').map((row) => { const [word, ...forms] = row.split('/'); return { word, forms, rule }; }));
