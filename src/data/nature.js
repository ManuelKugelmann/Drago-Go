// What the garden asks at its work: Heimat- und Sachunterricht 1 to 4 and Natur und Technik 5 to 7 (LehrplanPLUS Bayern, the areas "Tiere, Pflanzen,
// Lebensräume", "Luft, Wasser, Wetter", "Biologie", "Licht"). Older children get the last band.
//   NATURE[work][band] = [[question, right, [wrong ones], why], ...]   work: at which work in the garden it is asked; why: said after the answer, right or not
// The first two wrong ones are the nearest: a question with only two or three answers takes them.
export const BANDS = { primary: [1, 2], middle: [3, 4], five: [5, 5], older: [6, 13] };

export const NATURE = {
    sow: {
        primary: [
            ['Was braucht ein Samen, damit er keimt?', 'Wasser und Wärme', ['Salz und Kälte', 'Steine und Wind', 'nur Dunkelheit'], 'Das Wasser lässt ihn quellen, die Wärme weckt ihn auf.'],
            ['Was wächst zuerst aus dem Samen?', 'die Wurzel', ['das Blatt', 'die Blüte', 'die Frucht', 'der Zweig'], 'Sie hält die Pflanze fest und holt Wasser aus der Erde.'],
            ['Wie reist der Samen vom Löwenzahn?', 'mit dem Wind', ['mit dem Bach', 'mit der Schnecke', 'gar nicht'], 'Jeder Samen hängt an einem kleinen Schirm und fliegt davon.'],
            ['Was wird aus einer Eichel?', 'eine Eiche', ['eine Buche', 'eine Tanne', 'ein Apfelbaum', 'eine Rose'], 'In der Eichel steckt der Samen der Eiche.'],
        ],
        middle: [
            ['Wann steckt man Tulpenzwiebeln in die Erde?', 'im Herbst', ['im Sommer', 'im Mai', 'bei Frost im Januar'], 'Sie brauchen den kalten Winter, dann blühen sie im Frühling.'],
            ['Welcher Boden hält Wasser am längsten?', 'Lehm', ['Sand', 'Kies', 'Splitt'], 'Er besteht aus sehr feinen Körnchen. Zwischen ihnen bleibt das Wasser hängen.'],
            ['Warum vergräbt das Eichhörnchen Nüsse?', 'als Vorrat', ['zum Spielen', 'als Bett', 'damit sie weich werden'], 'Findet es nicht alle wieder, wächst dort vielleicht ein Haselstrauch.'],
            ['Aus welchem Getreide ist Popcorn?', 'Mais', ['Weizen', 'Hafer', 'Roggen', 'Gerste'], 'Das Wasser im Korn wird zu Dampf, und das Korn platzt auf.'],
            ['Was legt man für neue Kartoffeln in die Erde?', 'eine Knolle', ['eine Blüte', 'ein Blatt', 'einen Stängel'], 'Aus den Augen der Knolle wachsen Triebe. Alles Grüne an der Kartoffel ist giftig.'],
        ],
        five: [
            ['Wie heißt es, wenn Pollen auf die Narbe kommt?', 'Bestäubung', ['Befruchtung', 'Keimung', 'Verdunstung', 'Atmung'], 'Danach wächst ein Schlauch bis zur Eizelle. Erst dort ist die Befruchtung.'],
            ['Wo entsteht der Pollen?', 'im Staubblatt', ['im Fruchtblatt', 'im Kelchblatt', 'im Kronblatt', 'in der Wurzel'], 'Die Staubbeutel an seinem Ende sind voll davon.'],
            ['Welche Pflanze bestäubt der Wind?', 'die Hasel', ['der Kirschbaum', 'der Klee', 'der Salbei', 'die Rose'], 'Ihre Kätzchen geben sehr viel Pollen ab. Insekten braucht sie nicht.'],
            ['Was wird aus dem Fruchtknoten?', 'die Frucht', ['das Blatt', 'die Wurzel', 'der Pollen'], 'Und aus den Samenanlagen darin werden die Samen.'],
        ],
        older: [
            ['Was braucht ein Bohnensamen zum Keimen nicht?', 'Licht', ['Sauerstoff', 'Wasser', 'Wärme'], 'In der Erde ist es dunkel. Licht braucht erst die junge Pflanze.'],
            ['Was steckt in jedem Bohnensamen?', 'ein Embryo mit Vorrat', ['eine fertige Blüte', 'nur Wasser', 'eine reife Frucht'], 'Der Embryo ist die winzige Pflanze. Die Schale schützt ihn.'],
            ['Wie vermehrt sich die Erdbeere ohne Samen?', 'mit Ausläufern', ['mit Zapfen', 'mit Pollen', 'mit Sporen'], 'An langen Trieben wachsen neue Pflanzen mit demselben Erbgut.'],
            ['Welche Frucht verbreitet der Wind?', 'die vom Ahorn', ['die Klette', 'die Kirsche', 'die Vogelbeere', 'die Eichel'], 'Ihr Flügel dreht sich wie ein Propeller, so bleibt sie lange in der Luft.'],
        ],
    },
    water: {
        primary: [
            ['Wann gießt du im Sommer am besten?', 'früh am Morgen', ['mittags in der Sonne', 'wenn es regnet', 'nie'], 'In der Mittagshitze verdunstet viel, bevor die Pflanze trinkt.'],
            ['Womit trinkt eine Blume?', 'mit der Wurzel', ['mit der Blüte', 'mit dem Samen', 'mit dem Stachel'], 'Von dort steigt das Wasser durch den Stängel nach oben.'],
            ['Woran siehst du, dass eine Blume Durst hat?', 'Die Blätter hängen.', ['Sie wird größer.', 'Sie duftet.', 'Sie bekommt Früchte.'], 'Ohne Wasser werden die Blätter schlaff.'],
            ['Wer kommt bei Regen gern heraus?', 'die Schnecke', ['der Schmetterling', 'die Biene', 'die Eidechse'], 'Ihre Haut muss immer feucht bleiben.'],
        ],
        middle: [
            ['Wohin geht die Pfütze, wenn die Sonne scheint?', 'in die Luft', ['in den Mond', 'in die Blumen', 'nirgendwohin'], 'Das Wasser verdunstet: Es wird zu Wasserdampf, den man nicht sieht. Ein Teil versickert auch.'],
            ['Woraus ist eine Wolke?', 'aus Wassertröpfchen', ['aus Rauch', 'aus Watte', 'aus Staub'], 'Hoch oben ist es kalt. Dort wird aus Wasserdampf wieder Wasser oder Eis.'],
            ['Bei wie viel Grad gefriert Wasser?', 'bei 0 °C', ['bei 10 °C', 'bei 20 °C', 'bei 37 °C', 'bei 100 °C'], 'Dann wird es zu Eis. Bei 100 °C kocht es.'],
            ['Mit welchem Wasser sparst du beim Gießen?', 'mit Regenwasser', ['mit Leitungswasser', 'mit Mineralwasser', 'mit Meerwasser'], 'Es kostet nichts, und das Trinkwasser bleibt für uns.'],
        ],
        five: [
            ['Wie heißt es, wenn Dampf wieder flüssig wird?', 'Kondensieren', ['Verdampfen', 'Schmelzen', 'Erstarren'], 'Du siehst es am kalten Fenster: Es beschlägt.'],
            ['Wo sind die Teilchen im Eis?', 'fest auf ihren Plätzen', ['weit verstreut', 'frei verschiebbar', 'nur am Rand'], 'Sie zittern ein wenig. Im flüssigen Wasser gleiten sie aneinander vorbei.'],
            ['Was löst sich in Wasser?', 'Zucker', ['Öl', 'Sand', 'Wachs', 'Kork'], 'Die Wasserteilchen schieben sich zwischen die Zuckerteilchen.'],
            ['Was macht eine Kläranlage?', 'Sie reinigt Abwasser.', ['Sie macht Strom.', 'Sie salzt Wasser.', 'Sie kühlt Flüsse.'], 'Rechen, Becken und Bakterien holen den Schmutz heraus.'],
        ],
        older: [
            ['Wodurch gibt ein Blatt Wasserdampf ab?', 'durch Spaltöffnungen', ['durch Wurzelhaare', 'durch Staubbeutel', 'durch die Rinde'], 'Meist liegen sie auf der Unterseite. Bei Trockenheit schließen sie sich.'],
            ['Was macht die Oberfläche der Wurzel so groß?', 'die Wurzelhaare', ['die Keimblätter', 'die Blattadern', 'die Rinde'], 'Durch die vielen feinen Härchen nimmt sie viel mehr Wasser auf.'],
            ['Was zieht das Wasser im Baum nach oben?', 'die Verdunstung am Blatt', ['der Wind', 'die Schwerkraft', 'das Mondlicht'], 'Wo oben Wasser fortgeht, rückt von unten welches nach.'],
            ['Welche Pflanze hält Trockenheit gut aus?', 'die Hauswurz', ['der Rohrkolben', 'die Seerose', 'das Springkraut'], 'Sie speichert Wasser in ihren dicken Blättern.'],
        ],
    },
    harvest: {
        primary: [
            ['Was wächst unter der Erde?', 'die Karotte', ['die Gurke', 'die Tomate', 'der Apfel', 'die Kirsche'], 'Wir essen die Wurzel. Nur das Grün schaut oben heraus.'],
            ['Was ist im Juni reif?', 'die Erdbeere', ['der Kürbis', 'die Walnuss', 'die Quitte'], 'Kürbis, Walnuss und Quitte gibt es erst im Herbst.'],
            ['Von welchem Tier kommt die Wolle?', 'vom Schaf', ['von der Kuh', 'vom Huhn', 'vom Schwein', 'von der Ente'], 'Es wird geschoren wie beim Friseur. Die Wolle wächst nach.'],
            ['Woraus macht man Mehl?', 'aus Getreide', ['aus Milch', 'aus Äpfeln', 'aus Gras', 'aus Sand'], 'Die Mühle mahlt die Körner ganz fein.'],
        ],
        middle: [
            ['Was macht man aus Milch?', 'Butter', ['Honig', 'Marmelade', 'Nudeln', 'Senf'], 'Wird Sahne lange geschlagen, klumpt das Fett zusammen.'],
            ['Welches Obst wächst bei uns in Bayern?', 'die Zwetschge', ['die Mango', 'die Banane', 'die Ananas', 'die Dattel'], 'Was hier wächst, muss nicht weit fahren.'],
            ['Was essen wir vom Blumenkohl?', 'die Blütenknospen', ['die Wurzel', 'die Samen', 'die Rinde'], 'Lässt man ihn stehen, blüht er gelb.'],
            ['Welche Zahl hat ein Ei aus Freilandhaltung?', 'die 1', ['die 3', 'die 2', 'die 7'], '0 heißt Bio, 1 Freiland, 2 Bodenhaltung, 3 Käfig.'],
            ['Woraus machen Bienen Honig?', 'aus Nektar', ['aus Wachs', 'aus Erde', 'aus Harz'], 'Sie holen ihn aus Blüten und bestäuben sie dabei.'],
        ],
        five: [
            ['Welcher Nährstoff steckt vor allem in Kartoffeln?', 'Kohlenhydrate', ['Fett', 'Eiweiß', 'Salz'], 'Es ist Stärke: Energie für Muskeln und Gehirn.'],
            ['Welche Pflanze ist ein Kreuzblütler?', 'der Raps', ['der Klee', 'die Rose', 'die Tulpe', 'der Salbei'], 'Seine vier Kronblätter stehen über Kreuz.'],
            ['Was geht dem Boden bei jeder Ernte verloren?', 'Mineralstoffe', ['Sonnenlicht', 'Sauerstoff', 'Wärme'], 'Darum gibt man dem Beet Kompost zurück.'],
            ['Was sind die Körnchen auf der Erdbeere?', 'kleine Nüsse', ['Pollen', 'Blüten', 'Zucker'], 'Für Pflanzenkundige ist die Erdbeere eine Sammelnussfrucht.'],
        ],
        older: [
            ['Was nimmt die Pflanze zur Fotosynthese aus der Luft?', 'Kohlenstoffdioxid', ['Stickstoff', 'Wasserstoff', 'Helium'], 'Mit Wasser und Licht wird daraus Traubenzucker. Sauerstoff wird frei.'],
            ['Was speichert die Kartoffel in der Knolle?', 'Stärke', ['Chlorophyll', 'Sauerstoff', 'Pollen'], 'Sie entsteht aus Traubenzucker und reicht bis zum nächsten Frühling.'],
            ['Welcher Rohstoff wächst nach?', 'Holz', ['Erdöl', 'Kohle', 'Erdgas', 'Kupfer'], 'Kohle, Erdöl und Erdgas sind in Millionen Jahren aus Lebewesen entstanden.'],
            ['Von wem stammt das Hausschwein ab?', 'vom Wildschwein', ['vom Dachs', 'vom Hirsch', 'vom Flusspferd'], 'Menschen wählten über Jahrtausende die passenden Tiere aus: Das ist Züchtung.'],
        ],
    },
    clear: {
        primary: [
            ['Wer schläft im Winter im Laubhaufen?', 'der Igel', ['der Storch', 'der Hecht', 'das Reh'], 'Lass einen Haufen für ihn liegen!'],
            ['Welche Pflanze brennt auf der Haut?', 'die Brennnessel', ['der Klee', 'das Gänseblümchen', 'der Löwenzahn'], 'Ihre Haare pieksen wie Nadeln. Viele Raupen fressen sie gern.'],
            ['Was macht der Regenwurm im Beet?', 'Er lockert die Erde.', ['Er sammelt Honig.', 'Er frisst Steine.', 'Er fängt Fliegen.'], 'Durch seine Gänge kommen Luft und Wasser zu den Wurzeln.'],
            ['Wer frisst Blattläuse?', 'der Marienkäfer', ['die Biene', 'der Hase', 'der Schmetterling'], 'Er ist ein fleißiger Helfer im Garten.'],
        ],
        middle: [
            ['Was wird aus dem Laub im Wald?', 'Humus', ['Sand', 'Lehm', 'Kalk'], 'Asseln, Würmer und Pilze machen daraus fruchtbare Erde.'],
            ['Was darf auf den Kompost?', 'Apfelschalen', ['Plastik', 'Glas', 'Alufolie'], 'Was gewachsen ist, wird wieder zu Erde.'],
            ['Was schlüpft aus dem Ei vom Marienkäfer?', 'eine Larve', ['ein kleiner Käfer', 'eine Kaulquappe', 'eine Fliege'], 'Sie frisst sich groß, verpuppt sich und wird erst dann ein Käfer.'],
            ['Welcher Nadelbaum wird im Winter kahl?', 'die Lärche', ['die Fichte', 'die Tanne', 'die Kiefer', 'die Eibe'], 'Vorher leuchten ihre Nadeln goldgelb.'],
        ],
        five: [
            ['Wer frisst totes Laub?', 'die Assel', ['die Spinne', 'der Maulwurf', 'der Marienkäfer'], 'Sie ist ein Krebstier und mag es feucht, denn sie atmet mit Kiemen.'],
            ['Warum trägt der Wind nackte Erde fort?', 'Keine Wurzel hält sie.', ['Sie ist zu warm.', 'Sie ist zu nass.', 'Sie ist zu hell.'], 'Das heißt Erosion. Hecken und Pflanzendecken schützen davor.'],
            ['Welcher Boden lässt Wasser am schnellsten durch?', 'Sandboden', ['Lehmboden', 'Tonboden', 'Moorboden'], 'Zwischen den groben Körnern sind große Lücken.'],
            ['Was gibt Kompost den Pflanzen?', 'Mineralstoffe', ['Licht', 'Chlorophyll', 'Samen'], 'Bodenlebewesen setzen sie beim Zersetzen frei.'],
        ],
        older: [
            ['Wovon leben viele Pilze im Wald?', 'von toten Pflanzen', ['von Licht', 'von Steinen', 'nur von Regen'], 'Pilze haben kein Chlorophyll. Sie zersetzen und machen Stoffe wieder frei.'],
            ['Wie kommt der Igel über den Winter?', 'mit Winterschlaf', ['mit Kältestarre', 'mit Winterruhe', 'im Süden'], 'Herzschlag und Körpertemperatur sinken. So reicht sein Fett bis zum Frühling.'],
            ['Wie kommt die Eidechse über den Winter?', 'in Kältestarre', ['im Winterschlaf', 'in Winterruhe', 'im Süden'], 'Sie ist wechselwarm: Ihr Körper wird so kalt wie der Boden.'],
            ['Wie kommt das Eichhörnchen über den Winter?', 'mit Winterruhe', ['mit Winterschlaf', 'in Kältestarre', 'im Süden'], 'Es schläft viel, wacht aber oft auf und frisst von seinem Vorrat.'],
        ],
    },
    build: {
        primary: [
            ['Woraus baut die Schwalbe ihr Nest?', 'aus feuchter Erde', ['aus Steinen', 'aus Muscheln', 'aus Eis'], 'Kügelchen für Kügelchen klebt sie es unter das Dach.'],
            ['Was hilft Wildbienen?', 'Holz mit Löchern', ['ein Glas mit Deckel', 'ein Eimer Wasser', 'ein Topf aus Blech'], 'Sie legen ihre Eier in die Röhren und verschließen sie.'],
            ['Wer brütet im Nistkasten?', 'die Meise', ['der Storch', 'die Ente', 'der Schwan'], 'Sie sucht sonst Höhlen in alten Bäumen.'],
            ['Was hat ein Baum, eine Blume aber nicht?', 'einen Stamm', ['Wurzeln', 'Blätter', 'Blüten'], 'Er ist aus Holz und trägt den Baum viele Jahre.'],
        ],
        middle: [
            ['Woran siehst du, wie alt ein gefällter Baum war?', 'an den Jahresringen', ['an den Blättern', 'an den Wurzeln', 'an der Farbe'], 'Jedes Jahr kommt außen ein Ring dazu.'],
            ['Welches Holz ist besonders hart?', 'Eiche', ['Fichte', 'Pappel', 'Kiefer'], 'Früher baute man daraus Schiffe und Fachwerk.'],
            ['Was schwimmt?', 'ein Fichtenbrett', ['ein Nagel', 'ein Ziegel', 'eine Münze'], 'Holz ist leichter als gleich viel Wasser.'],
            ['Wer baut Dämme aus Ästen?', 'der Biber', ['der Dachs', 'der Fuchs', 'die Ente'], 'So steht das Wasser hoch, und der Eingang seiner Burg liegt darunter.'],
        ],
        five: [
            ['Was hat eine Pflanzenzelle, eine Tierzelle aber nicht?', 'eine Zellwand', ['einen Zellkern', 'eine Zellmembran', 'Zellplasma'], 'Sie macht Stängel und Holz so fest.'],
            ['Was macht eine Solarzelle?', 'aus Licht Strom', ['aus Wind Strom', 'aus Strom Licht', 'aus Wasser Licht'], 'Ein Sonnenkollektor macht dagegen Wasser warm.'],
            ['Welche Energie nutzt ein Windrad?', 'die der bewegten Luft', ['die der Sterne', 'die des Schalls', 'die des Bodens'], 'Es wandelt Bewegung in elektrische Energie um.'],
            ['Warum setzt man Hecken neben Felder?', 'Sie bremsen den Wind.', ['Sie machen Licht.', 'Sie halten Regen ab.', 'Sie wärmen den Mond.'], 'So bleibt die Erde liegen, und viele Tiere finden Schutz.'],
        ],
        older: [
            ['Wer hat Vorderbeine wie Schaufeln?', 'der Maulwurf', ['der Feldhase', 'der Igel', 'die Fledermaus'], 'Er ist an das Leben im Boden angepasst, auch mit seinem samtigen Fell.'],
            ['Was sind junge Amseln?', 'Nesthocker', ['Nestflüchter', 'Larven', 'Zugvögel'], 'Sie schlüpfen nackt und blind und werden im Nest gefüttert.'],
            ['Wer ist ein Nestflüchter?', 'die Ente', ['die Meise', 'die Amsel', 'der Specht'], 'Ihre Küken schwimmen schon bald nach dem Schlüpfen.'],
            ['Womit finden Fledermäuse nachts ihren Weg?', 'mit Ultraschall', ['mit Wärmesinn', 'mit dem Geruch', 'mit Leuchten'], 'Sie rufen sehr hoch und hören das Echo.'],
        ],
    },
    pond: {
        primary: [
            ['Wer atmet unter Wasser?', 'der Fisch', ['die Ente', 'der Schwan', 'der Biber'], 'Er hat Kiemen. Die anderen müssen zum Luftholen auftauchen.'],
            ['Was hat die Ente zwischen den Zehen?', 'Schwimmhäute', ['Federn', 'Haare', 'Schuppen'], 'Damit paddelt sie wie mit Flossen.'],
            ['Welche Pflanze wächst im Teich?', 'die Seerose', ['die Sonnenblume', 'der Klee', 'die Tulpe'], 'Ihre Blätter schwimmen oben, die Wurzeln stecken im Schlamm.'],
            ['Was frisst der Frosch?', 'Fliegen', ['Gras', 'Äpfel', 'Brot'], 'Er fängt sie mit seiner klebrigen Zunge.'],
        ],
        middle: [
            ['Was schlüpft aus dem Froschlaich?', 'eine Kaulquappe', ['ein kleiner Frosch', 'ein Fisch', 'eine Raupe'], 'Erst wachsen ihr Hinterbeine, dann Vorderbeine, dann verschwindet der Schwanz.'],
            ['Womit atmet eine junge Kaulquappe?', 'mit Kiemen', ['mit der Lunge', 'mit der Nase', 'mit dem Schwanz'], 'Eine Lunge bekommt sie erst, wenn sie ein Frosch wird.'],
            ['Was ist das: Alge, Wasserfloh, Fisch, Reiher?', 'eine Nahrungskette', ['ein Kreislauf des Wassers', 'eine Familie', 'eine Jahreszeit'], 'Jeder frisst den, der vor ihm steht.'],
            ['Warum erfriert der Fisch im Winter nicht?', 'Unten friert es nicht.', ['Er hat ein Fell.', 'Er geht an Land.', 'Er wird zu Eis.'], 'Eis schwimmt oben. Am Grund ist das Wasser etwa 4 °C warm.'],
        ],
        five: [
            ['Warum schwimmt Eis?', 'Es hat weniger Dichte.', ['Es ist wärmer.', 'Es ist salzig.', 'Es ist schwerer.'], 'Ein Liter Eis wiegt weniger als ein Liter Wasser.'],
            ['Wer macht im Teich Sauerstoff?', 'die Wasserpflanzen', ['die Fische', 'die Steine', 'der Schlamm'], 'Bei Licht betreiben sie Fotosynthese.'],
            ['Womit weist man Sauerstoff nach?', 'mit einem glimmenden Span', ['mit Kalkwasser', 'mit Zucker', 'mit einem Magneten'], 'Er flammt auf. Kalkwasser zeigt Kohlenstoffdioxid.'],
            ['Was passiert, wenn viel Dünger in den Teich kommt?', 'Algen wuchern.', ['Er gefriert.', 'Er wird klar.', 'Er wird salzig.'], 'Sterben sie ab, fehlt den Fischen bald der Sauerstoff.'],
        ],
        older: [
            ['Womit spüren Fische die Strömung?', 'mit dem Seitenlinienorgan', ['mit dem Grubenorgan', 'mit Ultraschall', 'mit den Kiemen'], 'Es läuft als feine Linie an beiden Seiten entlang.'],
            ['Wie ist die Haut eines Froschs?', 'nackt und feucht', ['trocken mit Schuppen', 'mit Federn', 'mit Fell'], 'Durch sie kann er auch atmen.'],
            ['Wer ist wechselwarm?', 'der Molch', ['die Ente', 'der Otter', 'der Biber'], 'Seine Körpertemperatur ändert sich mit der Umgebung.'],
            ['Wie heißt der Wandel von der Kaulquappe zum Frosch?', 'Metamorphose', ['Fotosynthese', 'Züchtung', 'Bestäubung'], 'Aus einem Tier mit Kiemen und Schwanz wird eines mit Lunge und Beinen.'],
        ],
    },
    weather: {
        primary: [
            ['Womit misst man, wie warm es ist?', 'mit dem Thermometer', ['mit dem Lineal', 'mit der Waage', 'mit der Uhr'], 'Bei null Grad gefriert das Wasser.'],
            ['Was tust du bei einem Gewitter?', 'ins Haus gehen', ['unter einen Baum gehen', 'baden', 'auf einen Hügel steigen'], 'Blitze schlagen gern in hohe Dinge und ins Wasser ein.'],
            ['Wann sind die Tage am längsten?', 'im Sommer', ['im Winter', 'im Herbst', 'im Frühling'], 'Im Juni ist es am längsten hell.'],
            ['Was braucht ein Regenbogen?', 'Sonne und Regen', ['Schnee und Wind', 'Mond und Sterne', 'Nebel und Nacht'], 'Die Tropfen zerlegen das Sonnenlicht in seine Farben.'],
        ],
        middle: [
            ['Was ist Nebel?', 'eine Wolke am Boden', ['Rauch', 'kalter Staub', 'Atem der Bäume'], 'Er besteht aus vielen winzigen Wassertropfen.'],
            ['Der Rauch zieht nach Osten. Woher kommt der Wind?', 'aus Westen', ['aus Osten', 'aus Norden', 'aus Süden'], 'Ein Wind heißt nach der Richtung, aus der er kommt.'],
            ['Wasser verdunstet und steigt auf. Was kommt dann?', 'Wolken entstehen.', ['Das Meer wird leer.', 'Der Bach fließt bergauf.', 'Es wird Nacht.'], 'Aus ihnen fällt Regen, und der Kreislauf beginnt von vorn.'],
            ['Worin misst man Regen?', 'in Millimetern', ['in Grad', 'in Gramm', 'in Stunden'], 'Ein Millimeter Regen ist ein Liter auf einem Quadratmeter.'],
        ],
        five: [
            ['Welches Gas ist am meisten in der Luft?', 'Stickstoff', ['Sauerstoff', 'Kohlenstoffdioxid', 'Wasserstoff'], 'Etwa 78 von 100 Teilen. Sauerstoff sind es 21.'],
            ['Womit misst man den Luftdruck?', 'mit dem Barometer', ['mit dem Thermometer', 'mit dem Kompass', 'mit dem Lineal'], 'Fällt er schnell, kommt oft Regen und Wind.'],
            ['Wann steht die Sonne mittags am höchsten?', 'im Juni', ['im März', 'im Oktober', 'im Dezember'], 'Dann ist der Schatten der Sonnenuhr mittags am kürzesten.'],
            ['Was schützt am besten vor Sonnenbrand?', 'Schatten', ['nasse Haut', 'Wind', 'kaltes Wasser'], 'Die UV-Strahlen spürt man nicht. Auch Hut, Hemd und Sonnencreme helfen.'],
        ],
        older: [
            ['Warum zieht die Schwalbe im Herbst fort?', 'Ihr fehlen Insekten.', ['Ihr fehlt Schnee.', 'Sie sucht Eis.', 'Sie wird müde.'], 'In Afrika findet sie auch in unserem Winter genug zu fressen.'],
            ['Was hält Vögel im Winter warm?', 'Luft im Gefieder', ['Winterschlaf', 'kaltes Blut', 'nasse Federn'], 'Sie plustern sich auf. Luft leitet Wärme schlecht.'],
            ['Wann kann es eine Sonnenfinsternis geben?', 'bei Neumond', ['bei Vollmond', 'bei Halbmond', 'nur im Winter'], 'Dann kann der Mond genau zwischen Sonne und Erde stehen.'],
            ['Warum sieht ein Blatt grün aus?', 'Es wirft Grün zurück.', ['Es schluckt nur Grün.', 'Es leuchtet selbst.', 'Es ist voll Wasser.'], 'Rotes und blaues Licht nimmt das Chlorophyll auf.'],
            ['Wohin wächst eine Pflanze am Fenster?', 'zum Licht', ['vom Licht weg', 'nach unten', 'zur Heizung'], 'Das heißt Phototropismus. Dreh sie ab und zu!'],
        ],
    },
};
