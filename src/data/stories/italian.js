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
        { say: ['Oggi fa caldo.', 'Tito ha sete.', 'Nina porta l’acqua.'], asks: [
            ['Wie ist das Wetter?', 0, 'heiß', ['kalt', 'regnerisch', 'windig', 'neblig']],
            ['Was bringt Nina?', 2, 'Wasser', ['Milch', 'Brot', 'Eis', 'Saft']],
            ['Welcher Satz sagt, dass Tito Durst hat?', 1],
        ] },
        { say: ['Tito beve.', 'Poi dorme sotto l’albero.', 'Nina legge un libro.', 'Che bella giornata!'], asks: [
            ['Wo schläft Tito?', 1, 'unter dem Baum', ['im Haus', 'auf dem Buch', 'im Wasser', 'auf dem Tisch']],
            ['Was macht Nina?', 2, 'Sie liest.', ['Sie schläft.', 'Sie singt.', 'Sie trinkt.', 'Sie malt.']],
            ['Welcher Satz sagt, dass es ein schöner Tag ist?', 3],
        ] },
    ] },
    { id: 'mercato', from: 3, to: 7, place: 'game-compare', at: 60, title: 'Al mercato', pages: [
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
            ['Für wen ist das andere Eis?', 1, 'für die Oma', ['für den Drachen', 'für einen Freund', 'für die Mutter', 'für niemanden']],
            ['In welchem Satz bedankt sich jemand?', 2],
        ] },
    ] },
    { id: 'treno', from: 8, to: 13, place: 'start-dusk', at: 52, title: 'L’ultimo treno', pages: [
        { say: ['Ieri sera Giulia ha perso l’ultimo treno per Bologna.', 'La stazione era vuota e il bar era già chiuso.', 'Si è seduta su una panchina e ha chiamato sua sorella.', 'Ma il telefono era scarico.'], asks: [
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
            ['Perché adesso porta due panini?', 3, 'Spera di incontrare di nuovo il signore.', ['Ha sempre molta fame.', 'Sua sorella li vuole.', 'Il bar è chiuso.']],
            ['Che cosa ha dimenticato di fare?', 2, 'di chiedere il nome', ['di salutare', 'di comprare il biglietto', 'di ringraziare il cane']],
            ['A che ora è partito il treno?', 0, 'alle 5:10', ['alle 4:00', 'alle 5:50', 'alle 6:10', 'alle 15:10']],
        ] },
    ] },
];
