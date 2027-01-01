// Rows for the Italian task kinds (wired up in tasks/italian-3-13.js), written for this game: nothing is taken
// from a schoolbook or a site. `forms`: the right one first, then two wrong ones.
import { UPPER_GAPS } from './italianUpper.js';

const split = (rows) => rows.split('|').map((row) => row.split('/'));
const pick = (rows) => split(rows).map(([word, ...forms]) => ({ word, forms }));
const gap = (from, rows) => split(rows).map(([text, ...forms]) => ({ from, text, forms }));
// { rule: rows }: which rule explains them (data/tasks/rules.js)
const byRule = (lists, read) => Object.entries(lists).flatMap(([rule, rows]) => read(rows).map((row) => ({ ...row, rule })));
const pickByRule = (from, lists) => byRule(lists, pick).map((row) => ({ from, ...row })), gapByRule = (from, lists) => byRule(lists, (rows) => gap(from, rows));
// { 5: rows }: from which grade on
const pickFrom = (lists) => Object.entries(lists).flatMap(([from, rows]) => pick(rows).map((row) => ({ from: Number(from), ...row })));
// also: groups that are right for a word, too; never dealt as wrong ones
const topic = (group, words, also = {}) => words.split(' ').map((text) => ({ text, group, ...(also[text] ? { also: also[text] } : {}) }));

export const TOPIC_NAMES = ['Tiere', 'Essen', 'Familie', 'Schule', 'Körper', 'Kleidung'];
export const TOPIC_WORDS = [
    ...topic('Tiere', 'cane gatto uccello cavallo topo mucca anatra pecora maiale rana ape leone scimmia serpente coniglio orso asino capra volpe lupo tigre elefante farfalla tartaruga formica giraffa delfino gallina pesce',
        { anatra: ['Essen'], maiale: ['Essen'], coniglio: ['Essen'], gallina: ['Essen'], pesce: ['Essen'], mucca: ['Essen'] }),
    ...topic('Essen', 'mela pane latte formaggio uovo torta zuppa riso succo burro pasta gelato carne zucchero sale miele insalata patata carota cipolla biscotto pomodoro limone fragola banana uva',
        { uovo: ['Tiere'], latte: ['Tiere'], miele: ['Tiere'], carne: ['Tiere'] }),
    ...topic('Familie', 'madre padre fratello sorella nonna nonno zia zio cugino figlio figlia nipote marito moglie'),
    ...topic('Schule', 'libro penna matita quaderno banco insegnante zaino gomma classe lavagna compito righello forbici gesso colla astuccio alunno'),
    ...topic('Körper', 'mano occhio naso orecchio bocca piede gamba testa braccio dente capelli dito collo spalla ginocchio pancia schiena gomito mento'),
    ...topic('Kleidung', 'scarpa giacca berretto vestito camicia pantaloni calza cappello gonna sciarpa maglietta guanto stivale cintura maglione cappotto pigiama cravatta'),
];

export const COLOURS_DAYS = pick('rot/rosso/rosa/giallo|blau/blu/verde/nero|grün/verde/blu/grigio|gelb/giallo/verde/arancione|schwarz/nero/bianco/grigio|weiß/bianco/nero/rosa|braun/marrone/arancione/rosso|lila/viola/rosa/blu|grau/grigio/nero/marrone|orange/arancione/giallo/marrone|Montag/lunedì/martedì/domenica|Dienstag/martedì/mercoledì/lunedì|Mittwoch/mercoledì/martedì/giovedì|Donnerstag/giovedì/venerdì/martedì|Freitag/venerdì/giovedì/sabato|Samstag/sabato/domenica/venerdì|Sonntag/domenica/sabato/lunedì|Frühling/primavera/estate/autunno|Sommer/estate/inverno/primavera|Herbst/autunno/inverno/estate|Winter/inverno/autunno/primavera');

export const NUMBER_WORDS = [
    ...pick('uno/1/7/11|due/2/12/10|tre/3/13/6|quattro/4/14/40|cinque/5/15/50|sei/6/7/16|sette/7/6/17|otto/8/18/9|nove/9/19/8|dieci/10/2/12|undici/11/1/12|dodici/12/2/10|tredici/13/3/30|quattordici/14/4/40|quindici/15/5/50|sedici/16/6/17|diciassette/17/7/16|diciotto/18/8/19|diciannove/19/9/18|venti/20/12/30|trenta/30/13/3|quaranta/40/14/4|cinquanta/50/15/5|cento/100/10/1000|mille/1000/100/10'),
    ...pickFrom({
        5: 'sessanta/60/70/16|settanta/70/60/17|ottanta/80/90/18|novanta/90/80/19',
        6: 'ventuno/21/12/31|ventidue/22/12/32|ventitré/23/13/33|venticinque/25/15/35|ventotto/28/18/27|trentuno/31/13/21|trentatré/33/23/43|trentasei/36/26/37|'
            + 'trentotto/38/83/28|quarantadue/42/24/52|quarantacinque/45/54/55|quarantotto/48/84/47|cinquantuno/51/15/61|cinquantasette/57/75/47|'
            + 'sessantaquattro/64/46/74|sessantotto/68/78/86|settantadue/72/27/62|settantanove/79/69/97|ottantuno/81/91/18|ottantaquattro/84/48/94|'
            + 'novantatré/93/39/83|novantanove/99/89/90',
        8: 'centouno/101/110/1001|centoventi/120/102/112|duecento/200/2000/102|trecentocinquanta/350/305/315|cinquecento/500/105/5000|settecento/700/600/107|'
            + 'novecento/900/800/109|millenovecento/1900/1009/1090|duemila/2000/200/1002'
    })
];

export const PHRASES = [
    ...pick('Guten Morgen/buongiorno/buonanotte/buonasera|Guten Abend/buonasera/buongiorno/arrivederci|Gute Nacht/buonanotte/buonasera/buongiorno|Hallo/ciao/grazie/prego|Auf Wiedersehen/arrivederci/buongiorno/per favore|Danke/grazie/prego/scusa|Gern geschehen/prego/grazie/scusa|Entschuldigung/scusa/grazie/prego|Ja/sì/no/ciao|Nein/no/sì/non|Wie geht’s?/Come stai?/Come ti chiami?/Dove sei?|Wie heißt du?/Come ti chiami?/Come stai?/Quanti anni hai?|Wie alt bist du?/Quanti anni hai?/Come stai?/Dove abiti?|Mir geht es gut/sto bene/sto male/grazie|Mir geht es schlecht/sto male/sto bene/ho fame|Bis bald/a presto/a domani/buongiorno|Bis morgen/a domani/a presto/buonanotte|Guten Appetit/buon appetito/buon viaggio/buongiorno|Gute Reise/buon viaggio/buon appetito/buonanotte|Alles Gute zum Geburtstag/buon compleanno/buon Natale/buon viaggio|Frohe Weihnachten/buon Natale/buon compleanno/buon appetito|Ich heiße …/mi chiamo …/ti chiami …/si chiama …|Ich habe Hunger/ho fame/ho sete/ho sonno|Ich habe Durst/ho sete/ho fame/ho freddo|Mir ist kalt/ho freddo/ho caldo/ho fame|Willkommen/benvenuto/buongiorno/arrivederci|Viel Glück/buona fortuna/buon viaggio/buonanotte|Hilfe!/Aiuto!/Ciao!/Basta!'),
    ...pickFrom({
        4: 'Schönen Tag!/Buona giornata!/Buonanotte!/Buon viaggio!|Schönen Abend!/Buona serata!/Buona giornata!/Buongiorno!|Bis später/a dopo/a domani/buonanotte|'
            + 'Frohe Ostern/buona Pasqua/buon Natale/buon compleanno|Gutes neues Jahr/buon anno/buon Natale/buona Pasqua|Mir ist heiß/ho caldo/ho freddo/ho sete|'
            + 'Wo wohnst du?/Dove abiti?/Come ti chiami?/Quanti anni hai?|Was ist das?/Che cos’è?/Chi è?/Dov’è?|Wer ist das?/Chi è?/Che cos’è?/Dov’è?|'
            + 'Sehr gut!/Molto bene!/Molto male!/Così così!|Es geht so/così così/molto bene/molto male|Komm her!/Vieni qui!/Vai via!/Aspetta!|'
            + 'Warte!/Aspetta!/Andiamo!/Ascolta!|Gehen wir!/Andiamo!/Aspetta!/Vieni qui!|Schau mal!/Guarda!/Ascolta!/Aspetta!|Hör zu!/Ascolta!/Guarda!/Aspetta!'
            + '|Komm rein!/Entra!/Esci!/Aspetta!|Setz dich!/Siediti!/Alzati!/Ascolta!|Steh auf!/Alzati!/Siediti!/Dormi!'
            + '|Mach die Tür zu!/Chiudi la porta!/Apri la porta!/Guarda la porta!|Öffne das Buch!/Apri il libro!/Chiudi il libro!/Leggi il libro!|Lies den Satz!/Leggi la frase!/Scrivi la frase!/Ascolta la frase!'
            + '|Das ist mein Bruder/è mio fratello/è mia sorella/è mio nonno|Das ist meine Mutter/è mia madre/è mio padre/è mia nonna|Ich habe einen Hund/ho un cane/ho un gatto/sono un cane'
            + '|Ich spiele gern/mi piace giocare/mi piace leggere/mi piace dormire|Ich lese gern/mi piace leggere/mi piace giocare/mi piace ballare|Das schmeckt gut!/È buono!/È brutto!/È freddo!'
            + '|Wo ist die Katze?/Dov’è il gatto?/Dov’è il cane?/Chi è il gatto?|Herzlichen Glückwunsch!/Auguri!/Aiuto!/Peccato!|Schade!/Peccato!/Auguri!/Evviva!'
            + '|Hurra!/Evviva!/Peccato!/Attenzione!',
        5: 'Ich bin neun Jahre alt/ho nove anni/sono nove anni/ho nove|Wie spät ist es?/Che ore sono?/Quanti anni hai?/Come stai?|'
            + 'Wo ist das Bad?/Dov’è il bagno?/Dov’è la porta?/Com’è il bagno?|Es tut mir leid/mi dispiace/mi piace/per favore|'
            + 'Kein Problem/nessun problema/che problema/per favore|Achtung!/Attenzione!/Andiamo!/Aiuto!|Es regnet/piove/nevica/c’è il sole|'
            + 'Es schneit/nevica/piove/c’è vento|Es ist kalt/fa freddo/fa caldo/ho freddo|Es ist heiß/fa caldo/fa freddo/ho caldo|'
            + 'Bis Montag/a lunedì/a domani/il lunedì|Viel Spaß/buon divertimento/buon appetito/buon viaggio|'
            + 'Gute Besserung/buona guarigione/buona giornata/buona fortuna|Vielleicht/forse/certo/mai|Natürlich!/Certo!/Forse!/Mai!'
            + '|Ich bin zwölf Jahre alt/ho dodici anni/sono dodici anni/ho due anni|Heute ist Montag/oggi è lunedì/oggi è martedì/domani è lunedì|Morgen ist Sonntag/domani è domenica/domani è sabato/oggi è domenica'
            + '|Ich gehe zur Schule/vado a scuola/vengo da scuola/sono a scuola|Ich bin zu Hause/sono a casa/vado a casa/ho una casa|Was machst du?/Che cosa fai?/Che cosa dici?/Che cosa vuoi?'
            + '|Wann kommst du?/Quando vieni?/Dove vai?/Come vieni?|Wohin gehst du?/Dove vai?/Quando vai?/Come stai?|Mit wem spielst du?/Con chi giochi?/Che gioco è?/Dove giochi?'
            + '|Wir sind Freunde/siamo amici/siete amici/sono un amico|Das Essen ist fertig/È pronto!/È finito!/È freddo!',
        6: 'Es ist ein Uhr/è l’una/sono l’una/è uno|Es ist drei Uhr/sono le tre/è le tre/sono tre ore|'
            + 'Wie viel kostet das?/Quanto costa?/Quanti sono?/Che ore sono?|Ich mag Eis/mi piace il gelato/mi piaci il gelato/io piace il gelato|'
            + 'Ich verstehe nicht/non capisco/non lo so/non posso|Ich weiß es nicht/non lo so/non capisco/non voglio|'
            + 'Ich lerne Italienisch/imparo l’italiano/parlo italiano/capisco l’italiano|Sprichst du Italienisch?/Parli italiano?/Parla italiano?/Parlo italiano?|'
            + 'Ich wohne in Rom/abito a Roma/vado a Roma/torno da Roma|Ich habe eine Frage/ho una domanda/ho una risposta/ho un problema|'
            + 'Ich habe keine Zeit/non ho tempo/non ho fame/ho tempo|Ich habe Angst/ho paura/ho fretta/ho ragione|'
            + 'Das Wetter ist schön/fa bel tempo/fa freddo/c’è vento|Es ist windig/c’è vento/c’è il sole/piove|Noch einmal/ancora una volta/una volta/mai più|'
            + 'Mein Kopf tut weh/ho mal di testa/ho mal di pancia/ho mal di denti|Mein Bauch tut weh/ho mal di pancia/ho mal di testa/ho mal di denti|'
            + 'Das stimmt/è vero/è falso/è facile|Zum Beispiel/per esempio/per favore/per fortuna',
        8: 'Einverstanden/d’accordo/a domani/non lo so|Ich hätte gern …/vorrei …/devo …/posso …|Ich habe recht/ho ragione/ho torto/ho paura|'
            + 'Ich habe es eilig/ho fretta/ho tempo/ho paura|Wo tut es weh?/Dove ti fa male?/Come stai?/Dove abiti?|'
            + 'Es ist mir egal/non mi importa/mi dispiace/mi piace|Meiner Meinung nach/secondo me/come me/con me|Zum Glück/per fortuna/purtroppo/per caso|'
            + 'Leider/purtroppo/per fortuna/per caso|Ab und zu/ogni tanto/ogni giorno/mai|Auf jeden Fall/in ogni caso/in nessun caso/per caso|'
            + 'Im Gegenteil/al contrario/in generale/per caso|Das kommt darauf an/dipende/certo/non lo so',
        9: 'Ich kann es kaum erwarten/non vedo l’ora/non lo so/mi dispiace|Hals- und Beinbruch!/In bocca al lupo!/Buon viaggio!/Buon appetito!|'
            + 'Das lohnt sich/ne vale la pena/mi dispiace/non mi importa'
    })
];

// The article in front of the noun: il, la, lo or l’.
const article = (rule, forms, nouns) => nouns.split(' ').map((noun) => ({ from: 5, text: `___ ${noun}`, forms, rule }));
export const ARTICLES = [
    ...article('arIl', ['il', 'la', 'lo'], 'libro gatto treno letto giorno tavolo naso fratello ragazzo bambino quaderno formaggio vino cappello tempo fuoco cavallo'
        + ' muro piatto prato bosco lago fungo collo disco vento mondo pomodoro biscotto cioccolato coltello cucchiaio cervo lupo pollo maestro medico museo teatro semaforo castello drago palazzo ghiaccio regalo nonno numero panino topo'),
    ...article('arIlE', ['il', 'la', 'lo'], 'cane sole mare fiume latte pane fiore nome pesce dottore piede cuore sale ponte'
        + ' mese padre bicchiere leone serpente colore temporale giornale limone melone maiale sapone dente rumore signore pallone carnevale'),
    ...article('arLa', ['la', 'il', 'lo'], 'casa porta scuola luna stella mela sedia finestra strada famiglia ragazza bambina lettera barca torta pizza pioggia montagna gonna'
        + ' camera cucina cena palla penna matita carta forchetta tazza bottiglia farfalla pecora capra rana zebra mucca lampada chitarra nonna zia spiaggia collina foresta nuvola bicicletta macchina valigia scarpa giacca carota patata cipolla fragola scala'),
    ...article('arLaE', ['la', 'il', 'lo'], 'notte mano nave chiave neve luce carne gente lezione stazione'
        + ' madre volpe canzone colazione televisione pace voce torre parete classe pelle tigre frase fame sete'),
    ...article('arLo', ['lo', 'il', 'la'], 'zaino studente zio zucchero specchio sport scoiattolo stivale scaffale sbaglio zero zoo straniero spettacolo'
        + ' zoccolo zerbino zucchino scudo scoglio sciatore sciroppo schermo scontrino spazzolino squalo stagno stadio stomaco strumento spazio'),
    ...article('arL', ['l’', 'il', 'la'], 'albero amico acqua isola uovo orso ape anno uccello occhio aereo ospedale estate inverno autunno erba ombra arancia elefante orologio uomo amica'
        + ' aquila anatra angelo ananas asino astuccio attore autobus auto edificio esercizio esame idea inizio insalata onda oca olio ombrello orecchio oro uva ufficio ora')
];

export const PLURALS = pickByRule(6, {
    plO: 'il libro/i libri/le libri/i libro|il gatto/i gatti/i gatte/le gatto|il treno/i treni/i trene/le treni|il giorno/i giorni/i giorne/le giorni|il bambino/i bambini/i bambine/le bambino|il tavolo/i tavoli/i tavole/le tavoli|il ragazzo/i ragazzi/i ragazze/le ragazzo|il quaderno/i quaderni/i quaderne/le quaderni|il fratello/i fratelli/i fratelle/le fratello|il pomodoro/i pomodori/i pomodore/le pomodori|il letto/i letti/i lette/le letti|il nonno/i nonni/i nonne/le nonni|il piatto/i piatti/i piatte/le piatti|il cappello/i cappelli/i cappelle/le cappelli|il cavallo/i cavalli/i cavalle/le cavalli|il topo/i topi/i tope/le topi|il gelato/i gelati/i gelate/le gelati'
        + '|il muro/i muri/i mure/le muri|il prato/i prati/i prate/le prati|il collo/i colli/i colle/le colli|il vento/i venti/i vente/le venti|il biscotto/i biscotti/i biscotte/le biscotti|il coltello/i coltelli/i coltelle/le coltelli|il lupo/i lupi/i lupe/le lupi|il pollo/i polli/i polle/le polli'
        + '|il maestro/i maestri/i maestre/le maestri|il teatro/i teatri/i teatre/le teatri|il semaforo/i semafori/i semafore/le semafori|il castello/i castelli/i castelle/le castelli|il regalo/i regali/i regale/le regali|il naso/i nasi/i nase/le nasi|il cugino/i cugini/i cugine/le cugini|il numero/i numeri/i numere/le numeri'
        + '|il quadro/i quadri/i quadre/le quadri|il palazzo/i palazzi/i palazze/le palazzi|il panino/i panini/i panine/le panini|il telefono/i telefoni/i telefone/le telefoni',
    plA: 'la casa/le case/le casa/i casi|la mela/le mele/le meli/i meli|la porta/le porte/le porti/i porti|la stella/le stelle/le stelli/i stelli|la scuola/le scuole/le scuoli/i scuoli|la sedia/le sedie/le sedii/i sedi|la finestra/le finestre/le finestri/i finestri|la ragazza/le ragazze/le ragazzi/i ragazze|la famiglia/le famiglie/le famigli/i famiglie|la penna/le penne/le penni/i penni|la pizza/le pizze/le pizzi/i pizzi|la sorella/le sorelle/le sorelli/i sorelli|la settimana/le settimane/le settimani/i settimani|la nonna/le nonne/le nonni/i nonne|la palla/le palle/le palli/i palle|la lettera/le lettere/le letteri/i lettere|la rosa/le rose/le rosi/i rose|la farfalla/le farfalle/le farfalli/i farfalle|la gonna/le gonne/le gonni/i gonne'
        + '|la matita/le matite/le matiti/i matiti|la cucina/le cucine/le cucini/i cucini|la camera/le camere/le cameri/i cameri|la torta/le torte/le torti/i torte|la rana/le rane/le rani/i rani|la capra/le capre/le capri/i capre|la pecora/le pecore/le pecori/i pecori|la tazza/le tazze/le tazzi/i tazzi'
        + '|la bottiglia/le bottiglie/le bottiglii/i bottiglii|la forchetta/le forchette/le forchetti/i forchetti|la lampada/le lampade/le lampadi/i lampadi|la chitarra/le chitarre/le chitarri/i chitarri|la collina/le colline/le collini/i collini|la nuvola/le nuvole/le nuvoli/i nuvoli|la bicicletta/le biciclette/le bicicletti/i bicicletti|la macchina/le macchine/le macchini/i macchini'
        + '|la scarpa/le scarpe/le scarpi/i scarpi|la carota/le carote/le caroti/i caroti|la patata/le patate/le patati/i patati|la cipolla/le cipolle/le cipolli/i cipolli|la fragola/le fragole/le fragoli/i fragoli|la montagna/le montagne/le montagni/i montagni|la strada/le strade/le stradi/i stradi|la foresta/le foreste/le foresti/i foresti'
        + '|la festa/le feste/le festi/i festi|la candela/le candele/le candeli/i candeli',
    plE: 'il cane/i cani/i cane/le cani|la notte/le notti/le notte/i notti|il fiore/i fiori/i fiore/le fiori|la chiave/le chiavi/le chiave/i chiavi|il pesce/i pesci/i pesce/le pesci|il mare/i mari/i mare/le mari|la lezione/le lezioni/le lezione/i lezioni|il nome/i nomi/i nome/le nomi|il dottore/i dottori/i dottore/le dottori|il bicchiere/i bicchieri/i bicchiere/le bicchieri|la madre/le madri/le madre/i madri|il padre/i padri/i padre/le padri|la nave/le navi/le nave/i navi|il ponte/i ponti/i ponte/le ponti|la volpe/le volpi/le volpe/i volpi|il leone/i leoni/i leone/le leoni|la canzone/le canzoni/le canzone/i canzoni'
        + '|il mese/i mesi/i mese/le mesi|il serpente/i serpenti/i serpente/le serpenti|il colore/i colori/i colore/le colori|il giornale/i giornali/i giornale/le giornali|il limone/i limoni/i limone/le limoni|il melone/i meloni/i melone/le meloni|il maiale/i maiali/i maiale/le maiali|il dente/i denti/i dente/le denti'
        + '|il pallone/i palloni/i pallone/le palloni|il fiume/i fiumi/i fiume/le fiumi|la torre/le torri/le torre/i torri|la voce/le voci/le voce/i voci|la classe/le classi/le classe/i classi|la tigre/le tigri/le tigre/i tigri|la stazione/le stazioni/le stazione/i stazioni|la parete/le pareti/le parete/i pareti'
        + '|la frase/le frasi/le frase/i frasi',
    plGli: 'l’amico/gli amici/i amici/gli amichi|lo zaino/gli zaini/i zaini/le zaine|l’albero/gli alberi/i alberi/le albere|lo zio/gli zii/i zii/gli zio|lo studente/gli studenti/i studenti/gli studente|lo specchio/gli specchi/i specchi/gli specchii|l’orso/gli orsi/i orsi/gli orse|l’orologio/gli orologi/i orologi/gli orologe|lo zucchino/gli zucchini/i zucchini/gli zucchine|lo scoiattolo/gli scoiattoli/i scoiattoli/le scoiattole|l’uccello/gli uccelli/i uccelli/le uccelle|l’occhio/gli occhi/i occhi/le occhie|l’anno/gli anni/i anni/le anne|l’asino/gli asini/i asini/le asine'
        + '|lo stivale/gli stivali/i stivali/gli stivale|lo sbaglio/gli sbagli/i sbagli/gli sbaglie|lo scaffale/gli scaffali/i scaffali/gli scaffale|lo squalo/gli squali/i squali/gli squale|lo spettacolo/gli spettacoli/i spettacoli/gli spettacole|lo strumento/gli strumenti/i strumenti/gli strumente|lo stadio/gli stadi/i stadi/gli stadie|l’aereo/gli aerei/i aerei/gli aeree'
        + '|l’ospedale/gli ospedali/i ospedali/gli ospedale|l’elefante/gli elefanti/i elefanti/gli elefante|l’ombrello/gli ombrelli/i ombrelli/gli ombrelle|l’esercizio/gli esercizi/i esercizi/gli esercizie',
    plLe: 'l’isola/le isole/le isoli/gli isole|l’ora/le ore/gli ore/le ori|l’erba/le erbe/gli erbe/le erbi|l’arancia/le arance/gli arance/le aranci|l’onda/le onde/gli onde/le ondi|l’insalata/le insalate/gli insalate/le insalati'
        + '|l’ape/le api/gli api/le ape|l’ombra/le ombre/gli ombre/le ombri|l’aquila/le aquile/gli aquile/le aquili|l’idea/le idee/gli idee/le idei|l’anatra/le anatre/gli anatre/le anatri|l’estate/le estati/gli estati/le estate|l’altalena/le altalene/gli altalene/le altaleni',
    plH: 'l’amica/le amiche/le amice/gli amiche|il lago/i laghi/i lagi/le laghe|la barca/le barche/le barce/i barchi|il fungo/i funghi/i fungi/le funghe|la mucca/le mucche/le mucce/i mucchi|il banco/i banchi/i banci/le banco|la banca/le banche/le bance/i banche|la riga/le righe/le rige/i righe|il parco/i parchi/i parci/le parchi|l’oca/le oche/le oce/gli oche|la giacca/le giacche/le giacce/i giacche'
        + '|il disco/i dischi/i disci/le dische|il bosco/i boschi/i bosci/le bosche|il fuoco/i fuochi/i fuoci/le fuoche|il gioco/i giochi/i gioci/le gioche|la formica/le formiche/le formice/i formichi|la domenica/le domeniche/le domenice/i domenichi|la tasca/le tasche/le tasce/i taschi|il drago/i draghi/i dragi/le draghe'
        + '|la strega/le streghe/le strege/i streghi|l’albicocca/le albicocche/le albicocce/le albicocchi',
    plOwn: 'l’uovo/le uova/gli uovi/i uovi|la mano/le mani/le mane/i mani|l’uomo/gli uomini/gli uomi/i uomini|il problema/i problemi/le probleme/i probleme|il dito/le dita/i dita/le dite|il braccio/le braccia/i braccia/le bracce'
        + '|il labbro/le labbra/i labbra/le labbre|il paio/le paia/i paii/i paia|l’ala/le ali/gli ali/gli ale|il programma/i programmi/le programme/i programme|il poeta/i poeti/le poeti/i poete|il pianeta/i pianeti/le pianeti/i pianete',
    plSame: 'la città/le città/le cittè/le citti|la foto/le foto/le foti/i foto|il caffè/i caffè/i caffi/le caffè|lo sport/gli sport/i sport/gli sporti|il film/i film/i filmi/le film|il bar/i bar/i bari/le bar|il re/i re/i ri/le re|la moto/le moto/le moti/i moto|il tè/i tè/i ti/le tè'
        + '|l’autobus/gli autobus/i autobus/gli autobusi|la radio/le radio/le radi/i radio|il computer/i computer/i computeri/le computer|la bici/le bici/le bice/i bici|il cinema/i cinema/i cinemi/le cinema|lo yogurt/gli yogurt/le yogurt/gli yogurti|il menù/i menù/i meni/le menù|l’auto/le auto/gli auto/le aute',
});

export const VERB_GAPS = gapByRule(6, {
    itEssere: 'Io ___ Marco./sono/sei/è|Tu ___ gentile./sei/sono/è|Lei ___ a casa./è/sei/sono|Noi ___ amici./siamo/siete/sono|Voi ___ pronti?/siete/siamo/sono|Loro ___ felici./sono/siamo/è|Il gatto ___ nero./è/sei/sono|I bambini ___ stanchi./sono/siamo/è|Dove ___ il gatto?/è/sei/siete'
        + '|Voi ___ di Bologna?/siete/siamo/sono|La zuppa ___ calda./è/sei/sono|Io ___ stanco./sono/sei/è|I fiori ___ rossi./sono/siamo/è|Tu ___ mia amica./sei/sono/è',
    itAvere: 'Io ___ un cane./ho/hai/ha|Tu ___ fame?/hai/ho/ha|Lui ___ dieci anni./ha/hai/ho|Noi ___ una casa./abbiamo/avete/hanno|Voi ___ tempo?/avete/abbiamo/hanno|Loro ___ due gatti./hanno/avete/ha|Marta ___ due fratelli./ha/hai/ho|I nonni ___ un giardino./hanno/avete/ha'
        + '|Io ___ sete./ho/hai/ha|Il drago ___ due ali./ha/hai/ho|Noi ___ paura./abbiamo/avete/hanno|Voi ___ un gatto?/avete/abbiamo/hanno|I draghi ___ fame./hanno/avete/ha',
    itAndare: 'Loro ___ a scuola./vanno/andiamo/va|Io ___ a casa./vado/vai/va|Tu ___ a Roma?/vai/vado/va|Noi ___ in montagna./andiamo/andate/vanno|Voi ___ al cinema?/andate/andiamo/vanno|Noi ___ in piscina./andiamo/andate/vanno|Luca ___ al parco./va/vai/vado|Dove ___ voi?/andate/andiamo/vanno'
        + '|Lei ___ al mercato./va/vai/vado|I bambini ___ al parco./vanno/andiamo/va|Io ___ al mare./vado/vai/va|Tu ___ a scuola?/vai/vado/va',
    itFare: 'Tu ___ i compiti./fai/faccio/fa|Noi ___ i compiti./facciamo/fate/fanno|Voi ___ i compiti?/fate/facciamo/fanno|Che cosa ___ la nonna?/fa/fai/faccio|Loro ___ una torta./fanno/facciamo/fate'
        + '|Io ___ una torta./faccio/fai/fa|Lui ___ la spesa./fa/fai/faccio|Voi ___ colazione?/fate/facciamo/fanno',
    itVolere: 'Tu ___ un gelato?/vuoi/voglio/vuole|Io ___ un gelato./voglio/vuoi/vuole|Loro ___ giocare./vogliono/vogliamo/volete|Noi ___ una pizza./vogliamo/volete/vogliono|Marco ___ un cane./vuole/vuoi/voglio|Voi ___ un tè?/volete/vogliamo/vogliono'
        + '|Voi ___ giocare?/volete/vogliamo/vogliono|I gatti ___ il latte./vogliono/vogliamo/volete|La nonna ___ un caffè./vuole/vuoi/voglio',
    itBere: 'Noi ___ l’acqua./beviamo/bevete/bevono|Lui ___ l’acqua./beve/bevo/bevi|Io ___ un tè./bevo/bevi/beve|Loro ___ il latte./bevono/beviamo/bevete'
        + '|Tu ___ il succo?/bevi/bevo/beve|Voi ___ il latte?/bevete/beviamo/bevono|Il cane ___ l’acqua./beve/bevo/bevi',
    itSapere: 'Io non ___ nuotare./so/sai/sa|Tu ___ nuotare?/sai/so/sa|Lei ___ cucinare./sa/sai/so|Voi ___ nuotare?/sapete/sappiamo/sanno'
        + '|Loro ___ cantare./sanno/sappiamo/sapete|Noi ___ leggere./sappiamo/sapete/sanno|Il bambino ___ scrivere./sa/sai/so',
    itPotere: 'Io non ___ venire./posso/puoi/può|Voi ___ entrare./potete/possiamo/possono|Tu ___ giocare qui./puoi/posso/può|Lui ___ venire domani./può/puoi/posso|Noi ___ entrare?/possiamo/potete/possono'
        + '|Loro ___ restare./possono/possiamo/potete|Tu ___ aiutarmi?/puoi/posso/può|Anna non ___ uscire./può/puoi/posso',
    itDovere: 'Tu ___ studiare./devi/devo/deve|Noi ___ partire./dobbiamo/dovete/devono|Io ___ dormire./devo/devi/deve|Anna ___ studiare./deve/devi/devo|Voi ___ andare a casa./dovete/dobbiamo/devono'
        + '|Loro ___ lavorare./devono/dobbiamo/dovete|Io ___ andare a casa./devo/devi/deve|Tu ___ mangiare./devi/devo/deve',
    itStare: 'Tu come ___?/stai/sto/sta|Io ___ bene, grazie./sto/stai/sta|Come ___ la nonna?/sta/stai/sto|Voi come ___?/state/stiamo/stanno'
        + '|I nonni ___ bene./stanno/stiamo/state|Noi ___ tutti bene./stiamo/state/stanno|Il nonno ___ benissimo./sta/stai/sto',
    itVenire: 'Da dove ___ tu?/vieni/vengo/viene|Loro ___ da Milano./vengono/venite/viene|Io ___ con te./vengo/vieni/viene|Anna ___ da Roma./viene/vieni/vengo'
        + '|Voi ___ alla festa?/venite/veniamo/vengono|Noi ___ da Berlino./veniamo/venite/vengono|Quando ___ la nonna?/viene/vieni/vengo',
    itCapire: 'Io non ___./capisco/capisci/capisce|Voi ___ tutto?/capite/capiamo/capiscono|Tu ___ l’italiano?/capisci/capisco/capisce|Loro non ___./capiscono/capiamo/capite'
        + '|Anna ___ tutto./capisce/capisci/capisco|Noi ___ la domanda./capiamo/capite/capiscono',
    itIo: 'Io ___ italiano./parlo/parli/parla|Io ___ una lettera./scrivo/scrivi/scrive|Io ___ il treno./prendo/prendi/prende|Io ___ la televisione./guardo/guardi/guarda|Io ___ la porta./apro/apri/apre|Io ___ in Germania./vivo/vivi/vive'
        + '|Io ___ la pasta./mangio/mangi/mangia|Io ___ a calcio./gioco/giochi/gioca|Io ___ un libro./leggo/leggi/legge|Io ___ otto ore./dormo/dormi/dorme',
    itTu: 'Tu ___ nel coro?/canti/canto/canta|Tu ___ la porta./apri/apro/apre|Tu ___ a Torino./vivi/vivo/vive|Tu ___ la finestra./chiudi/chiudo/chiude|Tu ___ il pane?/compri/compro/compra|Tu ___ molto./dormi/dormo/dorme'
        + '|Tu ___ una lettera?/scrivi/scrivo/scrive|Tu ___ la musica?/ascolti/ascolto/ascolta|Tu ___ il treno?/prendi/prendo/prende|Tu ___ un libro./leggi/leggo/legge',
    itLuiA: 'Lei ___ la pizza./mangia/mangi/mangio|Lei ___ molto bene./canta/canto/canti|La nonna ___ il pranzo./prepara/preparo/prepari|Il gatto ___ il pesce./mangia/mangi/mangio|Luca ___ a calcio./gioca/giochi/gioco'
        + '|Marco ___ la radio./ascolta/ascolti/ascolto|La mamma ___ il pane./compra/compri/compro|Il cane ___ in giardino./gioca/giochi/gioco|Lui ___ tedesco./parla/parli/parlo',
    itLuiE: 'Lui ___ un libro./legge/leggi/leggo|Lui ___ fino alle otto./dorme/dormo/dormi|Maria ___ in Italia./vive/vivo/vivi|Il treno ___ alle nove./parte/parto/parti|Anna ___ una lettera./scrive/scrivi/scrivo|Il negozio ___ alle nove./apre/apri/apro'
        + '|Il gatto ___ sul letto./dorme/dormi/dormo|Lei ___ il treno./prende/prendi/prendo|Lei ___ la finestra./chiude/chiudi/chiudo|Il drago ___ in una grotta./vive/vivi/vivo',
    itNoi: 'Noi ___ a calcio./giochiamo/giocate/giocano|Noi ___ un libro./leggiamo/leggete/leggono|Noi ___ il gelato./mangiamo/mangiate/mangiano|Noi ___ alle sette./partiamo/partite/partono|Noi ___ una lettera./scriviamo/scrivete/scrivono|Noi ___ la radio./ascoltiamo/ascoltate/ascoltano'
        + '|Noi ___ bene./cantiamo/cantate/cantano|Noi ___ la porta./apriamo/aprite/aprono|Noi ___ il pane./compriamo/comprate/comprano|Noi ___ in Germania./viviamo/vivete/vivono',
    itVoiA: 'Voi ___ molto./parlate/parliamo/parlano|Voi ___ la pasta./mangiate/mangiamo/mangiano|Voi ___ la musica?/ascoltate/ascoltiamo/ascoltano|Voi ___ a calcio?/giocate/giochiamo/giocano'
        + '|Voi ___ il pane?/comprate/compriamo/comprano|Voi ___ bene./cantate/cantiamo/cantano|Voi ___ la cena?/preparate/prepariamo/preparano',
    itVoiE: 'Voi ___ un libro./leggete/leggiamo/leggono|Voi ___ poco./dormite/dormiamo/dormono|Voi ___ una lettera./scrivete/scriviamo/scrivono|Voi ___ la finestra./aprite/apriamo/aprono|Voi ___ a Milano?/vivete/viviamo/vivono'
        + '|Voi ___ il treno?/prendete/prendiamo/prendono|Voi ___ la porta?/chiudete/chiudiamo/chiudono|Voi ___ tardi./partite/partiamo/partono',
    itLoroO: 'Loro ___ bene./dormono/dormite/dorme|Loro ___ una lettera./scrivono/scriviamo/scrivete|Loro ___ il giornale./leggono/leggiamo/leggete|I bambini ___ la porta./aprono/apriamo/aprite|I miei amici ___ a Roma./vivono/viviamo/vivete'
        + '|I gatti ___ sul divano./dormono/dormite/dorme|Loro ___ il treno./prendono/prendiamo/prendete|I negozi ___ alle otto./chiudono/chiudiamo/chiudete',
    itLoroA: 'Loro ___ il pane./comprano/compriamo/comprate|Loro ___ la musica./ascoltano/ascoltiamo/ascoltate|Loro ___ la cena./preparano/prepariamo/preparate|I bambini ___ in giardino./giocano/giochiamo/giocate|Anna e Luca ___ bene./cantano/cantiamo/cantate'
        + '|I ragazzi ___ a calcio./giocano/giochiamo/giocate|Loro ___ italiano./parlano/parliamo/parlate|I draghi ___ le mele./mangiano/mangiamo/mangiate',
});

// Grammar from the school years (Gymnasium, third foreign language): 8, 9 and 10.
// The last word of a row: its rule (data/tasks/rules.js).
const ruled = (from, rows) => split(rows).map(([text, right, one, other, rule]) => ({ from, text, forms: [right, one, other], rule }));
export const GRAMMAR_GAPS = [
    ...ruled(8, 'Ieri ___ mangiato la pizza./ho/sono/è/avere|Maria ___ andata a casa./è/ha/sono/essere|Noi ___ arrivati tardi./siamo/abbiamo/sono/essere|Tu ___ visto il film?/hai/sei/ha/avere|I ragazzi ___ giocato a calcio./hanno/sono/ha/avere|Mi ___ alzato presto./sono/ho/è/reflexive|Vado ___ mare./al/alla/allo/joined|Il libro è ___ tavolo./sul/sulla/sullo/joined|Torno ___ stazione alle due./dalla/dal/dallo/joined|La penna è ___ zaino./nello/nel/nella/joined|Scrivo ___ amici./agli/ai/alle/joined|È la casa ___ nonni./dei/degli/delle/joined|___ un gatto in giardino./C’è/Ci sono/Ci siamo/ce|___ due libri sul tavolo./Ci sono/C’è/È/ce|Non ho ___ visto Roma./mai/niente/nessuno/nonMai|___ libro è interessante./Questo/Questa/Questi/questo|___ ragazze sono simpatiche./Queste/Questi/Questa/questo|È il ragazzo ___ abita qui./che/chi/cui/che|___ un caffè, per favore./Vorrei/Voglia/Volere/vorrei|Marco, ___ la porta!/apri/apre/aprire/commandOne|Ragazzi, ___ qui!/venite/vieni/venire/commandMany|Mi ___ la musica./piace/piacciono/piaccio/piace|Mi ___ i gatti./piacciono/piace/piaccio/piace|Sto ___ un libro./leggendo/leggere/letto/stare|Lo zaino è ___./mio/mia/miei/mio|Ho molti amici: ___ vedo ogni giorno./li/le/lo/loLa|Ho ___ fame./molta/molto/molti/molto|Le ragazze ___ partite ieri./sono/hanno/è/essere|Vengo ___ Francia./dalla/dal/dallo/joined|Non viene ___ alla festa./nessuno/niente/qualcuno/nonMai|___ casa è grande./Questa/Questo/Queste/questo|Marta è la ragazza ___ canta./che/chi/cui/che|Stiamo ___ una pizza./mangiando/mangiare/mangiato/stare|Le scarpe sono ___./mie/mio/miei/mio|Dov’è Anna? Non ___ vedo./la/lo/le/loLa'),
    ...ruled(8, 'Voi ___ capito la domanda?/avete/siete/hanno/avere|Ieri Luca ___ comprato un gelato./ha/è/hanno/avere|Io e Sara ___ cantato insieme./abbiamo/siamo/hanno/avere|Ho sonno: non ___ dormito bene./ho/sono/è/avere|Paolo ___ partito alle otto./è/ha/sono/essere|Voi ___ andati al mare?/siete/avete/sono/essere|Anna e Sara ___ tornate tardi./sono/hanno/è/essere|Ieri ___ venuti i nonni./sono/hanno/è/essere|Ti ___ lavato le mani?/sei/hai/è/reflexive|Ci ___ divertiti molto./siamo/abbiamo/siete/reflexive'),
    ...ruled(8, 'Andiamo ___ cinema?/al/alla/allo/joined|La chiave è ___ borsa./nella/nel/nello/joined|Il gatto dorme ___ sedia./sulla/sul/sullo/joined|Dove sono le chiavi ___ macchina?/della/del/dello/joined|I libri sono ___ zaini./negli/nei/nelle/joined|Il treno parte ___ binario tre./dal/dalla/dallo/joined|In cucina ___ il pane./c’è/ci sono/ci siamo/ce|Quanti giorni ___ in un anno?/ci sono/c’è/ci siamo/ce|Non mangio ___ la carne./mai/niente/nessuno/nonMai|Non risponde ___ al telefono./nessuno/niente/qualcuno/nonMai'),
    ...ruled(8, '___ fiori sono belli./Questi/Queste/Questo/questo|___ zaino è pesante./Questo/Questa/Questi/questo|___ scarpe sono nuove./Queste/Questi/Questa/questo|Il libro ___ leggo è bello./che/chi/cui/che|Gli amici ___ arrivano oggi sono di Roma./che/chi/cui/che|___ due biglietti, per favore./Vorrei/Voglia/Volere/vorrei'),
    ...ruled(8, 'Giulia, ___ questa frase!/leggi/legge/leggere/commandOne|Luca, ___ il tuo nome!/scrivi/scrive/scrivere/commandOne|Bambini, ___ i compiti!/fate/fai/fare/commandMany|Ragazzi, ___ bene!/ascoltate/ascolta/ascoltare/commandMany|Ti ___ le fragole?/piacciono/piace/piaci/piace|Ti ___ questo film?/piace/piacciono/piaci/piace|Stai ___ una lettera?/scrivendo/scrivere/scritto/stare|Il bambino sta ___./dormendo/dormire/dormito/stare|La ___ bicicletta è rossa./mia/mio/mie/mio|I ___ amici sono simpatici./miei/mie/mio/mio|Compri le mele? Sì, ___ compro./le/la/li/loLa|Dove sono i bambini? Non ___ sento./li/le/lo/loLa|In piazza ci sono ___ persone./molte/molta/molti/molto|Bevo ___ acqua./molta/molto/molte/molto'),
    ...ruled(8, 'Ieri Anna e io ___ andate al mare./siamo/abbiamo/sono/essere|I gatti ___ dormito tutto il giorno./hanno/sono/ha/avere|Ragazzi, ___ tornati presto?/siete/avete/hanno/essere|Il film è ___ otto./alle/alla/ai/joined|Vado ___ stadio./allo/al/alla/joined|Il latte è ___ frigorifero./nel/nella/nello/joined|La penna ___ professore è blu./del/della/dello/joined|I quaderni sono ___ tavoli./sui/sulle/sugli/joined|___ case sono alte./Queste/Questi/Questa/questo|___ ragazzo è mio cugino./Questo/Questa/Questi/questo|La torta ___ mangio è buona./che/chi/cui/che'),
    ...ruled(8, 'Paolo, ___ la porta!/apri/apre/aprire/commandOne|Ragazze, ___ qui!/venite/vieni/venire/commandMany|Ti ___ i gatti?/piacciono/piace/piaci/piace|Mi ___ il gelato./piace/piacciono/piaci/piace|Stiamo ___ la cena./preparando/preparare/preparato/stare|Le ___ scarpe sono nuove./tue/tuoi/tua/mio|Il ___ cane è piccolo./tuo/tua/tuoi/mio|Vedi Maria? Sì, ___ vedo./la/lo/le/loLa|Dov’è il libro? Non ___ trovo./lo/la/li/loLa|Ho ___ amiche./molte/molta/molti/molto|Mangio ___ pane./molto/molta/molti/molto'),
    ...ruled(9, 'Domani ___ a Roma./andrò/andavo/sono andato/futuro|L’anno prossimo ___ l’italiano./studieremo/studiavamo/abbiamo studiato/futuro|Penso che lui ___ ragione./abbia/ha/avere/congiuntivo|Spero che tu ___ bene./stia/stai/stare/congiuntivo|Voglio che voi ___ subito./veniate/venite/venire/congiuntivo|Anna è ___ alta di Marco./più/molto/tanto/piuDi|Questo libro è ___ di quello./migliore/buono/bene/migliore|Parla ___ l’italiano./perfettamente/perfetto/perfetta/mente|Vorrei ___ pane./del/dello/della/some|Compro ___ mele./delle/dei/degli/some|Vai a Roma? Sì, ___ vado domani./ci/ne/lo/ci|Vuoi del pane? Sì, ___ voglio un po’./ne/ci/lo/ne|È l’amico con ___ gioco./cui/che/chi/cui|Comincio ___ studiare./a/di/per/verbA|Spero ___ dormire bene./di/a/da/verbA|Mentre ___, è arrivato Luca./mangiavo/ho mangiato/mangerò/imperfetto|Signora, ___ pure!/entri/entra/entrare/commandPolite|Domenica prossima ___ dai nonni./andremo/andavamo/siamo andati/futuro|Credo che Sara ___ malata./sia/è/essere/congiuntivo|Luca è ___ alto di suo padre./meno/molto/tanto/piuDi|Lei canta ___./bene/buona/buono/bene|Lei risponde ___./gentilmente/gentile/gentili/mente|Vorrei ___ zucchero./dello/del/della/some|Quanti libri hai? ___ ho dieci./Ne/Ci/Li/ne|Conosci Pisa? Sì, ___ vado spesso./ci/ne/lo/ci|La ragazza di ___ parlo è Anna./cui/che/chi/cui|Cerco ___ capire./di/a/per/verbA|Quando ero piccolo, ___ sempre fuori./giocavo/gioco/giocherò/imperfetto'),
    ...ruled(10, 'Se avessi tempo, ___ di più./leggerei/leggerò/leggevo/se|Se ___ ricco, viaggerei molto./fossi/sono/sarei/se|Il libro ___ scritto nel 1300./è stato/ha stato/è stata/passivo|La pizza ___ mangiata da tutti./viene/ha/sta/passivo|Mi dai il libro? Sì, ___ do./te lo/ti lo/lo ti/teLo|Quando sono arrivato, lui ___ già partito./era/aveva/ha/giaPrima|Credevo che tu ___ a casa./fossi/sei/sarai/credevo|Non ce la ___ più!/faccio/vado/sto/farcela|Me ne ___: è tardi./vado/faccio/sto/andarsene|Benché ___ tardi, restiamo./sia/è/sarà/benche|Al tuo posto ___ rimasto a casa./sarei/avrei/avevo/avrei|Avrei ___ venire, ma ero malato./voluto/volere/volendo/avrei|Se ___ tempo, verrei./avessi/ho/avrei/se|Se fosse estate, ___ al mare./andremmo/andremo/andiamo/se|Questa casa ___ costruita nel 1900./è stata/ha stato/è stato/passivo|Le lettere ___ scritte a mano./vengono/hanno/stanno/passivo|Il gelato? ___ compro io./Te lo/Ti lo/Lo ti/teLo|Quando arrivai, loro ___ già mangiato./avevano/erano/sono/giaPrima|Volevo che lui ___ con noi./venisse/viene/verrà/credevo|Sebbene ___, usciamo./piova/piove/pioverà/benche|Prima che ___, chiudiamo la finestra./piova/piove/pioverà/benche|Con più soldi ___ comprato la bici./avrei/sarei/ero/avrei|Paolo ___ ne va sempre presto./se/si/ci/andarsene'),
    ...ruled(8, '___ un gelato alla fragola./Vorrei/Voglia/Volere/vorrei'),
    ...ruled(9, 'Il treno è ___ veloce dell’autobus./più/molto/tanto/piuDi|La tua idea è ___ della mia./migliore/buona/bene/migliore|Questa pizza è ___ di quella./migliore/buona/bene/migliore|Apri la porta ___./lentamente/lento/lenta/mente|Vieni al mare? Sì, ___ vengo./ci/ne/lo/ci|Hai delle mele? Sì, ___ ho tre./ne/ci/le/ne|La casa in ___ abito è vecchia./cui/che/chi/cui|Da bambina ___ i capelli corti./avevo/avrei/avrò/imperfetto|Signore, ___ un momento!/aspetti/aspetta/aspettare/commandPolite|Signora, ___ questa torta!/provi/prova/provare/commandPolite|Oggi sto ___, grazie./bene/buono/buona/bene|Hai dormito ___?/bene/buono/buona/bene'),
    ...ruled(10, 'La foto? ___ mando domani./Te la/Ti la/La ti/teLo|Quando ho chiamato, lei ___ già uscita./era/aveva/ha/giaPrima|Credevo che Anna ___ fame./avesse/ha/avrà/credevo|Ce la ___ da sola, grazie!/faccio/vado/sto/farcela|Dai, ce la ___!/fai/vai/stai/farcela|È tardi, noi ce ne ___./andiamo/facciamo/diciamo/andarsene'),
    ...UPPER_GAPS
];
