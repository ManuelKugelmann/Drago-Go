// More English words for classes 5 and 6, by what they are about: each theme is a chapter of the exercise book (src/tasks/units.js), and the wrong answers to a word come out of its own theme.
// Written for this game: which words belong to a class is our own grading, nothing is taken from a schoolbook. '…=word/other word': another one that is right, too, and so never dealt as a wrong answer.
const theme = (from, id, name, rows) => ({
    id, grade: from, name, words: rows.split('|').map((row) => {
        const [de, text] = row.split('='), [en, ...also] = text.split('/');
        return { de, en, from, theme: id, ...(also.length ? { also: { en: also } } : {}) };
    }),
});

export const THEMES = [
    theme(5, 'classroom-5', 'Im Klassenzimmer', 'Heft=exercise book|Federmäppchen=pencil case|Klassenkamerad=classmate|Schulnote=mark/grade|Kreide=chalk|Buchseite=page|Überschrift=heading/title|Taschenrechner=calculator|Mathe=maths|Sportunterricht=PE|Kunstunterricht=art|'
        + 'Klassenfahrt=school trip|Mensa=canteen|Spind=locker|Schulleiter=headteacher|Schuluniform=school uniform|Pausenhof=schoolyard/playground'),
    theme(5, 'rooms-5', 'Haus und Wohnung', 'Wecker=alarm clock|Bücherregal=bookcase/bookshelf|Vorhang=curtain|Heizung=heating|Waschbecken=sink/washbasin|Badewanne=bathtub/bath|Dusche=shower|Herd=cooker/stove|Kühlschrank=fridge|Spülmaschine=dishwasher|'
        + 'Waschmaschine=washing machine|Balkon=balcony|Flur=hall/corridor|Schublade=drawer|Dachboden=attic|Sessel=armchair|Wohnung=flat/apartment'),
    theme(5, 'food-5', 'Essen und Kochen', 'Marmelade=jam|Schokolade=chocolate|Hähnchen=chicken|Salat=salad|Nudeln=pasta/noodles|Sahne=cream|Erbse=pea|Bohne=bean|Knoblauch=garlic|Ananas=pineapple|Melone=melon|Nuss=nut|Nachtisch=dessert/pudding|Rezept=recipe|'
        + 'Brotscheibe=slice of bread|Pfannkuchen=pancake|Himbeere=raspberry|Müsli=cereal/muesli'),
    theme(5, 'town-5', 'In der Stadt unterwegs', 'Buchladen=bookshop|Apotheke=chemist’s/pharmacy|Rathaus=town hall|Bushaltestelle=bus stop|Postamt=post office|Polizeiwache=police station|Kreisverkehr=roundabout|Zebrastreifen=zebra crossing|Fußgänger=pedestrian|U-Bahn=underground|'
        + 'Straßenbahn=tram|Parkplatz=car park|Tankstelle=petrol station|Stadtplan=street map/city map|Springbrunnen=fountain|Marktplatz=market square|Stadion=stadium|Theater=theatre'),
    theme(5, 'animals-5', 'Tiere und was sie haben', 'Meerschweinchen=guinea pig|Pfote=paw|Fell=fur|Flügel=wing|Schwanz=tail|Käfig=cage|Pferdestall=stable|Adler=eagle|Igel=hedgehog|Eichhörnchen=squirrel|Reh=deer|Dachs=badger|Schwan=swan|Seehund=seal|Delfin=dolphin|'
        + 'Marienkäfer=ladybird|Raupe=caterpillar|Schnabel=beak'),
    theme(5, 'sport-5', 'Sport', 'Spieler=player|Schiedsrichter=referee|Zuschauer=spectator|Wettlauf=race|Punktestand=score|Medaille=medal|Pokal=trophy/cup|Helm=helmet|Seil=rope|Netz=net|Trainer=coach|Turnschuhe=trainers|Gewinner=winner|Verlierer=loser|Spielfeld=pitch|'
        + 'Eislaufen=ice skating|Bogenschießen=archery|Tischtennis=table tennis'),
    theme(5, 'day-5', 'Was man jeden Tag tut', 'aufstehen=get up|sich anziehen=get dressed|frühstücken=have breakfast|putzen=clean|duschen=have a shower|aufräumen=tidy up|einschalten=switch on/turn on|ausschalten=switch off/turn off|abspülen=wash up|einschlafen=fall asleep|'
        + 'sich beeilen=hurry|abholen=pick up/collect|anprobieren=try on|aufschreiben=write down|ankommen=arrive|üben=practise|wiederholen=repeat|buchstabieren=spell'),
    theme(6, 'health-6', 'Körper und Gesundheit', 'Stirn=forehead|Wange=cheek|Kinn=chin|Ellbogen=elbow|Handgelenk=wrist|Knöchel=ankle|Zeh=toe|Daumen=thumb|Lippe=lip|Haut=skin|Knochen=bone|Gehirn=brain|Muskel=muscle|Blut=blood|Kopfschmerzen=headache|Zahnschmerzen=toothache|Erkältung=cold|'
        + 'Fieber=fever/temperature|Husten=cough|Pflaster=plaster|Verband=bandage|Rollstuhl=wheelchair'),
    theme(6, 'travel-6', 'Reisen', 'Reisepass=passport|Flug=flight|Jugendherberge=youth hostel|Schlafsack=sleeping bag|Reiseführer=guidebook|Sehenswürdigkeit=sight|Fähre=ferry|Verspätung=delay|Bahnsteig=platform|Schaffner=conductor|Sonnencreme=sun cream|Andenken=souvenir|'
        + 'Postkarte=postcard|Einzelzimmer=single room|Abfahrt=departure|Ankunft=arrival|Sitzplatz=seat|Autobahn=motorway'),
    theme(6, 'nature-6', 'Berge, Wasser, Wetter', 'Blitz=lightning|Donner=thunder|Vulkan=volcano|Klippe=cliff|Bach=stream/brook|Teich=pond|Gipfel=peak/summit|Pfad=path|Busch=bush|Ast=branch|Wurzel=root|Samen=seed|Hagel=hail|'
        + 'Temperatur=temperature|Norden=north|Süden=south|Osten=east|Westen=west'),
    theme(6, 'stories-6', 'Ritter und Märchen', 'Ritter=knight|Burg=castle|Schwert=sword|Schild=shield|Pfeil=arrow|Rüstung=armour|Kerker=dungeon|Zauberer=wizard|Zauberstab=wand|Fee=fairy|Zwerg=dwarf|Held=hero|Heldin=heroine|Schatzkarte=treasure map|Ungeheuer=monster|Fluch=curse|'
        + 'Zaubertrank=potion|Sage=legend|Kapitel=chapter|Drachenhöhle=dragon’s cave'),
    theme(6, 'jobs-6', 'Berufe', 'Bäcker=baker|Metzger=butcher|Polizist=police officer|Feuerwehrmann=firefighter|Tierarzt=vet|Schauspieler=actor|Sänger=singer|Schriftsteller=writer/author|Künstler=artist|Wissenschaftler=scientist|Ingenieur=engineer|Zimmermann=carpenter|'
        + 'Elektriker=electrician|Klempner=plumber|Friseur=hairdresser|Kellner=waiter|Koch=cook/chef|Gärtner=gardener|Verkäufer=shop assistant|Krankenpfleger=nurse|Rechtsanwalt=lawyer'),
    theme(6, 'clothes-6', 'Kleider und Einkaufen', 'Umkleidekabine=changing room|Sonderangebot=special offer|Wechselgeld=change|Schlafanzug=pyjamas|Gürtel=belt|Pullover=jumper/sweater|Sandalen=sandals|Badeanzug=swimsuit|Krawatte=tie|Ärmel=sleeve|Reißverschluss=zip|Knopf=button|'
        + 'Ohrring=earring|Halskette=necklace|Sonnenbrille=sunglasses|Brille=glasses|Regenmantel=raincoat|Baumwolle=cotton|Wolle=wool'),
    theme(6, 'media-6', 'Bildschirm und Zeitung', 'Bildschirm=screen|Tastatur=keyboard|Drucker=printer|Kopfhörer=headphones|Ladegerät=charger|Passwort=password|Suchmaschine=search engine|Nachrichtensendung=news|Fernseher=television|Werbung=advertising|Fernsehserie=series|Kamera=camera|'
        + 'Zeitschrift=magazine|Rechtschreibung=spelling|Datei=file'),
    theme(6, 'doing-6', 'Was Menschen tun', 'sich erinnern=remember|nicken=nod|stehlen=steal|bestrafen=punish|loben=praise|sich entschuldigen=apologise|sich entspannen=relax|überqueren=cross|abbiegen=turn|verpassen=miss|gehören=belong|warnen=warn|jagen=hunt/chase|graben=dig|'
        + 'pflanzen=plant|ernten=harvest|genießen=enjoy|verhindern=prevent'),
];
