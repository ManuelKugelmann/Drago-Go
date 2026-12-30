// The chapters on growing up, in the exercise book about nature (owner, 2026-12-29 and 30: always there; the first is open for everybody, each of the others opens with one harder question about nature, of the class it is first meant for). Facts of school books and what one can do, in words alone: no pictures of people, no dragon beside them.
// Nobody is asked about their own body or feelings. Their questions are asked nowhere else in the game and no answer is counted, stored or told (src/lessons/quiet.js); what stands here is told to parents, too (credits.js).
// Topics by class: LehrplanPLUS Bayern (Heimat- und Sachunterricht, Natur und Technik) and the state's guidelines for family and sexuality education. What to do online: klicksafe.de. Written by us, a step has at most 120 letters.
//   { name, from: the class it is first meant for and whose question opens it, none: open for all, primary | older (at least this one; only children it is written for see it): { steps: [...], asks: [[question, right, [three wrong ones], why], ...] } }
export const GROWING_SUBJECT = 'growing';

/** Where the questions come from that open a chapter: lists of data/nature.js about how plants and animals begin and grow. */
export const OPENING_WORKS = ['sow', 'bees', 'pond', 'hatching'];

/** The last words of every chapter. The number, its hours and that it costs nothing: nummergegenkummer.de, read on 2026-12-30. */
export const HELP = ['Reden hilft: mit einem Erwachsenen, dem du vertraust, oder kostenlos am Kinder- und Jugendtelefon.', 'Es hat die Nummer 116\u00a0111, Montag bis Samstag von 14 bis 20 Uhr. In großer Gefahr hilft sofort die 110.'];

export const GROWING = {
    mine: {
        name: 'Mein Körper gehört mir',
        primary: {
            steps: [
                'Dein Körper gehört dir. Du darfst sagen, was du magst und was nicht. Dein Nein gilt auch bei Erwachsenen.',
                'Hört jemand nicht auf, dann geh weg und erzähl es einem Erwachsenen, dem du vertraust.',
                'Schöne Geheimnisse machen Freude, wie ein Geschenk. Ein Geheimnis, das dich bedrückt, darfst du immer weitersagen.',
            ],
            asks: [
                ['Jemand kitzelt dich zu wild. Was hilft?', 'Laut „Stopp!“ sagen', ['Nichts sagen', 'Mitlachen', 'Die Luft anhalten'], 'Dein Stopp gilt. Hört jemand nicht auf, erzähl es einem Erwachsenen, dem du vertraust.'],
                ['Beim Raufen sagt dein Freund „Stopp“. Und du?', 'Ich höre sofort auf', ['Nur noch einmal', 'Ich lache ihn aus', 'Ich mache leiser weiter'], 'Stopp gilt für alle gleich.'],
                ['Ein Geheimnis bedrückt dich. Was hilft dir?', 'Es jemandem erzählen', ['Es für immer behalten', 'Immer daran denken', 'Warten, bis es weg ist'], 'So ein Geheimnis darfst du weitersagen. Das ist kein Petzen.'],
                ['Du erzählst es, aber keiner hört richtig zu. Was nun?', 'Es dem Nächsten erzählen', ['Nie wieder davon reden', 'Bis zum Sommer warten', 'Es allein schaffen'], 'Erzähl es so lange, bis dir jemand hilft.'],
                ['Du sagst Nein, und jemand macht trotzdem weiter. Wer ist schuld?', 'Der, der weitermacht', ['Ich', 'Wir beide', 'Niemand'], 'Du hast nichts falsch gemacht.'],
                ['Oma möchte einen Kuss, du magst gerade nicht. Was geht?', 'Lieber winken', ['Es aushalten', 'Mit ihr schimpfen', 'Dich verstecken'], 'Du kannst jemanden lieb haben und trotzdem Nein sagen.'],
            ],
        },
        older: {
            steps: [
                'Dein Körper gehört dir, auch im Netz. Niemand darf dich zu einer Berührung, einem Foto oder einem Treffen drängen.',
                'Alter, Name und Bild kann im Chat jeder erfinden. Wer Bilder will oder verlangt, dass du schweigst, meint es nicht gut.',
                'Dann antworte nicht mehr, zeig den Chat einem Erwachsenen, dem du vertraust, und blockiere. Schuld hast du nicht.',
            ],
            asks: [
                ['Jemand aus dem Chat will ein Foto von dir. Was ist klug?', 'Keins schicken', ['Nur ein einziges schicken', 'Ein altes schicken', 'Erst eins von ihm verlangen'], 'Ein Bild, das einmal weg ist, bekommst du nie sicher zurück.'],
                ['Im Chat steht: „Erzähl keinem von uns.“ Und du?', 'Ich erzähle es jemandem', ['Ich halte mich daran', 'Ich frage nach dem Grund', 'Ich lösche alles'], 'Wer will, dass du schweigst, hat selbst etwas zu verbergen.'],
                ['Im Chat steht: „Ich bin auch elf.“ Stimmt das?', 'Das kann ich nicht wissen', ['Ja, sonst stünde es nicht da', 'Ja, wenn ein Bild dabei ist', 'Ja, wenn die Person nett ist'], 'Alter, Name und Bild kann jeder erfinden.'],
                ['Jemand droht, ein Bild von dir zu zeigen. Was hilft?', 'Es einem Erwachsenen sagen', ['Noch ein Bild schicken', 'Geld bezahlen', 'Alles allein regeln'], 'Wer so droht, macht sich strafbar. Schuld hast du nicht.'],
                ['Jemand sagt leise Nein. Gilt das?', 'Ja, jedes Nein gilt', ['Nur ein lautes Nein', 'Nur mit einem Grund', 'Nur beim ersten Mal'], 'Auch wer schweigt oder sich wegdreht, hat nicht Ja gesagt.'],
                ['Du sagst Nein, und jemand macht trotzdem weiter. Wer ist schuld?', 'Wer weitermacht', ['Ich', 'Wir beide', 'Niemand'], 'Hol dir Hilfe. Du hast nichts falsch gemacht.'],
            ],
        },
    },
    taller: {
        name: 'Größer werden', from: 3,
        primary: {
            steps: [
                'In der Pubertät wird aus einem Kind nach und nach ein Erwachsener. Sie beginnt meist zwischen 8 und 14 Jahren.',
                'Man wächst schnell, an neuen Stellen wachsen Haare, die Stimme wird tiefer. Auch die Laune wechselt öfter.',
                'Bei jedem fängt es zu einer anderen Zeit an. Früher oder später: Beides kommt oft vor.',
            ],
            asks: [
                ['Wie heißt die Zeit, in der man erwachsen wird?', 'Pubertät', ['Kindheit', 'Schulzeit', 'Ferienzeit'], 'In der Pubertät verändern sich Körper und Gefühle.'],
                ['Wann beginnt die Pubertät?', 'Bei jedem anders', ['Genau am 10. Geburtstag', 'Bei allen in derselben Woche', 'Erst mit 20'], 'Bei Mädchen beginnt sie meist etwas früher als bei Jungen.'],
                ['Was wird in der Pubertät tiefer?', 'Die Stimme', ['Der Schlaf', 'Die Nase', 'Der Atem'], 'Der Kehlkopf wächst, bei Jungen besonders stark.'],
                ['Was verändert sich außer dem Körper noch?', 'Die Gefühle', ['Der Vorname', 'Die Augenfarbe', 'Der Geburtstag'], 'Mal ist man froh, mal traurig oder wütend. Das gehört dazu.'],
                ['Warum sind Kinder einer Klasse verschieden groß?', 'Jeder wächst zu seiner Zeit', ['Eins davon ist krank', 'Die Kleinen essen zu wenig', 'Die Großen schlafen länger'], 'Die einen wachsen früher, die anderen später. Auch Erwachsene sind verschieden groß.'],
            ],
        },
        older: {
            steps: [
                'Hormone sind Botenstoffe im Blut. Sie geben das Zeichen: Eierstöcke und Hoden beginnen zu arbeiten.',
                'Mädchen: Die Brust wächst, später kommt die erste Regel. Jungen: Hoden und Penis wachsen, später kommt der Samenerguss.',
                'Die Haut wird fettiger, Schweiß riecht stärker. Tägliches Waschen reicht, Pickel gehören bei vielen dazu.',
            ],
            asks: [
                ['Was gibt im Körper das Zeichen zur Pubertät?', 'Hormone', ['Vitamine', 'Muskeln', 'Rote Blutkörperchen'], 'Hormone sind Botenstoffe im Blut.'],
                ['Wo reifen die Eizellen?', 'In den Eierstöcken', ['In der Gebärmutter', 'In den Nieren', 'In der Blase'], 'Eine Frau hat meist zwei Eierstöcke.'],
                ['Wo entstehen die Samenzellen?', 'In den Hoden', ['In der Blase', 'In den Nieren', 'In der Leber'], 'Ab der Pubertät bilden sie ständig neue.'],
                ['Warum wird die Stimme tiefer?', 'Der Kehlkopf wächst', ['Die Zunge schrumpft', 'Die Lunge wird kleiner', 'Der Hals wird kürzer'], 'Mit ihm werden die Stimmlippen länger. Bei Jungen ist das besonders deutlich.'],
                ['Woher kommen viele Pickel in der Pubertät?', 'Die Haut bildet mehr Fett', ['Vom vielen Lesen', 'Vom Wachsen der Knochen', 'Vom Schwimmen'], 'Das Fett verstopft die Poren. Mit der Zeit wird es besser.'],
            ],
        },
    },
    baby: {
        name: 'Vom Ei zum Baby', from: 3,
        primary: {
            steps: [
                'Ein Baby entsteht, wenn die Samenzelle eines Mannes und die Eizelle einer Frau verschmelzen.',
                'Es wächst etwa neun Monate in der Gebärmutter. Durch die Nabelschnur bekommt es Nahrung und Sauerstoff.',
                'Bei der Geburt schiebt die Gebärmutter das Baby hinaus. Manchmal hilft ein Kaiserschnitt, dabei ist die Mutter betäubt.',
            ],
            asks: [
                ['Wo wächst ein Baby vor der Geburt?', 'In der Gebärmutter', ['Im Magen', 'In der Lunge', 'Im Darm'], 'Ihre Wand ist aus Muskeln und wächst mit.'],
                ['Wie lange wächst es dort?', 'Etwa neun Monate', ['Neun Tage', 'Drei Wochen', 'Zwei Jahre'], 'Manche kommen früher. Dann hilft ihnen die Klinik beim Wachsen.'],
                ['Wodurch bekommt es Nahrung?', 'Durch die Nabelschnur', ['Durch den Mund', 'Durch die Nase', 'Durch die Haut'], 'Wo sie war, ist später der Bauchnabel.'],
                ['Woraus entsteht ein Baby?', 'Aus Eizelle und Samenzelle', ['Aus zwei Eizellen', 'Aus zwei Samenzellen', 'Aus einem Blutstropfen'], 'Beide sind winzig. Zusammen werden sie eine einzige Zelle.'],
                ['Was hilft einem Neugeborenen besonders?', 'Wärme und Nähe', ['Viel Lärm', 'Helles Licht', 'Ein eigenes Zimmer'], 'Es muss auch oft trinken und viel schlafen.'],
            ],
        },
        older: {
            steps: [
                'Etwa einmal im Monat reift eine Eizelle. Im Eileiter kann eine Samenzelle sie befruchten.',
                'Wird sie nicht befruchtet, löst sich die Schleimhaut der Gebärmutter ab: Das ist die Regelblutung.',
                'Die befruchtete Eizelle teilt sich und nistet sich ein. Acht Wochen nach der Befruchtung sind alle Organe angelegt.',
            ],
            asks: [
                ['Was verschmilzt bei der Befruchtung?', 'Eizelle und Samenzelle', ['Zwei Eizellen', 'Zwei Samenzellen', 'Eierstock und Hoden'], 'Jede bringt die Hälfte der Erbanlagen mit.'],
                ['Wo wird die Eizelle befruchtet?', 'Im Eileiter', ['In der Gebärmutter', 'In der Blase', 'Im Eierstock'], 'Danach wandert sie in die Gebärmutter.'],
                ['Was passiert bei der Regelblutung?', 'Schleimhaut löst sich ab', ['Eine Wunde heilt', 'Eine Eizelle wird befruchtet', 'Ein Muskel reißt'], 'Sie ist keine Krankheit und kommt etwa jeden Monat.'],
                ['Was macht die Nabelschnur?', 'Sie versorgt das Kind', ['Sie hält es fest', 'Sie wärmt es', 'Sie schützt vor Stößen'], 'Durch sie kommen Nahrung und Sauerstoff zum Kind.'],
                ['Was tut die befruchtete Eizelle zuerst?', 'Sie teilt sich', ['Sie löst sich auf', 'Sie bekommt ein Herz', 'Sie wächst zu einem Ei'], 'Aus einer Zelle werden zwei, dann vier, dann acht.'],
            ],
        },
    },
    grown: {
        name: 'Erwachsen werden', from: 8, // contraception and infections belong to class 8 (guidelines for family and sexuality education, 2.2; Gym Biologie 8)
        older: {
            steps: [
                'Der Zyklus dauert meist etwa vier Wochen, anfangs oft unregelmäßig. Hormone aus Hirn und Eierstöcken steuern ihn.',
                'Kondome schützen vor Schwangerschaft und oft vor Krankheiten, die beim Sex anstecken. Pille und Spirale verhüten nur.',
                'Nur ein freies Ja ist ein Ja. Es gilt für genau das, was gemeint war, und lässt sich jederzeit zurücknehmen.',
            ],
            asks: [
                ['Welches Mittel senkt auch das Risiko, sich beim Sex anzustecken?', 'Das Kondom', ['Die Pille', 'Die Spirale', 'Der Kalender'], 'Es hält Körperflüssigkeiten zurück.'],
                ['Wogegen gibt es eine Impfung?', 'HPV', ['Pickel', 'Stimmbruch', 'Liebeskummer'], 'HP-Viren können Krebs auslösen. Empfohlen für alle Kinder von 9 bis 14 Jahren.'],
                ['Jemand sagt erst Ja und dann Nein. Was gilt?', 'Das Nein', ['Das Ja', 'Beides ein bisschen', 'Was die anderen sagen'], 'Ein Ja lässt sich jederzeit zurücknehmen.'],
                ['Jemand schickt ein intimes Bild von dir weiter. Darf man das?', 'Nein, niemals', ['Ja, als Spaß', 'Ja, unter Freunden', 'Ja, wenn es bald gelöscht wird'], 'Unter 18 ist das oft sogar mit Ja strafbar. Hol dir Hilfe. Schuld hast du nicht.'],
                ['In wen verliebt man sich?', 'Das ist verschieden', ['Nur in Leute, die alle mögen', 'Nur in jemanden aus der Klasse', 'Nur in einen Menschen im Leben'], 'In Mädchen, in Jungen, in beide oder in niemanden: Alles davon gibt es.'],
                ['Was steuert den Zyklus?', 'Hormone', ['Der Mond', 'Das Essen', 'Das Wetter'], 'Sie kommen aus Hirnanhangsdrüse und Eierstöcken.'],
            ],
        },
    },
};
