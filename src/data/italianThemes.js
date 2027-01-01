// More Italian words, by what they are about: each theme is a chapter of the exercise book (src/tasks/units.js), and the wrong answers to a word come out of its own theme.
// Written for this game. Italian begins at the earliest in class 8, for many later: so the first words (words.js) stay for everybody, and which theme comes in which class is our own grading.
import { themeIn } from './theme.js';

const theme = themeIn('it');

export const THEMES_ITALIAN = [
    theme(5, 'kitchen-it', 'In der Küche', 'Topf=pentola|Pfanne=padella|Kochplatte=fornello|Backofen=forno|Kühlschrank=frigorifero|Spülbecken=lavello|Mehl=farina|Zucker=zucchero|Öl=olio|Essig=aceto|Pfeffer=pepe|Knoblauch=aglio|Nudeln=pasta|'
        + 'Salat=insalata|Schinken=prosciutto|Pilz=fungo|Erbsen=piselli|Bohnen=fagioli|Walnuss=noce'),
    theme(5, 'house-it', 'Haus und Zimmer', 'Wohnung=appartamento|Bad=bagno|Schlafzimmer=camera da letto|Wohnzimmer=soggiorno|Treppe=scala|Dach=tetto|Balkon=balcone|Keller=cantina|Aufzug=ascensore|Teppich=tappeto|Vorhang=tenda|Kissen=cuscino|'
        + 'Wolldecke=coperta|Spiegel=specchio|Dusche=doccia|Handtuch=asciugamano|Wecker=sveglia|Heizung=riscaldamento|Licht=luce'),
    theme(5, 'market-it', 'Auf dem Markt', 'Marktstand=bancarella|Waage=bilancia|Tüte=sacchetto|Kiste=cassetta/cassa|Münze=moneta|Geldschein=banconota|Geldbeutel=portafoglio|Wechselgeld=resto|Kasse=cassa|Dutzend=dozzina|Blumenstrauß=mazzo di fiori|'
        + 'Artischocke=carciofo|Aubergine=melanzana|Paprika=peperone|Spinat=spinaci|Blumenkohl=cavolfiore|Petersilie=prezzemolo|Aprikose=albicocca|Himbeere=lampone|Feige=fico|Kastanie=castagna'),
    theme(5, 'weather-it', 'Wetter und Himmel', 'Jahreszeit=stagione|Regenbogen=arcobaleno|Hagel=grandine|Sturm=tempesta|Brise=brezza|Frost=gelo|Raureif=brina|Schneeflocke=fiocco di neve|Schneemann=pupazzo di neve|Tropfen=goccia|'
        + 'Pfütze=pozzanghera|Gummistiefel=stivali di gomma|Schatten=ombra|Sonnenstrahl=raggio di sole|Sonnenaufgang=alba|Sonnenuntergang=tramonto|Mondschein=chiaro di luna|Sternschnuppe=stella cadente|'
        + 'Hitzewelle=ondata di caldo|Thermometer=termometro'),
    theme(6, 'sea-it', 'Am Meer', 'Strand=spiaggia|Küste=costa|Hafen=porto|Sonnenschirm=ombrellone|Liegestuhl=sedia a sdraio|Badeanzug=costume da bagno|Sonnencreme=crema solare|Sonnenbrille=occhiali da sole|Muschel=conchiglia|'
        + 'Strandkrabbe=granchio|Qualle=medusa|Möwe=gabbiano|Leuchtturm=faro|Segelboot=barca a vela|Taucher=subacqueo|Bademeister=bagnino|Felsen im Meer=scoglio|Anker=ancora|Ferien=vacanze'),
    theme(6, 'animals-it', 'Tiere und was sie haben', 'Esel=asino|Ziege=capra|Hahn=gallo|Küken=pulcino|Truthahn=tacchino|Igel=riccio|Eichhörnchen=scoiattolo|Hirsch=cervo|Adler=aquila|Schwan=cigno|Eidechse=lucertola|Delfin=delfino|Fliege=mosca|'
        + 'Mücke=zanzara|Marienkäfer=coccinella|Pfote=zampa|Schwanz=coda|Flügel=ala|Schnabel=becco|Fell=pelo'),
    theme(7, 'sport-it', 'Sport und Freizeit', 'Mannschaft=squadra|Spieler=giocatore|Schiedsrichter=arbitro|Torwart=portiere|Trainer=allenatore|Fußball=calcio|Wettkampf=gara|Sieg=vittoria|Niederlage=sconfitta|Unentschieden=pareggio|'
        + 'Schwimmbad=piscina|Turnhalle=palestra|Spielfeld=campo|Skifahren=sci|Helm=casco|Zuschauer=spettatore|Meisterschaft=campionato|Spaziergang=passeggiata|Hobby=passatempo'),
    theme(7, 'body-it', 'Körper und Gesundheit', 'Hals=collo/gola|Kehle=gola|Arm=braccio|Ellbogen=gomito|Finger=dito|Daumen=pollice|Fingernagel=unghia|Haut=pelle|Blut=sangue|Knochen=osso|Magen=stomaco|Stirn=fronte|Lippe=labbro|Krankenhaus=ospedale|'
        + 'Apotheke=farmacia|Medikament=medicina|Fieber=febbre|Husten=tosse|Erkältung=raffreddore|Pflaster=cerotto|Zahnarzt=dentista'),
    theme(8, 'town-it', 'In der Stadt unterwegs', 'Stadtplatz=piazza|Brücke=ponte|Ampel=semaforo|Kreuzung=incrocio|Gehweg=marciapiede|Haltestelle=fermata|U-Bahn=metropolitana|Rathaus=municipio|Bäckerei=panetteria|Eisdiele=gelateria|Buchhandlung=libreria|'
        + 'Supermarkt=supermercato|Kaufhaus=grande magazzino|Springbrunnen=fontana|Postamt=ufficio postale|Stadtplan=mappa|Parkplatz=parcheggio|Stadtviertel=quartiere|Altstadt=centro storico|Ecke=angolo'),
    theme(8, 'eating-it', 'Im Restaurant', 'Kellner=cameriere|Koch=cuoco|Speisekarte=menù|Rechnung=conto|Trinkgeld=mancia|Vorspeise=antipasto|Hauptgericht=secondo|Beilage=contorno|Nachtisch=dolce|Serviette=tovagliolo|'
        + 'Tischdecke=tovaglia|Brötchen=panino|Kalbfleisch=vitello|Meeresfrüchte=frutti di mare|Steak=bistecca|Mineralwasser=acqua minerale|Portion=porzione|Geschmack=gusto|Reservierung=prenotazione|'
        + 'Kunde=cliente'),
    theme(8, 'school-it', 'Schule und Sprachen', 'Schüler=studente|Schulfach=materia|Heft=quaderno|Hausaufgaben=compiti|Stundenplan=orario|Pause=intervallo|Prüfung=esame|Schulnote=voto|Zeugnis=pagella|Buchseite=pagina|Satz=frase|Frage=domanda|'
        + 'Antwort=risposta|Fehler=errore|Übung=esercizio|Wörterbuch=dizionario|Aussprache=pronuncia|Rechtschreibung=ortografia|Erdkunde=geografia|Geschichte=storia|Klassenfahrt=gita scolastica'),
    theme(8, 'day-it', 'Jeden Tag', 'aufwachen=svegliarsi|aufstehen=alzarsi|sich waschen=lavarsi|sich anziehen=vestirsi|sich kämmen=pettinarsi|frühstücken=fare colazione|sich beeilen=sbrigarsi|ausgehen=uscire|sich langweilen=annoiarsi|'
        + 'sich ausruhen=riposarsi|einschlafen=addormentarsi|sich vergnügen=divertirsi|sich irren=sbagliarsi|sich erinnern=ricordarsi|vergessen=dimenticare|sich verlieben=innamorarsi|sich fühlen=sentirsi|'
        + 'sich treffen=incontrarsi|aufräumen=mettere in ordine|sich entschuldigen=scusarsi'),
    theme(9, 'travel-it', 'Mit Bahn und Flugzeug', 'Bahnhof=stazione|Gleis=binario|Fahrkarte=biglietto|Flughafen=aeroporto|Flug=volo|Gepäck=bagaglio|Koffer=valigia|Rucksack=zaino|Reisepass=passaporto|Personalausweis=carta d’identità|Abfahrt=partenza|'
        + 'Ankunft=arrivo|Verspätung=ritardo|Rückfahrt=ritorno|Zoll=dogana|Grenze=confine|Autobahn=autostrada|Unterkunft=alloggio|Jugendherberge=ostello|Reiseführer=guida turistica'),
    theme(9, 'people-it', 'Wie Menschen sind', 'ehrlich=onesto|geduldig=paziente|fleißig=diligente|faul=pigro|schüchtern=timido|neugierig=curioso|höflich=educato|unhöflich=maleducato|großzügig=generoso|geizig=avaro|eifersüchtig=geloso|'
        + 'stolz=orgoglioso|ernst=serio|vorsichtig=prudente|zerstreut=distratto|zuverlässig=affidabile/serio|empfindsam=sensibile|streng=severo|langweilig=noioso|gesellig=socievole|dickköpfig=testardo'),
    theme(10, 'work-it', 'Berufe und Arbeit', 'Beruf=professione|Angestellter=impiegato|Arbeiter=operaio|Krankenpfleger=infermiere|Rechtsanwalt=avvocato|Ingenieur=ingegnere|Elektriker=elettricista|Klempner=idraulico|Friseur=parrucchiere|'
        + 'Schauspieler=attore|Sänger=cantante|Schriftsteller=scrittore|Polizist=poliziotto|Feuerwehrmann=vigile del fuoco|Verkäufer=commesso|Tierarzt=veterinario|Schreiner=falegname|Gehalt=stipendio|'
        + 'Vorstellungsgespräch=colloquio|Lebenslauf=curriculum|Firma=azienda'),
    theme(10, 'nature-it', 'Natur und Umwelt', 'Umwelt=ambiente|Umweltverschmutzung=inquinamento|Müll=rifiuti|Klima=clima|Erdbeben=terremoto|Vulkan=vulcano|Überschwemmung=alluvione|Dürre=siccità|Gewitter=temporale|Nebel=nebbia|Blitz=fulmine|'
        + 'Donner=tuono|See=lago|Hügel=collina|Ebene=pianura|Tal=valle|Quelle=sorgente|Landschaft=paesaggio|Wurzel=radice|Ast=ramo|Samen=seme'),
    theme(10, 'feelings-it', 'Gefühle und Freundschaft', 'Liebe=amore|Freundschaft=amicizia|Glücklichsein=felicità/gioia|Freude=gioia/felicità|Traurigkeit=tristezza|Angst=paura|Wut=rabbia|Eifersucht=gelosia/invidia|Neid=invidia/gelosia|Stolz=orgoglio|Scham=vergogna|Überraschung=sorpresa|'
        + 'Enttäuschung=delusione|Vertrauen=fiducia|Geheimnis=segreto|Streit=litigio|Lüge=bugia|Wahrheit=verità|Versprechen=promessa|Umarmung=abbraccio'),
    theme(11, 'media-it', 'Bildschirm und Zeitung', 'Bildschirm=schermo|Tastatur=tastiera|Drucker=stampante|Handy=cellulare|Nachricht=messaggio|Nachrichtensendung=telegiornale|Zeitschrift=rivista|Zeitungsartikel=articolo|Schlagzeile=titolo|'
        + 'Werbung=pubblicità|Fernseher=televisore|Fernsehserie=serie televisiva|Folge einer Serie=puntata|Fernsehsender=canale/rete|Netzwerk=rete|Benutzer=utente|Suchmaschine=motore di ricerca|Kopfhörer=cuffie|'
        + 'Journalist=giornalista|Umfrage=sondaggio|E-Mail-Anhang=allegato'),
    theme(11, 'art-it', 'Kunst und Theater', 'Gemälde=quadro|Maler=pittore|Bildhauer=scultore|Ausstellung=mostra|Rahmen=cornice|Pinsel=pennello|Bühne=palcoscenico|Aufführung=spettacolo|Rolle=ruolo|Hauptfigur=protagonista|Regisseur=regista|'
        + 'Drehbuch=sceneggiatura|Filmhandlung=trama|Roman=romanzo|Gedicht=poesia|Strophe=strofa|Reim=rima|Märchen=fiaba|Kurzgeschichte=racconto|Meisterwerk=capolavoro|Dichter=poeta'),
    theme(12, 'society-it', 'Politik und Gesellschaft', 'Regierung=governo|Gesetz=legge|Wahlen=elezioni|Wähler=elettore|Partei=partito|Bürger=cittadino|Bürgermeister=sindaco|Gesellschaft=società|Recht=diritto|Pflicht=dovere|Freiheit=libertà|'
        + 'Gleichheit=uguaglianza|Gerechtigkeit=giustizia|Frieden=pace|Krieg=guerra|Verfassung=costituzione|Mehrheit=maggioranza|Minderheit=minoranza|Einwanderung=immigrazione|Vorurteil=pregiudizio|'
        + 'Streik=sciopero|Bevölkerung=popolazione'),
    theme(12, 'opinion-it', 'Die Meinung sagen', 'zustimmen=essere d’accordo|behaupten=affermare/sostenere|vorschlagen=proporre|ablehnen=rifiutare|zweifeln=dubitare|überzeugen=convincere|beweisen=dimostrare|erklären=spiegare/affermare|vergleichen=confrontare|'
        + 'unterstützen=sostenere|hinzufügen=aggiungere|zugeben=ammettere|vermuten=supporre|widersprechen=contraddire|kritisieren=criticare|betonen=sottolineare|hoffen=sperare|fürchten=temere|'
        + 'verteidigen=difendere/sostenere|entscheiden=decidere|vermeiden=evitare'),
    theme(13, 'economy-it', 'Wirtschaft und Handel', 'Wirtschaft=economia|Unternehmen=impresa/azienda|Unternehmer=imprenditore|Handel=commercio|Nachfrage=domanda|Angebot=offerta|Verbraucher=consumatore|Steuern=tasse|Schulden=debiti|Kredit=prestito|'
        + 'Zinsen=interessi|Währung=valuta|Arbeitslosigkeit=disoccupazione|Wachstum=crescita|Rohstoff=materia prima|Fabrik=fabbrica|Lieferung=consegna|Vertrag=contratto|Rente=pensione|Gewerkschaft=sindacato|'
        + 'Ausfuhr=esportazione|Einfuhr=importazione'),
    theme(13, 'thinking-it', 'Denken und Verstehen', 'Vernunft=ragione|Bewusstsein=coscienza|Zweifel=dubbio|Meinung=opinione|Überzeugung=convinzione|Bedeutung=significato|Ursache=causa/ragione|Wirkung=effetto/conseguenza|Konsequenz=conseguenza/effetto|Ziel=obiettivo|Mittel=mezzo|'
        + 'Voraussetzung=presupposto|Zusammenhang=nesso|Unterschied=differenza|Ähnlichkeit=somiglianza|Vorteil=vantaggio|Nachteil=svantaggio|Entwicklung=sviluppo|Fortschritt=progresso|Erinnerung=ricordo|'
        + 'Schicksal=destino|Erfahrung=esperienza'),
];
