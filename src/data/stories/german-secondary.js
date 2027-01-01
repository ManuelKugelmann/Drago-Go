// Stories and factual texts to read in grades 5 to 13 (all of them ours); the shape is told in german-primary.js. LehrplanPLUS Bayern, Gymnasium Deutsch,
// 2 "Lesen": 5 to 7 take out and join information and read between the lines, 8 to 10 tell opinion from fact and see how a text is built,
// 11 to 13 follow a line of thought and what it leaves open.
export const GERMAN_SECONDARY = [
    { id: 'kartograf', from: 5, to: 8, place: 'encounter-mountain', title: 'Die Kartenzeichnerin', pages: [
        { say: ['Als Mira ihre Lehre bei der Kartenzeichnerin Orlanda begann, hatte sie sich Abenteuer vorgestellt.', 'Stattdessen spitzte sie drei Wochen lang Federn und rührte Tinte an.', '„Wann darf ich endlich zeichnen?“, fragte sie.', '„Sobald du mir sagen kannst, wie viele Stufen vor unserer Haustür liegen“, antwortete Orlanda, ohne aufzusehen.'], asks: [
            ['Was hatte Mira von der Lehre erwartet?', 0, 'Abenteuer', ['Ruhe', 'viel Geld', 'strenge Regeln', 'lange Ferien']],
            ['Was will Orlanda mit ihrer Antwort wohl herausfinden?', 3, 'ob Mira genau hinschaut', ['ob Mira rechnen kann', 'ob die Treppe kaputt ist', 'ob Mira pünktlich ist', 'ob Mira sie mag']],
            ['Welcher Satz zeigt, dass Mira ungeduldig ist?', 2],
        ] },
        { say: ['Mira wusste es nicht, obwohl sie diese Stufen jeden Tag zweimal ging.', 'Am nächsten Morgen zählte sie: Es waren elf, und die siebte war gesprungen.', 'Sie zählte auch die Fenster der Gasse, die Schornsteine und die Schritte bis zum Brunnen.', 'Bald konnte sie die Augen schließen und die halbe Stadt vor sich sehen.'], asks: [
            ['Wie viele Stufen sind es?', 1, 'elf', ['sieben', 'zwei', 'drei', 'zwölf']],
            ['Was ist mit der siebten Stufe?', 1, 'Sie hat einen Sprung.', ['Sie fehlt.', 'Sie ist die höchste.', 'Sie ist neu.', 'Sie ist nass.']],
            ['Welcher Satz zeigt, was das viele Zählen bewirkt hat?', 3],
        ] },
        { say: ['Dann schickte Orlanda sie ins Hochtal, das auf keiner Karte stand.', 'Der Nebel hing so dicht, dass Mira ihre eigenen Hände kaum erkannte.', 'Sie fluchte, setzte sich auf einen Stein und lauschte: links ein Bach, rechts der Wind in hohen Fichten, vor ihr nichts.', 'Vor ihr nichts – also ging sie keinen Schritt weiter.'], asks: [
            ['Warum geht Mira nicht weiter?', [2, 3], 'Dort könnte ein Abgrund sein.', ['Sie hat Hunger.', 'Der Bach ist zu tief.', 'Sie hat sich verletzt.', 'Orlanda hat es ihr streng verboten.']],
            ['Welchen Sinn benutzt Mira im Nebel?', 2, 'das Gehör', ['den Geruch', 'den Geschmack', 'den Sehsinn', 'den Tastsinn']],
            ['Was ist an dem Hochtal besonders?', 0, 'Es steht auf keiner Karte.', ['Es gibt dort Drachen.', 'Es ist immer sonnig.', 'Orlanda wohnt dort.', 'Es ist bewohnt.']],
        ] },
        { say: ['Als der Nebel aufriss, lag eine Handbreit vor ihren Stiefeln die Kante einer Schlucht.', 'Mira zeichnete sie mit ruhiger Hand.', 'Orlanda betrachtete das Blatt lange und schob ihr dann die beste Feder über den Tisch.', '„Eine gute Karte“, sagte sie, „erkennt man an den Stellen, an denen jemand stehen geblieben ist.“'], asks: [
            ['Wie zeigt Orlanda, dass sie zufrieden ist?', 2, 'Sie gibt Mira ihre beste Feder.', ['Sie lacht laut.', 'Sie zahlt ihr von nun an mehr Lohn.', 'Sie umarmt sie.', 'Sie lobt die Farben.']],
            ['Was meint Orlanda mit ihrem letzten Satz?', 3, 'Sorgfalt ist wichtiger als Eile.', ['Karten sind nie fertig.', 'Man soll oft Pause machen.', 'Schluchten sind schön.', 'Karten braucht man in den Bergen nicht.']],
            ['Wie nah war die Schlucht?', 0, 'eine Handbreit vor den Stiefeln', ['hundert Schritte entfernt', 'auf der anderen Seite des Bachs', 'weit unten im Tal', 'hinter dem Stein']],
        ] },
    ] },
    { id: 'moor', from: 5, to: 8, place: 'encounter-water', at: 80, title: 'Das Gedächtnis des Moores', pages: [
        { say: ['Ein Moor wirkt auf den ersten Blick wie ein Ort, an dem nichts geschieht.', 'In Wahrheit wächst es, allerdings nur um etwa einen Millimeter im Jahr.', 'Weil der Boden ständig nass ist, fehlt den Pflanzenresten unten der Sauerstoff.', 'Sie verrotten deshalb nicht vollständig, sondern werden zu Torf.'], asks: [
            ['Warum verrotten die Pflanzen nicht ganz?', 2, 'Es fehlt Sauerstoff.', ['Es ist zu kalt.', 'Es fehlt Wasser.', 'Es gibt zu viele Tiere.', 'Es ist zu hell.']],
            ['Wie viel wächst ein Moor ungefähr in 1000 Jahren?', 1, 'einen Meter', ['einen Zentimeter', 'zehn Zentimeter', 'zehn Meter', 'hundert Meter']],
            ['Welcher Satz beschreibt einen falschen Eindruck?', 0],
        ] },
        { say: ['In diesem Torf steckt Kohlenstoff, den die Pflanzen einst aus der Luft geholt haben.', 'Moore bedecken nur rund drei Prozent der Landfläche der Erde.', 'Sie speichern aber mehr Kohlenstoff als die Bäume aller Wälder zusammen.', 'Wird ein Moor entwässert, gelangt Luft an den Torf, und der Kohlenstoff entweicht als Kohlendioxid.'], asks: [
            ['Was passiert, wenn man ein Moor entwässert?', 3, 'Es setzt Kohlendioxid frei.', ['Es wächst schneller.', 'Es wird zu einem See.', 'Es speichert mehr Kohlenstoff.', 'Es gefriert.']],
            ['Was ist an den drei Prozent erstaunlich?', [1, 2], 'So wenig Fläche speichert so viel.', ['Früher war es weniger.', 'Wälder bedecken weniger.', 'Es gibt dort überhaupt keine Pflanzen.', 'Die Fläche wächst schnell.']],
            ['Woher kommt der Kohlenstoff im Torf?', 0, 'aus der Luft', ['aus dem Regen', 'aus Steinen', 'aus dem Meer', 'aus Fabriken']],
        ] },
        { say: ['Das saure Wasser bewahrt noch etwas anderes auf: die Vergangenheit.', 'Forscherinnen bohren lange Kerne aus dem Torf und finden darin Blütenstaub, der tausende Jahre alt ist.', 'Je tiefer eine Schicht liegt, desto älter ist sie.', 'So lässt sich ablesen, wann es Birkenwälder gab und wann die ersten Bauern Getreide säten.'], asks: [
            ['Woran erkennt man, was früher hier wuchs?', 1, 'am Blütenstaub', ['an Fußspuren', 'an alten Büchern', 'an der Farbe des Wassers', 'an Baumhöhlen']],
            ['Wo liegt die jüngste Schicht?', 2, 'ganz oben', ['ganz unten', 'in der Mitte', 'überall gleich', 'im Wasser daneben']],
            ['Was verrät eine Schicht mit Spuren von Getreide?', 3, 'Dort gab es Bauern.', ['Dort gab es kein Wasser.', 'Dort lebten Bienen.', 'Es war sehr kalt.', 'Der Wald war dicht.']],
        ] },
        { say: ['Heute werden an vielen Orten Gräben wieder zugeschüttet, damit das Wasser zurückkehrt.', 'Schon nach wenigen Jahren siedeln sich Torfmoose, Libellen und Sonnentau an.', 'Bis neuer Torf entsteht, vergehen allerdings Generationen.', 'Wer ein Moor rettet, arbeitet für Menschen, die er nie kennenlernen wird.'], asks: [
            ['Wozu schüttet man die Gräben zu?', 0, 'damit das Moor wieder nass wird', ['damit man darauf bauen kann', 'damit Bäume wachsen', 'damit keiner hineinfällt', 'damit Bauern säen können']],
            ['Was meint der letzte Satz?', 3, 'Der Nutzen zeigt sich erst viel später.', ['Die Arbeit ist sehr einsam.', 'Moore sind gefährlich.', 'Niemand dankt den Helfern für die Arbeit.', 'Die ganze Mühe lohnt sich nicht.']],
            ['Welcher Satz schränkt die gute Nachricht ein?', 2],
        ] },
    ] },
    { id: 'uhrmacher', from: 5, to: 8, place: 'game-clock', at: 10, title: 'Die geliehene Stunde', pages: [
        { say: ['In unserer Stadt gab es einen Uhrmacher, bei dem man sich Zeit leihen konnte.', 'Das klang verlockend, und so stand ich am Abend vor der Mathearbeit in seinem Laden.', '„Eine Stunde, bitte“, sagte ich.', 'Er zog ein Schubfach auf, in dem es leise tickte, und fragte: „Und wann bringst du sie zurück?“'], asks: [
            ['Warum braucht die erzählende Person Zeit?', 1, 'Sie muss noch für Mathe lernen.', ['Sie will länger schlafen.', 'Sie hat den Bus verpasst.', 'Sie will spielen.', 'Sie hat Geburtstag.']],
            ['Was will der Uhrmacher wissen?', 3, 'wann er die Stunde zurückbekommt', ['wofür die Stunde gebraucht wird', 'wie viel Geld jemand dabeihat', 'wie spät es gerade ist', 'wer morgen in den Laden kommt']],
            ['Aus welcher Sicht wird erzählt?', 2, 'Eine Person erzählt von sich selbst.', ['Der Uhrmacher erzählt.', 'Die Uhr erzählt.', 'Jemand von außen erzählt über fremde Leute.']],
        ] },
        { say: ['Daran hatte ich nicht gedacht.', '„Am Sonntag“, versprach ich schnell, denn der Sonntag war weit weg.', 'Die geliehene Stunde fühlte sich seltsam an, dünn und ein wenig zu hell, aber ich lernte darin alle Formeln.', 'Die Arbeit lief gut.'], asks: [
            ['Warum sagt die Person „am Sonntag“?', 1, 'Der Sonntag schien weit weg.', ['Sonntags hat der Laden offen.', 'Der Uhrmacher verlangt es.', 'Am Sonntag ist Ferienbeginn.', 'Sie mag den Sonntag nicht.']],
            ['Wie fühlte sich die geliehene Stunde an?', 2, 'dünn und zu hell', ['schwer und dunkel', 'ganz normal', 'kurz und laut', 'warm und weich']],
            ['Hat sich das Leihen zuerst gelohnt?', 3, 'Ja, die Arbeit lief gut.', ['Nein, die Stunde war zu kurz.', 'Nein, die Formeln fehlten.', 'Das wird nicht gesagt.']],
        ] },
        { say: ['Am Sonntag saßen wir im Garten, meine Großmutter erzählte von früher, und der Kirschkuchen war noch warm.', 'Mitten in einem Satz sprang hinter dem Fenster der Zeiger der Küchenuhr um eine Stunde vor.', 'Der Kuchen war aufgegessen, die Großmutter schon im Auto, und alle lachten über etwas, das ich nicht gehört hatte.', 'Da begriff ich, womit ich bezahlt hatte.'], asks: [
            ['Womit hat die Person bezahlt?', [1, 2, 3], 'mit einer Stunde des schönen Sonntags', ['mit einem Stück von dem guten Kuchen', 'mit Taschengeld', 'mit der guten Note aus der Schule', 'mit der Küchenuhr']],
            ['Warum versteht sie nicht, worüber alle lachen?', 2, 'Sie hat die Stunde nicht erlebt.', ['Sie hat mit dem Uhrmacher geredet.', 'Sie war im Haus.', 'Der Witz war schlecht.', 'Sie war eingeschlafen.']],
            ['Was ist das erste Zeichen dafür, dass etwas geschieht?', 1, 'Der Uhrzeiger springt.', ['Der Kuchen wird kalt.', 'Es wird dunkel.', 'Das Auto hupt.', 'Alle schweigen.']],
        ] },
        { say: ['Seitdem gehe ich an dem Laden vorbei, wenn ich spät dran bin.', 'Manchmal nickt mir der Uhrmacher durch die Scheibe zu.', 'Neulich hing ein neues Schild in der Tür: „Verlorene Zeit wird nicht ersetzt. Gefundene bitte behalten.“', 'Ich habe es mir abgeschrieben und über meinen Schreibtisch gehängt.'], asks: [
            ['Was hat die Person gelernt?', [0, 2], 'Zeit, die man leiht, fehlt später.', ['Mathe ist unwichtig.', 'Uhren gehen im Sommer oft falsch.', 'Man soll früh ins Bett.', 'Der Uhrmacher ist böse.']],
            ['Warum hängt der Spruch über dem Schreibtisch?', 3, 'als Erinnerung', ['als Schmuck', 'weil das Papier teuer war', 'als Geschenk', 'um die Wand zu flicken']],
            ['Welcher Satz zeigt, dass die Person nichts mehr leiht?', 0],
        ] },
    ] },
    { id: 'gehen', from: 8, to: 11, place: 'encounter-town', title: 'Lob der Umwege', pages: [
        { say: ['Wer sein Ziel ins Telefon tippt, bekommt den kürzesten Weg, auf die Minute genau.', 'Das ist praktisch, und niemand muss sich dafür rechtfertigen.', 'Trotzdem behaupte ich: Eine Stadt lernt nur kennen, wer sich ab und zu in ihr verläuft.', 'Der kürzeste Weg führt immer an denselben Schaufenstern vorbei.'], asks: [
            ['Welche Meinung vertritt der Text?', 2, 'Umwege lohnen sich.', ['Telefone sind schädlich.', 'Städte sind zu groß.', 'Der kürzeste Weg ist der beste.', 'Man soll zu Hause bleiben.']],
            ['Wie steht der Text zur Navigation mit dem Telefon?', [1, 2], 'Er findet sie praktisch, aber nicht ausreichend.', ['Er lehnt sie für jeden Weg völlig ab.', 'Er hält sie für ungenau.', 'Er wirbt für sie und nennt nur ihre guten Seiten.']],
            ['In welchem Satz steht die Behauptung des Textes?', 2],
        ] },
        { say: ['Dafür spricht mehr als ein Gefühl.', 'Im Hippocampus, einer kleinen Region tief im Gehirn, entsteht beim Orientieren eine Art innere Karte.', 'Bei Londoner Taxifahrern, die tausende Straßen auswendig lernen mussten, war ein Teil dieser Region vergrößert.', 'Wer nur Abbiegehinweisen folgt, beansprucht sie dagegen kaum.'], asks: [
            ['Wozu nennt der Text die Taxifahrer?', 2, 'als Beleg für seine Behauptung', ['als Gegenbeispiel', 'als Scherz', 'um London vorzustellen', 'um vor dem Beruf zu warnen']],
            ['Was entsteht im Hippocampus?', 1, 'eine innere Karte', ['ein Zeitgefühl', 'ein Bild der Straße', 'ein Abbiegehinweis', 'ein Umweg']],
            ['Wann wird der Hippocampus wenig beansprucht?', 3, 'wenn man nur Hinweisen folgt', ['wenn man sich verläuft', 'wenn man viele Straßen auswendig lernt', 'wenn man Taxi fährt', 'wenn man Karten zeichnet']],
        ] },
        { say: ['Nun lässt sich einwenden, dass nicht jeder Zeit zum Trödeln hat.', 'Wer zwei Arbeitsstellen und drei Kinder hat, wird über mein Lob der Umwege müde lächeln.', 'Der Einwand ist berechtigt.', 'Umwege sind ein Luxus, aber einer, der kein Geld kostet, sondern gelegentlich zehn Minuten.'], asks: [
            ['Was geschieht auf dieser Seite?', [0, 2], 'Der Text prüft ein Gegenargument.', ['Der Text wechselt das Thema.', 'Der Text nimmt alles zurück.', 'Der Text erzählt eine Geschichte.', 'Der Text fasst zusammen.']],
            ['Wer könnte über das Lob müde lächeln?', 1, 'Menschen mit sehr wenig Zeit', ['Taxifahrer', 'Touristen mit einem Stadtplan', 'Kinder', 'Leute ohne eigenes Telefon']],
            ['Welcher Satz gibt dem Einwand ausdrücklich recht?', 2],
        ] },
        { say: ['Vielleicht genügt eine Regel: einmal in der Woche an einer beliebigen Ecke anders abbiegen als sonst.', 'Mir hat das bisher einen Hinterhof mit Feigenbaum, eine Werkstatt für Akkordeons und einen nassen Schuh eingebracht.', 'Den Schuh erwähne ich der Ehrlichkeit halber.', 'Die Feigen waren übrigens reif.'], asks: [
            ['Welchen Ton schlägt die Seite an?', [1, 2, 3], 'augenzwinkernd', ['zornig', 'belehrend', 'traurig', 'nüchtern wie ein Bericht']],
            ['Warum wird der nasse Schuh erwähnt?', 2, 'Umwege haben auch Nachteile.', ['Es hat geregnet.', 'Schuhe sind teuer.', 'Es ist ein Rätsel.', 'Er ist der Höhepunkt.']],
            ['Was schlägt der Text vor?', 0, 'einmal in der Woche anders abzubiegen', ['nie wieder das Telefon zu benutzen', 'täglich zehn Minuten zu trödeln', 'Feigen zu pflanzen', 'jede Ecke zu zeichnen']],
        ] },
    ] },
    { id: 'raumstation', from: 8, to: 11, place: 'start-night', at: 8, title: 'Wachwechsel', pages: [
        { say: ['Um 03:12 Uhr Bordzeit meldete die Station Aurelia einen Druckabfall in Modul vier.', 'Jonna las die Zeile, trank ihren kalten Tee aus und schwebte los.', 'In elf Monaten hatte Modul vier neunmal Alarm geschlagen, und neunmal war es der Sensor gewesen.', 'Den Anzug ließ sie im Schrank.'], asks: [
            ['Warum bleibt Jonna so gelassen?', 2, 'Bisher war es immer ein Fehlalarm.', ['Sie ist noch halb im Schlaf.', 'Modul vier ist unwichtig.', 'Ihr Anzug ist kaputt.', 'Jemand anders kümmert sich schon darum.']],
            ['Welcher Satz zeigt, dass sie auf ihren Schutz verzichtet?', 3],
            ['Wo spielt die Geschichte?', [0, 1], 'auf einer Raumstation', ['in einem U-Boot', 'in einem Flugzeug', 'in einem Labor auf der Erde', 'auf einem Schiff']],
        ] },
        { say: ['Vor der Luke hielt sie inne.', 'An der Dichtung hing ein Faden aus Teeblättern, die aus ihrer Tasse entwischt sein mussten, und er bewegte sich.', 'Er zeigte auf den Spalt, ganz ruhig, wie eine Kompassnadel.', 'Sensoren irren sich, dachte Jonna, Teeblätter nicht.'], asks: [
            ['Was verraten die Teeblätter?', [1, 2], 'Luft strömt durch den Spalt.', ['Die Tasse ist undicht.', 'Es ist zu warm.', 'Die Station dreht sich.', 'Der Sensor ist kaputt.']],
            ['Womit werden die Blätter verglichen?', 2, 'mit einer Kompassnadel', ['mit einem Uhrzeiger', 'mit einer Schlange', 'mit einem Sensor', 'mit einem Pfeil']],
            ['Was denkt Jonna jetzt über den Alarm?', 3, 'Diesmal stimmt er.', ['Er ist wieder falsch.', 'Er kommt zu spät.', 'Er ist ihr gleich.', 'Er gilt nicht ihr.']],
        ] },
        { say: ['Sie weckte Teodor, und sie weckte ihn nicht freundlich.', 'Zu zweit brauchten sie vierzig Minuten, um den Riss zu flicken; er war kaum länger als ein Fingernagel.', '„Neunmal blinder Alarm“, sagte Teodor danach, „und beim zehnten Mal ziehst du den Anzug nicht an.“', 'Jonna antwortete nicht sofort.'], asks: [
            ['Was wirft Teodor Jonna vor?', 2, 'Sie hat sich an die Gefahr gewöhnt.', ['Sie hat ihn zu spät geweckt.', 'Sie hat beim Flicken zu langsam gearbeitet.', 'Sie hat Tee verschüttet.', 'Sie hat schlecht gezählt.']],
            ['Wie groß war das Leck?', 1, 'etwa wie ein Fingernagel', ['etwa wie eine Hand', 'etwa wie eine Luke', 'etwa wie eine Tasse', 'unsichtbar klein']],
            ['Wie ist die Stimmung zwischen den beiden?', [0, 2, 3], 'angespannt', ['ausgelassen', 'feierlich', 'gleichgültig']],
        ] },
        { say: ['Zerknirscht schrieb sie einen einzigen Satz ins Logbuch: „Alarm berechtigt, Bedienfehler bei der Besatzung.“', 'Dann nahm sie ein Stück Klebeband und befestigte drei Teeblätter an der Luke von Modul vier.', 'Dort hängen sie noch heute.', 'Jede neue Besatzung fragt danach, und jede bekommt dieselbe Antwort: „Das ist unser bester Sensor.“'], asks: [
            ['Wen meint Jonna mit „Besatzung“ im Logbuch?', 0, 'sich selbst', ['Teodor', 'die Bodenstation', 'die nächste Mannschaft', 'niemanden']],
            ['Warum hängen die Teeblätter noch dort?', [1, 3], 'als Mahnung, genau hinzusehen', ['weil die Luke klemmt', 'als Schmuck an der kahlen Wand', 'weil sie dort Glück bringen', 'weil keiner putzt']],
            ['Mit welchem Satz springt die Erzählung in die Gegenwart?', 2],
        ] },
    ] },
    { id: 'schwarm', from: 8, to: 11, place: 'start-dusk', at: 8, title: 'Niemand führt', pages: [
        { say: ['An Herbstabenden ziehen Stare in Wolken aus zehntausenden Vögeln über die Felder.', 'Die Wolke dehnt sich, faltet sich, schnürt sich ein, und kein Vogel stößt mit einem anderen zusammen.', 'Lange vermutete man einen Anführer oder gar Gedankenübertragung.', 'Beides ist falsch.'], asks: [
            ['Welche Erklärung gilt heute als widerlegt?', [2, 3], 'dass ein Vogel den Schwarm anführt', ['dass Stare im Herbst schwärmen', 'dass die Vögel sich sehen', 'dass der Schwarm sich dehnt und faltet']],
            ['Was ist an dem Schwarm erstaunlich?', 1, 'Es gibt keine Zusammenstöße.', ['Er ist ganz still.', 'Er fliegt nur nachts.', 'Er bleibt immer gleich groß.', 'Er fliegt im Kreis.']],
            ['Welcher Satz weist die alten Vermutungen zurück?', 3],
        ] },
        { say: ['Ein Forschungsteam aus Rom fotografierte Schwärme gleichzeitig aus mehreren Richtungen und berechnete die Lage jedes einzelnen Tieres.', 'Das Ergebnis: Jeder Star achtet auf etwa sieben Nachbarn, gleichgültig, wie weit sie entfernt sind.', 'Er gleicht Richtung und Tempo an sie an und hält Abstand.', 'Mehr ist nicht nötig.'], asks: [
            ['Worauf achtet jeder Star?', 1, 'auf etwa sieben Nachbarn', ['auf den Anführer ganz vorn', 'auf alle anderen Vögel', 'auf den Wind', 'auf den Boden']],
            ['Wozu fotografierte man aus mehreren Richtungen?', 0, 'um die Lage im Raum zu berechnen', ['um schönere Bilder zu haben', 'um die Farben der Federn zu vergleichen', 'um die Vögel nicht zu stören', 'um Fehler zu verstecken']],
            ['Was tut ein Star laut Text nicht?', [2, 3], 'einem Leittier folgen', ['Abstand halten', 'das Tempo anpassen', 'die Richtung anpassen']],
        ] },
        { say: ['Aus wenigen einfachen Regeln entsteht also ein Muster, das niemand geplant hat.', 'Fachleute nennen das Selbstorganisation.', 'Man findet sie auch bei Ameisen, bei Fischen und bei Fußgängern, die sich in einem vollen Tunnel von selbst in Spuren ordnen.', 'Taucht ein Falke auf, läuft die Nachricht in Sekundenbruchteilen durch den ganzen Schwarm.'], asks: [
            ['Was bedeutet „Selbstorganisation“ im Text?', [0, 1], 'Ordnung ohne Plan und ohne Leitung', ['Jeder arbeitet für sich allein.', 'Ein Tier organisiert die anderen.', 'Man räumt selbst auf.', 'Alle stimmen ab.']],
            ['Was zeigt das Beispiel der Fußgänger?', 2, 'Auch Menschen ordnen sich von selbst.', ['Menschen sind klüger als Stare.', 'Tunnel sind gefährlich.', 'Menschen brauchen überall Pfeile und Schilder.']],
            ['Welcher Satz nennt den Vorteil bei Gefahr?', 3],
        ] },
        { say: ['Ingenieurinnen haben die Regeln auf kleine Drohnen übertragen, die gemeinsam nach Vermissten suchen sollen.', 'Fällt eine aus, machen die übrigen weiter, denn keine ist unersetzlich.', 'Gerade darin liegt freilich auch ein Problem.', 'Wo niemand führt, ist im Ernstfall schwer zu sagen, wer die Verantwortung trägt.'], asks: [
            ['Welchen Vorteil hat ein Schwarm aus Drohnen?', 1, 'Er arbeitet weiter, wenn eine ausfällt.', ['Er ist leiser.', 'Er ist billiger als ein Suchhund.', 'Er braucht keinen Strom.', 'Er sieht im Dunkeln wie eine Eule.']],
            ['Welche Frage wirft der Text am Ende auf?', 3, 'wer verantwortlich ist', ['wie Drohnen fliegen', 'wer vermisst wird', 'ob Stare zählen können']],
            ['Welches Wort kündigt den Einwand an?', 2, '„freilich“', ['„gemeinsam“', '„gerade“', '„übrigen“', '„denn“']],
        ] },
    ] },
    { id: 'original', from: 10, to: 13, place: 'base/view-sea', title: 'Das Schiff und seine Planken', pages: [
        { say: ['Ein Schiff liegt im Hafen, und jedes Jahr wird eine morsche Planke ersetzt.', 'Nach hundert Jahren ist kein Brett mehr übrig, das beim Stapellauf dabei war.', 'Ist es noch dasselbe Schiff?', 'Die Frage ist alt, schon Plutarch stellt sie am Beispiel des Theseus-Schiffs, und sie ist weniger verschroben, als sie klingt.'], asks: [
            ['Worin besteht das Problem?', [1, 2], 'Alles wurde ersetzt, und doch soll es dasselbe Schiff sein.', ['Das Schiff ist zu alt, um noch einmal damit zu segeln.', 'Niemand weiß, wem das Schiff heute wirklich gehört.', 'Die neuen Planken halten längst nicht so lange wie die alten.', 'Plutarch hat sich geirrt.']],
            ['Wie bewertet der Text die Frage?', 3, 'Sie verdient es, ernst genommen zu werden.', ['Sie ist seit der Antike längst gelöst.', 'Sie ist ein Scherz, den sich Philosophen erlaubt haben.', 'Sie betrifft nur Seeleute und Händler.']],
            ['Wer stellte diese Frage laut Text schon früher?', 3, 'Plutarch', ['Theseus', 'ein Hafenmeister', 'Platon', 'niemand']],
        ] },
        { say: ['Wer mit Nein antwortet, muss angeben, mit welcher Planke das alte Schiff aufhörte.', 'Bei der ersten? Das wäre kleinlich.', 'Bei der letzten? Das wäre willkürlich, denn die vorletzte war kaum weniger wichtig.', 'Offenbar suchen wir eine Grenze, wo es nur einen Übergang gibt.'], asks: [
            ['Welche Schwierigkeit hat die Antwort „Nein“?', [0, 3], 'Man kann keinen genauen Zeitpunkt nennen.', ['Sie widerspricht Plutarch.', 'Sie verbietet das Reparieren.', 'Sie ist unhöflich.', 'Sie gilt nur für kleine Schiffe.']],
            ['Wozu dienen die beiden kurzen Fragen?', [1, 2], 'Sie prüfen mögliche Antworten und verwerfen sie.', ['Sie sollen den Leser verspotten.', 'Sie leiten zu einem neuen Thema über.', 'Sie werden später beantwortet.']],
            ['Welcher Satz fasst den Gedanken der Seite zusammen?', 3],
        ] },
        { say: ['Wer mit Ja antwortet, legt das Gewicht auf anderes als den Stoff: auf die Form, die Aufgabe, die lückenlose Geschichte.', 'Dann aber stelle man sich vor, jemand hätte die alten Planken aufgehoben und daraus ein zweites Schiff gebaut.', 'Nun beanspruchen beide denselben Namen.', 'Thomas Hobbes hat das Rätsel auf diese Weise verschärft.'], asks: [
            ['Was trägt Hobbes zu dem Rätsel bei?', [1, 3], 'ein zweites Schiff aus den alten Teilen', ['die Lösung', 'den Namen des Schiffs', 'eine Rechnung über die Planken', 'einen Beweis dafür, dass sich Plutarch geirrt hat']],
            ['Worauf stützt sich, wer mit Ja antwortet?', 0, 'auf Form, Aufgabe und Geschichte', ['auf das Alter des Holzes', 'auf den Preis', 'auf die Zahl der Planken', 'auf das Urteil des Hafens']],
            ['Welcher Satz nennt den Streit, der daraus entsteht?', 2],
        ] },
        { say: ['Auch unser Körper tauscht im Lauf der Jahre die meisten seiner Bausteine aus, und wir unterschreiben weiter mit demselben Namen.', 'Vielleicht ist Identität weniger eine Eigenschaft der Dinge als eine Vereinbarung darüber, was uns an ihnen wichtig ist.', 'Damit wäre das Rätsel nicht gelöst, aber verschoben.', 'Die Planken schweigen dazu; reden müssen wir.'], asks: [
            ['Welche These schlägt der Text vor?', 1, 'Identität ist eher eine Vereinbarung.', ['Identität gibt es nicht.', 'Identität steckt im Stoff.', 'Identität haben nur Lebewesen, aber keine Dinge.']],
            ['Welches Wort zeigt, dass die These vorsichtig gemeint ist?', 1, '„Vielleicht“', ['„weniger“', '„wichtig“', '„Dinge“', '„darüber“']],
            ['Was sagt der letzte Satz im übertragenen Sinn?', 3, 'Die Dinge entscheiden nicht für uns.', ['Holz kann nicht brennen.', 'Schweigen ist Gold.', 'Man soll über ungelöste Rätsel lieber schweigen.']],
        ] },
    ] },
    { id: 'uebersetzen', from: 10, to: 13, place: 'base/view-nook', title: 'Über das Übersetzen', pages: [
        { say: ['Übersetzer, so ein italienisches Wortspiel, seien Verräter: traduttore, traditore.', 'Das Hübsche daran ist, dass der Satz sich selbst beweist, denn auf Deutsch ist sein Witz dahin.', 'Der Klang lässt sich retten oder der Sinn, selten beides.', 'Wer übersetzt, entscheidet also ständig, was verloren gehen darf.'], asks: [
            ['Warum „beweist“ sich der Satz selbst?', 1, 'Sein Wortspiel geht beim Übersetzen verloren.', ['Er steht so in jedem größeren Wörterbuch.', 'Er stammt von einem Übersetzer, der es wissen muss.', 'Er ist auf Deutsch noch witziger.']],
            ['Worin besteht laut Text die Arbeit des Übersetzens?', 3, 'in Entscheidungen über Verluste', ['im Nachschlagen von Wörtern', 'im Erfinden neuer Wörter', 'im Verraten von Geheimnissen']],
            ['Was lässt sich laut Text selten zugleich bewahren?', 2, 'Klang und Sinn', ['Witz und Ernst', 'Anfang und Ende', 'Wort und Schrift']],
        ] },
        { say: ['Man kann den Text zum Leser bringen, bis nichts Fremdes mehr stört.', 'Oder man bringt den Leser zum Text und mutet ihm zu, dass es knirscht.', 'Friedrich Schleiermacher, der 1813 diese beiden Wege beschrieb, zog den zweiten vor.', 'Verlage bevorzugen bis heute meist den ersten, und wer Bücher verkaufen muss, wird ihnen das kaum verübeln.'], asks: [
            ['Welchen Weg zog Schleiermacher vor?', [1, 2], 'Der Leser soll dem Fremden begegnen.', ['Der Text soll möglichst glatt klingen.', 'Bücher sollen nicht übersetzt werden.', 'Verlage sollen entscheiden.']],
            ['Was meint „dass es knirscht“?', 1, 'Der Text liest sich ungewohnt.', ['Das Papier ist alt.', 'Der Übersetzer hat den Satz falsch verstanden.', 'Der Leser wird wütend.']],
            ['Wie steht der Text zu den Verlagen?', 3, 'Er zeigt Verständnis.', ['Er klagt sie an.', 'Er lobt sie als mutig.', 'Er erwähnt sie nicht.']],
        ] },
        { say: ['Inzwischen übersetzen Maschinen in Sekunden, und für Gebrauchsanleitungen ist das ein Segen.', 'Sie wählen, vereinfacht gesagt, was am wahrscheinlichsten ist.', 'Literatur aber lebt häufig gerade vom unwahrscheinlichen Wort.', 'Ein Gedicht, das klingt, wie Gedichte meistens klingen, hat seine Pointe bereits verspielt.'], asks: [
            ['Welchen Einwand erhebt der Text gegen Maschinen?', [1, 2], 'Sie wählen das Wahrscheinliche, Literatur oft nicht.', ['Sie sind zu langsam.', 'Sie sind schon für einfache Anleitungen unbrauchbar.', 'Sie kennen zu wenige Sprachen.']],
            ['Wo hält der Text Maschinen für nützlich?', 0, 'bei Gebrauchsanleitungen', ['bei gereimten Gedichten', 'bei langen Romanen', 'bei Wortspielen']],
            ['Welcher Satz räumt der Gegenseite etwas ein?', 0],
        ] },
        { say: ['Vielleicht ist die Klage über den Verrat ohnehin unberechtigt.', 'Ein Buch, das niemand übersetzt, bleibt zwar unverfälscht, aber auch ungelesen, jedenfalls jenseits seiner Sprachgrenze.', 'Und manche Übersetzung hat die eigene Sprache um Wendungen bereichert, ohne die wir heute nicht mehr auskämen.', 'So gesehen verrät, wer übersetzt, vor allem eines: dass es sich lohnt.'], asks: [
            ['Mit welcher Doppelbedeutung spielt der Schluss?', 3, '„verraten“ als „untreu sein“ und als „zeigen“', ['„lohnen“ als „bezahlen“ und „nützen“', '„Wendung“ als Kurve und als Ausdruck', '„eines“ als Zahl und als Wort']],
            ['Welche Folge hätte es, nichts zu übersetzen?', 1, 'Bücher blieben jenseits der Grenze ungelesen.', ['Bücher würden bei jedem Druck verfälscht.', 'Sprachen würden reicher und genauer.', 'Verlage müssten ihre Bücher sorgfältiger drucken.']],
            ['Welcher Satz nennt einen Gewinn für die eigene Sprache?', 2],
        ] },
    ] },
    { id: 'karten', from: 10, to: 13, place: 'encounter-mountain', title: 'Was Karten verschweigen', pages: [
        { say: ['Auf der Weltkarte, die in vielen Klassenzimmern hing, ist Grönland ungefähr so groß wie Afrika.', 'In Wirklichkeit passt es gut vierzehnmal hinein.', 'Gelogen hat der Zeichner nicht: Eine Kugel lässt sich nun einmal nicht flach drücken, ohne dass etwas reißt oder sich dehnt.', 'Jede Karte wählt also aus, was sie verzerrt.'], asks: [
            ['Warum verzerrt jede Weltkarte?', 2, 'Eine Kugel wird nie unverändert flach.', ['Die Zeichner arbeiten ungenau.', 'Grönland ist bis heute nicht richtig vermessen.', 'Klassenzimmer sind zu klein.']],
            ['Welche Wirkung hat der Vergleich mit Grönland?', [0, 1], 'Er macht die Verzerrung anschaulich.', ['Er lobt die alte Karte.', 'Er belegt, dass Afrika schrumpft.', 'Er wirbt für eine Reise.']],
            ['Welcher Satz fasst die These zusammen?', 3],
        ] },
        { say: ['Gerhard Mercator dachte 1569 an Seeleute, nicht an Schulkinder.', 'Auf seiner Karte ist ein gleichbleibender Kurs eine gerade Linie, und das war auf dem Meer mehr wert als richtige Flächen.', 'Als Werkzeug war sie ein Meisterwerk.', 'Als Weltbild, das man uns neben die Tafel hängte, war sie ein Missverständnis.'], asks: [
            ['Für wen war Mercators Karte gedacht?', 0, 'für Seeleute', ['für Schulen', 'für Könige', 'für Soldaten']],
            ['Welchen Vorteil bot sie?', 1, 'Ein Kurs ließ sich als Gerade zeichnen.', ['Die Flächen stimmten genau.', 'Sie war besonders klein und leicht.', 'Sie zeigte alle Straßen.']],
            ['Worin sieht der Text das Missverständnis?', 3, 'Ein Werkzeug galt als Abbild der Welt.', ['Mercator hat sich verrechnet.', 'Seeleute haben sich auf eine falsche Karte verlassen.', 'Die Karte hing zu hoch.']],
        ] },
        { say: ['Karten verschweigen auch aus Rücksicht, aus Platzmangel oder aus Kalkül.', 'Auf sowjetischen Karten waren Straßen und Flüsse mit Absicht verschoben, wie der oberste Kartograf 1988 zugab.', 'Verlage wiederum zeichnen gelegentlich eine Gasse ein, die es nicht gibt, um Abschreiber zu überführen.', 'Wer eine Karte liest, sollte darum fragen wie bei einem Zeugen: Was weiß sie, und was hat sie davon?'], asks: [
            ['Wozu dienen erfundene Gassen?', 2, 'Sie verraten, wer abgeschrieben hat.', ['Sie machen die Karte schöner.', 'Sie zeigen geplante Straßen.', 'Sie füllen leeren Platz.']],
            ['Womit wird die Karte verglichen?', 3, 'mit einem Zeugen', ['mit einem Richter', 'mit einem Verlag', 'mit einem Fluss']],
            ['Was bedeutet „aus Kalkül“?', 0, 'aus Berechnung', ['aus Versehen', 'aus Mitleid', 'aus Langeweile']],
        ] },
        { say: ['Das Telefon hat die Karte inzwischen umgedreht: Der Mittelpunkt der Welt bin jetzt ich.', 'Es zeigt mir den kürzesten Weg und die Läden, die dafür bezahlt haben.', 'Verlaufen kann ich mich kaum noch, und damit verlerne ich vielleicht auch, mich zu orientieren.', 'Manchmal falte ich deshalb wieder Papier auseinander, mitten im Wind, und bin erst einmal nirgends.'], asks: [
            ['Welche Kritik steckt im zweiten Satz?', 1, 'Werbung bestimmt mit, was gezeigt wird.', ['Die Wege sind auf Karten zu lang.', 'Karten auf dem Telefon sind ungenauer als gedruckte.', 'Telefone sind für viele zu teuer.']],
            ['Welche Befürchtung äußert der Text?', 2, 'Man verlernt, sich zu orientieren.', ['Man verläuft sich häufiger.', 'Karten werden verboten.', 'Papier wird knapp.']],
            ['Wie ist „erst einmal nirgends“ zu verstehen?', 3, 'Man muss seinen Ort selbst herausfinden.', ['Auf der Karte fehlt ausgerechnet dieser Ort.', 'Das Papier ist im Wind weggeflogen.', 'Der Weg ist seit gestern gesperrt.']],
        ] },
    ] },
];
