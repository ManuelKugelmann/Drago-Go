// Figures of speech, from class 9 on: what does this sentence do? The examples are the game's own choice, but for a few sayings and three lines of Schiller and Goethe.
// An example that fits other names, too, stands with them in brackets: they are never dealt as wrong answers beside it.
// Some of every kind stand in quotation marks with what goes on beside them: irony is to be known by its sense, not by its looks.
// from: the class in which the name comes up; before, nobody meets it as a wrong answer either.
const ROWS = {
    'rhetorische Frage': {
        examples: [
            ['Wer will das schon?', 'Alliteration'], 'Bin ich etwa euer Diener?', 'Ist das nicht herrlich?', 'Wer hätte das gedacht?', 'Sind wir nicht alle müde?',
            ['Wollen wir das wirklich?', 'Alliteration'], 'Wer könnte da Nein sagen?', 'Habe ich es nicht gesagt?', '„Muss das sein?“ – bei Krach', '„Habe ich Flügel?“ – in der Eile',
            '„Bin ich ein Roboter?“ – beim Putzen', 'Wer ist schon perfekt?', 'Was geht mich das an?', 'Wozu haben wir denn Regeln?', 'Wer arbeitet schon gern umsonst?',
            'Sehe ich aus, als hätte ich Zeit?', 'Was soll ich dazu noch sagen?', 'Wer möchte nicht glücklich sein?', 'Ist das etwa gerecht?', 'Kann man Glück etwa kaufen?',
            'Sollen wir einfach nur zusehen?', ['Wen wundert das noch?', 'Alliteration'], 'Haben wir denn keine Augen im Kopf?', '„Bin ich aus Zucker?“ – im Regen',
        ],
    },
    Übertreibung: {
        examples: [
            'Das habe ich tausendmal gesagt!', 'Ich warte seit einer Ewigkeit.', 'Der Koffer wiegt eine Tonne.', 'Ich könnte ein Pferd essen.', ['Das dauert ja Jahre!', 'Alliteration'],
            'Mir platzt gleich der Kopf.', ['Die ganze Welt war da.', 'Alliteration'], 'Ich habe Millionen Fragen.', '„Es dauert ewig!“ – an der Kasse', '„Ich friere zu Eis!“ – im Herbst',
            '„Das weiß die ganze Stadt!“ – im Streit', 'Dafür brauchst du ja hundert Jahre!', 'Er ist schneller als der Blitz.', 'Mein Rucksack ist schwer wie ein Haus.',
            'Das höre ich zum tausendsten Mal.', 'Sein Zimmer ist groß wie ein Fußballfeld.', 'Das kostet ja ein Vermögen!', 'Mein Bruder isst für zehn.', 'Der Weg nimmt ja gar kein Ende.',
            'Hier ist es heißer als auf der Sonne.', 'Er hat sich die Finger wund geschrieben.', 'Auf dem Tisch liegen Berge von Heften.', 'Ich habe seit Jahren nicht geschlafen.',
            '„Ich hebe gleich ab!“ – vor Freude',
        ],
    },
    Ironie: {
        from: 10, examples: [
            '„Das Wetter ist ja toll!“ – im Regen', '„Du bist ja pünktlich!“ – zu spät', '„Hier ist es ordentlich!“ – im Chaos', '„Das ging ja schnell.“ – nach Stunden',
            '„Ihr seid ja leise!“ – bei Lärm', '„Du bist ja fleißig!“ – auf dem Sofa', '„Das ist ja billig!“ – bei 900 Euro', '„Das riecht ja gut!“ – es brennt an',
            ['„Toll gemacht!“ – alles ist umgekippt', 'Ellipse'], ['„Was für ein Glück!“ – der Bus ist weg', 'Ellipse'], '„Du hast ja Geduld!“ – nach einer Sekunde',
            ['„Wie aufmerksam!“ – er hat nicht zugehört', 'Ellipse'], ['„Sehr lustig!“ – niemand lacht', 'Ellipse'], ['„Was für ein Festmahl!“ – trockenes Brot', 'Ellipse', 'Übertreibung', 'Euphemismus'],
            '„Du hast ja gute Laune!“ – er schmollt', ['„Danke für die Hilfe!“ – alle sehen nur zu', 'Ellipse'], ['„Wie gemütlich!“ – der Stuhl wackelt', 'Ellipse'],
            '„Das hat ja gut geklappt!“ – alles schief', '„Da freue ich mich aber!“ – mehr Arbeit', '„Ich bin begeistert.“ – er gähnt', ['„So ein Zufall!“ – es war geplant', 'Ellipse'],
            '„Das ist ja neu!“ – zum zehnten Mal',
        ],
    },
    Ellipse: {
        from: 10, examples: [
            'Ende gut, alles gut.', 'Je früher, desto besser.', ['Kein Kommentar.', 'Alliteration'], ['Erst die Arbeit, dann das Spiel.', 'Antithese'], 'Schnell weg hier!',
            ['Viel Lärm um nichts.', 'Antithese'], '„Fenster zu!“ – bei Durchzug', '„Einmal Pommes, bitte!“ – am Stand', '„Noch zwei Minuten!“ – am Herd', ['Wie du mir, so ich dir.', 'Antithese', 'Chiasmus'],
            ['Ohne Fleiß kein Preis.', 'Antithese'], ['Erst denken, dann reden.', 'Antithese'], ['Ein Mann, ein Wort.', 'Anapher'], 'Nichts wie hin!', '„Zwei Karten, bitte!“ – an der Kasse',
            'Licht aus, Film ab!', ['Gern geschehen.', 'Alliteration'], 'Vielleicht morgen.', 'Je später der Abend, desto schöner die Gäste.', ['Neues Spiel, neues Glück.', 'Anapher'], ['Nur noch ein Kapitel!', 'Alliteration'],
            'Weit und breit kein Mensch.', ['Und dann? Stille.', 'rhetorische Frage'], '„Alles in Ordnung?“ – nach dem Sturz',
        ],
    },
    Alliteration: {
        examples: [
            'Wilde Wellen wiegen das Boot.', 'Kleine Katzen klettern gern.', 'Bei Wind und Wetter fährt sie Rad.', 'Sie kamen mit Kind und Kegel.', 'Zehn zahme Ziegen ziehen los.',
            'Er verlor Haus und Hof.', 'Fünf freche Frösche hüpfen fort.', 'Es ging um Leib und Leben.', 'Dunkle Drachen dösen im Dorf.', 'Sie sagte es klipp und klar.', 'Das ist hier gang und gäbe.',
            'Leise Lieder liegen in der Luft.', 'Über Stock und Stein lief er heim.', ['Sie gingen durch dick und dünn.', 'Antithese'], 'Das Fest ist ganz und gar gelungen.',
            'Er war Feuer und Flamme für den Plan.', 'Rasche Räder rollen ruhig.', 'Bunte Blätter bedecken den Boden.', 'Sanft singt sie am See.', 'Sie liebt das Lesen mit Haut und Haar.',
            'Nachts nagen Nager an Nüssen.',
        ],
    },
    Anapher: {
        examples: [
            ['Wir lachen. Wir singen. Wir tanzen.', 'Klimax'], 'Das Meer ruft, das Meer lockt.', ['Er kam, er sah, er blieb.', 'Antithese', 'Klimax'], ['Kein Wort, kein Blick, kein Gruß.', 'Ellipse', 'Klimax'],
            ['Nie fragst du, nie hörst du zu.', 'Übertreibung'], 'Ich will lernen, ich will reisen.', 'Hier bin ich froh, hier bleibe ich.', ['Manche lesen, manche schlafen.', 'Antithese'],
            'Bald ist Mai, bald kommt der Sommer.', 'Jeder darf reden, jeder darf fragen.', 'Endlich ist Sommer, endlich sind Ferien!', ['Wir wollen Ruhe, wir wollen Frieden.', 'Alliteration'],
            ['Vielleicht kommt er, vielleicht auch nicht.', 'Antithese', 'Ellipse'], ['Immer muss ich spülen, immer muss ich fegen.', 'Übertreibung'], 'Noch ist es still, noch schläft das Dorf.',
            'Dort steht das Haus, dort steht der Baum.', ['Ohne Licht, ohne Wärme, ohne Laut.', 'Ellipse', 'Klimax'], ['Einmal noch laufen, einmal noch springen!', 'Ellipse'],
            'Wenn es taut, wenn es blüht, dann komme ich.', ['Wo ist mein Schuh, wo ist mein Hut?', 'rhetorische Frage'],
        ],
    },
    Antithese: {
        examples: [
            'Heute lacht er, morgen weint er.', 'Der Wahn ist kurz, die Reu ist lang.', ['Alle reden, keiner hört zu.', 'Übertreibung'], 'Außen ist er hart, innen ist er weich.',
            'Sie liebt den Tag, er liebt die Nacht.', ['Der Anfang war laut, das Ende leise.', 'Ellipse', 'Alliteration'], ['Sein Kopf sagt Ja, sein Herz sagt Nein.', 'Anapher'],
            ['Arm an Geld, doch reich an Ideen.', 'Ellipse'], 'Vorne ist es hell, hinten ist es dunkel.', ['Der eine gibt, der andere nimmt.', 'Anapher'], 'Reden ist Silber, Schweigen ist Gold.',
            ['Klein ist das Kind, groß ist sein Mut.', 'Alliteration'], 'Gestern war er reich, heute ist er arm.', ['Gut gemeint, aber schlecht gemacht.', 'Ellipse', 'Alliteration'],
            ['Im Norden regnet es, im Süden ist es trocken.', 'Anapher'], ['Sie sucht die Stille, er sucht den Lärm.', 'Alliteration'], ['Der Geist ist willig, der Körper ist müde.', 'Anapher'],
            'Oben ist es hell, unten ist es finster.', ['Große Worte, kleine Taten.', 'Ellipse'], ['Der Weg war weit, das Ziel ist nah.', 'Alliteration'],
        ],
    },
    Klimax: {
        from: 11, examples: [
            ['Ich bitte dich, ich flehe dich an.', 'Anapher'], ['Er kam, sah und siegte.', 'Alliteration'], 'Es war gut, besser, großartig!', 'Stunden, Tage, Wochen vergingen.',
            ['Er ging, er lief, er rannte.', 'Anapher'], ['Es tröpfelt, es regnet, es gießt.', 'Anapher'], 'Sie war müde, erschöpft, völlig am Ende.',
            ['Es glimmt, es brennt, es lodert.', 'Anapher'], ['Er mag sie, er schätzt sie, er liebt sie.', 'Anapher'],
            ['Das Dorf, das Land, die ganze Welt weiß es.', 'Anapher', 'Übertreibung', 'Alliteration'], 'Aus dem Bach wurde ein Fluss, dann ein Strom.', 'Sie flüstert, spricht, ruft, schreit.',
        ],
    },
    Euphemismus: {
        from: 11, examples: [
            'Der Betrieb setzt Mitarbeiter frei.', ['Das Haus hat Renovierungsbedarf.', 'Alliteration'], ['Wir passen die Preise nach oben an.', 'Alliteration'], 'Mein Zeugnis ist noch ausbaufähig.',
            'Das Essen war gewöhnungsbedürftig.', ['die Seniorenresidenz', 'Ellipse'], ['der Entsorgungspark', 'Ellipse'], ['das Nullwachstum', 'Oxymoron', 'Ellipse'], 'Ich muss mal für kleine Drachen.', 'Er nimmt es mit der Wahrheit nicht so genau.',
            'Das Hotel ist in die Jahre gekommen.', 'Da ist noch Luft nach oben.',
        ],
    },
    Oxymoron: {
        from: 11, examples: [
            ['bittersüß', 'Antithese', 'Ellipse'], ['ein beredtes Schweigen', 'Antithese', 'Ellipse'], ['eine alte Neuigkeit', 'Antithese', 'Ellipse'], ['ein offenes Geheimnis', 'Antithese', 'Ellipse'], ['die Hassliebe', 'Antithese', 'Ellipse'],
            ['ein geordnetes Chaos', 'Antithese', 'Ellipse'], ['ein weiser Narr', 'Antithese', 'Ellipse'], ['dunkles Licht', 'Antithese', 'Ellipse'], ['ein stummer Schrei', 'Antithese', 'Ellipse', 'Alliteration'], ['eine traurige Freude', 'Antithese', 'Ellipse'],
            ['eisige Hitze', 'Antithese', 'Ellipse'], ['ein junger Greis', 'Antithese', 'Ellipse'],
        ],
    },
    Chiasmus: {
        from: 11, examples: [
            ['Einer für alle, alle für einen!', 'Ellipse', 'Antithese'], ['Die Kunst ist lang, und kurz ist unser Leben.', 'Antithese', 'Alliteration'], ['Ich schlafe am Tag, in der Nacht wache ich.', 'Antithese'],
            ['Groß war der Einsatz, der Gewinn war klein.', 'Antithese'], ['Süß war der Anfang, das Ende war bitter.', 'Antithese'], ['Er mag Tee, Kaffee mag sie.', 'Antithese'],
            ['Eng ist die Welt, und das Gehirn ist weit.', 'Antithese'], ['Kurz ist der Winter, der Sommer ist lang.', 'Antithese'], ['Leise fiel der Schnee, der Wind heulte laut.', 'Antithese'],
            ['Sie liebt den Wald, die Berge liebt er.', 'Antithese'],
        ],
    },
};
export const DEVICE_NAMES = Object.keys(ROWS);
export const DEVICES = Object.entries(ROWS).flatMap(([group, { from, examples }]) => examples.map((example) => {
    const [text, ...also] = [example].flat();
    return { text, group, ...(from && { from }), ...(also.length && { also }) };
}));
