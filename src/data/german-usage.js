// Rows for the German task kinds about using the language: idioms, relative pronouns, writing apart or together, arguments, kinds of text (wired up in tasks/german-1-4.js and german-5-13.js), written for this game.
const rowsOf = (from, field, list, more = {}) => list.split('|').map((row) => { const [asked, ...forms] = row.split('/'); return { [field]: asked, forms, from, ...more }; });
const grouped = (group, from, list) => list.split('|').map((text) => ({ text, group, from }));

// What is meant, then two readings that take the words literally or guess.
export const IDIOMS = [
    ...rowsOf(4, 'word', 'die Ohren spitzen/genau zuhören/sich waschen/laut singen|jemandem die Daumen drücken/Glück wünschen/ihm wehtun/ihn begrüßen|Tomaten auf den Augen haben/etwas übersehen/hungrig sein/krank sein|'
        + 'die Nase voll haben/genug haben/Schnupfen haben/neugierig sein|einen Frosch im Hals haben/heiser sein/Tiere mögen/satt sein|Schwein haben/Glück haben/reich sein/Hunger haben|im siebten Himmel sein/glücklich sein/hoch fliegen/weit weg sein|'
        + 'jemanden auf den Arm nehmen/ihn veräppeln/ihn tragen/ihn trösten|einen Bärenhunger haben/sehr hungrig sein/Bären mögen/Honig essen|Lampenfieber haben/aufgeregt sein/krank sein/Licht brauchen|unter vier Augen/nur zu zweit/mit Brille/vor allen Leuten|'
        + 'am Ball bleiben/weitermachen/Fußball spielen/stehen bleiben|kalte Füße bekommen/Angst bekommen/frieren/krank werden|mit dem linken Fuß aufstehen/mürrisch sein/hinken/früh aufstehen|die Katze aus dem Sack lassen/etwas verraten/Tiere füttern/etwas suchen|'
        + 'große Augen machen/staunen/schlecht sehen/müde sein|Schmetterlinge im Bauch haben/verliebt sein/satt sein/Blumen mögen|wie ein Murmeltier schlafen/tief schlafen/laut schnarchen/kaum schlafen|ein Angsthase sein/ängstlich sein/schnell laufen/Möhren mögen|'
        + 'nur Bahnhof verstehen/nichts verstehen/Zug fahren/gut zuhören|jemandem ein Loch in den Bauch fragen/ihn viel fragen/ihn verletzen/ihn kitzeln|aus einer Mücke einen Elefanten machen/stark übertreiben/Tiere zaubern/ein Tier malen|'
        + 'kein Blatt vor den Mund nehmen/offen reden/leise sprechen/nichts essen|Hummeln im Hintern haben/nicht stillsitzen/gestochen werden/Honig mögen|etwas im Schlaf können/es sehr gut können/davon träumen/es nie schaffen|'
        + 'eine Leseratte sein/gern lesen/Bücher anknabbern/Tiere mögen|die Beine in die Hand nehmen/schnell laufen/turnen/Schuhe suchen|sich die Beine in den Bauch stehen/lange warten/Sport machen/zu viel essen|etwas auf dem Herzen haben/Sorgen haben/krank sein/etwas tragen|'
        + 'die Zähne zusammenbeißen/tapfer sein/viel kauen/böse schauen'),
    ...rowsOf(5, 'word', 'ins Fettnäpfchen treten/etwas Dummes sagen/schmutzig werden/hinfallen|auf dem Schlauch stehen/nichts verstehen/Blumen gießen/müde sein|den Kopf verlieren/in Panik geraten/etwas vergessen/hinfallen|ein Auge zudrücken/nicht streng sein/schlafen/schlecht sehen|'
        + 'Hals über Kopf/sehr eilig/auf dem Kopf/ganz langsam|aus allen Wolken fallen/überrascht sein/abstürzen/nass werden|die Flinte ins Korn werfen/aufgeben/jagen gehen/ernten|den Nagel auf den Kopf treffen/völlig recht haben/sich wehtun/etwas bauen|'
        + 'etwas auf die lange Bank schieben/es aufschieben/es aufräumen/es verkaufen|ins kalte Wasser springen/etwas Neues wagen/baden gehen/sich erkälten|den Faden verlieren/nicht weiterwissen/schlecht nähen/etwas suchen|sich ein Herz fassen/Mut fassen/krank werden/sich verlieben|'
        + 'grünes Licht geben/etwas erlauben/etwas verbieten/etwas anmalen|zwei Fliegen mit einer Klappe schlagen/beides auf einmal/Insekten jagen/laut klatschen|sich etwas hinter die Ohren schreiben/es sich gut merken/es aufmalen/es vergessen|'
        + 'jemandem einen Korb geben/ihn abweisen/ihm Obst schenken/mit ihm einkaufen|den Gürtel enger schnallen/sparen müssen/sich umziehen/zu viel essen|alles auf eine Karte setzen/viel riskieren/Karten spielen/verreisen|ins Schwarze treffen/genau recht haben/im Dunkeln sein/schmutzig werden|'
        + 'Wind von etwas bekommen/davon erfahren/frieren/umgeweht werden|ein alter Hase sein/sich gut auskennen/langsam laufen/Möhren mögen|im selben Boot sitzen/Gleiches erleben/zusammen rudern/gern angeln|den Kopf in den Sand stecken/Probleme meiden/am Strand spielen/etwas suchen'),
    ...rowsOf(6, 'word', 'auf großem Fuß leben/viel Geld ausgeben/viel wandern/weit weg wohnen|reinen Tisch machen/alles klären/Essen holen/etwas bauen|jemandem reinen Wein einschenken/die Wahrheit sagen/ihn einladen/ihm danken|Öl ins Feuer gießen/Streit verschärfen/etwas kochen/etwas löschen|'
        + 'das fünfte Rad am Wagen sein/überflüssig sein/Auto fahren/sehr schnell sein|jemandem ein Dorn im Auge sein/ihn stören/ihm helfen/ihn verletzen|um den heißen Brei herumreden/nicht offen reden/beim Essen reden/laut streiten|etwas an die große Glocke hängen/es allen erzählen/es läuten lassen/es hoch aufhängen|'
        + 'jemandem den Rücken stärken/ihn unterstützen/ihn massieren/ihn wegschicken|jemandem einen Bären aufbinden/ihn anschwindeln/ihn beschenken/ihn festhalten|etwas durch die Blume sagen/es nur andeuten/etwas schenken/es laut rufen|den Teufel an die Wand malen/Schlimmes erwarten/Bilder malen/laut schimpfen'),
    ...rowsOf(7, 'word', 'sich mit fremden Federn schmücken/fremdes Lob ernten/sich verkleiden/Vögel fangen|Eulen nach Athen tragen/Überflüssiges tun/weit verreisen/Tiere retten|sein Licht unter den Scheffel stellen/zu bescheiden sein/Strom sparen/früh schlafen|'
        + 'den Ast absägen, auf dem man sitzt/sich schaden/Holz holen/hoch klettern|etwas aus dem Ärmel schütteln/es leicht schaffen/sich ausziehen/es verstecken|die Kirche im Dorf lassen/nicht übertreiben/gern zu Hause sein/etwas abreißen|das Handtuch werfen/aufgeben/abtrocknen/schwimmen gehen'),
];

// Proverbs: whole sentences with something to learn from them, all of them old and nobody's. What is right comes first, then what the words alone would say. No full stop at the end: they stand inside a question.
export const PROVERBS = [
    ...rowsOf(6, 'word', 'Übung macht den Meister/Wer übt, wird gut/Nur Meister üben/Üben nützt nichts|Ohne Fleiß kein Preis/Streng dich an/Alles ist teuer/Fleiß kostet Geld|Aller Anfang ist schwer/Neues fällt schwer/Fang nie etwas an/Nimm das Schwerste'
        + '|Lügen haben kurze Beine/Lügen fliegen auf/Lügner sind klein/Lügner laufen weg|Viele Köche verderben den Brei/Zu viele stören/Brei ist ungesund/Köche essen viel'
        + '|Wer andern eine Grube gräbt, fällt selbst hinein/Bosheit rächt sich/Graben ist schwer/Löcher sind tief|Der Apfel fällt nicht weit vom Stamm/Kinder wie Eltern/Obst ist gesund/Äpfel rollen weit'
        + '|Es ist noch kein Meister vom Himmel gefallen/Jeder muss lernen/Fliegen ist schwer/Meister irren nie|Morgenstund hat Gold im Mund/Steh früh auf/Putz die Zähne/Such nach Gold'
        + '|Ende gut, alles gut/Der Schluss zählt/Alles hört auf/Nichts ist gut|Aus Schaden wird man klug/Aus Fehlern lernen/Mach viel kaputt/Kluge irren nie|Irren ist menschlich/Jeder macht Fehler/Tiere irren nie/Alle lügen gern'
        + '|Erst die Arbeit, dann das Vergnügen/Pflicht geht vor/Arbeit macht Spaß/Spiel zuerst|Einem geschenkten Gaul schaut man nicht ins Maul/Nimm es dankbar an/Pferde beißen gern/Kauf dir ein Pferd'
        + '|Wer nicht wagt, der nicht gewinnt/Trau dich ruhig/Spiel nie um Geld/Du verlierst immer|Vorsicht ist besser als Nachsicht/Pass vorher auf/Schau nie zurück/Trag eine Brille'
        + '|Der frühe Vogel fängt den Wurm/Sei früh dran/Vögel sind hungrig/Vögel schlafen nie|Viele Hände, schnelles Ende/Hilfe spart Zeit/Wasch die Hände/Hör bald auf'),
    ...rowsOf(7, 'word', 'Es ist nicht alles Gold, was glänzt/Der Schein trügt/Gold ist teuer/Putz alles blank|Wer zuletzt lacht, lacht am besten/Warte das Ende ab/Lachen ist gesund/Lach immer leise'
        + '|Wo ein Wille ist, ist auch ein Weg/Wer will, der kann/Geh immer zu Fuß/Nimm eine Karte|Stille Wasser sind tief/Still, aber oho/Bade nie im See/Wasser ist leise'
        + '|Wer rastet, der rostet/Bleib in Bewegung/Öl hilft bei Rost/Mach viele Pausen|In der Kürze liegt die Würze/Sag es knapp/Nimm viel Salz/Iss nur wenig|Geteiltes Leid ist halbes Leid/Teil deinen Kummer/Teile dein Brot/Leid zählt doppelt'
        + '|Kleinvieh macht auch Mist/Kleines zählt auch/Tiere sind lästig/Fege den Stall|Steter Tropfen höhlt den Stein/Dranbleiben wirkt/Regen macht nass/Steine sind hart'
        + '|Reden ist Silber, Schweigen ist Gold/Sei auch mal still/Silber ist schöner/Rede immer laut|Gleich und gleich gesellt sich gern/Ähnliches zieht an/Alle sind gleich/Rechne noch mal'
        + '|Gegensätze ziehen sich an/Anderes reizt uns/Zieh dich warm an/Streit tut gut|Alte Liebe rostet nicht/Zuneigung bleibt/Gold rostet nicht/Liebe ist selten|Eile mit Weile/Hetz dich nicht/Lauf schneller/Komm zu spät'
        + '|Kommt Zeit, kommt Rat/Warte ruhig ab/Kauf eine Uhr/Frag sofort jeden|Kleider machen Leute/Aussehen wirkt/Nähen ist wichtig/Leute kaufen viel|Andere Länder, andere Sitten/Dort ist es anders/Bleib zu Hause/Reisen ist teuer'),
];

// The word at the head of a relative clause: the noun before it says which gender, the question which case.
const relative = (rule, from, list) => rowsOf(from, 'text', list, { rule });
export const RELATIVES = [
    ...relative('relativeWho', 6, 'Das ist der Hund, ___ immer bellt./der/den/dem|Die Frau, ___ dort steht, ist Ärztin./die/der/das|Das Kind, ___ lacht, heißt Emil./das/der/dem|Ich mag Bücher, ___ spannend sind./die/der/den|Der Zug, ___ kommt, fährt nach Ulm./der/den/dem|'
        + 'Die Blume, ___ hier blüht, duftet./die/der/den|Das Rad, ___ dort steht, ist neu./das/die/den|Der Mann, ___ winkt, ist mein Opa./der/den/dem|Das ist die Katze, ___ gern schläft./die/der/das|Kinder, ___ singen, sind fröhlich./die/der/denen|Der Stern, ___ dort leuchtet, ist fern./der/den/das'),
    ...relative('relativeWhom', 6, 'Der Film, ___ wir sahen, war lustig./den/der/dem|Die Suppe, ___ Papa kocht, ist heiß./die/der/das|Das Buch, ___ ich lese, ist dick./das/der/dem|Der Ball, ___ du wirfst, ist rot./den/der/das|Die Bilder, ___ Mia malt, sind bunt./die/der/denen|'
        + 'Der Apfel, ___ ich esse, ist sauer./den/der/dem|Das ist der Weg, ___ wir nehmen./den/der/dem|Der Brief, ___ sie schrieb, ist weg./den/der/dem|Der Baum, ___ wir pflanzten, wächst./den/der/dem|Das Lied, ___ wir singen, ist alt./das/die/dem|Die Jacke, ___ ich trage, ist warm./die/der/den|'
        + 'Der Berg, ___ wir sehen, ist hoch./den/der/dem'),
    ...relative('relativeToWhom', 6, 'Der Freund, ___ ich half, ist hier./dem/den/der|Die Frau, ___ ich danke, ist nett./der/die/den|Das Kind, ___ ich vorlese, hört zu./dem/das/den|Die Leute, ___ ich half, winken./denen/die/den|Der Hund, ___ ich folge, ist schnell./dem/den/der|'
        + 'Die Oma, ___ das Haus gehört, lacht./der/die/den|Der Bus, mit ___ ich fahre, ist voll./dem/den/der|Die Stadt, in ___ ich wohne, ist alt./der/die/den|Das Haus, in ___ wir leben, ist gelb./dem/das/der|Freunde, mit ___ ich spiele, sind da./denen/die/der|'
        + 'Der Stuhl, auf ___ ich sitze, wackelt./dem/den/der|Das Bett, in ___ ich schlafe, ist weich./dem/das/den'),
    ...relative('relativeWhose', 7, 'Der Mann, ___ Hut fehlt, sucht ihn./dessen/deren/der|Die Frau, ___ Sohn hier ist, wartet./deren/dessen/die|Das Kind, ___ Rad kaputt ist, geht heim./dessen/deren/das|Der Baum, ___ Äste brachen, steht noch./dessen/deren/dem|Die Katze, ___ Fell glänzt, schnurrt./deren/dessen/der|'
        + 'Die Leute, ___ Hund bellt, sind nett./deren/dessen/denen|Das Dorf, ___ Kirche alt ist, ist klein./dessen/deren/dem'),
];

// Attributes: the answer, then two other parts of the same sentence, so all three choices stand in it. What stands behind its noun must make no sense alone in front ("Aus Rom kam der Brief" does): the child is told to try that. What comes after "sein" (ist neu) is none.
export const ATTRIBUTES = [
    ...relative('attributeBefore', 6, 'Der kleine Drache schläft heute./kleine/heute/schläft|Mia isst gern süße Kirschen./süße/gern/isst|Ein lauter Knall weckte uns nachts./lauter/nachts/uns|Morgen wandern wir zum alten Schloss./alten/morgen/wandern'
        + '|Die alte Uhr tickt leise./alte/leise/tickt|Papa kocht schnell eine heiße Suppe./heiße/schnell/kocht|Der neue Nachbar grüßt freundlich./neue/freundlich/grüßt|Ida trägt heute eine rote Mütze./rote/heute/trägt'
        + '|Das müde Kind gähnt laut./müde/laut/gähnt|Im tiefen Wald ruft laut ein Uhu./tiefen/laut/ruft|Der Zug fährt durch einen langen Tunnel./langen/fährt/Tunnel|Opa repariert geduldig das kaputte Rad./kaputte/geduldig/repariert'
        + '|Der Hund trinkt gierig frisches Wasser./frisches/gierig/trinkt|Der fleißige Biber arbeitet nachts./fleißige/nachts/arbeitet|Nachts leuchtet der volle Mond hell./volle/hell/leuchtet'),
    ...relative('attributeOwner', 6, 'Das Fahrrad meiner Tante ist neu./meiner Tante/neu/das Fahrrad|Die Blätter des Baumes fallen bald./des Baumes/bald/die Blätter|Der Hund des Nachbarn bellt oft./des Nachbarn/oft/bellt'
        + '|Wir hören das Rauschen des Meeres./des Meeres/wir/hören|Das Dach der Schule ist undicht./der Schule/undicht/das Dach|Morgen ist das Fest der Drachen./der Drachen/morgen/das Fest'
        + '|Die Farbe der Blüte lockt Bienen an./der Blüte/Bienen/die Farbe|Der Anfang des Films war lustig./des Films/lustig/der Anfang|Tom kennt den Namen des Flusses./des Flusses/Tom/kennt'
        + '|Die Stimme der Sängerin klingt hell./der Sängerin/hell/die Stimme|Am Ende des Weges steht ein Turm./des Weges/ein Turm/steht|Omas Kuchen schmeckt uns immer./Omas/immer/uns'),
    ...relative('attributeBehind', 6, 'Das Haus am See gehört Oma./am See/Oma/gehört|Der Mann mit dem Bart winkt uns./mit dem Bart/uns/winkt|Die Brücke über den Fluss ist alt./über den Fluss/alt/die Brücke|Der Weg zur Burg endet am Tor./zur Burg/am Tor/endet'
        + '|Die Tür zum Keller klemmt seit gestern./zum Keller/seit gestern/klemmt|Die Reise nach Rom beginnt am Montag./nach Rom/am Montag/beginnt|Das Buch über Wale liegt im Regal./über Wale/im Regal/liegt'
        + '|Das Kleid mit Punkten gehört Mia./mit Punkten/Mia/gehört|Der Baum am Tor ist eine Eiche./am Tor/eine Eiche/ist|Die Angst vor Spinnen verging schnell./vor Spinnen/schnell/verging'
        + '|Das Kind auf der Schaukel heißt Paul./auf der Schaukel/Paul/heißt|Der Vogel im Käfig ist ein Papagei./im Käfig/ein Papagei/ist|Die Lust auf Eis wächst im Sommer./auf Eis/im Sommer/wächst'),
    ...relative('attributeClause', 6, 'Der Hund, der bellt, ist klein./der bellt/klein/der Hund|Das Kind, das lacht, heißt Emil./das lacht/Emil/heißt|Die Frau, die singt, ist berühmt./die singt/berühmt/die Frau'
        + '|Der Apfel, den du isst, ist sauer./den du isst/sauer/der Apfel|Das Boot, das dort liegt, ist leck./das dort liegt/leck/das Boot|Die Stadt, in der wir wohnen, wächst./in der wir wohnen/wächst/die Stadt'
        + '|Der Drache, der schläft, schnarcht./der schläft/schnarcht/der Drache|Das Lied, das Mia summt, ist alt./das Mia summt/alt/das Lied|Der Bus, der jetzt kommt, ist voll./der jetzt kommt/voll/der Bus'),
];

// Apart or together. Only what has one spelling: nothing like "infrage / in Frage".
const written = (rule, list) => rowsOf(7, 'text', list, { rule });
export const APART_OR_NOT = [
    ...written('apartNoun', 'Am Sonntag wollen wir ___./Rad fahren/radfahren/Radfahren|Sie kann gut ___./Klavier spielen/klavierspielen/Klavierspielen|Mit 18 lernt er ___./Auto fahren/autofahren/Autofahren|Du musst keine ___./Angst haben/angsthaben/Angsthaben|'
        + 'Nach der Schule will ich ___./Fußball spielen/fußballspielen/Fußballspielen|Im Winter können wir ___./Ski fahren/skifahren/Skifahren|Heute möchte ich ___./Kuchen backen/kuchenbacken/Kuchenbacken|Darf ich noch ___?/Musik hören/musikhören/Musikhören|Opa will jetzt ___./Zeitung lesen/zeitunglesen/Zeitunglesen'),
    ...written('togetherAsNoun', 'Beim ___ trage ich einen Helm./Radfahren/Rad fahren/radfahren|Das ___ macht ihr Spaß./Klavierspielen/Klavier spielen/klavierspielen|Zum ___ braucht man Schnee./Skifahren/Ski fahren/skifahren|Das ___ ist hier verboten./Fußballspielen/Fußball spielen/fußballspielen|'
        + 'Beim ___ singt er gern./Autofahren/Auto fahren/autofahren|Vom ___ wird man müde./Spazierengehen/spazieren gehen/spazierengehen|Beim ___ ist sie ganz still./Zeitunglesen/Zeitung lesen/zeitunglesen'),
    ...written('apartVerbs', 'Nach dem Essen wollen wir ___./spazieren gehen/spazierengehen/Spazierengehen|Mein Bruder möchte ___./schwimmen lernen/schwimmenlernen/Schwimmenlernen|Sie will heute ___./einkaufen gehen/einkaufengehen/Einkaufengehen|Du solltest jetzt ___./schlafen gehen/schlafengehen/Schlafengehen|'
        + 'Ich will dich nicht ___./warten lassen/wartenlassen/Wartenlassen'),
    ...written('togetherFixed', 'Hast du ___ gehört?/irgendetwas/irgend etwas/Irgendetwas|Kennt ihn hier ___?/irgendjemand/irgend jemand/Irgendjemand|Das wird ihm noch ___./leidtun/leid tun/Leid tun|Sie will am Kurs ___./teilnehmen/teil nehmen/Teil nehmen|'
        + 'Das Fest soll morgen ___./stattfinden/statt finden/Statt finden|Auf dem See kann man ___./eislaufen/eis laufen/Eis laufen|Er kann lange ___./kopfstehen/kopf stehen/Kopf stehen|Wann wirst du ___?/heimkommen/heim kommen/Heim kommen'),
    ...written('togetherParticle', 'Ich muss es dir ___./zurückgeben/zurück geben/Zurückgeben|Wir müssen früh ___./aufstehen/auf stehen/Aufstehen|Willst du schon ___?/weggehen/weg gehen/Weggehen|Kannst du mir das ___?/vorlesen/vor lesen/Vorlesen|Sie will es ___./herausfinden/heraus finden/Herausfinden'),
    ...written('apartBe', 'Ich will pünktlich ___./da sein/dasein/Dasein|Bald wird alles ___./fertig sein/fertigsein/Fertigsein|Es soll schnell ___./vorbei sein/vorbeisein/Vorbeisein|Wir wollen auch ___./dabei sein/dabeisein/Dabeisein|Das Licht muss ___./aus sein/aussein/Aussein'),
    ...written('apartPair', 'Das stimmt ___./gar nicht/garnicht/gar Nicht|Es war ___ dunkel./auf einmal/aufeinmal/auf Einmal|Das sind ___ Leute./zu viele/zuviele/Zuviele|Ich mag Obst, ___ Birnen./vor allem/vorallem/vor Allem|___ Äpfel sind das?/Wie viele/Wieviele/Wie Viele|'
        + 'Sie war ___ da./noch nie/nochnie/noch Nie|Das ist ___ Problem./gar kein/garkein/gar Kein'),
];

// Always about the same matter: what somebody thinks, why, and one case of it.
export const ARGUMENT_NAMES = ['Behauptung', 'Begründung', 'Beispiel'];
export const MATTERS = [
    ['Hausaufgaben sollten kürzer sein.', 'Schließlich braucht jeder Zeit zum Ausruhen.', 'Gestern saß ich drei Stunden daran.'], ['Jede Klasse sollte einen Garten haben.', 'Wer selbst sät, lernt nämlich viel über Pflanzen.', 'Die 6b hat so im Mai Radieschen geerntet.'],
    ['Radfahren ist besser als Autofahren.', 'Denn Räder machen weder Lärm noch Abgase.', 'Mein Onkel fährt jeden Tag mit dem Rad zur Arbeit.'], ['Handys gehören nicht in den Unterricht.', 'Der Grund: Sie lenken vom Lernen ab.', 'Tom hat wegen eines Spiels die Aufgabe verpasst.'],
    ['Man sollte jeden Tag lesen.', 'Denn Lesen vergrößert den Wortschatz.', 'Aus einem Krimi kenne ich das Wort „Alibi“.'], ['Die Pause sollte länger sein.', 'Bewegung macht nämlich den Kopf wieder frei.', 'Nach dem Fußball heute fiel mir Mathe leicht.'],
    ['Haustiere tun Kindern gut.', 'Denn man lernt, Verantwortung zu übernehmen.', 'Mia füttert jeden Morgen ihr Kaninchen.'], ['Wir sollten weniger Plastik benutzen.', 'Der Grund: Es bleibt Jahrhunderte in der Natur.', 'Am Strand lag eine Flasche von 1998.'],
    ['Schwimmen sollte jeder lernen.', 'Denn das kann Leben retten.', 'Im Juli half Ben einem Kind aus dem See.'], ['Ein Instrument zu lernen lohnt sich.', 'Regelmäßiges Üben stärkt nämlich die Geduld.', 'Lena spielt nach einem Jahr schon im Orchester.'],
    ['Die Schule sollte später beginnen.', 'Denn viele sind so früh noch nicht wach.', 'In meiner Klasse gähnte heute um acht fast jeder.'], ['Unser Ort braucht einen Skaterplatz.', 'Auf der Straße ist es nämlich zu gefährlich.', 'Im Nachbarort waren gestern zwanzig Leute dort.'],
    ['Obst in der Pause ist eine gute Idee.', 'Denn es macht satt und enthält Vitamine.', 'Paul isst seit Mai Äpfel statt Riegel.'], ['Bibliotheken bleiben wichtig.', 'Schließlich kann dort jeder umsonst Bücher leihen.', 'Nele hat im Juli neun Romane ausgeliehen.'],
    ['Alle sollten Erste Hilfe können.', 'Im Notfall zählt nämlich jede Minute.', 'Ida hat neulich einem Radfahrer geholfen.'], ['Gemüse aus der Gegend ist die bessere Wahl.', 'Der Grund: Es hat keinen langen Weg hinter sich.', 'Der Salat vom Hof nebenan ist von heute früh.'],
];
export const ARGUMENTS = MATTERS.flatMap((matter) => matter.map((text, i) => ({ text, group: ARGUMENT_NAMES[i] })));

export const TEXT_KIND_NAMES = ['Märchen', 'Fabel', 'Sage', 'Ballade', 'Bericht', 'Anleitung'];
export const TEXT_KINDS = [
    ...grouped('Märchen', 5, '„Es war einmal eine arme Müllerin …“|Eine gute Fee erfüllt drei Wünsche.|Ein Prinz wird in einen Frosch verwandelt.|„… und wenn sie nicht gestorben sind …“|Drei Brüder müssen drei Proben bestehen.|Ein Tisch deckt sich von allein.|Der Spiegel an der Wand kann sprechen.'),
    ...grouped('Fabel', 5, 'Ein schlauer Fuchs überlistet den Raben.|Tiere reden, und am Ende steht eine Lehre.|Die Ameise sorgt vor, die Grille nicht.|Löwe und Maus helfen einander. Merke: …|Zwei Ziegen streiten und lernen daraus.|Der Wolf steht hier für die Mächtigen.'),
    ...grouped('Sage', 5, 'So bekam dieser Felsen seinen Namen.|Ein Riese soll den Berg getürmt haben.|Den Ort gibt es, den Drachen wohl nicht.|Auf dieser Burg soll ein Zwerg hausen.|Im See bei uns soll ein Wassermann wohnen.|„Seit alters erzählt man bei uns im Dorf …“'),
    ...grouped('Ballade', 7, 'Eine spannende Geschichte in Strophen|Ein Gedicht, das ein Abenteuer erzählt|Verse mit Handlung und viel Gespräch|In Reimen reitet einer durch die Nacht.|Halb Gedicht, halb Erzählung'),
    ...grouped('Bericht', 6, '„Am Montag um 8 Uhr stießen zwei Räder …“|Er nennt: wer, was, wann, wo, warum.|Sachlich, im Präteritum, ohne Gefühle|„Das Spiel endete am Samstag mit 3 : 2.“|„Die Feuerwehr war nach vier Minuten da.“'),
    ...grouped('Anleitung', 5, '„Zuerst das Blatt in der Mitte falten …“|„Mehl und Eier verrühren, dann backen.“|Schritt für Schritt: So baut man es auf.|„Schraube A in das Loch B drehen.“|Erst das Material, dann jeder Handgriff'),
];
