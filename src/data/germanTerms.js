// More terms for German lessons of classes 9 to 13: the description is asked, the term is the answer. The game's own choice and wording; the first ones stand in german-secondary.js.
// 'description/term/wrong/wrong', by the class from which they are asked. A wrong answer never fits the description, too: what lies as close as symbol and allegory is not offered beside it.
const ROWS = {
    9: `was das Gesicht beim Sprechen zeigt/Mimik/Gestik/Rhetorik|was die Hände beim Sprechen zeigen/Gestik/Mimik/Rhetorik
        genaue Erklärung, was ein Begriff bedeutet/Definition/These/Zitat|Einwand gegen eine Behauptung/Gegenargument/Beleg/Fazit|Schlussgedanke, der alles zusammenfasst/Fazit/These/Einleitung
        Angabe, woher ein Zitat stammt/Quellenangabe/Definition/Fazit|fremden Text als eigenen ausgeben/Plagiat/Zitat/Paraphrase|kurzer, einprägsamer Werbesatz/Slogan/Glosse/Fazit
        Text, der ein Buch oder einen Film beurteilt/Rezension/Reportage/Interview|Lebensgeschichte, die ein anderer erzählt/Biografie/Autobiografie/Anekdote|Lebensgeschichte, die jemand selbst erzählt/Autobiografie/Biografie/Anekdote
        Roman, in dem ein Verbrechen aufgeklärt wird/Kriminalroman/Briefroman/Märchen|Roman, der nur aus Briefen besteht/Briefroman/Kriminalroman/Fabel|Schluss, der an der spannendsten Stelle abbricht/Cliffhanger/Rückblende/Epilog
        Filmbild, das den ganzen Schauplatz zeigt/Totale/Großaufnahme/Rückblende|Filmbild, das nur ein Gesicht zeigt/Großaufnahme/Totale/Rückblende
        Blick der Kamera von weit unten hinauf/Froschperspektive/Vogelperspektive/Totale|Blick der Kamera von hoch oben herab/Vogelperspektive/Froschperspektive/Großaufnahme
        Strophe aus vier Versen, etwa im Sonett/Quartett/Terzett/Refrain|Strophe aus drei Versen, etwa im Sonett/Terzett/Quartett/Refrain|Reim innerhalb eines einzigen Verses/Binnenreim/Kreuzreim/Paarreim
        Wort, das einen Klang nachahmt: „zischen“/Lautmalerei/Alliteration/Wortspiel|Witz, der mit zwei Bedeutungen spielt/Wortspiel/Lautmalerei/Vergleich|Ding, das für etwas steht: Taube für Frieden/Symbol/Vergleich/Klischee
        komische Nachahmung eines bekannten Werks/Parodie/Paraphrase/Inhaltsangabe|so erzählt jemand, der nur zeigt, was zu sehen ist/neutral/auktorial/personal
        Gedicht aus 5, 7 und 5 Silben/Haiku/Sonett/Ballade|Wort aus zwei Wörtern: „Haustür“/Kompositum/Ableitung/Fremdwort|Wort mit Vorsilbe oder Endung: „Freiheit“/Ableitung/Kompositum/Fremdwort`,
    10: `Verbindung von Gegensätzen: „bittersüß“/Oxymoron/Pleonasmus/Euphemismus|unnötige Doppelung: „weißer Schimmel“/Pleonasmus/Oxymoron/Euphemismus|Satzglieder stehen über Kreuz/Chiasmus/Parallelismus/Alliteration
        mehrere Sätze sind gleich gebaut/Parallelismus/Chiasmus/Enjambement|Steigerung vom Schwachen zum Starken/Klimax/Antithese/Anapher|das Gegenteil wird verneint: „nicht übel“/Litotes/Hyperbel/Anapher
        bitterer, verletzender Spott/Sarkasmus/Euphemismus/Litotes|Teil steht für das Ganze: „ein Dach überm Kopf“/Pars pro Toto/Hyperbel/Pleonasmus
        betonte Silbe in einem Vers/Hebung/Senkung/Zäsur|unbetonte Silbe in einem Vers/Senkung/Hebung/Zäsur|Einschnitt, kurze Pause in einem Vers/Zäsur/Kadenz/Hebung|Ende eines Verses, betont oder unbetont/Kadenz/Zäsur/Metrum
        Satz und Vers enden an derselben Stelle/Zeilenstil/Enjambement/Refrain|Reim, der nur beinahe passt: „Blick“, „Glück“/unreiner Reim/Binnenreim/Kreuzreim
        feierlicher Lobgesang/Hymne/Elegie/Satire|Gedicht voller Wehmut und Klage/Elegie/Hymne/Satire|Gedicht, dessen Zeilen ein Bild formen/Figurengedicht/Sonett/Ballade
        viel Zeit vergeht in wenigen Sätzen/Zeitraffung/Zeitdehnung/Zeitdeckung|das Erzählen dauert länger als das Geschehen/Zeitdehnung/Zeitraffung/Zeitdeckung|Erzählen und Geschehen dauern gleich lang/Zeitdeckung/Zeitraffung/Zeitdehnung
        Bild, das ein ganzes Werk durchzieht/Leitmotiv/Pointe/Exposition|Ding, um das sich eine Novelle dreht/Dingsymbol/Klischee/Pointe|die Geschichte beginnt mitten im Geschehen/in medias res/Epilog/Rahmenerzählung
        lange Verserzählung von Helden, etwa die Ilias/Epos/Novelle/Kurzgeschichte|Roman darüber, wie ein Mensch heranreift/Bildungsroman/Briefroman/Kriminalroman
        schlimmer Ausgang einer Tragödie/Katastrophe/Exposition/Prolog|das Publikum weiß mehr als die Figur/dramatische Ironie/Exposition/Monolog|Figur ohne eigene Züge, etwa „der Geizige“/Typus/Protagonist/Erzähler
        Kunst, wirkungsvoll zu reden/Rhetorik/Gestik/Lyrik|einseitige Werbung für eine politische Idee/Propaganda/Reportage/Interview|vom Einzelfall auf alle schließen/Verallgemeinerung/Gegenargument/Definition
        begründete Deutung eines Textes/Interpretation/Zitat/Inhaltsangabe|persönlicher, gedanklich freier Text/Essay/Inhaltsangabe/Nachricht
        deutsches Wort englischer Herkunft/Anglizismus/Archaismus/Dialekt|veraltetes Wort wie „Oheim“/Archaismus/Neologismus/Anglizismus`,
    11: `Seite einer Nachricht: worum es geht/Sachinhalt/Appell/Selbstkundgabe|Seite einer Nachricht: was der andere tun soll/Appell/Sachinhalt/Selbstkundgabe|Seite einer Nachricht: was ich von mir zeige/Selbstkundgabe/Appell/Sachinhalt
        Sprache einer Gruppe, etwa von Jugendlichen/Soziolekt/Idiolekt/Hochsprache|eigene Sprechweise eines einzelnen Menschen/Idiolekt/Soziolekt/Hochsprache|mit zwei Sprachen aufwachsen/Zweisprachigkeit/Sprachwandel/Nominalstil
        was bei einem Wort an Gefühl mitschwingt/Konnotation/Denotation/Etymologie|reine Grundbedeutung eines Wortes/Denotation/Konnotation/Etymologie|Herkunft und Geschichte eines Wortes/Etymologie/Konnotation/Syntax
        Lehre vom Bau der Sätze/Syntax/Semantik/Phonetik|Lehre von der Bedeutung der Wörter/Semantik/Syntax/Phonetik|Lehre von den Lauten der Sprache/Phonetik/Syntax/Semantik
        Wort, das früh aus dem Lateinischen kam: „Fenster“/Lehnwort/Erbwort/Neologismus|Wort, das schon die Germanen hatten/Erbwort/Lehnwort/Neologismus
        Vers mit fünf Jamben, ohne Reim/Blankvers/Alexandriner/Hexameter|Vers mit sechs Jamben und Pause in der Mitte/Alexandriner/Blankvers/Hexameter|Vers mit sechs Hebungen, etwa in der Odyssee/Hexameter/Blankvers/Trochäus|Verse ohne Reim und ohne festes Metrum/freie Rhythmen/Blankvers/Alexandriner
        Idee als Gestalt: Justitia mit der Waage/Allegorie/Hyperbel/Litotes|Sinne vermischen sich: „warme Töne“/Synästhesie/Hyperbel/Litotes|viele „und“ hintereinander/Polysyndeton/Asyndeton/Chiasmus|Aufzählung ganz ohne „und“/Asyndeton/Polysyndeton/Chiasmus
        Dramenform mit festen Regeln und fünf Akten/geschlossene Form/offene Form/Epik|Dramenform aus losen Szenen/offene Form/geschlossene Form/Epik|Umarbeitung eines Romans für den Film/Adaption/Rezension/Plagiat
        Liebeslyrik der Ritterzeit/Minnesang/Sonett/Epos|Gedanken, wie sie ungeordnet kommen/Bewusstseinsstrom/Rückblende/Erzählerbericht`,
    12: `Epoche nach 1815: Rückzug ins Private/Biedermeier/Vormärz/Expressionismus|Epoche vor 1848: Ruf nach Freiheit/Vormärz/Biedermeier/Naturalismus
        Literatur um 1900: Stimmungen, zarte Eindrücke/Impressionismus/Naturalismus/Realismus|Zwanzigerjahre: nüchterner Blick auf den Alltag/Neue Sachlichkeit/Romantik/Expressionismus
        Literatur nach 1945: Trümmer und Heimkehr/Trümmerliteratur/Exilliteratur/Biedermeier|ab etwa 1980: Spiel mit Stilen und Zitaten/Postmoderne/Naturalismus/Biedermeier
        Zeichen der Romantik für die Sehnsucht/blaue Blume/weiße Taube/rote Rose|ein Text spielt auf andere Texte an/Intertextualität/Kohäsion/Zeitraffung|wie das Publikum ein Werk aufnimmt/Rezeption/Adaption/Interpretation
        Brechts Theater, das zum Urteilen anregt/episches Theater/Komödie/Exposition|Vertrautes wird fremd gemacht, damit man nachdenkt/Verfremdung/Katharsis/Exposition|Reinigung der Gefühle durch die Tragödie/Katharsis/Verfremdung/Exposition|schneller Wortwechsel, Vers gegen Vers/Stichomythie/Monolog/Prolog
        sprachliche Verknüpfung der Sätze eines Textes/Kohäsion/Kohärenz/Semantik|gedanklicher Zusammenhang eines Textes/Kohärenz/Kohäsion/Syntax
        kleinste Einheit mit Bedeutung/Morphem/Phonem/Syntax|kleinste Lauteinheit, die Wörter unterscheidet/Phonem/Morphem/Syntax|Lehre vom Aufbau der Wörter/Morphologie/Syntax/Phonetik|Lehre vom Handeln mit Sprache/Pragmatik/Syntax/Morphologie`,
};
/** [{ from, word: the description, forms: [term, wrong, wrong] }] */
export const MORE_TERMS = Object.entries(ROWS).flatMap(([from, rows]) => rows.split(/\s*\n\s*|\|/).map((row) => { const [word, ...forms] = row.split('/'); return { from: Number(from), word, forms }; }));
/** What the terms mean that are only offered as wrong answers. */
export const MORE_OTHERS = { Lyrik: 'Dichtung in Versen', Epik: 'erzählende Dichtung', Hochsprache: 'die Sprache, die überall gilt', 'weiße Taube': 'Zeichen für Frieden', 'rote Rose': 'Zeichen für Liebe' };
