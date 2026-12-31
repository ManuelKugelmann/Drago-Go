// More foreign words for classes 8 to 13, and all of them the other way round: which one means "Abneigung"? The game's own choice and wording; the first ones stand in german-secondary.js.
// 'word/meaning/wrong/wrong', by the class from which they are asked.
import { FOREIGN_WORDS, FOREIGN_ALIKE } from './german-secondary.js';

const ROWS = {
    8: `Kooperation/Zusammenarbeit/Wettkampf/Trennung|Konkurrenz/Wettbewerb/Zusammenarbeit/Freundschaft|Priorität/Vorrang/Nachteil/Aufschub
        Strategie/langfristiger Plan/schneller Einfall/später Erfolg|Komponente/Bestandteil/Gesamtheit/Überrest|Position/Stellung/Bewegung/Herkunft|Kapazität/Fassungsvermögen/Gewicht/Geschwindigkeit
        Konsum/Verbrauch/Herstellung/Einsparung|Produzent/Hersteller/Verbraucher/Händler|Konsument/Verbraucher/Hersteller/Händler
        Proviant/Reiseverpflegung/Reisegepäck/Fahrkarte|Passage/Textabschnitt/Überschrift/Buchdeckel|Ironie/feiner Spott/ehrliches Lob/laute Klage
        Kollision/Zusammenstoß/Ausweichen/Stillstand|Koalition/Bündnis/Spaltung/Abstimmung|Defizit/Mangel/Überschuss/Gewinn|Diagnose/Befund/Heilung/Vorbeugung|Therapie/Heilbehandlung/Befund/Vorbeugung
        Indiz/Anzeichen/Geständnis/Urteil|Migration/Wanderung/Sesshaftigkeit/Grenze|Motto/Leitspruch/Rätsel/Unterschrift
        Panorama/Rundblick/Innenraum/Landkarte|Phase/Entwicklungsstufe/Stillstand/Abschluss|Profit/Gewinn/Verlust/Einsatz|Proportion/Größenverhältnis/Farbton/Oberfläche
        Rivale/Mitbewerber/Helfer/Zuschauer|Souvenir/Reiseandenken/Fahrkarte/Reisegepäck|Statistik/Zahlenübersicht/Erzählung/Landkarte|Substanz/Stoff/Form/Gewicht
        Volumen/Rauminhalt/Flächeninhalt/Umfang|absolut/uneingeschränkt/teilweise/zeitweise|abstrakt/rein gedanklich/anschaulich/farbenfroh|konkret/greifbar/unklar/ausgedacht|aggressiv/angriffslustig/friedlich/ängstlich
        akut/dringend/harmlos/vergangen|charmant/liebenswürdig/unhöflich/langweilig|defekt/beschädigt/neuwertig/eingeschaltet|definitiv/endgültig/vorläufig/vielleicht
        dekorativ/schmückend/nützlich/schlicht|dynamisch/schwungvoll/unbeweglich/müde|elementar/grundlegend/nebensächlich/zusätzlich|exotisch/fremdländisch/einheimisch/alltäglich
        global/weltweit/örtlich/landesweit|lokal/örtlich/weltweit/landesweit|human/menschlich/tierisch/technisch|illegal/gesetzwidrig/erlaubt/unbekannt|legal/gesetzlich erlaubt/verboten/unüblich|immun/unempfindlich/anfällig/erkrankt
        impulsiv/unüberlegt/besonnen/gelangweilt|intensiv/stark, gründlich/schwach/flüchtig|relevant/bedeutsam/unwichtig/veraltet|irrelevant/unwichtig/entscheidend/unbekannt|kompetent/sachkundig/ahnungslos/unfreundlich
        konsequent/folgerichtig/wankelmütig/zufällig|konstant/gleichbleibend/schwankend/steigend|konstruktiv/aufbauend/zerstörerisch/gleichgültig|kurios/merkwürdig/alltäglich/ernst|legendär/sagenhaft/unbekannt/alltäglich
        loyal/treu/unzuverlässig/neugierig|massiv/wuchtig/zierlich/hohl|mobil/beweglich/ortsfest/zerbrechlich|monoton/eintönig/abwechslungsreich/lautstark|naiv/gutgläubig/misstrauisch/gebildet
        neutral/unparteiisch/voreingenommen/begeistert|objektiv/sachlich/voreingenommen/gefühlsbetont|subjektiv/persönlich gefärbt/sachlich/allgemeingültig|passiv/untätig/tatkräftig/aufmerksam
        permanent/dauerhaft/vorübergehend/gelegentlich|temporär/zeitweilig/dauerhaft/pünktlich|populär/beliebt/unbekannt/verboten|provisorisch/behelfsmäßig/endgültig/fachmännisch|rational/vernünftig/gefühlsmäßig/unsinnig
        real/wirklich/erfunden/gewünscht|rustikal/ländlich/vornehm/modern|simpel/einfach/kompliziert/teuer|skeptisch/zweifelnd/überzeugt/begeistert|stabil/standfest/wackelig/beweglich|steril/keimfrei/schmutzig/feucht
        variabel/veränderlich/feststehend/gleichmäßig|vital/lebenskräftig/erschöpft/gleichgültig|aktivieren/in Gang setzen/anhalten/überprüfen|animieren/anregen/entmutigen/beruhigen|argumentieren/Gründe anführen/schweigen/nachgeben
        definieren/genau festlegen/erraten/verwechseln|demonstrieren/vorführen/verbergen/bezweifeln|eliminieren/beseitigen/hinzufügen/verdoppeln|existieren/vorhanden sein/fehlen/verschwinden|garantieren/zusichern/bezweifeln/verschweigen
        imitieren/nachahmen/erfinden/ablehnen|integrieren/eingliedern/ausschließen/auflösen|investieren/Geld anlegen/Geld abheben/Geld verlieren|isolieren/absondern/verbinden/vermischen
        kapitulieren/sich ergeben/angreifen/verhandeln|kombinieren/verknüpfen/trennen/abschreiben|konstruieren/entwerfen/zerlegen/verkaufen|motivieren/anspornen/entmutigen/ablenken
        profitieren/Nutzen ziehen/Schaden nehmen/abwarten|protestieren/Einspruch erheben/zustimmen/schweigen|rebellieren/sich auflehnen/gehorchen/flüchten
        renovieren/erneuern/abreißen/vermieten|reservieren/freihalten/absagen/verschenken|respektieren/achten/missachten/beneiden|riskieren/aufs Spiel setzen/absichern/vermeiden|tolerieren/dulden/verbieten/fördern`,
    10: `Ambition/Ehrgeiz/Trägheit/Bescheidenheit|Analogie/Entsprechung/Gegensatz/Ursache|Antipathie/Abneigung/Zuneigung/Gleichgültigkeit|Sympathie/Zuneigung/Abneigung/Eifersucht|Autonomie/Selbstbestimmung/Abhängigkeit/Gesetzlosigkeit
        Dilemma/Zwangslage/Glücksfall/Ausweg|Diskrepanz/Missverhältnis/Übereinstimmung/Ursache|Diskriminierung/Benachteiligung/Bevorzugung/Gleichstellung|Empathie/Einfühlung/Gleichgültigkeit/Eifersucht
        Ethik/Sittenlehre/Naturkunde/Redekunst|Rhetorik/Redekunst/Sittenlehre/Rechenkunst|Euphorie/Hochstimmung/Trauer/Müdigkeit|Exil/Verbannung/Heimat/Urlaub|Fiktion/Erfundenes/Tatsache/Vorhersage
        Hierarchie/Rangordnung/Gleichstellung/Unordnung|Ideologie/Weltanschauung/Naturgesetz/Staatsform|Inflation/Geldentwertung/Preissenkung/Lohnerhöhung|Innovation/Neuerung/Überlieferung/Nachahmung
        Intention/Absicht/Wirkung/Zufall|Intervention/Eingreifen/Zusehen/Rückzug|Konsens/Übereinstimmung/Streit/Abstimmung|Kontext/Zusammenhang/Überschrift/Gegenteil
        Kontroverse/Meinungsstreit/Einigung/Umfrage|Konvention/Übereinkunft/Regelverstoß/Einzelfall|Metamorphose/Verwandlung/Stillstand/Wiederkehr|Pessimist/Schwarzseher/Draufgänger/Spaßvogel
        Plädoyer/Schlussvortrag/Urteilsspruch/Zeugenaussage|Präferenz/Vorliebe/Abneigung/Gewohnheit|Privileg/Vorrecht/Pflicht/Verbot|Provokation/Herausforderung/Beruhigung/Entschuldigung|Renaissance/Wiedergeburt/Untergang/Stillstand
        Resignation/Entmutigung/Zuversicht/Auflehnung|Souveränität/Unabhängigkeit/Unterordnung/Nachbarschaft|Stagnation/Stillstand/Wachstum/Rückgang|Synthese/Zusammenfügung/Zerlegung/Verdopplung|These/Behauptung/Beweis/Beispiel
        Antithese/Gegenbehauptung/Zusammenfassung/Beispiel|Utopie/Wunschvorstellung/Wirklichkeit/Erinnerung|ambivalent/zwiespältig/eindeutig/gleichgültig|banal/alltäglich/außergewöhnlich/bedeutsam|brisant/heikel/belanglos/langweilig
        chronisch/langwierig/plötzlich/heilbar|chronologisch/zeitlich geordnet/alphabetisch/ungeordnet|dubios/zweifelhaft/vertrauenswürdig/allgemein bekannt|eloquent/redegewandt/wortkarg/unhöflich
        essenziell/wesentlich/nebensächlich/überflüssig|explizit/ausdrücklich/unausgesprochen/versehentlich|fatal/verhängnisvoll/harmlos/glücklich|fiktiv/erfunden/tatsächlich/veraltet|komplex/vielschichtig/einfach/einheitlich
        kontinuierlich/fortlaufend/sprunghaft/unterbrochen|lukrativ/gewinnbringend/verlustreich/ehrenamtlich|obligatorisch/verpflichtend/freiwillig/verboten|paradox/widersinnig/einleuchtend/wahrscheinlich
        plausibel/einleuchtend/unverständlich/erfunden|pragmatisch/praxisbezogen/verträumt/umständlich|prägnant/kurz und treffend/weitschweifig/unleserlich|primär/vorrangig/nachrangig/gleichzeitig|sporadisch/gelegentlich/ständig/niemals
        subtil/feinsinnig/plump/offenkundig|synchron/gleichzeitig/nacheinander/verspätet|vage/unbestimmt/eindeutig/ausführlich|delegieren/Aufgaben abgeben/selbst erledigen/verschieben|dementieren/abstreiten/bestätigen/verbreiten
        differenzieren/unterscheiden/gleichsetzen/zusammenzählen|emigrieren/auswandern/einwandern/zurückkehren|immigrieren/einwandern/auswandern/verreisen|fusionieren/verschmelzen/sich trennen/abwarten
        kompensieren/ausgleichen/verstärken/übersehen|modifizieren/abwandeln/beibehalten/löschen|prognostizieren/vorhersagen/nachprüfen/bedauern|rekonstruieren/wiederherstellen/zerstören/erfinden|sabotieren/absichtlich stören/unterstützen/überwachen
        simulieren/vortäuschen/zugeben/aufdecken|subventionieren/mit Geld fördern/besteuern/verbieten|tendieren/neigen/verzichten/zögern`,
    12: `Anomalie/Regelwidrigkeit/Normalfall/Wiederholung|Apathie/Teilnahmslosigkeit/Begeisterung/Mitgefühl|Assoziation/Gedankenverbindung/Gedächtnislücke/Beweis|Authentizität/Echtheit/Fälschung/Beliebtheit
        Dogma/starrer Lehrsatz/offene Frage/Gerücht|Integrität/Unbescholtenheit/Bestechlichkeit/Unwissenheit|Kontinuität/Fortdauer/Unterbrechung/Neubeginn|Legitimation/Berechtigung/Verbot/Vermutung
        Paradoxon/Widersinn/Beweis/Vergleich|Pluralismus/Vielfalt/Einheit/Mehrheit|Revision/Überprüfung/Bestätigung/Veröffentlichung|fakultativ/freigestellt/verpflichtend/verboten|heterogen/uneinheitlich/gleichartig/gemeinsam
        homogen/gleichartig/uneinheitlich/vielfältig|implizit/unausgesprochen/ausdrücklich/übertrieben|irreversibel/nicht umkehrbar/vorübergehend/wiederholbar|latent/verborgen/offensichtlich/verspätet
        marginal/nebensächlich/entscheidend/mittelmäßig|profan/weltlich/heilig/feierlich|redundant/überflüssig/unentbehrlich/lückenhaft|restriktiv/einschränkend/großzügig/unverbindlich|stringent/schlüssig/widersprüchlich/langatmig
        antizipieren/vorwegnehmen/nachholen/vergessen|falsifizieren/widerlegen/bestätigen/verschweigen|verifizieren/als wahr belegen/widerlegen/vermuten|konstatieren/feststellen/bestreiten/vermuten|legitimieren/rechtfertigen/untersagen/verheimlichen
        polarisieren/spalten/versöhnen/langweilen|postulieren/fordern/ablehnen/beweisen|relativieren/einschränken/übertreiben/wiederholen|revidieren/abändern/bekräftigen/verheimlichen|spezifizieren/genauer bestimmen/verallgemeinern/weglassen
        suggerieren/einreden/ausreden/nachfragen`
};

const MORE = Object.entries(ROWS).flatMap(([from, rows]) => rows.split(/\||\n/).map((row) => {
    const [word, ...forms] = row.trim().split('/');
    return { from: Number(from), word, forms };
}));

// The other way round. Beside the right one stand two of the same sort of word that look like it; never one that could be said for it as well.
const NEAR = [...FOREIGN_ALIKE, ...`Motivation Motiv Initiative Intention Ambition|motivieren animieren aktivieren|Konflikt Kontroverse Diskussion Problem Dilemma|Kompromiss Konsens Konvention Koalition Kooperation|homogen identisch
    flexibel variabel mobil dynamisch vital|banal simpel|relevant essenziell elementar primär|Methode Strategie|Empathie Sympathie Präferenz Tendenz Ambition|Innovation Reform Renaissance|Privileg Priorität Präferenz
    Autonomie Souveränität|Illusion Fiktion Utopie Fantasie|These Hypothese Argument|absurd paradox kurios|kontinuierlich permanent konstant chronisch stabil|revidieren modifizieren korrigieren|relativieren reduzieren
    konstatieren kontrollieren|definieren spezifizieren|legitimieren argumentieren|antizipieren prognostizieren|simulieren imitieren|produzieren konstruieren|präsentieren demonstrieren|Rivale Konkurrenz
    Situation Position Perspektive|Phase Prozess Epoche|Variante Metamorphose Reform|Prinzip Dogma|dubios skeptisch|vage abstrakt|latent diskret implizit subtil|marginal irrelevant redundant|neutral objektiv
    rational pragmatisch real|temporär provisorisch sporadisch|stringent plausibel konsequent transparent|human tolerant|Kontrast Konflikt|vage variabel|kontrollieren korrigieren|Aspekt Argument|Tendenz Talent|absolut komplett|Detail Komponente Fragment Aspekt|akut brisant|Apathie Resignation|explizit konkret exakt`.split(/\||\n/).map((names) => names.trim().split(' '))]; // the meaning of one could be put to the other
const sortOf = (word) => (/^[A-ZÄÖÜ]/.test(word) ? 'noun' : word.endsWith('ieren') ? 'verb' : 'adjective');
const looksLike = (one, other) => (one[0] === other[0] ? 2 : 0) + [4, 3, 2].filter((length) => one.slice(-length) === other.slice(-length)).length + (one.slice(0, 3) === other.slice(0, 3) ? 2 : 0);
const mayStand = (one, other) => one.word !== other.word && sortOf(one.word) === sortOf(other.word) && (other.from ?? 1) <= (one.from ?? 1) && one.forms[0] !== other.forms[0]
    && !NEAR.some((names) => names.includes(one.word) && names.includes(other.word));

const ALL = [...FOREIGN_WORDS, ...MORE];
const BACK = ALL.filter(({ forms }) => ALL.filter((one) => one.forms[0] === forms[0]).length === 1).map((one) => {
    const [first, second] = ALL.filter((other) => mayStand(one, other)).map((other) => [looksLike(one.word, other.word), other]).sort((a, b) => b[0] - a[0]).map(([, other]) => other);
    return { from: one.from, word: one.forms[0], forms: [one.word, first.word, second.word], asks: 'Welches Fremdwort bedeutet „{word}“?', why: `„{answer}“ bedeutet „{word}“, „${first.word}“ aber „${first.forms[0]}“.`,
        hint: 'Bilde mit jedem der drei Wörter einen Satz. Wo passt die Bedeutung?', set: 'back' };
});

export const FOREIGN_MORE = [...MORE, ...BACK];
