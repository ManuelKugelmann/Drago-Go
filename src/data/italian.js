// Rows for the Italian task kinds (wired up in tasks/italian-3-13.js), written for this game: nothing is taken
// from a schoolbook or a site. `forms`: the right one first, then two wrong ones.
const split = (rows) => rows.split('|').map((row) => row.split('/'));
const pick = (rows) => split(rows).map(([word, ...forms]) => ({ word, forms }));
const gap = (from, rows) => split(rows).map(([text, ...forms]) => ({ from, text, forms }));
// also: groups that are right for a word, too; never dealt as wrong ones
const topic = (group, words, also = {}) => words.split(' ').map((text) => ({ text, group, ...(also[text] ? { also: also[text] } : {}) }));

export const TOPIC_NAMES = ['Tiere', 'Essen', 'Familie', 'Schule', 'Körper', 'Kleidung'];
export const TOPIC_WORDS = [
    ...topic('Tiere', 'cane gatto uccello cavallo topo mucca anatra pecora maiale rana ape leone scimmia serpente coniglio orso', { anatra: ['Essen'], maiale: ['Essen'], coniglio: ['Essen'] }),
    ...topic('Essen', 'mela pane latte formaggio uovo torta zuppa riso succo burro pasta gelato', { uovo: ['Tiere'], latte: ['Tiere'] }),
    ...topic('Familie', 'madre padre fratello sorella nonna nonno zia zio cugino figlio figlia'),
    ...topic('Schule', 'libro penna matita quaderno banco insegnante zaino gomma classe lavagna'),
    ...topic('Körper', 'mano occhio naso orecchio bocca piede gamba testa braccio dente capelli dito'),
    ...topic('Kleidung', 'scarpa giacca berretto vestito camicia pantaloni calza cappello gonna sciarpa maglietta'),
];

export const COLOURS_DAYS = pick('rot/rosso/rosa/giallo|blau/blu/verde/nero|grün/verde/blu/grigio|gelb/giallo/verde/arancione|schwarz/nero/bianco/grigio|weiß/bianco/nero/rosa|braun/marrone/arancione/rosso|rosa/rosa/rosso/viola|lila/viola/rosa/blu|grau/grigio/nero/marrone|orange/arancione/giallo/marrone|Montag/lunedì/martedì/domenica|Dienstag/martedì/mercoledì/lunedì|Mittwoch/mercoledì/martedì/giovedì|Donnerstag/giovedì/venerdì/martedì|Freitag/venerdì/giovedì/sabato|Samstag/sabato/domenica/venerdì|Sonntag/domenica/sabato/lunedì|Frühling/primavera/estate/autunno|Sommer/estate/inverno/primavera|Herbst/autunno/inverno/estate|Winter/inverno/autunno/primavera');

export const NUMBER_WORDS = pick('uno/1/7/11|due/2/12/10|tre/3/13/6|quattro/4/14/40|cinque/5/15/50|sei/6/7/16|sette/7/6/17|otto/8/18/9|nove/9/19/8|dieci/10/2/12|undici/11/1/12|dodici/12/2/10|tredici/13/3/30|quattordici/14/4/40|quindici/15/5/50|sedici/16/6/17|diciassette/17/7/16|diciotto/18/8/19|diciannove/19/9/18|venti/20/12/30|trenta/30/13/3|quaranta/40/14/4|cinquanta/50/15/5|cento/100/10/1000|mille/1000/100/10');

export const PHRASES = pick('Guten Morgen/buongiorno/buonanotte/buonasera|Guten Abend/buonasera/buongiorno/arrivederci|Gute Nacht/buonanotte/buonasera/buongiorno|Hallo/ciao/grazie/prego|Auf Wiedersehen/arrivederci/buongiorno/per favore|Danke/grazie/prego/scusa|Gern geschehen/prego/grazie/scusa|Entschuldigung/scusa/grazie/prego|Ja/sì/no/ciao|Nein/no/sì/non|Wie geht’s?/come stai?/come ti chiami?/dove sei?|Wie heißt du?/come ti chiami?/come stai?/quanti anni hai?|Wie alt bist du?/quanti anni hai?/come stai?/dove abiti?|Gut/bene/male/grazie|Schlecht/male/bene/no|Bis bald/a presto/a domani/buongiorno|Bis morgen/a domani/a presto/buonanotte|Guten Appetit/buon appetito/buon viaggio/buongiorno|Gute Reise/buon viaggio/buon appetito/buonanotte|Alles Gute zum Geburtstag/buon compleanno/buon Natale/buon viaggio|Frohe Weihnachten/buon Natale/buon compleanno/buon appetito|Ich heiße …/mi chiamo …/ti chiami …/si chiama …|Ich habe Hunger/ho fame/ho sete/ho sonno|Ich habe Durst/ho sete/ho fame/ho freddo|Mir ist kalt/ho freddo/ho caldo/ho fame|Willkommen/benvenuto/buongiorno/arrivederci|Viel Glück/buona fortuna/buon viaggio/buonanotte|Hilfe!/aiuto!/ciao!/basta!');

// The article in front of the noun: il, la, lo or l’.
const article = (forms, nouns) => nouns.split(' ').map((noun) => ({ from: 5, text: `___ ${noun}`, forms }));
export const ARTICLES = [
    ...article(['il', 'la', 'lo'], 'libro cane gatto treno sole mare fiume letto giorno tavolo naso latte pane'),
    ...article(['la', 'il', 'lo'], 'casa porta scuola luna stella mela sedia finestra notte strada mano nave chiave'),
    ...article(['lo', 'il', 'la'], 'zaino studente zio zucchero specchio sport'),
    ...article(['l’', 'il', 'la'], 'albero amico acqua isola uovo orso ape anno uccello occhio'),
];

export const PLURALS = pick('il libro/i libri/le libri/i libro|la casa/le case/le casa/i casi|il cane/i cani/i cane/le cani|la mela/le mele/le meli/i meli|l’amico/gli amici/i amici/gli amichi|il gatto/i gatti/i gatte/le gatto|la porta/le porte/le porti/i porti|lo zaino/gli zaini/i zaini/le zaine|la notte/le notti/le notte/i notti|il fiore/i fiori/i fiore/le fiori|la stella/le stelle/le stelli/i stelli|il treno/i treni/i trene/le treni|la chiave/le chiavi/le chiave/i chiavi|l’albero/gli alberi/i alberi/le albere|la scuola/le scuole/le scuoli/i scuoli|il giorno/i giorni/i giorne/le giorni|l’uovo/le uova/gli uovi/i uovi|la mano/le mani/le mane/i mani|la città/le città/le cittè/le citti|il bambino/i bambini/i bambine/le bambino|lo zio/gli zii/i zii/gli zio|la sedia/le sedie/le sedii/i sedi').map((row) => ({ from: 6, ...row }));

export const VERB_GAPS = gap(6, 'Io ___ Marco./sono/sei/è|Tu ___ gentile./sei/sono/è|Lei ___ a casa./è/sei/sono|Noi ___ amici./siamo/siete/sono|Voi ___ pronti?/siete/siamo/sono|Loro ___ felici./sono/siamo/è|Io ___ un cane./ho/hai/ha|Tu ___ fame?/hai/ho/ha|Lui ___ dieci anni./ha/hai/ho|Noi ___ una casa./abbiamo/avete/hanno|Voi ___ tempo?/avete/abbiamo/hanno|Loro ___ due gatti./hanno/avete/ha|Io ___ italiano./parlo/parli/parla|Tu ___ bene./canti/canto/canta|Lei ___ la pizza./mangia/mangi/mangio|Noi ___ a calcio./giochiamo/giocate/giocano|Voi ___ molto./parlate/parliamo/parlano|Loro ___ a scuola./vanno/andiamo/va|Io ___ a casa./vado/vai/va|Tu ___ a Roma?/vai/vado/va|Lui ___ un libro./legge/leggi/leggo|Io ___ una lettera./scrivo/scrivi/scrive|Noi ___ l’acqua./beviamo/bevete/bevono|Loro ___ bene./dormono/dormite/dorme');

// Grammar from the school years (Gymnasium, third foreign language): 8, 9 and 10.
export const GRAMMAR_GAPS = [
    ...gap(8, 'Ieri ___ mangiato la pizza./ho/sono/è|Maria ___ andata a casa./è/ha/sono|Noi ___ arrivati tardi./siamo/abbiamo/sono|Tu ___ visto il film?/hai/sei/ha|I ragazzi ___ giocato a calcio./hanno/sono/ha|Mi ___ alzato presto./sono/ho/è|Vado ___ mare./al/alla/allo|Il libro è ___ tavolo./sul/sulla/sullo|Torno ___ stazione alle due./dalla/dal/dallo|La penna è ___ zaino./nello/nel/nella|Scrivo ___ amici./agli/ai/alle|È la casa ___ nonni./dei/degli/delle|___ un gatto in giardino./C’è/Ci sono/Ci siamo|___ due libri sul tavolo./Ci sono/C’è/È|Non ho ___ visto Roma./mai/niente/nessuno|___ libro è interessante./Questo/Questa/Questi|___ ragazze sono simpatiche./Queste/Questi/Questa|È il ragazzo ___ abita qui./che/chi/cui|___ un caffè, per favore./Vorrei/Voglia/Volere|Marco, ___ la porta!/apri/apre/aprire|Ragazzi, ___ qui!/venite/vieni/venire|Mi ___ la musica./piace/piacciono/piaccio|Mi ___ i gatti./piacciono/piace/piaccio|Sto ___ un libro./leggendo/leggere/letto|Lo zaino è ___./mio/mia/miei|Ho molti amici: ___ vedo ogni giorno./li/le/lo|Ho ___ fame./molta/molto/molti'),
    ...gap(9, 'Domani ___ a Roma./andrò/andavo/sono andato|L’anno prossimo ___ l’italiano./studieremo/studiavamo/abbiamo studiato|Penso che lui ___ ragione./abbia/ha/avere|Spero che tu ___ bene./stia/stai/stare|Voglio che voi ___ subito./veniate/venite/venire|Anna è ___ alta di Marco./più/molto/tanto|Questo libro è ___ di quello./migliore/buono/bene|Parla ___ l’italiano./perfettamente/perfetto/perfetta|Vorrei ___ pane./del/dello/della|Compro ___ mele./delle/dei/degli|Vai a Roma? Sì, ___ vado domani./ci/ne/lo|Vuoi del pane? Sì, ___ voglio un po’./ne/ci/lo|È l’amico con ___ gioco./cui/che/chi|Comincio ___ studiare./a/di/per|Spero ___ dormire bene./di/a/da|Mentre ___, è arrivato Luca./mangiavo/ho mangiato/mangerò|Signora, ___ pure!/entri/entra/entrare'),
    ...gap(10, 'Se avessi tempo, ___ di più./leggerei/leggerò/leggevo|Se ___ ricco, viaggerei molto./fossi/sono/sarei|Il libro ___ scritto nel 1300./è stato/ha stato/è stata|La pizza ___ mangiata da tutti./viene/ha/sta|Mi dai il libro? Sì, ___ do./te lo/ti lo/lo ti|Quando sono arrivato, lui ___ già partito./era/aveva/sarà|Credevo che tu ___ a casa./fossi/sei/sarai|Non ce la ___ più!/faccio/vado/sto|Me ne ___: è tardi./vado/faccio/sto|Benché ___ tardi, restiamo./sia/è/sarà|Al tuo posto ___ rimasto a casa./sarei/avrei/ero|Avrei ___ venire, ma ero malato./voluto/volere/volendo'),
];
