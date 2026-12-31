// More English words from class 5 on, by what they are about: each theme is a chapter of the exercise book (src/tasks/units.js), and the wrong answers to a word come out of its own theme.
// Written for this game: which words belong to a class is our own grading, nothing is taken from a schoolbook. '…=word/other word': another one that is right, too, and so never dealt as a wrong answer.
const theme = (from, id, name, rows) => ({
    id, grade: from, name, words: rows.split('|').map((row) => {
        const [de, text] = row.split('='), [en, ...also] = text.split('/');
        return { de, en, from, theme: id, ...(also.length ? { also: { en: also } } : {}) };
    }),
});

export const THEMES = [
    theme(5, 'classroom-5', 'Im Klassenzimmer', 'Heft=exercise book|Federmäppchen=pencil case|Klassenkamerad=classmate|Schulnote=mark|Kreide=chalk|Buchseite=page|Überschrift=heading|Taschenrechner=calculator|Mathe=maths|Sportunterricht=PE|Kunstunterricht=art|'
        + 'Klassenfahrt=school trip|Mensa=canteen|Spind=locker|Schulleiter=headteacher|Schuluniform=school uniform|Pausenhof=schoolyard/playground'),
    theme(5, 'rooms-5', 'Haus und Wohnung', 'Wecker=alarm clock|Bücherregal=bookcase|Vorhang=curtain|Heizung=heating|Waschbecken=sink|Badewanne=bathtub|Dusche=shower|Herd=cooker|Kühlschrank=fridge|Spülmaschine=dishwasher|'
        + 'Waschmaschine=washing machine|Balkon=balcony|Flur=hall|Schublade=drawer|Dachboden=attic|Sessel=armchair|Wohnung=flat'),
    theme(5, 'food-5', 'Essen und Kochen', 'Marmelade=jam|Schokolade=chocolate|Hähnchen=chicken|Salat=salad|Nudeln=pasta|Sahne=cream|Erbse=pea|Bohne=bean|Knoblauch=garlic|Ananas=pineapple|Melone=melon|Nuss=nut|Nachtisch=dessert|Rezept=recipe|'
        + 'Brotscheibe=slice of bread|Pfannkuchen=pancake|Himbeere=raspberry|Müsli=cereal'),
    theme(5, 'town-5', 'In der Stadt unterwegs', 'Buchladen=bookshop|Apotheke=chemist’s|Rathaus=town hall|Bushaltestelle=bus stop|Postamt=post office|Polizeiwache=police station|Kreisverkehr=roundabout|Zebrastreifen=zebra crossing|Fußgänger=pedestrian|U-Bahn=underground|'
        + 'Straßenbahn=tram|Parkplatz=car park|Tankstelle=petrol station|Stadtplan=street map|Springbrunnen=fountain|Marktplatz=market square|Stadion=stadium|Theater=theatre'),
    theme(5, 'animals-5', 'Tiere und was sie haben', 'Meerschweinchen=guinea pig|Pfote=paw|Fell=fur|Flügel=wing|Schwanz=tail|Käfig=cage|Pferdestall=stable|Adler=eagle|Igel=hedgehog|Eichhörnchen=squirrel|Reh=deer|Dachs=badger|Schwan=swan|Seehund=seal|Delfin=dolphin|'
        + 'Marienkäfer=ladybird|Raupe=caterpillar|Schnabel=beak'),
    theme(5, 'sport-5', 'Sport', 'Spieler=player|Schiedsrichter=referee|Zuschauer=spectator|Wettlauf=race|Punktestand=score|Medaille=medal|Pokal=trophy/cup|Helm=helmet|Seil=rope|Netz=net|Trainer=coach|Turnschuhe=trainers|Gewinner=winner|Verlierer=loser|Spielfeld=pitch|'
        + 'Eislaufen=ice skating|Bogenschießen=archery|Tischtennis=table tennis'),
    theme(5, 'day-5', 'Was man jeden Tag tut', 'aufstehen=get up|sich anziehen=get dressed|frühstücken=have breakfast|putzen=clean|duschen=have a shower|aufräumen=tidy up|einschalten=switch on|ausschalten=switch off|abspülen=wash up|einschlafen=fall asleep|'
        + 'sich beeilen=hurry|abholen=pick up/collect|anprobieren=try on|aufschreiben=write down|ankommen=arrive|üben=practise|wiederholen=repeat|buchstabieren=spell'),
    theme(6, 'health-6', 'Körper und Gesundheit', 'Stirn=forehead|Wange=cheek|Kinn=chin|Ellbogen=elbow|Handgelenk=wrist|Knöchel=ankle|Zeh=toe|Daumen=thumb|Lippe=lip|Haut=skin|Knochen=bone|Gehirn=brain|Muskel=muscle|Blut=blood|Kopfschmerzen=headache|Zahnschmerzen=toothache|Erkältung=cold|'
        + 'Fieber=fever/temperature|Husten=cough|Pflaster=plaster|Verband=bandage|Rollstuhl=wheelchair'),
    theme(6, 'travel-6', 'Reisen', 'Reisepass=passport|Flug=flight|Jugendherberge=youth hostel|Schlafsack=sleeping bag|Reiseführer=guidebook|Sehenswürdigkeit=sight|Fähre=ferry|Verspätung=delay|Bahnsteig=platform|Schaffner=conductor|Sonnencreme=sun cream|Andenken=souvenir|'
        + 'Postkarte=postcard|Einzelzimmer=single room|Abfahrt=departure|Ankunft=arrival|Sitzplatz=seat|Autobahn=motorway'),
    theme(6, 'nature-6', 'Berge, Wasser, Wetter', 'Blitz=lightning|Donner=thunder|Vulkan=volcano|Klippe=cliff|Bach=stream|Teich=pond|Gipfel=peak|Pfad=path|Busch=bush|Ast=branch|Wurzel=root|Samen=seed|Hagel=hail|'
        + 'Temperatur=temperature|Norden=north|Süden=south|Osten=east|Westen=west'),
    theme(6, 'stories-6', 'Ritter und Märchen', 'Ritter=knight|Burg=castle/fortress|Schwert=sword|Schild=shield|Pfeil=arrow|Rüstung=armour|Kerker=dungeon|Zauberer=wizard|Zauberstab=wand|Fee=fairy|Zwerg=dwarf|Held=hero|Heldin=heroine|Schatzkarte=treasure map|Ungeheuer=monster|Fluch=curse|'
        + 'Zaubertrank=potion|Sage=legend|Kapitel=chapter|Drachenhöhle=dragon’s cave'),
    theme(6, 'jobs-6', 'Berufe', 'Bäcker=baker|Metzger=butcher|Polizist=police officer|Feuerwehrmann=firefighter|Tierarzt=vet|Schauspieler=actor|Sänger=singer|Schriftsteller=writer|Künstler=artist|Wissenschaftler=scientist|Ingenieur=engineer|Zimmermann=carpenter|'
        + 'Elektriker=electrician|Klempner=plumber|Friseur=hairdresser|Kellner=waiter|Koch=cook|Gärtner=gardener|Verkäufer=shop assistant|Krankenpfleger=nurse|Rechtsanwalt=lawyer'),
    theme(6, 'clothes-6', 'Kleider und Einkaufen', 'Umkleidekabine=changing room|Sonderangebot=special offer|Wechselgeld=change|Schlafanzug=pyjamas|Gürtel=belt|Pullover=jumper|Sandalen=sandals|Badeanzug=swimsuit|Krawatte=tie|Ärmel=sleeve|Reißverschluss=zip|Knopf=button|'
        + 'Ohrring=earring|Halskette=necklace|Sonnenbrille=sunglasses|Brille=glasses|Regenmantel=raincoat|Baumwolle=cotton|Wolle=wool'),
    theme(6, 'media-6', 'Bildschirm und Zeitung', 'Bildschirm=screen|Tastatur=keyboard|Drucker=printer|Kopfhörer=headphones|Ladegerät=charger|Passwort=password|Suchmaschine=search engine|Nachrichtensendung=news|Fernseher=television|Werbung=advertising|Fernsehserie=series|Kamera=camera|'
        + 'Zeitschrift=magazine|Rechtschreibung=spelling|Datei=file'),
    theme(6, 'doing-6', 'Was Menschen tun', 'sich erinnern=remember|nicken=nod|stehlen=steal|bestrafen=punish|loben=praise|sich entschuldigen=apologise|sich entspannen=relax|überqueren=cross|abbiegen=turn|verpassen=miss|gehören=belong|warnen=warn|jagen=hunt|graben=dig|'
        + 'pflanzen=plant|ernten=harvest|genießen=enjoy|verhindern=prevent'),
    theme(7, 'feelings-7', 'Freundschaft und Gefühle', 'Neid=envy/jealousy|Stolz=pride|Enttäuschung=disappointment|Mitleid=pity|Eifersucht=jealousy/envy|Heimweh=homesickness|Scham=shame|Großzügigkeit=generosity|Geduld=patience|Freundlichkeit=kindness|'
        + 'Klatsch=gossip/rumour|Gruppenzwang=peer pressure|Mobbing=bullying|Missverständnis=misunderstanding|Versprechen=promise|Umarmung=hug|Träne=tear|Laune=mood'),
    theme(7, 'history-7', 'Aus der Geschichte', 'Königreich=kingdom|Reich=empire/kingdom|Herrscher=ruler|Sklave=slave|Handwerker=craftsman|Kaufmann=merchant|Schlacht=battle|Waffe=weapon|Mittelalter=Middle Ages|Thron=throne|Denkmal=monument|Fabrik=factory|Bergwerk=mine|'
        + 'Dampfmaschine=steam engine|Eroberung=conquest|Festung=fortress/castle|Ausgrabung=excavation|Zeitalter=age'),
    theme(7, 'doing-7', 'Blicke, Worte, Gesten', 'verzeihen=forgive|beleidigen=insult|drohen=threaten|bewundern=admire|vertrauen=trust|murmeln=mumble|schreien=shout/cry/call|seufzen=sigh|starren=stare/look|gähnen=yawn|erröten=blush|winken=wave|'
        + 'sich verbeugen=bow|zwinkern=wink|schmollen=sulk|kichern=giggle/laugh|trösten=comfort|klatschen=clap'),
    theme(8, 'healthy-8', 'Gesund leben', 'Sucht=addiction|Allergie=allergy|Ansteckung=infection|Krankenwagen=ambulance|Wartezimmer=waiting room|Narbe=scar|Herzschlag=heartbeat|Lunge=lung|Leber=liver|Niere=kidney|Wirbelsäule=spine|Gelenk=joint|'
        + 'Eiweiß=protein|Ballaststoffe=fibre|Schlafmangel=lack of sleep|Rauchen=smoking|Vorsorge=prevention|Nährstoff=nutrient'),
    theme(8, 'places-8', 'Land und Leute', 'Ackerland=farmland|Ebene=plain|Halbinsel=peninsula|Schlucht=canyon|Sumpf=swamp|Gebirge=mountain range/mountain|Kontinent=continent|Staudamm=dam|Nationalpark=national park|Vorort=suburb|'
        + 'Einkaufszentrum=shopping centre|Goldrausch=gold rush|Sklaverei=slavery|Einwohner=inhabitant/citizen|Wahrzeichen=landmark/monument|Fluggesellschaft=airline|Zeitzone=time zone|'
        + 'Ureinwohner=indigenous people'),
    theme(8, 'online-8', 'Im Netz', 'Nutzer=user|Benutzername=username|Bildschirmzeit=screen time|Lesezeichen=bookmark|Anhang=attachment|Betrüger=scammer|Fälschung=fake|Gerücht=rumour/gossip|Urheberrecht=copyright|Belästigung=harassment|'
        + 'Abonnent=subscriber|Verbindung=connection|Akku=battery|Speicherplatz=storage space|Sicherheitskopie=backup|Klingelton=ringtone|Tabellenkalkulation=spreadsheet|Einstellungen=settings'),
    theme(9, 'work-9', 'Arbeit und Beruf', 'Ausbildung=apprenticeship/education|Lehrling=apprentice|Praktikum=work placement|Praktikant=intern|Gewerkschaft=trade union|Streik=strike|Überstunden=overtime|Mindestlohn=minimum wage|'
        + 'Schichtarbeit=shift work|Vollzeitstelle=full-time job|Beförderung=promotion|Rente=pension|Vorgesetzter=supervisor|Stellenanzeige=job advertisement|Berufsberater=careers adviser|'
        + 'Kündigungsfrist=notice period|Vertrag=contract/agreement|Arbeitszeugnis=reference'),
    theme(9, 'energy-9', 'Umwelt und Energie', 'Abgase=exhaust fumes|Erderwärmung=global warming/climate change|Sonnenenergie=solar power|Windkraft=wind power|Kernkraft=nuclear power|Kohle=coal|Erdöl=crude oil|Erdgas=natural gas|'
        + 'Mülldeponie=landfill|Verpackung=packaging|Dünger=fertiliser|Artenvielfalt=biodiversity/diversity|Meeresspiegel=sea level|Waldbrand=forest fire|Ölpest=oil spill|Abholzung=deforestation|'
        + 'Stromverbrauch=power consumption|Mehrwegflasche=returnable bottle'),
    theme(10, 'law-10', 'Vor Gericht', 'Diebstahl=theft|Einbruch=burglary|Betrug=fraud/deception|Verdächtiger=suspect|Täter=offender|Opfer=victim|Richter=judge|Staatsanwalt=prosecutor|Angeklagter=defendant|Strafe=punishment/fine/sentence|'
        + 'Geldstrafe=fine|Gefängnis=prison|Bewährung=probation|Haftbefehl=arrest warrant|Fingerabdruck=fingerprint|Unschuld=innocence|Schuld=guilt|Berufungsverfahren=appeal'),
    theme(10, 'science-10', 'Technik und Weltraum', 'Reibung=friction|Raumfahrt=space travel|Umlaufbahn=orbit|Schwerkraft=gravity|Sternwarte=observatory|Raumanzug=spacesuit|Mikroskop=microscope|Messung=measurement|Fließband=assembly line|'
        + 'Elektroauto=electric car|Betriebssystem=operating system|Verschlüsselung=encryption|Fehlermeldung=error message|Schaltkreis=circuit|Flüssigkeit=liquid|Dichte=density|Geschwindigkeit=speed|Zelle=cell'),
    theme(11, 'politics-11', 'Wahl und Regierung', 'Unterhaus=House of Commons|Oberhaus=House of Lords|Premierminister=prime minister|Wahlkreis=constituency|Wähler=voter|Stimmzettel=ballot paper|Wahlbeteiligung=turnout|Verfassungszusatz=amendment|'
        + 'Amtszeit=term of office|Amtseinführung=inauguration|Präsidentschaft=presidency|Regierungspartei=governing party|Bundesregierung=federal government|Amtsenthebung=impeachment|'
        + 'Zweiparteiensystem=two-party system|Waffenbesitz=gun ownership|Kundgebung=rally|Bündnis=alliance'),
    theme(11, 'film-11', 'Über Texte und Filme sprechen', 'Erzählperspektive=point of view|Nahaufnahme=close-up|Rückblende=flashback|Vorausdeutung=foreshadowing|Höhepunkt=climax/peak|Titelfigur=title character|Gegenspieler=antagonist/opponent|Nebenhandlung=subplot|'
        + 'Bildsprache=imagery|Reimschema=rhyme scheme|Stabreim=alliteration|Wiederholung=repetition|Bühnenanweisung=stage direction|Kurzgeschichte=short story|Buchbesprechung=book review|Untertitel=subtitle|'
        + 'Drehort=location/setting|Besetzung=cast'),
    theme(12, 'money-12', 'Geld und Welthandel', 'Aktie=share|Börse=stock exchange|Zinsen=interest|Kredit=loan|Schulden=debts|Staatshaushalt=national budget|Aufschwung=upturn|Wirtschaftskrise=economic crisis|Arbeitslosigkeit=unemployment|'
        + 'Kaufkraft=purchasing power|Unternehmer=entrepreneur|Gewinnspanne=profit margin|Umsatz=turnover|Billiglohnland=low-wage country|Konzern=corporation|Ausfuhr=export|Einfuhr=import|'
        + 'Handelsabkommen=trade agreement|Währung=currency|Geldanlage=investment'),
    theme(12, 'living-12', 'Zusammenleben', 'Kolonie=colony/settlement|Siedlung=settlement/colony|Muttersprache=mother tongue|Zweisprachigkeit=bilingualism|Staatsangehörigkeit=nationality|Asylbewerber=asylum seeker|'
        + 'Einbürgerung=naturalisation|Schmelztiegel=melting pot|Ausgrenzung=exclusion|Rassentrennung=segregation|Gleichstellung=equality/equal rights|Fremdenfeindlichkeit=xenophobia|Heimatland=home country|'
        + 'Generationenkonflikt=generation gap|Parallelgesellschaft=parallel society|Eingliederung=integration|Leitbild=guiding principle|Wiedergutmachung=reparation'),
    theme(13, 'study-13', 'Studium', 'Vorlesung=lecture|Hörsaal=lecture hall|Studiengang=degree course|Nebenfach=minor subject|Fakultät=faculty|Abschlussarbeit=dissertation|'
        + 'Studentenwohnheim=hall of residence|Zulassung=admission|Frist=deadline|Berufserfahrung=work experience|Fachgebiet=field of study|Fachwissen=expertise/knowledge|Fachzeitschrift=journal/magazine|Fußnote=footnote|'
        + 'Literaturverzeichnis=bibliography|Gliederung=outline/structure|Mitschrift=lecture notes|Sprechstunde=office hours'),
    theme(13, 'debate-13', 'Debattieren', 'Streitfrage=contentious issue|Standpunkt=standpoint/point of view|Befürworter=advocate|Gegner=opponent|Gegenargument=counter-argument/objection|Trugschluss=fallacy|Behauptung=assertion/claim|'
        + 'Zugeständnis=concession|Grundsatz=principle/guiding principle|Vorbehalt=reservation/objection|Zwickmühle=dilemma|Denkweise=way of thinking|Rechtfertigung=justification|Einigkeit=unity/agreement|Mehrheitsmeinung=majority view|'
        + 'Glaubwürdigkeit=credibility|Verallgemeinerung=generalisation|Kernaussage=key message|Anmerkung=comment/footnote|Tragweite=significance/impact'),
];
