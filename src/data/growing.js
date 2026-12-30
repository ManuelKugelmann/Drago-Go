// The chapters on growing up, in the exercise book about nature (owner, 2026-12-29: always there). Facts of school books and what one can do, in words alone: no pictures of people, no dragon beside them.
// Nobody is asked about their own body or feelings. Their questions are asked nowhere else in the game and no answer is counted, stored or told (src/lessons/quiet.js); what stands here is told to parents, too (credits.js).
// Topics by class: LehrplanPLUS Bayern (Heimat- und Sachunterricht, Natur und Technik) and the state's guidelines for family and sexuality education. What to do online: klicksafe.de. Written by us, a step has at most 120 letters.
//   { name, primary | older: { steps: [...], asks: [[question, right, [three wrong ones], why], ...] } }
export const GROWING_SUBJECT = 'growing';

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
};
