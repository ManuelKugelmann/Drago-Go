// Stories to read in grades 1 to 4 (all of them ours). A story: { id, from, to, place, title, pages }.
//   place   the painting over the text: public/art/<place>.webp; at: which part of it, % from its top (46)
//   a page  { say: its sentences, asks }
//   an ask  [question, at, right, [wrong ones]] – `at`: the sentence the answer stands in, or several of them
//           [question, at] – the child taps that sentence itself in the text
// The grade bands follow LehrplanPLUS Bayern, Grundschule Deutsch, "Lesen – mit Texten und weiteren Medien umgehen": in 1/2 single pieces of
// information are taken out of short texts, in 3/4 they are put together, and the child shows where something stands.
export const GERMAN_PRIMARY = [
    { id: 'mo-am-see', from: 1, to: 2, place: 'encounter-water', title: 'Mo am See', pages: [
        { say: ['Mo ist ein Drache.', 'Er wohnt am See.', 'Der See ist blau.', 'Da schwimmt ein Fisch.'], asks: [
            ['Wo wohnt Mo?', 1, 'am See', ['im Wald', 'im Turm', 'im Garten', 'auf dem Dach']],
            ['Was ist Mo?', 0, 'ein Drache', ['ein Hase', 'ein Fisch', 'ein Igel', 'ein Esel']],
            ['Welcher Satz nennt eine Farbe?', 2],
        ] },
        { say: ['Mo hat ein Boot.', 'Das Boot ist rot.', 'Mo malt eine Sonne auf das Boot.'], asks: [
            ['Welche Farbe hat das Boot?', 1, 'rot', ['blau', 'gelb', 'grün', 'lila']],
            ['Was malt Mo?', 2, 'eine Sonne', ['einen Fisch', 'ein Haus', 'einen Baum', 'ein Rad']],
            ['Welcher Satz sagt, was Mo hat?', 0],
        ] },
        { say: ['Da ruft eine Ente.', 'Sie hat ihr Nest verloren.', 'Mo hilft ihr suchen.'], asks: [
            ['Wer ruft?', 0, 'eine Ente', ['Mo', 'ein Frosch', 'ein Hund', 'eine Maus']],
            ['Was ist weg?', 1, 'das Nest', ['der Hut', 'das Boot', 'der Ball', 'die Feder']],
            ['Was macht Mo?', 2, 'Er hilft.', ['Er schläft.', 'Er lacht.', 'Er fliegt weg.', 'Er isst.']],
        ] },
        { say: ['Das Nest liegt im Schilf.', 'Die Ente ist froh.', 'Sie schenkt Mo eine Feder.'], asks: [
            ['Wo liegt das Nest?', 0, 'im Schilf', ['im Boot', 'im Sand', 'unter dem Stein', 'im Baum']],
            ['Was bekommt Mo?', 2, 'eine Feder', ['das Nest', 'ein Ei', 'einen Fisch', 'eine Blume']],
            ['Welcher Satz sagt, wie es der Ente geht?', 1],
        ] },
    ] },
    { id: 'der-schnee', from: 1, to: 2, place: 'encounter-ice', title: 'Der erste Schnee', pages: [
        { say: ['Es ist Winter.', 'Lia schaut aus der Höhle.', 'Alles ist weiß.'], asks: [
            ['Welche Jahreszeit ist es?', 0, 'Winter', ['Sommer', 'Herbst', 'Frühling']],
            ['Woraus schaut Lia?', 1, 'aus der Höhle', ['aus dem Haus', 'aus dem Auto', 'aus dem Nest', 'aus dem Zelt']],
            ['Welcher Satz sagt, welche Farbe alles hat?', 2],
        ] },
        { say: ['Der Schnee reicht nicht für ein Haus.', 'Lia baut einen Drachen aus Schnee.', 'Als Nase nimmt sie eine Möhre.', 'Die Augen sind aus Nüssen.'], asks: [
            ['Was baut Lia?', 1, 'einen Drachen', ['ein Haus', 'eine Burg', 'einen Turm', 'einen Bären']],
            ['Woraus sind die Augen?', 3, 'aus Nüssen', ['aus Schnee', 'aus Steinen', 'aus Kohle', 'aus Knöpfen']],
            ['Was ist die Nase?', 2, 'eine Möhre', ['Schnee', 'ein Ast', 'ein Apfel', 'eine Birne']],
        ] },
        { say: ['In der Nacht kommt ein Hase.', 'Er hat Hunger.', 'Am Morgen ist die Nase weg.'], asks: [
            ['Wann kommt der Hase?', 0, 'in der Nacht', ['am Mittag', 'am Morgen', 'im Sommer', 'am Abend']],
            ['Was hat der Hase?', 1, 'Hunger', ['Angst', 'Durst', 'Husten', 'Zahnweh']],
            ['Wer hat wohl die Nase gegessen?', [0, 1, 2], 'der Hase', ['Lia', 'der Schnee', 'ein Vogel', 'niemand']],
        ] },
        { say: ['Lia lacht.', 'Sie legt noch eine Möhre in den Schnee.', '„Die ist für dich, Hase!“'], asks: [
            ['Was legt Lia hin?', 1, 'eine Möhre', ['Schnee', 'eine Nuss', 'einen Ball', 'einen Hut']],
            ['Für wen ist das Geschenk?', 2, 'für den Hasen', ['für Lia', 'für den Bären', 'für das Kind', 'für die Maus']],
            ['Welcher Satz sagt, dass Lia fröhlich ist?', 0],
        ] },
    ] },
    { id: 'im-wald', from: 1, to: 2, place: 'encounter-forest', at: [0, 0, 0, 90], sky: ['lantern', 'lantern', 'lantern', 'dark'], title: 'Die Laterne im Wald', pages: [
        { say: ['Im Wald ist es dunkel.', 'Nur eine Laterne ist hell.', 'Sie hängt an einem Ast.'], asks: [
            ['Wie ist es im Wald?', 0, 'dunkel', ['hell', 'laut', 'heiß', 'nass']],
            ['Woran hängt die Laterne?', 2, 'an einem Ast', ['an der Wand', 'an einem Haus', 'am Mond', 'an einem Seil']],
            ['Welcher Satz sagt, was hell ist?', 1],
        ] },
        { say: ['Tom, der Igel, geht nach Hause.', 'Er hört ein Rascheln.', 'Tom bleibt stehen.'], asks: [
            ['Welches Tier ist Tom?', 0, 'ein Igel', ['ein Fuchs', 'ein Reh', 'ein Dachs', 'eine Eule']],
            ['Was hört Tom?', 1, 'ein Rascheln', ['ein Lied', 'einen Ruf', 'eine Glocke', 'den Regen']],
            ['Was macht Tom dann?', 2, 'Er bleibt stehen.', ['Er rennt weg.', 'Er singt.', 'Er schläft ein.', 'Er klettert hoch.']],
        ] },
        { say: ['Ist das ein Bär?', 'Nein, da raschelt ein kleiner Drache.', 'Er sucht seine Mütze.', 'Die Mütze ist grün.'], asks: [
            ['Wer raschelt da?', 1, 'ein kleiner Drache', ['ein Bär', 'der Wind', 'eine Maus', 'ein Vogel']],
            ['Was sucht er?', 2, 'seine Mütze', ['seinen Schuh', 'einen Weg', 'einen Pilz', 'die Laterne']],
            ['Welcher Satz nennt eine Farbe?', 3],
        ] },
        { say: ['Tom nimmt die Laterne.', 'Zusammen suchen sie im Moos.', 'Da liegt die Mütze!', 'In der Mütze schläft eine Maus.'], asks: [
            ['Was nimmt Tom mit?', 0, 'die Laterne', ['einen Korb', 'die Mütze', 'einen Stock', 'die Maus']],
            ['Wer schläft in der Mütze?', 3, 'eine Maus', ['Tom', 'der Drache', 'ein Käfer', 'ein Vogel']],
            ['Wo suchen sie?', 1, 'im Moos', ['in der Mütze', 'im Wasser', 'im Haus', 'auf dem Baum']],
        ] },
    ] },

    { id: 'fahrrad', from: 2, to: 3, place: 'encounter-town', title: 'Das alte Fahrrad', pages: [
        { say: ['Im Keller von Frau Berg steht ein altes Fahrrad.', 'Es ist voller Staub, und ein Reifen ist platt.', 'Drache Knox findet es trotzdem schön.', '„Darf ich es reparieren?“, fragt er.'], asks: [
            ['Wo steht das Fahrrad?', 0, 'im Keller', ['im Garten', 'auf dem Dach', 'vor der Schule', 'im Wald']],
            ['Was ist an dem Rad kaputt?', 1, 'ein Reifen', ['die Klingel', 'der Sattel', 'das Licht', 'die Kette']],
            ['Welcher Satz zeigt, dass Knox das Rad mag?', 2],
        ] },
        { say: ['Frau Berg freut sich.', 'Sie holt Flickzeug, Öl und einen Lappen.', 'Zuerst putzt Knox den Rahmen.', 'Unter dem Staub ist das Rad knallgelb!'], asks: [
            ['Was macht Knox zuerst?', 2, 'Er putzt den Rahmen.', ['Er flickt den Reifen.', 'Er ölt die Kette.', 'Er fährt los.', 'Er malt das Rad an.']],
            ['Welche Farbe hat das Rad?', 3, 'gelb', ['grau', 'rot', 'blau', 'schwarz']],
            ['Was holt Frau Berg nicht?', 1, 'eine Pumpe', ['Öl', 'Flickzeug', 'einen Lappen']],
        ] },
        { say: ['Dann klebt Knox einen Flicken auf den Reifen.', 'Aber wie kommt die Luft hinein?', 'Es gibt keine Pumpe.', 'Knox holt tief Luft und pustet. Pfffff!'], asks: [
            ['Wie kommt Luft in den Reifen?', 3, 'Knox pustet.', ['Knox klebt einen Flicken.', 'mit der Pumpe', 'mit dem Wind', 'Frau Berg pustet.']],
            ['Was fehlt ihnen?', 2, 'eine Pumpe', ['ein Flicken', 'Öl', 'ein Lappen', 'ein Reifen']],
            ['Welcher Satz ist eine Frage?', 1],
        ] },
        { say: ['Am Abend fährt Frau Berg eine Runde um den Brunnen.', 'Sie lacht und klingelt.', '„So schnell war ich seit zwanzig Jahren nicht mehr!“, ruft sie.', 'Knox fliegt neben ihr her.'], asks: [
            ['Wer fährt mit dem Rad?', 0, 'Frau Berg', ['Knox', 'ein Kind', 'niemand', 'beide zusammen']],
            ['Worum fährt sie herum?', 0, 'um den Brunnen', ['um die Schule', 'um den See', 'um das Haus', 'um den Baum']],
            ['Wie lange ist sie wohl nicht so schnell gefahren?', 2, 'zwanzig Jahre', ['zwei Jahre', 'zwölf Tage', 'einen Winter', 'zehn Jahre']],
        ] },
    ] },
    { id: 'regentag', from: 2, to: 3, place: 'encounter-meadow', sky: ['rain', 'rain', 'rain', ''], title: 'Ein Tag im Regen', pages: [
        { say: ['Seit drei Tagen regnet es.', 'Die Wiese ist eine einzige Pfütze.', 'Die Schnecken finden das wunderbar.', 'Die Grille aber sitzt unter einem Blatt und schimpft.'], asks: [
            ['Wie lange regnet es schon?', 0, 'drei Tage', ['einen Tag', 'zwei Tage', 'eine Woche', 'dreizehn Tage']],
            ['Wer mag den Regen?', 2, 'die Schnecken', ['die Grille', 'niemand', 'die Pfütze', 'alle']],
            ['Welcher Satz zeigt, wer schlechte Laune hat?', 3],
        ] },
        { say: ['„Meine Geige wird nass!“, jammert die Grille.', 'Da kommt Drache Bolle vorbei.', 'Er breitet seinen Flügel aus wie einen Schirm.', 'Nun sitzt die Grille im Trockenen.'], asks: [
            ['Worüber jammert die Grille?', 0, 'über die nasse Geige', ['über den Hunger', 'über Bolle', 'über die Schnecken', 'über die Kälte']],
            ['Was benutzt Bolle als Schirm?', 2, 'seinen Flügel', ['einen Schirm', 'ein Blatt', 'seinen Schwanz', 'einen Pilz']],
            ['Welcher Satz sagt, dass es der Grille jetzt besser geht?', 3],
        ] },
        { say: ['Zum Dank spielt die Grille ein Lied.', 'Es klingt wie Tropfen: plitsch, platsch, plitsch.', 'Ein Frosch quakt den Takt dazu.', 'Bald tanzt die ganze Wiese.'], asks: [
            ['Warum spielt die Grille?', 0, 'Sie will danke sagen.', ['Sie will üben.', 'Ihr ist kalt.', 'Der Frosch will es.', 'Sie ist allein.']],
            ['Wer macht den Takt?', 2, 'ein Frosch', ['Bolle', 'der Regen', 'die Schnecke', 'die Grille']],
            ['Wie klingt das Lied?', 1, 'wie Tropfen', ['wie ein Frosch', 'wie Donner', 'wie Wind', 'wie Glocken']],
        ] },
        { say: ['Vor lauter Tanzen merkt niemand, dass der Regen aufhört.', 'Über dem Wald steht ein Regenbogen.', 'Die Grille schaut nach oben und ist fast traurig.', '„Morgen darf es gern wieder regnen“, sagt sie.'], asks: [
            ['Was steht über dem Wald?', 1, 'ein Regenbogen', ['der Regen', 'der Mond', 'eine Wolke', 'ein Stern']],
            ['Was wünscht sich die Grille am Ende?', 3, 'neuen Regen', ['Sonne', 'eine neue Geige', 'einen Schirm', 'Schnee']],
            ['Warum merkt niemand, dass der Regen aufhört?', 0, 'Alle tanzen gerade.', ['Alle schlafen.', 'Es ist draußen viel zu dunkel.', 'Alle suchen im Wald nach Pilzen.', 'Es schneit.']],
        ] },
    ] },
    { id: 'verlorene-zahl', from: 2, to: 3, place: 'encounter-mountain', title: 'Das Echo im Berg', pages: [
        { say: ['Ida wohnt hoch oben in den Bergen.', 'Dort gibt es ein Echo.', 'Wenn Ida „Hallo“ ruft, ruft der Berg „Hallo“ zurück.', 'Das macht sie jeden Morgen.'], asks: [
            ['Wo wohnt Ida?', 0, 'in den Bergen', ['am Meer', 'im Dorf', 'auf einer Insel', 'im Wald']],
            ['Wie oft ruft Ida?', 3, 'jeden Morgen', ['jeden Abend', 'einmal im Jahr', 'nie', 'nur am Sonntag']],
            ['Welcher Satz erklärt, was ein Echo macht?', 2],
        ] },
        { say: ['Eines Tages ruft Ida wieder „Hallo“.', 'Doch der Berg bleibt still.', 'Ida ruft lauter.', 'Da sagt eine leise Stimme: „Pst, ich habe Halsweh.“'], asks: [
            ['Was ist an diesem Tag anders?', 1, 'Der Berg antwortet nicht.', ['Ida hat Halsweh.', 'Es ist Nacht.', 'Der Berg ist weg.', 'Ida ruft kein einziges Mal.']],
            ['Wer hat Halsweh?', [1, 3], 'der Berg', ['Ida', 'der Drache', 'die Mutter', 'ein Vogel']],
            ['Welcher Satz zeigt, dass Ida nicht gleich aufgibt?', 2],
        ] },
        { say: ['Ida kocht Tee aus Salbei und Honig.', 'Sie stellt den Becher an den Rand der Schlucht.', 'Am nächsten Tag ist der Becher leer.', 'Daneben liegt ein glatter weißer Stein.'], asks: [
            ['Was ist im Tee?', 0, 'Salbei und Honig', ['Milch und Zucker', 'Minze und Eis', 'Beeren und Honig', 'Salbei und Salz']],
            ['Was liegt neben dem Becher?', 3, 'ein Stein', ['Salbei', 'ein Brief', 'eine Feder', 'eine Blume']],
            ['Woran merkt Ida, dass jemand getrunken hat?', 2, 'Der Becher ist leer.', ['Der Stein ist glatt.', 'Der Tee ist kalt.', 'Der Stein ist weg.', 'Sie hört es.']],
        ] },
        { say: ['Ida nimmt den leeren Teebecher und ruft vorsichtig: „Hallo!“', '„Hallo!“, ruft der Berg, klar wie eine Glocke.', 'Und dann ruft er noch etwas, das Ida gar nicht gerufen hat.', '„Danke!“'], asks: [
            ['Wie klingt der Berg jetzt?', 1, 'wie eine Glocke', ['heiser', 'wie ein Bär', 'traurig', 'wie Donner']],
            ['Was ist an dem „Danke“ besonders?', 2, 'Ida hat es nicht gerufen.', ['Es ist sehr leise.', 'Es kommt aus dem Tal.', 'Es ist falsch.', 'Ida ruft es zweimal.']],
            ['Wofür bedankt sich der Berg wohl?', [0, 3], 'für den Tee', ['für den Stein', 'für das Lied', 'für die Glocke', 'für den Besuch der Vögel']],
        ] },
    ] },

    { id: 'nachtmarkt', from: 3, to: 5, place: 'start-night', at: 48, title: 'Der Nachtmarkt', pages: [
        { say: ['Einmal im Jahr, in der kürzesten Nacht, öffnet auf dem Marktplatz ein besonderer Markt.', 'Hier bezahlt niemand mit Geld.', 'Wer etwas haben möchte, erzählt dafür eine Geschichte, die noch keiner kennt.', 'Nele war fest entschlossen, sich in diesem Jahr einen Kompass zu holen.'], asks: [
            ['Womit bezahlt man auf dem Nachtmarkt?', [1, 2], 'mit einer Geschichte', ['mit Münzen', 'mit einem Lied', 'mit einem Kompass', 'mit Beeren']],
            ['Wann öffnet der Markt?', 0, 'in der kürzesten Nacht', ['in der längsten Nacht', 'in jeder Nacht', 'am Neujahrstag', 'jeden Samstag']],
            ['Welcher Satz sagt, was Nele sich wünscht?', 3],
        ] },
        { say: ['Der Kompass lag bei einem Drachen mit silbernem Bart.', 'Seine Nadel zeigte nicht nach Norden, sondern immer dorthin, wo jemand Hilfe brauchte.', 'Nele holte Luft und erzählte von dem Tag, an dem sie ihren Hund gefunden hatte.', '„Eine schöne Geschichte“, sagte der Drache, „aber die hast du gestern schon dem Bäcker erzählt.“'], asks: [
            ['Wohin zeigt die Nadel des Kompasses?', 1, 'zu jemandem, der Hilfe braucht', ['nach Norden', 'immer zum eigenen Zuhause', 'zum Markt', 'zu einem vergrabenen Schatz']],
            ['Warum bekommt Nele den Kompass nicht?', 3, 'Die Geschichte ist nicht neu.', ['Die Geschichte ist zu kurz.', 'Sie hat kein Geld.', 'Der Kompass ist verkauft.', 'Sie hat gelogen.']],
            ['Welcher Satz beschreibt, wie der Verkäufer aussieht?', 0],
        ] },
        { say: ['Enttäuscht setzte sich Nele auf die Stufen am Brunnen.', 'Neben ihr saß ein kleiner Junge, der leise weinte.', 'Er hatte in dem Gedränge seine Schwester verloren.', 'Nele nahm ihn an die Hand, und gemeinsam gingen sie von Stand zu Stand, bis sie das Mädchen beim Laternenmacher fanden.'], asks: [
            ['Warum weint der Junge?', 2, 'Er findet seine Schwester nicht.', ['Er ist müde.', 'Er hat sich am Knie wehgetan.', 'Er wollte den Kompass.', 'Er hat Hunger.']],
            ['Wo endet die Suche?', 3, 'beim Laternenmacher', ['am Brunnen', 'beim Zuckerbäcker', 'zu Hause', 'bei dem alten Drachen']],
            ['Wie fühlte sich Nele am Anfang der Seite?', 0, 'enttäuscht', ['stolz', 'wütend', 'gelangweilt', 'fröhlich']],
        ] },
        { say: ['Es wurde schon hell, als Nele noch einmal am Stand des Drachen vorbeikam.', '„Jetzt hast du eine Geschichte, die noch keiner kennt“, brummte er.', 'Nele erzählte von dem Jungen und seiner Schwester, und der Drache hörte bis zum letzten Wort zu.', 'Als sie nach Hause ging, zitterte in ihrer Tasche eine kleine Kompassnadel.'], asks: [
            ['Welche Geschichte erzählt Nele?', 2, 'wie sie dem Jungen geholfen hat', ['wie sie ihren Hund fand', 'wie der Markt entstand', 'ein Märchen vom Drachen', 'gar keine']],
            ['Was hat Nele am Ende in der Tasche?', 3, 'den Kompass', ['eine Laterne', 'eine Nähnadel', 'eine Münze', 'einen Brief']],
            ['Woran erkennt man, dass der Markt bald endet?', 0, 'Es wird hell.', ['Der Drache geht.', 'Es regnet.', 'Die Glocke läutet.', 'Nele ist müde.']],
        ] },
    ] },
    { id: 'biene', from: 3, to: 5, place: 'encounter-meadow', title: 'Warum tanzt die Biene?', pages: [
        { say: ['Eine Honigbiene hat eine Wiese voller Blüten entdeckt.', 'Allein kann sie den ganzen Nektar nicht holen.', 'Also fliegt sie zurück in den Stock und sagt den anderen Bescheid.', 'Aber wie macht sie das, wenn sie nicht sprechen kann?'], asks: [
            ['Warum fliegt die Biene zurück?', 2, 'Sie will den anderen Bescheid sagen.', ['Sie ist müde.', 'Es wird draußen schon Nacht.', 'Sie hat Angst.', 'Sie sucht im Stock die Königin.']],
            ['Was hat die Biene entdeckt?', 0, 'eine Wiese voller Blüten', ['einen neuen Stock', 'einen Bären', 'einen Bach', 'einen Baum voller Kirschen']],
            ['Welcher Satz sagt, warum sie Hilfe braucht?', 1],
        ] },
        { say: ['Sie tanzt!', 'Auf der dunklen Wabe läuft sie ein Stück geradeaus und wackelt dabei mit dem Hinterleib.', 'Dann kehrt sie im Bogen zurück und beginnt von vorn, einmal links herum, einmal rechts herum.', 'So entsteht eine Figur, die aussieht wie eine Acht.'], asks: [
            ['Wie sieht die Figur des Tanzes aus?', 3, 'wie eine Acht', ['wie ein Kreis', 'wie ein Stern', 'wie ein Dreieck', 'wie eine Schlange']],
            ['Wann wackelt die Biene?', 1, 'wenn sie geradeaus läuft', ['wenn sie im Bogen umkehrt', 'wenn sie fliegt', 'die ganze Zeit', 'nur am Ende des Tanzes']],
            ['Wo tanzt sie?', 1, 'auf der Wabe', ['auf der Blüte', 'in der Luft', 'vor dem Stock', 'auf einem Blatt']],
        ] },
        { say: ['Die Richtung des geraden Stücks verrät, wohin die anderen fliegen müssen.', 'Läuft die Biene senkrecht nach oben, liegt die Wiese genau in Richtung der Sonne.', 'Je länger sie wackelt, desto weiter ist der Weg.', 'Eine Sekunde Wackeln bedeutet ungefähr einen Kilometer.'], asks: [
            ['Was verrät die Richtung des geraden Stücks?', 0, 'wohin man fliegen muss', ['wie süß der Nektar ist', 'wie viele Blüten es gibt', 'wie das Wetter wird', 'wer mitfliegen soll']],
            ['Die Biene wackelt zwei Sekunden. Wie weit ist es ungefähr?', 3, 'zwei Kilometer', ['zwei Meter', 'einen halben Kilometer', 'zwanzig Kilometer', 'einen Kilometer']],
            ['Welcher Satz erklärt, was „senkrecht nach oben“ bedeutet?', 1],
        ] },
        { say: ['Der Forscher Karl von Frisch hat diese Sprache entschlüsselt.', 'Er malte Bienen winzige Farbpunkte auf den Rücken, um sie wiederzuerkennen.', 'Im Jahr 1973 bekam er dafür den Nobelpreis.', 'Seine Bienen haben davon nichts gemerkt: Sie tanzten einfach weiter.'], asks: [
            ['Wozu waren die Farbpunkte gut?', 1, 'um die Bienen wiederzuerkennen', ['um sie zu schmücken', 'um sie zu schützen', 'um sie zu zählen', 'um damit Blüten nachzumachen']],
            ['Was bekam Karl von Frisch 1973?', 2, 'den Nobelpreis', ['einen Bienenstock', 'eine Wiese', 'einen Farbkasten', 'einen Stich']],
            ['Welcher Satz ist ein kleiner Scherz?', 3],
        ] },
    ] },
    { id: 'leuchtturm', from: 3, to: 5, place: 'story-lighthouse', at: 28, title: 'Post für den Leuchtturm', pages: [
        { say: ['Auf einer winzigen Insel stand ein Leuchtturm, und darin wohnte der alte Drache Hinnerk.', 'Nacht für Nacht zündete er das Licht an, damit kein Schiff auf die Felsen fuhr.', 'Besuch bekam er nie.', 'Nur einmal in der Woche warf das Postboot einen Sack voll Zeitungen ab.'], asks: [
            ['Wozu ist das Licht da?', 1, 'Es warnt die Schiffe.', ['Es wärmt Hinnerk.', 'Es lockt Fische an.', 'Hinnerk liest dabei.', 'Es ruft das Postboot.']],
            ['Wie oft kommt das Postboot?', 3, 'einmal in der Woche', ['jeden Tag', 'einmal im Monat', 'nie', 'jede Nacht']],
            ['Welcher Satz zeigt, dass Hinnerk wohl einsam ist?', 2],
        ] },
        { say: ['Eines Morgens lag zwischen den Zeitungen ein Brief.', '„Lieber Leuchtturm“, stand darin in krakeliger Schrift, „ich sehe dich jeden Abend von meinem Fenster aus.', 'Blinkst du nur, oder zwinkerst du mir zu?“', 'Unterschrieben war er mit „Juna, 8 Jahre“.'], asks: [
            ['An wen ist der Brief gerichtet?', 1, 'an den Leuchtturm', ['an Hinnerk', 'an das Postboot', 'an Juna', 'an die Zeitung']],
            ['Woher kennt Juna den Turm?', 1, 'Sie sieht ihn vom Fenster aus.', ['Sie war schon dort.', 'Sie las von ihm in der Zeitung.', 'Hinnerk schrieb ihr.', 'Sie fährt daran vorbei.']],
            ['Wer hat den Brief geschrieben?', 3, 'ein Kind', ['ein Kapitän', 'der Postbote', 'ein Drache', 'Hinnerk selbst']],
        ] },
        { say: ['Hinnerk las den Brief siebenmal und lächelte jedes Mal.', 'Am Abend stieg er die zweihundert Stufen hinauf und legte die Klaue an den Hebel.', 'Lang, kurz, kurz, lang: So hatte das Licht noch nie geblinkt.', 'Dann wartete er und starrte auf die ferne Küste.'], asks: [
            ['Warum liest er den Brief wohl siebenmal?', 0, 'Er freut sich sehr.', ['Er kann ihn nicht lesen.', 'Ihm ist kalt.', 'Der Brief ist sehr lang.', 'Er sucht einen Fehler.']],
            ['Was ist an diesem Abend anders?', 2, 'Das Licht blinkt anders.', ['Das Licht bleibt aus.', 'Ein Schiff kommt.', 'Hinnerk schläft.', 'Es stürmt.']],
            ['Worauf wartet Hinnerk?', 3, 'auf eine Antwort von der Küste', ['auf das Boot mit der Post', 'auf den Morgen', 'auf ein Schiff aus dem Süden', 'auf den Regen']],
        ] },
        { say: ['Weit drüben, zwischen all den gelben Fenstern, ging eines aus.', 'Und an. Und aus. Und wieder an.', '„Juna!“, rief Hinnerk und lachte so laut, dass drei Möwen vom Geländer fielen.', 'Seit jener Nacht hat der Leuchtturm auf der Karte einen eigenen Vermerk: „Zwinkert gelegentlich.“'], asks: [
            ['Wer macht das Licht im Fenster an und aus?', [0, 1, 2], 'Juna', ['Hinnerk', 'die Möwen', 'der Kapitän', 'der Wind']],
            ['Wovon fallen die Möwen vom Geländer?', 2, 'vom lauten Lachen', ['vom Sturm', 'vom hellen Licht', 'vom Regen', 'vom Postboot']],
            ['Was bedeutet „gelegentlich“?', 3, 'manchmal', ['immer', 'niemals', 'jede Nacht', 'sehr schnell']],
        ] },
    ] },
    { id: 'igel-winter', from: 3, to: 5, place: 'encounter-forest', title: 'Der lange Schlaf', pages: [
        { say: ['Wenn die Tage kürzer werden, hat der Igel viel zu tun.', 'Er frisst Käfer, Würmer und Schnecken, bis er rund wie eine Kugel ist.', 'Dieses Fett ist sein Vorrat für den Winter.', 'Ein Igel, der im Herbst zu leicht ist, übersteht die kalte Zeit nicht ohne Hilfe.'], asks: [
            ['Warum frisst der Igel im Herbst so viel?', 2, 'Das Fett ist sein Vorrat.', ['Ihm ist langweilig.', 'Er will schneller laufen.', 'Er füttert seine Jungen.', 'Es gibt im Winter mehr Feinde.']],
            ['Welches Futter nennt der Text nicht?', 1, 'Nüsse', ['Käfer', 'Würmer', 'Schnecken']],
            ['Welcher Satz sagt, wann ein Igel in Not ist?', 3],
        ] },
        { say: ['Als Nest sucht er sich einen Haufen aus Laub und Zweigen.', 'Dort rollt er sich ein und fällt in den Winterschlaf.', 'Sein Körper kühlt ab, von 35 Grad auf ungefähr fünf.', 'Das Herz schlägt nur noch achtmal in der Minute statt fast zweihundertmal.'], asks: [
            ['Wie warm ist der Körper im Winterschlaf ungefähr?', 2, '5 Grad', ['35 Grad', '15 Grad', '0 Grad', '20 Grad']],
            ['Wie oft schlägt das Herz im Schlaf in einer Minute?', 3, 'achtmal', ['fünfmal', 'zweihundertmal', 'achtzigmal', 'gar nicht']],
            ['Woraus ist das Nest?', 0, 'aus Laub und Zweigen', ['aus Erde und Moos', 'aus Federn', 'aus Stroh und Steinen', 'aus Schnee']],
        ] },
        { say: ['So braucht der Igel kaum Energie.', 'Trotzdem wacht er ab und zu auf: Wenn es im Nest zu kalt wird, muss sein Körper heizen.', 'Jedes Aufwachen kostet ihn viel Fett.', 'Deshalb soll man schlafende Igel niemals stören.'], asks: [
            ['Warum soll man Igel im Winter nicht wecken?', 2, 'Aufwachen kostet sie viel Fett.', ['Sie stechen dann.', 'Sie werden böse.', 'Sie finden das Nest nicht mehr.', 'Sie fressen alles auf.']],
            ['Wann muss der Körper heizen?', 1, 'wenn es im Nest zu kalt wird', ['wenn die Sonne scheint', 'wenn der Igel frisst', 'jede Nacht', 'im Herbst']],
            ['Welcher Satz gibt einen Rat?', 3],
        ] },
        { say: ['Im April wird es wärmer, und der Igel erwacht.', 'Er hat ungefähr ein Drittel seines Gewichts verloren.', 'Hungrig macht er sich auf die Suche nach den ersten Käfern.', 'Wer ihm helfen will, lässt im Garten einen Laubhaufen liegen, und zwar das ganze Jahr.'], asks: [
            ['Wann wacht der Igel auf?', 0, 'im April', ['im Januar', 'im Juni', 'im Oktober', 'im Februar']],
            ['Ein Igel wog 900 Gramm. Wie viel hat er ungefähr verloren?', 1, '300 Gramm', ['90 Gramm', '600 Gramm', '900 Gramm', '30 Gramm']],
            ['Womit hilft man dem Igel?', 3, 'mit einem Laubhaufen', ['mit Milch', 'mit einer Decke', 'mit Nüssen', 'mit einer Lampe']],
        ] },
    ] },
    // checked 2026-12-30: the glaciers of the last ice age reached furthest about 20 000 years ago; in the Alps ice moves at most about 40 cm a day
    { id: 'findling', from: 4, to: 6, place: 'encounter-field', title: 'Der Stein, der gewandert ist', pages: [
        { say: ['Mitten auf einem Acker vor den Alpen liegt ein Stein, so groß wie ein Auto.', 'Weit und breit gibt es dort keinen Felsen, von dem er gefallen sein könnte.', 'Früher erzählten sich die Leute, ein Riese habe ihn im Zorn geworfen.', 'Solche Steine nennt man Findlinge.'], asks: [
            ['Warum wunderten sich die Leute über den Stein?', 1, 'Es gibt dort keinen Felsen.', ['Er war ganz weich.', 'Er lag jeden Tag woanders.', 'Er leuchtete in der Nacht.', 'Er war hohl.']],
            ['Wie groß ist der Stein?', 0, 'wie ein Auto', ['wie ein Ball', 'wie ein Berg', 'wie ein Schuh', 'wie ein Riese']],
            ['Welcher Satz erzählt eine alte Sage?', 2],
        ] },
        { say: ['Eine Forscherin schlägt ein kleines Stück vom Findling ab.', 'Unter dem Mikroskop sieht sie, aus welchen Körnern er besteht.', 'Genau solches Gestein kennt sie aus einem Tal in den Alpen, viele Kilometer entfernt.', 'Also muss etwas sehr Starkes den Stein hierhergetragen haben.'], asks: [
            ['Womit untersucht die Forscherin den Stein?', 1, 'mit dem Mikroskop', ['mit einer Waage', 'mit einem Magneten', 'mit einem Fernrohr', 'mit dem Thermometer']],
            ['Woher stammt der Stein?', 2, 'aus einem Tal in den Alpen', ['aus dem Meer', 'aus einer alten Burgmauer', 'vom Mond', 'aus dem Acker']],
            ['In welchem Satz zieht die Forscherin einen Schluss?', 3],
        ] },
        { say: ['Vor etwa 20 000 Jahren war es viel kälter als heute.', 'Aus den Tälern der Alpen schoben sich Gletscher weit ins flache Land.', 'Ein Gletscher ist ein Strom aus Eis und fließt bei uns langsamer als eine Schnecke, oft nur einige Zentimeter am Tag.', 'Er trägt Steine mit sich, die von den Bergen auf ihn gefallen sind.'], asks: [
            ['Wie weit fließt ein Gletscher oft an einem Tag?', 2, 'einige Zentimeter', ['einige Kilometer', 'einen halben Kilometer', 'hundert Meter', 'gar nicht']],
            ['Woher hat der Gletscher die Steine?', 3, 'Sie fielen von den Bergen.', ['Menschen legten sie darauf.', 'Er fand sie im Meer.', 'Sie wuchsen im Eis.', 'Der Wind trug sie her.']],
            ['Was ist ein Gletscher?', 2, 'ein Strom aus Eis', ['ein Berg aus Sand', 'ein tiefer See', 'eine Schnecke', 'ein großer Stein']],
        ] },
        { say: ['Als es wärmer wurde, schmolz das Eis.', 'Das Wasser lief davon, aber die schweren Steine blieben liegen, wo sie gerade waren.', 'Manche Bauern haben ihren Findling gesprengt, weil er beim Pflügen störte.', 'Andere Findlinge stehen heute unter Schutz, denn sie verraten, wie weit das Eis einmal gekommen ist.'], asks: [
            ['Warum blieben die Steine liegen?', [0, 1], 'Das Eis, das sie trug, war geschmolzen.', ['Ein Riese hielt sie mit der Hand fest.', 'Sie froren am Boden an.', 'Die Bauern brauchten sie als Zaun.', 'Der Wind hörte auf.']],
            ['Was störte manche Bauern?', 2, 'Der Stein war beim Pflügen im Weg.', ['Der Stein war zu kalt.', 'Zu viele Leute sahen ihn an.', 'Er gehörte ihnen nicht.', 'Er warf zu viel Schatten.']],
            ['Was verrät uns ein Findling?', 3, 'wie weit das Eis gekommen ist', ['wie alt der Bauer ist', 'wo ein Riese wohnte', 'wann es regnet', 'wie tief der Acker ist']],
        ] },
    ] },
    { id: 'lu-und-wind', from: 1, to: 2, place: 'encounter-field', title: 'Lu und der Wind', pages: [
        { say: ['Lu ist ein kleiner Drache.', 'Er sitzt auf dem Zaun.', 'Der Wind ist stark.'], asks: [
            ['Wo sitzt Lu?', 1, 'auf dem Zaun', ['auf dem Dach', 'im Gras', 'im Nest', 'auf dem Stein']],
            ['Wie ist der Wind?', 2, 'stark', ['klein', 'müde', 'leise', 'nass']],
            ['Welcher Satz sagt, wer Lu ist?', 0],
        ] },
        { say: ['Lu hat einen roten Hut.', 'Der Wind nimmt den Hut mit.', 'Der Hut fliegt über das Feld.'], asks: [
            ['Welche Farbe hat der Hut?', 0, 'rot', ['blau', 'grün', 'gelb', 'weiß']],
            ['Wer nimmt den Hut mit?', 1, 'der Wind', ['Lu', 'ein Vogel', 'ein Hund', 'der Regen']],
            ['Welcher Satz sagt, wohin der Hut fliegt?', 2],
        ] },
        { say: ['Lu rennt hinterher.', 'Am Bach hüpft ein Frosch.', 'Er trägt den Hut auf dem Kopf.'], asks: [
            ['Wo trägt der Frosch den Hut?', 2, 'auf dem Kopf', ['auf dem Rücken', 'am Fuß', 'im Maul', 'in der Hand']],
            ['Wo ist der Frosch?', 1, 'am Bach', ['auf dem Kopf', 'im Haus', 'auf dem Baum', 'am Zaun']],
            ['Was macht Lu?', 0, 'Er rennt.', ['Er hüpft.', 'Er schläft.', 'Er singt.', 'Er weint.']],
        ] },
        { say: ['Der Hut passt dem Frosch gut.', 'Da lacht Lu.', 'Er schenkt ihm den Hut.', 'Morgen kommt Lu wieder.'], asks: [
            ['Was schenkt Lu dem Frosch?', 2, 'den Hut', ['einen Ball', 'eine Blume', 'ein Blatt', 'ein Boot']],
            ['Wann kommt Lu wieder?', 3, 'morgen', ['heute', 'im Winter', 'nie']],
            ['Welcher Satz sagt, dass Lu fröhlich ist?', 1],
        ] },
    ] },
];
