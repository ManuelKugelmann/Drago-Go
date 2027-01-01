// Italian stories (all of them ours); the shape is told in german-primary.js. In the lower grades the questions are in German: Italian is the game's own
// offer there. From grade 8 on they are in Italian (LehrplanPLUS Bayern, Gymnasium Italienisch 8: short texts on everyday things).
export const ITALIAN = [
    { id: 'nina', from: 3, to: 7, place: 'base/view-garden', title: 'Nina e il gatto', pages: [
        { say: ['Ciao! Io sono Nina.', 'Sono un drago.', 'Ho sei anni.'], asks: [
            ['Wie alt ist Nina?', 2, 'sechs', ['drei', 'fünf', 'sieben', 'zehn']],
            ['Was ist Nina?', 1, 'ein Drache', ['ein Hund', 'eine Katze', 'ein Kind', 'ein Vogel']],
            ['In welchem Satz steht ihr Name?', 0],
        ] },
        { say: ['Ho un amico.', 'È un gatto nero.', 'Si chiama Tito.'], asks: [
            ['Welches Tier ist der Freund?', 1, 'eine Katze', ['ein Hund', 'ein Fisch', 'ein Pferd', 'eine Maus']],
            ['Welche Farbe hat Tito?', 1, 'schwarz', ['weiß', 'rot', 'grün', 'blau']],
            ['Welcher Satz sagt, wie der Freund heißt?', 2],
        ] },
        { say: ['Oggi fa caldo.', 'Tito ha sete.', 'Io porto l’acqua.'], asks: [
            ['Wie ist das Wetter?', 0, 'heiß', ['kalt', 'regnerisch', 'windig', 'neblig']],
            ['Was bringt Nina?', 2, 'Wasser', ['Milch', 'Brot', 'Eis', 'Saft']],
            ['Welcher Satz sagt, dass Tito Durst hat?', 1],
        ] },
        { say: ['Tito beve.', 'Poi dorme sotto l’albero.', 'Io leggo un libro.', 'Che bella giornata!'], asks: [
            ['Wo schläft Tito?', 1, 'unter dem Baum', ['im Haus', 'auf dem Buch', 'im Wasser', 'auf dem Tisch']],
            ['Was macht Nina?', 2, 'Sie liest.', ['Sie schläft.', 'Sie singt.', 'Sie trinkt.', 'Sie malt.']],
            ['Welcher Satz sagt, dass es ein schöner Tag ist?', 3],
        ] },
    ] },
    { id: 'mercato', from: 3, to: 7, place: 'story-market', title: 'Al mercato', pages: [
        { say: ['È sabato.', 'Luca va al mercato con la nonna.', 'Ci sono tante persone.'], asks: [
            ['Welcher Tag ist es?', 0, 'Samstag', ['Montag', 'Sonntag', 'Freitag', 'Mittwoch']],
            ['Mit wem geht Luca zum Markt?', 1, 'mit der Oma', ['mit dem Vater', 'mit der Schwester', 'mit einem Freund', 'allein']],
            ['Welcher Satz sagt, dass es voll ist?', 2],
        ] },
        { say: ['La nonna compra tre pomodori.', 'Luca vuole una mela rossa.', '“Quanto costa?”, chiede.', '“Un euro”, dice la signora.'], asks: [
            ['Was kauft die Oma?', 0, 'Tomaten', ['Äpfel', 'Brot', 'Käse', 'Birnen']],
            ['Wie viel kostet der Apfel?', 3, 'einen Euro', ['drei Euro', 'zwei Euro', 'zehn Cent', 'fünf Euro']],
            ['Welcher Satz fragt nach dem Preis?', 2],
        ] },
        { say: ['Poi vedono un piccolo drago.', 'Il drago vende gelati.', 'Il gelato al limone è molto buono.'], asks: [
            ['Was verkauft der Drache?', 1, 'Eis', ['Obst', 'Blumen', 'Bücher', 'Fisch']],
            ['Welche Sorte ist sehr gut?', 2, 'Zitrone', ['Erdbeere', 'Schokolade', 'Vanille', 'Nuss']],
            ['Wie ist der Drache?', 0, 'klein', ['alt', 'groß', 'traurig', 'schnell']],
        ] },
        { say: ['Luca prende due gelati.', 'Uno è per la nonna.', 'La nonna ride: “Grazie, tesoro!”'], asks: [
            ['Wie viele Eis nimmt Luca?', 0, 'zwei', ['eins', 'drei', 'vier', 'keins']],
            ['Für wen kauft Luca ein Eis?', 1, 'für die Oma', ['für den Drachen', 'für einen Freund', 'für die Mutter', 'für niemanden']],
            ['In welchem Satz bedankt sich jemand?', 2],
        ] },
    ] },
    { id: 'treno', from: 8, to: 13, place: 'start-dusk', at: 52, title: 'L’ultimo treno', pages: [
        { say: ['Ieri sera Giulia ha perso l’ultimo treno per Bologna.', 'La stazione era vuota e il bar era già chiuso.', 'Si è seduta su una panchina e voleva chiamare sua sorella.', 'Ma il telefono era scarico.'], asks: [
            ['Perché Giulia è rimasta alla stazione?', 0, 'Ha perso il treno.', ['Lavora lì.', 'Aspettava sua sorella.', 'Voleva andare al bar.']],
            ['Perché non ha potuto parlare con la sorella?', 3, 'Il telefono era scarico.', ['La sorella dormiva.', 'Non sapeva il numero.', 'C’era troppo rumore.']],
            ['Quale frase descrive il posto?', 1],
        ] },
        { say: ['Dopo mezz’ora è arrivato un signore anziano con un cane.', 'Portava a spasso il cane ogni notte, perché non riusciva a dormire.', '“Hai fame?”, ha chiesto a Giulia.', 'Nel suo zaino c’erano due panini e un’arancia.'], asks: [
            ['Perché il signore esce di notte?', 1, 'Non riesce a dormire.', ['Cerca il suo cane.', 'Aspetta un treno.', 'Lavora al bar.']],
            ['Che cosa c’era nello zaino?', 3, 'due panini e un’arancia', ['un telefono', 'una coperta', 'due arance', 'una bottiglia d’acqua']],
            ['Quando è arrivato il signore?', 0, 'dopo mezz’ora', ['subito', 'alle sei', 'dopo due ore', 'la mattina']],
        ] },
        { say: ['Hanno parlato fino alle quattro.', 'Lui aveva guidato treni per quarant’anni e conosceva ogni galleria.', 'Giulia gli ha raccontato del suo esame di matematica.', 'Il cane dormiva sotto la panchina.'], asks: [
            ['Che lavoro faceva il signore?', 1, 'il macchinista', ['il professore', 'il medico', 'il cuoco', 'il postino']],
            ['Di che cosa ha parlato Giulia?', 2, 'di un esame', ['di un viaggio', 'di sua sorella', 'di un film', 'del suo cane']],
            ['Quale frase dice fino a quando hanno parlato?', 0],
        ] },
        { say: ['Alle cinque e dieci è partito il primo treno.', 'Dal finestrino Giulia ha salutato con la mano.', 'Solo allora ha capito che non gli aveva chiesto il nome.', 'Da quel giorno, quando passa da quella stazione, porta sempre due panini.'], asks: [
            ['Perché adesso porta due panini?', 3, 'Spera di incontrare di nuovo il signore.', ['In treno ha sempre molta fame.', 'Sua sorella ne vuole uno ogni mattina.', 'Il bar della stazione ora è sempre chiuso.']],
            ['Che cosa ha dimenticato di fare?', 2, 'di chiedere il nome', ['di salutare', 'di comprare il biglietto', 'di ringraziare il cane']],
            ['A che ora è partito il treno?', 0, 'alle 5:10', ['alle 4:00', 'alle 5:50', 'alle 6:10', 'alle 15:10']],
        ] },
    ] },
    { id: 'mare', from: 3, to: 7, place: 'story-beach', title: 'Al mare', pages: [
        { say: ['È domenica.', 'La famiglia di Sara va al mare.', 'Il sole è caldo.', 'L’acqua è blu.'], asks: [
            ['Welcher Tag ist es?', 0, 'Sonntag', ['Montag', 'Samstag', 'Dienstag', 'Freitag']],
            ['Wohin fährt die Familie?', 1, 'ans Meer', ['in die Berge', 'in die Stadt', 'in den Wald', 'zur Schule']],
            ['Welcher Satz sagt, welche Farbe das Wasser hat?', 3],
        ] },
        { say: ['Sara ha un secchio rosso.', 'Fa un castello di sabbia.', 'Suo fratello mangia un gelato.'], asks: [
            ['Was baut Sara?', 1, 'eine Sandburg', ['ein Haus', 'ein Boot', 'eine Brücke', 'ein Nest']],
            ['Was macht ihr Bruder?', 2, 'Er isst ein Eis.', ['Er schwimmt.', 'Er schläft.', 'Er baut mit.', 'Er weint.']],
            ['In welchem Satz kommt etwas Rotes vor?', 0],
        ] },
        { say: ['Arriva un piccolo granchio.', 'Il granchio entra nel castello.', '“Questa è la tua casa!”, dice Sara.'], asks: [
            ['Wohin geht der kleine Krebs?', 1, 'in die Burg', ['ins Wasser', 'in den Eimer', 'zum Bruder', 'auf den Baum']],
            ['Was sagt Sara zum Krebs?', 2, 'Das ist dein Haus!', ['Geh weg!', 'Wie heißt du?', 'Guten Appetit!']],
            ['Welcher Satz sagt, dass ein Tier kommt?', 0],
        ] },
        { say: ['La sera tutti tornano a casa.', 'Un’onda porta via il castello.', 'Ma Sara lascia il secchio al granchio.', 'Adesso il granchio ha una casa nuova.'], asks: [
            ['Wann gehen alle nach Hause?', 0, 'am Abend', ['am Morgen', 'am Mittag', 'in der Nacht']],
            ['Was bekommt der Krebs?', 2, 'den Eimer', ['einen Stein', 'das Eis', 'einen Ball', 'ein Boot']],
            ['Was passiert mit der Burg?', 1, 'Eine Welle nimmt sie mit.', ['Sara macht sie größer.', 'Der Bruder macht sie beim Spielen kaputt.', 'Sie bleibt stehen.']],
        ] },
    ] },
    { id: 'torre', from: 8, to: 13, place: 'encounter-town', title: 'La torre che non cade', pages: [
        { say: ['I lavori per la torre di Pisa cominciano nel 1173.', 'Quando i muratori arrivano al terzo piano, il terreno cede da un lato.', 'La torre comincia a pendere, e i lavori si fermano per quasi cento anni.', 'Proprio questa pausa la salva, perché il terreno ha il tempo di diventare più solido.'], asks: [
            ['Perché la torre comincia a pendere?', 1, 'Il terreno cede.', ['C’è un terremoto.', 'Mancano le pietre.', 'Il vento è troppo forte.']],
            ['Che cosa salva la torre?', [2, 3], 'una lunga pausa', ['un nuovo architetto', 'un muro più forte', 'la pioggia']],
            ['Quale frase dice quando comincia la costruzione?', 0],
        ] },
        { say: ['Gli architetti successivi cercano di correggere l’errore.', 'Costruiscono i piani nuovi un po’ più alti da un lato che dall’altro.', 'Per questo la torre non è solo storta: è anche leggermente curva.', 'Nel 1372 è finalmente finita, con la cella delle campane in cima.'], asks: [
            ['Perché la torre è anche curva?', [1, 2], 'I piani nuovi hanno un lato più alto.', ['Il vento l’ha piegata con gli anni.', 'L’ultimo piano è di una pietra molto pesante.', 'È fatta di legno.']],
            ['Che cosa c’è in cima?', 3, 'le campane', ['un orologio', 'una statua', 'una bandiera']],
            ['In che anno è finita la torre?', 3, 'nel 1372', ['nel 1173', 'nel 1272', 'nel 1732', 'nel 1990']],
        ] },
        { say: ['Con i secoli la torre continua a inclinarsi, un millimetro dopo l’altro.', 'Nel 1990 viene chiusa ai turisti, perché può crollare.', 'Un gruppo di ingegneri ha un’idea semplice: togliere un po’ di terra dal lato più alto.', 'La torre si raddrizza di circa quaranta centimetri, e nel 2001 la gente può salire di nuovo.'], asks: [
            ['Perché la torre viene chiusa?', 1, 'È pericolosa.', ['È troppo cara.', 'Ci sono pochi turisti.', 'Bisogna pulirla.']],
            ['Che cosa fanno gli ingegneri?', 2, 'Tolgono della terra.', ['Aggiungono un piano.', 'Costruiscono un muro.', 'Tolgono le campane.']],
            ['Quale frase dice quando la torre viene riaperta?', 3],
        ] },
        { say: ['Gli ingegneri avrebbero potuto raddrizzarla ancora di più, ma non hanno voluto.', 'Una torre di Pisa dritta sarebbe solo una bella torre come tante.', 'Ogni giorno migliaia di persone fanno finta di sostenerla con le mani per una foto.', 'Nessuna di loro viene per vedere qualcosa di perfetto.'], asks: [
            ['Perché non l’hanno raddrizzata del tutto?', 1, 'Non sarebbe più speciale.', ['Costava troppo.', 'Era un lavoro troppo difficile.', 'Mancava il tempo.']],
            ['Che cosa fanno molti turisti?', 2, 'una foto divertente', ['un disegno', 'un corso di architettura', 'una gara di corsa']],
            ['Qual è il messaggio del testo?', 3, 'Anche un difetto può avere valore.', ['Gli errori si devono sempre correggere.', 'Le foto sono inutili.', 'Le torri alte sono pericolose.']],
        ] },
    ] },
    { id: 'prestito', from: 8, to: 13, place: 'base/view-nook', title: 'Il libro prestato', pages: [
        { say: ['Nel libro che ho comprato al mercatino c’era un biglietto.', '“Caro Andrea, restituiscimi questo libro prima dell’estate, per favore. Elena.”', 'Il biglietto era del 1987.', 'Quel libro, dunque, non era mai tornato a casa.'], asks: [
            ['Dov’era il biglietto?', 0, 'in un libro usato', ['in una valigia', 'in una giacca', 'nella posta']],
            ['Che cosa voleva Elena?', 1, 'riavere il suo libro', ['comprare un libro', 'andare al mare', 'vendere il libro']],
            ['Quale frase dice quanto è vecchio il biglietto?', 2],
        ] },
        { say: ['Sulla prima pagina Elena aveva scritto anche il suo cognome.', 'Nella mia città c’era una sola persona con quel nome, e aveva una farmacia in centro.', 'Sono passato tre volte davanti alla porta prima di entrare.', 'Che cosa si dice a una sconosciuta dopo tutti quegli anni?'], asks: [
            ['Come ha fatto il narratore a trovare Elena?', [0, 1], 'Il suo cognome era nel libro.', ['Ha chiesto ad Andrea.', 'Ha letto il giornale.', 'L’ha vista al mercatino.']],
            ['Dove lavora Elena?', 1, 'in una farmacia', ['in una libreria', 'in una scuola', 'alla posta', 'al mercatino']],
            ['Come si sente chi racconta?', [2, 3], 'È in imbarazzo.', ['Si annoia.', 'Ha molta fretta.', 'È arrabbiato.']],
        ] },
        { say: ['Elena ha guardato il libro e si è messa a ridere.', '“Andrea è mio marito”, ha detto.', '“Mi ha sempre giurato di averlo restituito.”', 'Poi ha chiamato verso il retro: “Andrea, vieni un momento!”'], asks: [
            ['Chi è Andrea?', 1, 'il marito di Elena', ['il fratello di Elena', 'un cliente', 'un venditore']],
            ['Che cosa diceva sempre Andrea?', 2, 'di aver restituito il libro', ['di aver perso il libro', 'di non amare i libri', 'di voler comprare il libro']],
            ['Come reagisce Elena?', 0, 'Ride.', ['Piange.', 'Si arrabbia.', 'Chiude la porta.']],
        ] },
        { say: ['Andrea è diventato rosso come un pomodoro.', 'Ha ammesso di averlo venduto per comprare due biglietti del cinema.', '“Per il nostro primo appuntamento”, ha aggiunto piano.', 'Elena mi ha ridato il libro: “Allora lo tenga, sono stati soldi spesi bene.”'], asks: [
            ['Perché Andrea ha venduto il libro?', 1, 'per pagare il cinema', ['per comprare un anello', 'perché era noioso', 'per andare al mare']],
            ['Perché alla fine Elena non è arrabbiata?', [2, 3], 'Quei soldi sono serviti per il loro amore.', ['Ha già letto il libro.', 'Andrea le ha comprato un’altra copia del libro.', 'Il libro non era suo.']],
            ['Quale frase descrive la faccia di Andrea?', 0],
        ] },
    ] },
    { id: 'compleanno', from: 3, to: 7, place: 'base/view-pantry', title: 'Il compleanno di Leo', pages: [
        { say: ['Oggi è il compleanno di Leo.', 'Leo ha otto anni.', 'La mamma fa una torta.'], asks: [
            ['Wie alt ist Leo?', 1, 'acht', ['sechs', 'sieben', 'neun', 'elf']],
            ['Was macht die Mutter?', 2, 'einen Kuchen', ['eine Pizza', 'ein Bild', 'einen Salat', 'eine Suppe']],
            ['Welcher Satz sagt, was heute gefeiert wird?', 0],
        ] },
        { say: ['Nella torta ci sono uova, latte e fragole.', 'Leo mangia una fragola.', 'Poi mangia un’altra fragola.', '“Leo!”, dice la mamma.'], asks: [
            ['Was ist im Kuchen?', 0, 'Eier, Milch und Erdbeeren', ['Mehl, Salz und Käse', 'Äpfel und Nüsse', 'Zitronen und Honig']],
            ['Was nascht Leo?', [1, 2], 'Erdbeeren', ['Kirschen', 'Nüsse', 'Eier', 'Brot']],
            ['In welchem Satz spricht jemand?', 3],
        ] },
        { say: ['Alle quattro arrivano gli amici.', 'Anna porta un libro.', 'Paolo porta una palla verde.', 'Cantano insieme.'], asks: [
            ['Wann kommen die Freunde?', 0, 'um vier Uhr', ['um drei Uhr', 'um fünf Uhr', 'am Abend', 'am Morgen']],
            ['Wer bringt einen Ball?', 2, 'Paolo', ['Anna', 'Leo', 'die Mutter', 'niemand']],
            ['Was machen sie zusammen?', 3, 'Sie singen.', ['Sie lesen.', 'Sie tanzen.', 'Sie malen.', 'Sie laufen.']],
        ] },
        { say: ['Leo apre la finestra.', 'Fuori c’è un piccolo drago.', 'Il drago soffia: ora otto candele sono accese!', 'Tutti ridono e mangiano la torta.'], asks: [
            ['Wer ist draußen?', 1, 'ein kleiner Drache', ['ein großer Hund', 'die Oma', 'ein Vogel', 'ein Nachbar mit Kuchen']],
            ['Wie viele Kerzen brennen?', 2, 'acht', ['zwei', 'vier', 'sechs', 'zehn']],
            ['Welcher Satz sagt, was Leo aufmacht?', 0],
        ] },
    ] },
    { id: 'neve', from: 3, to: 7, place: 'encounter-ice', title: 'La prima neve', pages: [
        { say: ['È inverno.', 'Fa freddo e nevica.', 'Marta guarda dalla finestra.'], asks: [
            ['Welche Jahreszeit ist es?', 0, 'Winter', ['Sommer', 'Herbst', 'Frühling']],
            ['Wie ist das Wetter?', 1, 'Es schneit.', ['Es regnet.', 'Es ist warm.', 'Die Sonne scheint.']],
            ['Welcher Satz sagt, was Marta tut?', 2],
        ] },
        { say: ['Marta si mette la giacca, il cappello e i guanti.', 'I guanti sono gialli.', 'Suo fratello Pietro dorme ancora.', '“Pietro, vieni!”, dice Marta.'], asks: [
            ['Welche Farbe haben die Handschuhe?', 1, 'gelb', ['rot', 'blau', 'grün', 'schwarz']],
            ['Was macht Pietro?', 2, 'Er schläft.', ['Er isst.', 'Er liest.', 'Er spielt.', 'Er ruft.']],
            ['Welcher Satz sagt, was Marta anzieht?', 0],
        ] },
        { say: ['Nel parco fanno una grande palla di neve.', 'Poi fanno una palla piccola.', 'Il naso è una carota.', 'Gli occhi sono due sassi.'], asks: [
            ['Wo sind sie?', 0, 'im Park', ['im Garten', 'in der Schule', 'im Wald', 'zu Hause']],
            ['Was ist die Nase?', 2, 'eine Karotte', ['ein Stein', 'ein Ast', 'ein Apfel', 'ein Knopf']],
            ['Was sind die Augen?', 3, 'Steine', ['Knöpfe', 'Nüsse', 'Karotten', 'Blätter']],
        ] },
        { say: ['Il pupazzo di neve ha freddo?', 'No, lui ama la neve!', 'Ma Pietro ha freddo.', 'Vanno a casa e bevono una cioccolata calda.'], asks: [
            ['Wem ist kalt?', 2, 'Pietro', ['dem Schneemann', 'der Mutter', 'dem Hund', 'niemandem']],
            ['Was trinken sie?', 3, 'heiße Schokolade', ['Tee', 'kalte Milch', 'Saft', 'Wasser']],
            ['Welcher Satz ist eine Frage?', 0],
        ] },
    ] },
    { id: 'motocarro', from: 8, to: 13, place: 'encounter-field', title: 'La biblioteca su tre ruote', pages: [
        { say: ['Tra le colline del Sud ci sono paesi con poche centinaia di persone.', 'Molti non hanno più una libreria.', 'Il maestro Vito, ormai in pensione, non voleva accettarlo.', 'Così ha messo i suoi libri su un vecchio motocarro a tre ruote.'], asks: [
            ['Che cosa manca in molti paesi?', 1, 'una libreria', ['una strada', 'una chiesa', 'un bar']],
            ['Che lavoro faceva Vito?', 2, 'il maestro', ['l’autista', 'il libraio', 'il contadino']],
            ['Quale frase dice con che cosa viaggia Vito?', 3],
        ] },
        { say: ['Il motocarro sembra una casetta: ha un tetto, due finestre e perfino un camino.', 'Dentro ci sono centinaia di libri.', 'Quando arriva in piazza, si sente una musica.', 'Allora i bambini escono di casa e corrono.'], asks: [
            ['Che aspetto ha il motocarro?', 0, 'È come una piccola casa.', ['È come una nave.', 'È come un autobus.', 'È come un treno.']],
            ['Come sanno i bambini che è arrivato?', 2, 'Sentono la musica.', ['Vedono il fumo.', 'Suona la campana.', 'Lo dice la radio.']],
            ['Quale frase mostra che i bambini hanno fretta?', 3],
        ] },
        { say: ['I libri non si comprano, si prendono in prestito.', 'Dopo due settimane Vito torna e li riprende.', 'A ogni bambino chiede: “Com’è andata a finire?”', 'Così nessuno può fare finta di aver letto.'], asks: [
            ['Quanto costano i libri?', 0, 'niente', ['due euro', 'dipende dal libro', 'molto']],
            ['Quando torna Vito?', 1, 'dopo due settimane', ['ogni giorno', 'dopo due mesi', 'una volta all’anno']],
            ['Perché chiede il finale?', [2, 3], 'Vuole sapere se hanno letto davvero.', ['Non conosce la storia.', 'Ha dimenticato a casa il suo libro.', 'Vuole scrivere un libro con i bambini.']],
        ] },
        { say: ['Un giorno una bambina gli ha restituito un libro con un foglio dentro.', 'C’era scritto un altro finale, “perché quello vero era troppo triste”.', 'Vito l’ha letto due volte.', 'Poi ha rimesso il foglio nel libro, per il prossimo lettore.'], asks: [
            ['Perché la bambina ha scritto un altro finale?', 1, 'Quello del libro era troppo triste.', ['Mancava l’ultima pagina.', 'Era un compito per la lezione d’italiano.', 'Non aveva capito la storia.']],
            ['Che cosa ha fatto Vito con il foglio?', 3, 'L’ha lasciato nel libro.', ['L’ha buttato via.', 'L’ha tenuto a casa come ricordo.', 'L’ha dato alla bambina.']],
            ['Quale frase dice quante volte Vito ha letto il testo?', 2],
        ] },
    ] },
    // checked 2026-12-30: 78 yellow barriers, raised for the first time on 3 October 2020, the square dry; November 2019: the highest tide in 53 years
    { id: 'mose', from: 8, to: 13, place: 'story-bay', title: 'Una porta contro il mare', pages: [
        { say: ['Venezia vive con il mare da più di mille anni.', 'Ma quando il vento spinge l’acqua e la marea è alta, il mare entra in città.', 'Nel novembre 2019 è arrivata la marea più alta da 53 anni.', 'Negozi, case e chiese erano sott’acqua.'], asks: [
            ['Che cosa porta il mare in città?', 1, 'il vento e la marea', ['la pioggia e i fiumi', 'le barche', 'la neve']],
            ['Che cosa è successo nel 2019?', [2, 3], 'Molti edifici erano sott’acqua.', ['È stato costruito un nuovo ponte.', 'La laguna era asciutta.', 'È caduta molta neve.']],
            ['Quale frase dice da quanto tempo Venezia vive con il mare?', 0],
        ] },
        { say: ['Dal 2020 la laguna ha una specie di porta.', 'Sul fondo del mare ci sono 78 paratoie gialle, alte come case.', 'Di solito sono piene d’acqua e nessuno le vede.', 'Quando serve, l’aria spinge fuori l’acqua e le paratoie si alzano.'], asks: [
            ['Dove sono le paratoie?', 1, 'sul fondo del mare', ['in piazza', 'sulla spiaggia', 'sotto i ponti']],
            ['Perché di solito le paratoie non si vedono?', 2, 'Sono piene d’acqua e restano giù.', ['Sono trasparenti.', 'Sono molto piccole.', 'Sono troppo lontane dal centro della città.']],
            ['Quale frase spiega come si alzano le paratoie?', 3],
        ] },
        { say: ['Il 3 ottobre 2020 la porta si è chiusa per la prima volta con l’acqua alta.', 'Fuori il mare era alto, ma la piazza è rimasta asciutta.', 'Chi aveva preparato gli stivali li ha rimessi nell’armadio.'], asks: [
            ['Com’era la piazza quel giorno?', 1, 'asciutta', ['sott’acqua', 'chiusa', 'piena di neve']],
            ['Perché gli stivali non servivano più?', [1, 2], 'L’acqua non era entrata.', ['Erano rotti.', 'Erano troppo piccoli.', 'Faceva troppo caldo per portarli.']],
            ['Quale frase dice quando è successo?', 0],
        ] },
        { say: ['Ma chiudere la porta costa molto, ogni volta.', 'Quando è chiusa, le navi devono aspettare.', 'E il livello del mare continua a salire.', 'La porta regala tempo a Venezia, ma non per sempre.'], asks: [
            ['Che cosa succede alle navi quando la porta è chiusa?', 1, 'Devono aspettare.', ['Entrano più in fretta.', 'Vanno sott’acqua.', 'Restano sempre in città.']],
            ['Che cosa vuol dire l’ultima frase?', 3, 'La porta aiuta, ma non risolve tutto.', ['La porta è un regalo per i turisti.', 'La porta è arrivata troppo tardi per Venezia.', 'A Venezia non serve la porta.']],
            ['Quale frase dice che il problema cresce?', 2],
        ] },
    ] },
];
